/**
 * Relations Processor - Extracts relational structure signals.
 * Part of the sensor families: Relational structure.
 */

import { TextWorldObservation, Relation } from '../textworld'

export interface RelationsSignal {
  // Explicit relations from TextWorld
  explicitRelationCount: number
  relationsByType: Record<string, number>
  outgoingRelations: Array<{type: string, targetId: string, confidence: number, source: string}>
  incomingRelations: Array<{type: string, sourceId: string, confidence: number, source: string}>
  
  // Reference/quote detection
  hasExplicitReference: boolean
  referenceCount: number
  quotedTextSpans: Array<{start: number, end: number, source?: string}>
  
  // Entity mentions (heuristic)
  entityMentionCount: number
  uniqueEntities: string[]
  entityTypes: Record<string, number>
  
  // Cross-document links
  crossDocumentLinks: number
  
  // Graph metrics (local)
  localClusteringCoefficient: number
  pagerankScore: number // placeholder
  betweennessCentrality: number // placeholder
  
  // Confidence distribution
  avgConfidence: number
  minConfidence: number
  maxConfidence: number
}

const ENTITY_PATTERNS = [
  { type: 'person', pattern: /\b[A-Z][a-z]+ [A-Z][a-z]+\b/g },
  { type: 'organization', pattern: /\b[A-Z][a-z]+ (Inc|Corp|Ltd|LLC|Company|Corporation|Group|Institute|University|Foundation)\b/g },
  { type: 'location', pattern: /\b[A-Z][a-z]+ (City|County|State|Country|Province|Region|District)\b/g },
  { type: 'date', pattern: /\b\d{1,2} [-/.] \d{1,2} [-/.] \d{2,4}\b/g },
  { type: 'money', pattern: /\$\d+(?:,\d{3})*(?:\.\d{2})?\b/g },
  { type: 'percent', pattern: /\b\d+(?:\.\d+)?%\b/g }
]

export class RelationsProcessor {
  process(observation: TextWorldObservation): RelationsSignal {
    const { passage, relations } = observation
    const text = passage.text
    
    // Explicit relations from TextWorld
    const relationsByType: Record<string, number> = {}
    const outgoingRelations: RelationsSignal['outgoingRelations'] = []
    const incomingRelations: RelationsSignal['incomingRelations'] = []
    
    for (const rel of relations) {
      relationsByType[rel.type] = (relationsByType[rel.type] || 0) + 1
      
      if (rel.sourceId === passage.passageId) {
        outgoingRelations.push({
          type: rel.type,
          targetId: rel.targetId,
          confidence: rel.confidence,
          source: rel.source
        })
      }
      if (rel.targetId === passage.passageId) {
        incomingRelations.push({
          type: rel.type,
          sourceId: rel.sourceId,
          confidence: rel.confidence,
          source: rel.source
        })
      }
    }
    
    // Reference/quote detection
    const quoteMatches = text.match(/["'„"''«»][^"'„"''«»]+["'„"''«»]/g) || []
    const quotedTextSpans: RelationsSignal['quotedTextSpans'] = []
    let searchIndex = 0
    for (const quote of quoteMatches) {
      const start = text.indexOf(quote, searchIndex)
      if (start >= 0) {
        quotedTextSpans.push({ start, end: start + quote.length })
        searchIndex = start + quote.length
      }
    }
    
    // Entity mentions
    const entityMentions: string[] = []
    const entityTypes: Record<string, number> = {}
    
    for (const { type, pattern } of ENTITY_PATTERNS) {
      const matches = text.match(pattern)
      if (matches) {
        entityMentions.push(...matches)
        entityTypes[type] = (entityTypes[type] || 0) + matches.length
      }
    }
    
    // Cross-document links (relations pointing to different document)
    let crossDocumentLinks = 0
    for (const rel of outgoingRelations) {
      const targetPassage = observation.structuralNeighbors.children.find(c => c.passageId === rel.targetId)
      // Would need to check documentId - simplified for now
    }
    
    // Confidence stats
    const confidences = relations.map(r => r.confidence)
    const avgConfidence = confidences.length > 0 
      ? confidences.reduce((a, b) => a + b, 0) / confidences.length 
      : 0
    const minConfidence = confidences.length > 0 ? Math.min(...confidences) : 0
    const maxConfidence = confidences.length > 0 ? Math.max(...confidences) : 0
    
    // Graph metrics (simplified local)
    const totalRelations = relations.length
    const mutualRelations = relations.filter(r => 
      relations.some(r2 => r2.sourceId === r.targetId && r2.targetId === r.sourceId)
    ).length
    const localClusteringCoefficient = totalRelations > 1 
      ? mutualRelations / (totalRelations * (totalRelations - 1)) 
      : 0

    return {
      explicitRelationCount: relations.length,
      relationsByType,
      outgoingRelations,
      incomingRelations,
      hasExplicitReference: quoteMatches.length > 0,
      referenceCount: quoteMatches.length,
      quotedTextSpans,
      entityMentionCount: entityMentions.length,
      uniqueEntities: [...new Set(entityMentions)],
      entityTypes,
      crossDocumentLinks,
      localClusteringCoefficient,
      pagerankScore: 0, // Would need full graph computation
      betweennessCentrality: 0,
      avgConfidence,
      minConfidence,
      maxConfidence
    }
  }

  processBatch(observations: TextWorldObservation[]): RelationsSignal[] {
    return observations.map(obs => this.process(obs))
  }
}