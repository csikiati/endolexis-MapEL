/**
 * TextWorld - The text world containing documents, passages, and their relationships.
 * This is the "external world" that the Reader perceives through sensors.
 */

// ============================================================================
// Stable identifiers
// ============================================================================

/**
 * FNV-1a based stable identifier. Used for documents, versions, passages and
 * relations so that the same content produces the same IDs on every run.
 * Reproducible IDs are a Phase 1 requirement: replay must not depend on the
 * clock or on random UUIDs.
 */
export function stableId(prefix: string, ...parts: Array<string | number>): string {
  let hash = 2166136261
  const input = parts.join('\u0000')
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return `${prefix}_${(hash >>> 0).toString(36)}`
}

// ============================================================================
// Core Types
// ============================================================================

export interface DocumentVersion {
  versionId: string
  documentId: string
  timestamp: number
  content: string
  metadata: Record<string, unknown>
}

export interface Document {
  documentId: string
  title: string
  versions: Map<string, DocumentVersion>
  currentVersionId: string
  metadata: Record<string, unknown>
}

export interface Passage {
  passageId: string
  documentId: string
  versionId: string
  span: [number, number] // character offsets in the document
  text: string
  level: 'document' | 'chapter' | 'section' | 'paragraph' | 'sentence'
  parentId?: string
  childrenIds: string[]
  metadata: Record<string, unknown>
}

export interface Relation {
  relationId: string
  sourceId: string
  targetId: string
  type: 'structural' | 'reference' | 'quote' | 'reply' | 'contradiction' | 'temporal' | 'entity' | 'custom'
  confidence: number // 0-1, how certain this relation is
  source: 'explicit' | 'structural' | 'inferred' // where this relation came from
  metadata: Record<string, unknown>
}

export interface TextWorldObservation {
  anchorId: string
  passage: Passage
  structuralNeighbors: {
    previous?: Passage
    next?: Passage
    parent?: Passage
    children: Passage[]
  }
  relations: Relation[]
  documentContext: {
    documentId: string
    documentTitle: string
    versionId: string
    versionNumber: number // 1-based ordinal of this version in the document
    positionInDocument: number // 0-1
    paragraphCount: number // number of paragraph-level siblings in the document
    metadata: Record<string, unknown> // document-level metadata (observer-side facts)
  }
}

// ============================================================================
// TextWorld Class
// ============================================================================

export class TextWorld {
  private documents: Map<string, Document> = new Map()
  private passages: Map<string, Passage> = new Map()
  private relations: Map<string, Relation> = new Map()
  /** Infer links between documents that share content words (off in controlled experiments). */
  private readonly linkDocuments: boolean

  constructor(options: { linkDocuments?: boolean } = {}) {
    this.linkDocuments = options.linkDocuments ?? false
  }
  private passageToRelations: Map<string, Set<string>> = new Map()

  // ---------------------------------------------------------------------------
  // Document Management
  // ---------------------------------------------------------------------------

  addDocument(title: string, content: string, metadata: Record<string, unknown> = {}): Document {
    const documentId = stableId('doc', title, content)
    const existing = this.documents.get(documentId)
    if (existing) {
      const current = existing.versions.get(existing.currentVersionId)
      if (current && current.content === content) {
        // Same content is the same document/version: re-adding is idempotent.
        return existing
      }
      return this.addVersion(documentId, content, metadata)
    }

    const versionId = stableId('ver', documentId, content)
    const now = Date.now()

    const version: DocumentVersion = {
      versionId,
      documentId,
      timestamp: now,
      content,
      metadata
    }

    const document: Document = {
      documentId,
      title,
      versions: new Map([[versionId, version]]),
      currentVersionId: versionId,
      metadata
    }

    this.documents.set(documentId, document)
    this.segmentDocument(documentId, versionId, content)
    this.linkAcrossDocuments(documentId)
    return document
  }

  /**
   * Add a new version to an existing document. The previous version stays
   * retrievable, so old spans can be marked as stale rather than silently
   * remapped onto changed text.
   */
  addVersion(documentId: string, content: string, metadata: Record<string, unknown> = {}): Document {
    const document = this.documents.get(documentId)
    if (!document) {
      throw new Error(`Document not found: ${documentId}`)
    }

    const versionId = stableId('ver', documentId, content, document.versions.size)
    if (document.versions.has(versionId)) {
      return document
    }

    const version: DocumentVersion = {
      versionId,
      documentId,
      timestamp: Date.now(),
      content,
      metadata
    }

    document.versions.set(versionId, version)
    document.currentVersionId = versionId
    document.metadata = { ...document.metadata, ...metadata }
    this.segmentDocument(documentId, versionId, content)
    this.linkAcrossDocuments(documentId)
    return document
  }

  getDocument(documentId: string): Document | undefined {
    return this.documents.get(documentId)
  }

  getCurrentVersion(documentId: string): DocumentVersion | undefined {
    const doc = this.documents.get(documentId)
    if (!doc) return undefined
    return doc.versions.get(doc.currentVersionId)
  }

  // ---------------------------------------------------------------------------
  // Passage Management
  // ---------------------------------------------------------------------------

  private segmentDocument(documentId: string, versionId: string, content: string): void {
    // Simple segmentation: paragraphs by double newline, sentences by period
    const paragraphs = content.split('\n\n').filter(p => p.trim().length > 0)
    let charOffset = 0

    paragraphs.forEach((para, paraIndex) => {
      const paraStart = content.indexOf(para.trim(), charOffset)
      const paraEnd = paraStart + para.length
      charOffset = paraEnd

      const passageId = stableId('psg', documentId, versionId, 'paragraph', paraStart, paraEnd)
      const passage: Passage = {
        passageId,
        documentId,
        versionId,
        span: [paraStart, paraEnd],
        text: para.trim(),
        level: 'paragraph',
        childrenIds: [],
        metadata: { paragraphIndex: paraIndex }
      }

      this.passages.set(passageId, passage)

      // Segment into sentences
      const sentences = para.trim().split(/(?<=[.!?])\s+/).filter(s => s.trim().length > 0)
      let sentCharOffset = paraStart

      sentences.forEach((sent, sentIndex) => {
        const sentStart = content.indexOf(sent.trim(), sentCharOffset)
        const sentEnd = sentStart + sent.trim().length
        sentCharOffset = sentEnd

        const sentPassageId = stableId('psg', documentId, versionId, 'sentence', sentStart, sentEnd)
        const sentPassage: Passage = {
          passageId: sentPassageId,
          documentId,
          versionId,
          span: [sentStart, sentEnd],
          text: sent.trim(),
          level: 'sentence',
          parentId: passageId,
          childrenIds: [],
          metadata: { sentenceIndex: sentIndex }
        }

        this.passages.set(sentPassageId, sentPassage)
        passage.childrenIds.push(sentPassageId)

        // Add structural relations between adjacent sentences
        if (sentIndex > 0) {
          const prevSentId = passage.childrenIds[sentIndex - 1]
          this.addRelation({
            sourceId: prevSentId,
            targetId: sentPassageId,
            type: 'structural',
            confidence: 1.0,
            source: 'structural',
            metadata: { relationType: 'next-sentence' }
          })
          this.addRelation({
            sourceId: sentPassageId,
            targetId: prevSentId,
            type: 'structural',
            confidence: 1.0,
            source: 'structural',
            metadata: { relationType: 'previous-sentence' }
          })
        }
      })

      // Add structural relations between adjacent paragraphs
      if (paraIndex > 0) {
        const prevParaId = Array.from(this.passages.values())
          .find(p => p.documentId === documentId && p.versionId === versionId && p.level === 'paragraph' && p.metadata.paragraphIndex === paraIndex - 1)?.passageId
        if (prevParaId) {
          this.addRelation({
            sourceId: prevParaId,
            targetId: passageId,
            type: 'structural',
            confidence: 1.0,
            source: 'structural',
            metadata: { relationType: 'next-paragraph' }
          })
          this.addRelation({
            sourceId: passageId,
            targetId: prevParaId,
            type: 'structural',
            confidence: 1.0,
            source: 'structural',
            metadata: { relationType: 'previous-paragraph' }
          })
        }
      }
    })
  }

  /**
   * Inferred links between paragraphs of different documents that share
   * content words, like hyperlinks a reader could follow. Words are compared
   * by a crude stem (lower case, first five letters of words of five or more
   * letters), so Hungarian suffixes do not hide a shared word. Each paragraph
   * keeps its three strongest links.
   */
  private linkAcrossDocuments(documentId: string): void {
    if (!this.linkDocuments) return
    const stems = (text: string) => new Set(
      (text.toLowerCase().match(/[\p{L}]{5,}/gu) || []).map(w => w.slice(0, 5)))
    const current = (docId: string) => {
      const version = this.documents.get(docId)?.currentVersionId
      return Array.from(this.passages.values())
        .filter(p => p.documentId === docId && p.versionId === version && p.level === 'paragraph')
    }
    const mine = current(documentId)
    for (const other of this.documents.keys()) {
      if (other === documentId) continue
      for (const a of mine) {
        const sa = stems(a.text)
        const scored = current(other).map(b => {
          const sb = stems(b.text)
          let shared = 0
          for (const w of sa) if (sb.has(w)) shared++
          return { b, shared, jaccard: shared / Math.max(1, sa.size + sb.size - shared) }
        }).filter(c => c.shared >= 2).sort((x, y) => y.jaccard - x.jaccard).slice(0, 3)
        for (const c of scored) {
          for (const [src, dst] of [[a, c.b], [c.b, a]]) {
            this.addRelation({
              sourceId: src.passageId,
              targetId: dst.passageId,
              type: 'reference',
              confidence: Math.min(1, 0.4 + c.jaccard * 3),
              source: 'inferred',
              metadata: { relationType: 'shared-words', shared: c.shared }
            })
          }
        }
      }
    }
  }

  getPassage(passageId: string): Passage | undefined {
    return this.passages.get(passageId)
  }

  getPassagesByDocument(documentId: string, versionId?: string): Passage[] {
    const version = versionId || this.documents.get(documentId)?.currentVersionId
    if (!version) return []
    return Array.from(this.passages.values()).filter(
      p => p.documentId === documentId && p.versionId === version
    )
  }

  // ---------------------------------------------------------------------------
  // Relation Management
  // ---------------------------------------------------------------------------

  addRelation(relation: Omit<Relation, 'relationId'>): Relation {
    const relationId = stableId(
      'rel',
      relation.sourceId,
      relation.targetId,
      relation.type,
      String(relation.metadata.relationType || '')
    )
    const existing = this.relations.get(relationId)
    if (existing) return existing

    const fullRelation: Relation = { ...relation, relationId }
    this.relations.set(relationId, fullRelation)

    // Index for fast lookup
    if (!this.passageToRelations.has(relation.sourceId)) {
      this.passageToRelations.set(relation.sourceId, new Set())
    }
    this.passageToRelations.get(relation.sourceId)!.add(relationId)

    if (!this.passageToRelations.has(relation.targetId)) {
      this.passageToRelations.set(relation.targetId, new Set())
    }
    this.passageToRelations.get(relation.targetId)!.add(relationId)

    return fullRelation
  }

  getRelationsForPassage(passageId: string): Relation[] {
    const relationIds = this.passageToRelations.get(passageId)
    if (!relationIds) return []
    return Array.from(relationIds).map(id => this.relations.get(id)!).filter(Boolean)
  }

  getRelation(relationId: string): Relation | undefined {
    return this.relations.get(relationId)
  }

  // ---------------------------------------------------------------------------
  // Observation
  // ---------------------------------------------------------------------------

  observe(anchorId: string): TextWorldObservation | null {
    const passage = this.passages.get(anchorId)
    if (!passage) return null

    const relations = this.getRelationsForPassage(anchorId)
    const version = this.documents.get(passage.documentId)?.versions.get(passage.versionId)
    const doc = this.documents.get(passage.documentId)

    // Find structural neighbors from sibling order (deterministic, version-safe).
    // Relations alone are ambiguous because both directions are stored for each pair.
    let siblings: Passage[]
    if (passage.level === 'sentence' && passage.parentId) {
      const parentPassage = this.passages.get(passage.parentId)
      siblings = parentPassage
        ? parentPassage.childrenIds.map(id => this.passages.get(id)).filter(Boolean) as Passage[]
        : []
    } else {
      siblings = this.getPassagesByDocument(passage.documentId, passage.versionId)
        .filter(p => p.level === passage.level)
        .sort((a, b) => a.span[0] - b.span[0])
    }

    const siblingIndex = siblings.findIndex(p => p.passageId === anchorId)
    const previous = siblingIndex > 0 ? siblings[siblingIndex - 1] : undefined
    const next = siblingIndex >= 0 && siblingIndex < siblings.length - 1 ? siblings[siblingIndex + 1] : undefined

    const parent = passage.parentId ? this.passages.get(passage.parentId) : undefined
    const children = passage.childrenIds.map(id => this.passages.get(id)).filter(Boolean) as Passage[]

    // Calculate position in document
    const allPassages = this.getPassagesByDocument(passage.documentId, passage.versionId)
      .filter(p => p.level === 'paragraph')
      .sort((a, b) => a.span[0] - b.span[0])
    const paraIndex = allPassages.findIndex(p => p.passageId === anchorId)
    const positionInDocument = allPassages.length > 0 ? paraIndex / (allPassages.length - 1 || 1) : 0
    const versionIds = doc ? Array.from(doc.versions.keys()) : []
    const versionNumber = Math.max(1, versionIds.indexOf(passage.versionId) + 1)

    return {
      anchorId,
      passage,
      structuralNeighbors: {
        previous,
        next,
        parent,
        children
      },
      relations,
      documentContext: {
        documentId: passage.documentId,
        documentTitle: doc?.title || 'Unknown',
        versionId: passage.versionId,
        versionNumber,
        positionInDocument,
        paragraphCount: allPassages.length,
        metadata: doc?.metadata ? { ...doc.metadata } : {}
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Utility
  // ---------------------------------------------------------------------------

  getAllPassages(): Passage[] {
    return Array.from(this.passages.values())
  }

  getAllDocuments(): Document[] {
    return Array.from(this.documents.values())
  }

  clear(): void {
    this.documents.clear()
    this.passages.clear()
    this.relations.clear()
    this.passageToRelations.clear()
  }
}