/**
 * Provenance Processor - Extracts source characteristics signals.
 * Part of the sensor families: Source characteristics.
 */

import { TextWorldObservation } from '../textworld'

export interface ProvenanceSignal {
  // Document metadata
  documentId: string
  documentTitle: string
  author: string | null
  sourceType: string | null // 'book', 'article', 'web', 'conversation', etc.
  language: string | null
  publicationDate: number | null
  
  // Passage provenance
  passageId: string
  versionId: string
  span: [number, number]
  
  // Quality signals
  isOriginal: boolean // vs translated, summarized, etc.
  editingMarkers: number // track changes, comments, etc.
  revisionNumber: number | null
  
  // Speaker/author attributes (if available)
  speakerId: string | null
  speakerRole: string | null
  speakerConfidence: number
  
  // Trust/reliability indicators (metadata only)
  hasPeerReview: boolean
  citationCount: number | null
  sourceReputation: number | null // 0-1 if available
}

export class ProvenanceProcessor {
  process(observation: TextWorldObservation): ProvenanceSignal {
    const { passage, documentContext } = observation
    // Document metadata is an observer-side world fact; sensor families may read
    // it, but only verified fields are vectorised and none enter the Reader input.
    const metadata: Record<string, unknown> = {
      ...(documentContext.metadata || {}),
      ...passage.metadata,
      ...documentContext
    }
    
    return {
      documentId: passage.documentId,
      documentTitle: documentContext.documentTitle,
      author: (metadata.author as string) || null,
      sourceType: (metadata.sourceType as string) || null,
      language: (metadata.language as string) || 'hu', // default Hungarian
      publicationDate: (metadata.publicationDate as number) || null,
      passageId: passage.passageId,
      versionId: passage.versionId,
      span: passage.span,
      isOriginal: (metadata.isOriginal as boolean) !== false, // default true
      editingMarkers: (metadata.editingMarkers as number) || 0,
      revisionNumber: (metadata.revisionNumber as number) || null,
      speakerId: (metadata.speakerId as string) || null,
      speakerRole: (metadata.speakerRole as string) || null,
      speakerConfidence: (metadata.speakerConfidence as number) || 0,
      hasPeerReview: (metadata.hasPeerReview as boolean) || false,
      citationCount: (metadata.citationCount as number) || null,
      sourceReputation: (metadata.sourceReputation as number) || null
    }
  }

  processBatch(observations: TextWorldObservation[]): ProvenanceSignal[] {
    return observations.map(obs => this.process(obs))
  }
}