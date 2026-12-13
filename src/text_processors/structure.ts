/**
 * Structure Processor - Extracts structural signals from text observations.
 * Part of the sensor families: Document structure.
 */

import { TextWorldObservation } from '../textworld'

export interface StructureSignal {
  // Document structure signals
  depth: number           // Nesting depth in document hierarchy
  orderIndex: number      // Sequential index among siblings
  totalSiblings: number   // Total number of siblings
  hasParent: boolean
  hasChildren: boolean
  childCount: number
  positionInDocument: number // 0-1 normalized position
  
  // Section boundaries
  isSectionStart: boolean
  isSectionEnd: boolean
  sectionLevel: number   // 0=paragraph, 1=section, 2=chapter, etc.
  
  // Raw metadata
  rawMetadata: Record<string, unknown>
}

export class StructureProcessor {
  process(observation: TextWorldObservation): StructureSignal {
    const { passage, structuralNeighbors, documentContext } = observation
    
    // Calculate depth from parent chain
    // Only the direct parent is observed, so depth is 0, 1 or 2. (The old loop
    // kept stepping to the same parent and never ended if that parent had a parent.)
    const parent = structuralNeighbors.parent
    const depth = passage.parentId ? (parent?.parentId ? 2 : 1) : 0

    // Determine section level from metadata
    const sectionLevel = (passage.metadata.sectionLevel as number) || 
                         (passage.level === 'paragraph' ? 0 : 
                          passage.level === 'section' ? 1 : 
                          passage.level === 'chapter' ? 2 : 0)

    return {
      depth,
      orderIndex: passage.metadata.paragraphIndex as number || 0,
      totalSiblings: structuralNeighbors.parent?.childrenIds.length || documentContext.paragraphCount || 1,
      hasParent: !!passage.parentId,
      hasChildren: passage.childrenIds.length > 0,
      childCount: passage.childrenIds.length,
      positionInDocument: documentContext.positionInDocument,
      isSectionStart: passage.metadata.isSectionStart as boolean || false,
      isSectionEnd: passage.metadata.isSectionEnd as boolean || false,
      sectionLevel,
      rawMetadata: { ...passage.metadata }
    }
  }

  // Process multiple observations for batch analysis
  processBatch(observations: TextWorldObservation[]): StructureSignal[] {
    return observations.map(obs => this.process(obs))
  }
}