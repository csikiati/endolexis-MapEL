/**
 * Retriever - Fetches original source text for resolved anchors.
 * Ensures source fidelity: returns exact original text, not LLM-generated.
 */

import { TextWorld, Passage } from '../textworld'

// ============================================================================
// Types
// ============================================================================

export interface SourcePassage {
  passageId: string
  documentId: string
  documentTitle: string
  versionId: string
  span: [number, number]
  text: string
  level: Passage['level']
  metadata: Record<string, unknown>
  // Provenance
  retrievedAt: number
  retrievalId: string
}

export interface RetrievalRequest {
  retrievalId: string
  passageId: string
  timestamp: number
  context: {
    requestId: string
    actionType: string
    readerState: unknown
  }
}

export interface RetrievalResult {
  retrievalId: string
  status: 'success' | 'not_found' | 'version_mismatch' | 'access_denied' | 'error'
  passage: SourcePassage | null
  errorMessage?: string
  provenance: Record<string, unknown>
}

// ============================================================================
// Retriever
// ============================================================================

export class Retriever {
  private textWorld: TextWorld
  private retrievalLog: RetrievalResult[] = []
  private maxLogSize = 5000

  constructor(textWorld: TextWorld) {
    this.textWorld = textWorld
  }

  // ---------------------------------------------------------------------------
  // Main Retrieval
  // ---------------------------------------------------------------------------

  fetch(passageId: string, context?: RetrievalRequest['context']): SourcePassage | null {
    const retrievalId = `ret_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
    const request: RetrievalRequest = {
      retrievalId,
      passageId,
      timestamp: Date.now(),
      context: context || { requestId: '', actionType: '', readerState: {} }
    }

    let result: RetrievalResult

    try {
      const passage = this.textWorld.getPassage(passageId)
      
      if (!passage) {
        result = this.createResult(request, 'not_found', null, 'Passage not found')
      } else {
        // Verify document access (would check permissions in real system)
        const doc = this.textWorld.getDocument(passage.documentId)
        if (!doc) {
          result = this.createResult(request, 'not_found', null, 'Document not found')
        } else {
          // Check version consistency
          const currentVersion = doc.versions.get(doc.currentVersionId)
          if (currentVersion && passage.versionId !== currentVersion.versionId) {
            result = this.createResult(request, 'version_mismatch', this.toSourcePassage(passage), 
              'Passage version differs from current document version')
          } else {
            result = this.createResult(request, 'success', this.toSourcePassage(passage))
          }
        }
      }
    } catch (error) {
      result = this.createResult(request, 'error', null, error instanceof Error ? error.message : 'Retrieval error')
    }

    this.retrievalLog.push(result)
    if (this.retrievalLog.length > this.maxLogSize) this.retrievalLog.shift()

    return result.passage
  }

  fetchWithProvenance(passageId: string, context?: RetrievalRequest['context']): RetrievalResult {
    const retrievalId = `ret_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
    const request: RetrievalRequest = {
      retrievalId,
      passageId,
      timestamp: Date.now(),
      context: context || { requestId: '', actionType: '', readerState: {} }
    }

    let result: RetrievalResult

    try {
      const passage = this.textWorld.getPassage(passageId)
      
      if (!passage) {
        result = this.createResult(request, 'not_found', null, 'Passage not found')
      } else {
        const doc = this.textWorld.getDocument(passage.documentId)
        if (!doc) {
          result = this.createResult(request, 'not_found', null, 'Document not found')
        } else {
          const currentVersion = doc.versions.get(doc.currentVersionId)
          if (currentVersion && passage.versionId !== currentVersion.versionId) {
            result = this.createResult(request, 'version_mismatch', this.toSourcePassage(passage), 
              'Passage version differs from current document version')
          } else {
            result = this.createResult(request, 'success', this.toSourcePassage(passage))
          }
        }
      }
    } catch (error) {
      result = this.createResult(request, 'error', null, error instanceof Error ? error.message : 'Retrieval error')
    }

    this.retrievalLog.push(result)
    if (this.retrievalLog.length > this.maxLogSize) this.retrievalLog.shift()

    return result
  }

  // ---------------------------------------------------------------------------
  // Batch Retrieval
  // ---------------------------------------------------------------------------

  fetchBatch(passageIds: string[]): SourcePassage[] {
    return passageIds.map(id => this.fetch(id)).filter((p): p is SourcePassage => p !== null)
  }

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  private toSourcePassage(passage: Passage): SourcePassage {
    const doc = this.textWorld.getDocument(passage.documentId)
    return {
      passageId: passage.passageId,
      documentId: passage.documentId,
      documentTitle: doc?.title || 'Unknown',
      versionId: passage.versionId,
      span: passage.span,
      text: passage.text,
      level: passage.level,
      metadata: { ...passage.metadata },
      retrievedAt: Date.now(),
      retrievalId: `ret_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
    }
  }

  private createResult(
    request: RetrievalRequest,
    status: RetrievalResult['status'],
    passage: SourcePassage | null,
    errorMessage?: string
  ): RetrievalResult {
    return {
      retrievalId: request.retrievalId,
      status,
      passage,
      errorMessage,
      provenance: {
        requestedPassageId: request.passageId,
        requestedAt: request.timestamp,
        context: request.context
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Logs
  // ---------------------------------------------------------------------------

  getRetrievalLog(limit: number = 100): RetrievalResult[] {
    return this.retrievalLog.slice(-limit)
  }

  // ---------------------------------------------------------------------------
  // Deterministic Replay
  // ---------------------------------------------------------------------------

  replayRetrieval(retrievalId: string): RetrievalResult | null {
    return this.retrievalLog.find(r => r.retrievalId === retrievalId) || null
  }
}

// ============================================================================
// Factory
// ============================================================================

export function createRetriever(textWorld: TextWorld): Retriever {
  return new Retriever(textWorld)
}