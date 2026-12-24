/**
 * Reader Core - Main orchestration class for the Reader.
 * Integrates state, learning, memory, uncertainty, discrimination, and action selection.
 */

import { ReaderStateManager } from './state'
import { LearningEngine } from './learning'
import { UncertaintyEstimator } from './uncertainty'
import { ReaderMemory } from './memory'
import { Discriminator } from './discrimination'
import { ActionSelector, ActionChoice, ActionOutcome, ActionOption, RETURN_PLACES } from './actions'
import { WorldMapBuilder } from '../context/map'
import { TextWorld } from '../textworld'
import { TextProcessors } from '../text_processors'
import { ChannelRegistry } from '../context/channels'
import { AnonymousCollector, ReaderInput, toReaderInput } from '../context/collector'
import { ProfileStore } from '../context/profiles'
import { v4 as uuidv4 } from 'uuid'

// ============================================================================
// Types
// ============================================================================

export interface ReaderConfig {
  stateDimension: number
  enableLearning: boolean
  enableMemory: boolean
  enableDiscrimination: boolean
  enableActionSelection: boolean
  seed?: number
}

export interface ReaderSnapshot {
  readerId: string
  timestamp: number
  stateVector: number[]
  uncertainty: number
  confidence: number
  pressure: number
  observationCount: number
  actionCount: number
  currentPassageId: string | null
  visitedPassages: string[]
  choiceHistoryLength: number
  memoryStats: ReturnType<ReaderMemory['getStats']>
  learningStats: ReturnType<LearningEngine['getStats']>
  discriminationStats: ReturnType<Discriminator['getStats']>
}

// ============================================================================
// Reader Core
// ============================================================================

export class ReaderCore {
  private config: ReaderConfig
  private stateManager: ReaderStateManager
  private learningEngine: LearningEngine
  private uncertaintyEstimator: UncertaintyEstimator
  private memory: ReaderMemory
  private discriminator: Discriminator
  private actionSelector: ActionSelector | null = null
  
  // Dependencies (set via setters)
  private textWorld: TextWorld | null = null
  private textProcessors: TextProcessors | null = null
  private channelRegistry: ChannelRegistry | null = null
  private collector: AnonymousCollector | null = null
  private profileStore: ProfileStore | null = null
  private worldMap: WorldMapBuilder | null = null

  // Current context
  private currentPassageId: string | null = null
  private currentObservation: ReaderInput | null = null
  private visitedPassages: Set<string> = new Set()
  /** The different places it was at last, latest first (the present one included). */
  private recentPlaces: string[] = []
  private sessionStartTime: number = Date.now()

  constructor(config: Partial<ReaderConfig> = {}) {
    this.config = {
      // The default channel bundle is ~80 dimensions (structure 10, surface 17,
      // lexical 17, temporal 18, relations 11, provenance 7). The state must
      // not truncate the content channels away: an early 32-dim state only saw
      // the first channel. 96 keeps every current sensor visible.
      stateDimension: 96,
      enableLearning: true,
      enableMemory: true,
      enableDiscrimination: true,
      enableActionSelection: true,
      ...config
    }

    this.stateManager = new ReaderStateManager(this.config.stateDimension, this.config.seed)
    this.learningEngine = new LearningEngine(this.stateManager, this.config.seed)
    this.uncertaintyEstimator = new UncertaintyEstimator(this.stateManager)
    this.memory = new ReaderMemory()
    this.discriminator = new Discriminator(this.stateManager)
  }

  // ---------------------------------------------------------------------------
  // Dependency Injection
  // ---------------------------------------------------------------------------

  setTextWorld(world: TextWorld): void { this.textWorld = world }
  setTextProcessors(processors: TextProcessors): void { this.textProcessors = processors }
  setChannelRegistry(registry: ChannelRegistry): void { this.channelRegistry = registry }
  setCollector(collector: AnonymousCollector): void { this.collector = collector }
  setProfileStore(store: ProfileStore): void { this.profileStore = store }
  setWorldMap(map: WorldMapBuilder): void { 
    this.worldMap = map
    if (this.config.enableActionSelection && map) {
      this.actionSelector = new ActionSelector(this.stateManager, map)
    }
  }

  // ---------------------------------------------------------------------------
  // Main Perception Loop
  // ---------------------------------------------------------------------------

  perceive(passageId: string): ReaderInput | null {
    if (!this.textWorld || !this.textProcessors || !this.channelRegistry || !this.collector) {
      throw new Error('Dependencies not set: TextWorld, TextProcessors, ChannelRegistry, Collector required')
    }

    // 1. Get observation from TextWorld
    const twObservation = this.textWorld.observe(passageId)
    if (!twObservation) return null

    // 2. Process through sensor processors
    const sensorBundle = this.textProcessors.process(twObservation)

    // 3. Channel separation
    const readerObservation = this.channelRegistry.processBundle(sensorBundle)

    // 4. Anonymization
    const groundTruth = {
      passageText: twObservation.passage.text,
      documentTitle: twObservation.documentContext.documentTitle,
      positionInDocument: twObservation.documentContext.positionInDocument
    }
    // The observer mapping stays on the collector side; the Reader receives
    // only anonymous channel vectors.
    const anonymousObservation = toReaderInput(this.collector.anonymize(readerObservation, groundTruth))

    // 5. Update internal state
    this.stateManager.perceive(anonymousObservation.combinedVector)
    this.uncertaintyEstimator.recordObservation(anonymousObservation.combinedVector)
    
    const predictionError = this.stateManager.computePredictionError(anonymousObservation.combinedVector)
    // Perception is not an action: it updates state through perceive() above.
    // Only actual choices increment actionCount (via ActionSelector.recordOutcome).
    this.uncertaintyEstimator.recordPredictionError(predictionError)

    // 6. Learning
    if (this.config.enableLearning) {
      this.learningEngine.recordPerception(anonymousObservation.combinedVector)
      this.learningEngine.learnFromObservation(anonymousObservation.combinedVector)
    }

    // 7. Memory
    if (this.config.enableMemory) {
      this.memory.startVisit(passageId, anonymousObservation.observationId, 
        this.stateManager.getStateVector(), this.stateManager.getUncertainty())
    }

    // 8. Profile store
    if (this.profileStore) {
      const profile = this.profileStore.getProfileByPassage(passageId)
      if (profile) {
        this.profileStore.updateVisit(profile.profileId)
      } else {
        this.profileStore.addProfile({
          passageId,
          timestamp: Date.now(),
          sensorBundle,
          anonymousObservation,
          visitCount: 1,
          lastVisitTime: Date.now(),
          metadata: {}
        })
      }
    }

    // 9. World map: current node plus structurally known neighbours.
    // Structural adjacency is an explicit world fact; it does not reveal the
    // neighbours' content or their sensed position.
    if (this.worldMap) {
      const node = this.worldMap.ensureNode(passageId, '', anonymousObservation)
      this.worldMap.updatePositionsFromObservation(node.nodeId, anonymousObservation)

      const neighbors = [
        twObservation.structuralNeighbors.previous,
        twObservation.structuralNeighbors.next,
        twObservation.structuralNeighbors.parent,
        ...twObservation.structuralNeighbors.children
      ].filter((p): p is NonNullable<typeof p> => !!p)

      for (const neighbor of neighbors) {
        const neighborNode = this.worldMap.ensureStructuralNode(neighbor.passageId, node.position)
        this.worldMap.ensureEdge(node.nodeId, neighborNode.nodeId, ['structural'], 1.0)
      }

      // Links to other documents are world facts too: the place offers them
      // like hyperlinks, without revealing what lies at the other end.
      for (const rel of twObservation.relations) {
        if (rel.type !== 'reference' || rel.sourceId !== passageId) continue
        const targetNode = this.worldMap.ensureStructuralNode(rel.targetId, node.position)
        this.worldMap.ensureEdge(node.nodeId, targetNode.nodeId, ['reference'], rel.confidence)
      }
    }

    // Update context
    this.currentPassageId = passageId
    this.currentObservation = anonymousObservation
    this.visitedPassages.add(passageId)
    this.recentPlaces = [passageId, ...this.recentPlaces.filter(p => p !== passageId)].slice(0, RETURN_PLACES + 1)

    return anonymousObservation
  }

  completeVisit(actionTaken?: string, outcome?: 'success' | 'failure' | 'ambiguous'): void {
    if (!this.currentPassageId || !this.currentObservation) return

    if (this.config.enableMemory) {
      this.memory.endVisit(
        this.currentPassageId,
        this.currentObservation.observationId,
        this.stateManager.getStateVector(),
        this.stateManager.getUncertainty(),
        actionTaken,
        outcome
      )
    }
  }

  // ---------------------------------------------------------------------------
  // Discrimination (Experimental)
  // ---------------------------------------------------------------------------

  discriminate(
    type: 'same_different' | 'odd_one_out' | 'matching' | 'categorization',
    referencePassageId: string,
    targetPassageIds: string[],
    correctIndex: number
  ): ReturnType<Discriminator['runTrial']> | null {
    if (!this.config.enableDiscrimination) return null
    if (!this.textWorld || !this.textProcessors || !this.channelRegistry || !this.collector) return null

    // Get observations for all passages
    const getObs = (pid: string) => {
      const twObs = this.textWorld!.observe(pid)
      if (!twObs) return null
      const bundle = this.textProcessors!.process(twObs)
      const readerObs = this.channelRegistry!.processBundle(bundle)
      const gt = { passageText: twObs.passage.text, documentTitle: twObs.documentContext.documentTitle, positionInDocument: twObs.documentContext.positionInDocument }
      return toReaderInput(this.collector!.anonymize(readerObs, gt))
    }

    const reference = getObs(referencePassageId)
    const targets = targetPassageIds.map(getObs).filter((o): o is ReaderInput => o !== null)
    
    if (!reference || targets.length === 0) return null

    return this.discriminator.runTrial(type, reference, targets, correctIndex)
  }

  // ---------------------------------------------------------------------------
  // Action Selection & Execution
  // ---------------------------------------------------------------------------

  chooseAction(): ActionChoice | null {
    if (!this.config.enableActionSelection || !this.actionSelector || !this.currentObservation || !this.currentPassageId) {
      return null
    }

    return this.actionSelector.selectAction(this.currentObservation, this.currentPassageId, this.visitedPassages, this.recentPlaces)
  }

  async executeAction(choice: ActionChoice): Promise<ActionOutcome> {
    // This would call the Hand protocol
    // For now, return a simulated outcome
    const outcome: ActionOutcome = {
      choiceId: choice.choiceId,
      timestamp: Date.now(),
      status: 'resolved',
      resolvedPassageId: choice.selectedOption.targetPassageId,
      sourceText: choice.selectedOption.targetPassageId ? 'Simulated source text...' : null,
      provenance: { simulated: true },
      technicalSuccess: !!choice.selectedOption.targetPassageId,
      readerSatisfaction: 0, // Would be computed from internal evaluation
      newObservation: null
    }

    // Record outcome
    this.actionSelector?.recordOutcome(outcome)
    
    // Complete visit with outcome
    this.completeVisit(choice.selectedOption.type, outcome.technicalSuccess ? 'success' : 'failure')

    // If resolved to new passage, perceive it
    if (outcome.resolvedPassageId && outcome.technicalSuccess) {
      const newObs = this.perceive(outcome.resolvedPassageId)
      if (newObs) {
        outcome.newObservation = newObs
      }
    }

    return outcome
  }

  /**
   * Record an externally executed outcome (Hand + Retriever already ran).
   * Used by the engine so that action execution stays outside the Reader.
   */
  recordActionOutcome(outcome: ActionOutcome): void {
    this.actionSelector?.recordOutcome(outcome)
    this.completeVisit(
      outcome.newObservation ? 'navigate' : 'observe',
      outcome.technicalSuccess ? 'success' : 'failure'
    )
  }

  // ---------------------------------------------------------------------------
  // Navigation Step (Perceive -> Choose -> Execute)
  // ---------------------------------------------------------------------------

  async navigationStep(): Promise<{ choice: ActionChoice | null; outcome: ActionOutcome | null }> {
    if (!this.currentPassageId) return { choice: null, outcome: null }

    const choice = this.chooseAction()
    if (!choice) return { choice: null, outcome: null }

    const outcome = await this.executeAction(choice)
    return { choice, outcome }
  }

  // ---------------------------------------------------------------------------
  // State Access
  // ---------------------------------------------------------------------------

  getStateManager(): ReaderStateManager { return this.stateManager }
  getLearningEngine(): LearningEngine { return this.learningEngine }
  getUncertaintyEstimator(): UncertaintyEstimator { return this.uncertaintyEstimator }
  getMemory(): ReaderMemory { return this.memory }
  getDiscriminator(): Discriminator { return this.discriminator }
  getActionSelector(): ActionSelector | null { return this.actionSelector }

  getCurrentPassageId(): string | null { return this.currentPassageId }
  getCurrentObservation(): ReaderInput | null { return this.currentObservation }
  getVisitedPassages(): string[] { return Array.from(this.visitedPassages) }
  getRecentPlaces(): string[] { return this.recentPlaces.slice() }

  // ---------------------------------------------------------------------------
  // Snapshot
  // ---------------------------------------------------------------------------

  getSnapshot(): ReaderSnapshot {
    const state = this.stateManager.getState()
    return {
      readerId: state.readerId,
      timestamp: Date.now(),
      stateVector: state.stateVector,
      uncertainty: state.uncertainty,
      confidence: state.confidence,
      pressure: state.pressure,
      observationCount: state.observationCount,
      actionCount: state.actionCount,
      currentPassageId: this.currentPassageId,
      visitedPassages: Array.from(this.visitedPassages),
      choiceHistoryLength: this.actionSelector?.getChoiceHistory().length || 0,
      memoryStats: this.memory.getStats(),
      learningStats: this.learningEngine.getStats(),
      discriminationStats: this.discriminator.getStats()
    }
  }

  // ---------------------------------------------------------------------------
  // Session Management
  // ---------------------------------------------------------------------------

  resetSession(seed?: number): void {
    this.stateManager.reset(seed)
    this.learningEngine.clear()
    this.uncertaintyEstimator = new UncertaintyEstimator(this.stateManager)
    this.memory.clear()
    this.discriminator.clear()
    if (this.actionSelector) {
      // Recreate action selector
      if (this.worldMap) {
        this.actionSelector = new ActionSelector(this.stateManager, this.worldMap)
      }
    }
    this.currentPassageId = null
    this.currentObservation = null
    this.visitedPassages.clear()
    this.recentPlaces = []
    this.sessionStartTime = Date.now()
  }

  // ---------------------------------------------------------------------------
  // Serialization
  // ---------------------------------------------------------------------------

  toJSON(): string {
    return JSON.stringify({
      config: this.config,
      stateManager: this.stateManager.toJSON(),
      learningEngine: this.learningEngine.toJSON(),
      memory: this.memory.toJSON(),
      discriminator: this.discriminator.toJSON(),
      actionSelector: this.actionSelector?.toJSON(),
      currentPassageId: this.currentPassageId,
      visitedPassages: Array.from(this.visitedPassages),
      recentPlaces: this.recentPlaces,
      sessionStartTime: this.sessionStartTime
    })
  }

  static fromJSON(json: string): ReaderCore {
    const data = JSON.parse(json)
    const reader = new ReaderCore(data.config)
    reader.stateManager = ReaderStateManager.fromJSON(data.stateManager, data.config.stateDimension)
    reader.learningEngine = LearningEngine.fromJSON(data.learningEngine, reader.stateManager)
    reader.memory = ReaderMemory.fromJSON(data.memory)
    reader.discriminator = Discriminator.fromJSON(data.discriminator, reader.stateManager)
    if (data.actionSelector && reader.worldMap) {
      reader.actionSelector = ActionSelector.fromJSON(data.actionSelector, reader.stateManager, reader.worldMap)
    }
    reader.currentPassageId = data.currentPassageId
    reader.visitedPassages = new Set(data.visitedPassages)
    reader.recentPlaces = data.recentPlaces ?? []
    reader.sessionStartTime = data.sessionStartTime
    return reader
  }
}