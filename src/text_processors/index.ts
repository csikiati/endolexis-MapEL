export * from './structure'
export * from './surface'
export * from './lexical'
export * from './temporal'
export * from './relations'
export * from './provenance'

import { StructureProcessor, StructureSignal } from './structure'
import { SurfaceProcessor, SurfaceSignal } from './surface'
import { LexicalProcessor, LexicalSignal } from './lexical'
import { TemporalProcessor, TemporalSignal } from './temporal'
import { RelationsProcessor, RelationsSignal } from './relations'
import { ProvenanceProcessor, ProvenanceSignal } from './provenance'
import { TextWorldObservation, stableId } from '../textworld'

// ============================================================================
// Sensor Bundle - Combined output from all processors
// ============================================================================

export interface SensorBundle {
  structure: StructureSignal
  surface: SurfaceSignal
  lexical: LexicalSignal
  temporal: TemporalSignal
  relations: RelationsSignal
  provenance: ProvenanceSignal
  
  // Metadata
  observationId: string
  timestamp: number
  passageId: string
}

// ============================================================================
// TextProcessors Facade
// ============================================================================

export class TextProcessors {
  private structure = new StructureProcessor()
  private surface = new SurfaceProcessor()
  private lexical = new LexicalProcessor()
  private temporal = new TemporalProcessor()
  private relations = new RelationsProcessor()
  private provenance = new ProvenanceProcessor()

  process(observation: TextWorldObservation): SensorBundle {
    // Stable per passage + version; a changed text yields a new observation ID.
    const observationId = stableId('obs', observation.passage.passageId, observation.passage.versionId)
    
    return {
      structure: this.structure.process(observation),
      surface: this.surface.process(observation),
      lexical: this.lexical.process(observation),
      temporal: this.temporal.process(observation),
      relations: this.relations.process(observation),
      provenance: this.provenance.process(observation),
      observationId,
      timestamp: Date.now(),
      passageId: observation.anchorId
    }
  }

  processBatch(observations: TextWorldObservation[]): SensorBundle[] {
    return observations.map(obs => this.process(obs))
  }

  // Get individual processors for testing/ablation
  getStructureProcessor() { return this.structure }
  getSurfaceProcessor() { return this.surface }
  getLexicalProcessor() { return this.lexical }
  getTemporalProcessor() { return this.temporal }
  getRelationsProcessor() { return this.relations }
  getProvenanceProcessor() { return this.provenance }
}