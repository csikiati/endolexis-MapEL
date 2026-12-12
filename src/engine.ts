/**
 * Endolexis Engine - Main orchestration class.
 * Integrates all modules into a working prototype.
 */

import { TextWorld } from './textworld'
import { TextProcessors } from './text_processors'
import { ChannelRegistry, createDefaultChannels } from './context/channels'
import { AnonymousCollector } from './context/collector'
import { ProfileStore } from './context/profiles'
import { WorldMapBuilder } from './context/map'
import { ReaderCore, ReaderConfig, ReaderSnapshot } from './reader/core'
import { ActionOutcome } from './reader/actions'
import { ReaderInput } from './context/collector'
import { HandExecutor, GuardContext } from './hands/protocol'
import { CoordinateResolver } from './hands/resolver'
import { Retriever } from './hands/retriever'
import { Renderer, MockLLMGenerator as MockRenderLLM } from './hands/renderer'
import { MouthAdapter, createMouthAdapter, MockLLMGenerator as MockMouthLLM } from './mouth/adapter'
import { SpeakerLoop, createSpeakerLoop } from './mouth/speaker'
import { GuardEvaluator, createGuardEvaluator } from './safety/guards'
import { AccessControlManager, createAccessControlManager } from './safety/permissions'
import { TraceRecorder, createTraceRecorder } from './observer/traces'
import { MetricsComputer, createMetricsComputer } from './observer/metrics'
import { LeakageDetector, createLeakageDetector } from './observer/leakage'
import { ReportGenerator, createReportGenerator } from './observer/reports'
import { PanelController, createPanelController, StatePanelData, TimelineEvent } from './visualization/panels'
import { selectProjection, normalizeDimension, unitDimension, VisualizationProjection } from './visualization/projection'
import { v4 as uuidv4 } from 'uuid'

// ============================================================================
// Types
// ============================================================================

export interface EngineConfig {
  reader: Partial<ReaderConfig>
  seed: number
  enableVisualization: boolean
  enableSpeech: boolean
  enableObserver: boolean
  visualizationContainer?: HTMLElement
}

export interface NavigationStepResult {
  choice: NonNullable<ReturnType<ReaderCore['chooseAction']>>
  outcome: ActionOutcome
  handResponse: ReturnType<HandExecutor['execute']>
  resolution: ReturnType<CoordinateResolver['resolve']>
  retrieval: ReturnType<Retriever['fetchWithProvenance']>
  render: Awaited<ReturnType<Renderer['render']>>
}

// ============================================================================
// Engine
// ============================================================================

export class EndolexisEngine {
  private config: EngineConfig
  
  // Core modules
  private textWorld: TextWorld
  private textProcessors: TextProcessors
  private channelRegistry: ChannelRegistry
  private collector: AnonymousCollector
  private profileStore: ProfileStore
  private worldMap: WorldMapBuilder
  private reader: ReaderCore
  private projection: VisualizationProjection | null = null  // per-session dimension ranking
  
  // Hand modules
  private handExecutor: HandExecutor
  private resolver: CoordinateResolver
  private retriever: Retriever
  private renderer: Renderer
  
  // Mouth modules (optional)
  private mouth: MouthAdapter | null = null
  private speaker: SpeakerLoop | null = null
  
  // Safety
  private guardEvaluator: GuardEvaluator
  private accessControl: AccessControlManager
  
  // Observer (optional)
  private traceRecorder: TraceRecorder | null = null
  private metricsComputer: MetricsComputer | null = null
  private leakageDetector: LeakageDetector | null = null
  private reportGenerator: ReportGenerator | null = null
  
  // Visualization (optional)
  private panelController: PanelController | null = null
  
  // Session state
  private sessionId: string | null = null
  private isRunning: boolean = false
  private stepCount: number = 0
  private stepInFlight: Promise<NavigationStepResult | null> | null = null

  constructor(config: Partial<EngineConfig> = {}) {
    this.config = {
      reader: {},
      seed: Date.now(),
      enableVisualization: true,
      enableSpeech: false,
      enableObserver: true,
      ...config
    }

    // Initialize core modules
    this.textWorld = new TextWorld()
    this.textProcessors = new TextProcessors()
    this.channelRegistry = new ChannelRegistry()
    createDefaultChannels(this.channelRegistry)
    this.collector = new AnonymousCollector(this.config.seed)
    this.profileStore = new ProfileStore()
    this.worldMap = new WorldMapBuilder(96, 0.01)
    this.reader = new ReaderCore({ ...this.config.reader, seed: this.config.seed })

    // Inject dependencies into reader
    this.reader.setTextWorld(this.textWorld)
    this.reader.setTextProcessors(this.textProcessors)
    this.reader.setChannelRegistry(this.channelRegistry)
    this.reader.setCollector(this.collector)
    this.reader.setProfileStore(this.profileStore)
    this.reader.setWorldMap(this.worldMap)

    // --- Per-session dimension projection ---
    // Gather observation vectors from enabled channels so we can rank
    // the six most informative dimensions for the landscape.
    const sampleVectors: number[][] = []
    const enabledChannels = this.channelRegistry.getEnabledChannels()
    for (const ch of enabledChannels) {
      const sample = this.channelRegistry.extractVector(
        { structure: { depth: 0, orderIndex: 0, totalSiblings: 0, hasParent: false, hasChildren: false, childCount: 0, positionInDocument: 0, isSectionStart: false, isSectionEnd: false, sectionLevel: 0 }, surface: { charLength: 10, tokenCount: 50, wordCount: 30, sentenceCount: 5, avgSentenceLength: 5, avgWordLength: 4, tokenRhythmEntropy: 0.1, punctuationDensity: 0.05, hasQuestionMark: 0, hasExclamationMark: 0, hasEllipsis: 0, hasQuotes: 0, wordRepetitionRate: 0.01, charRepetitionRate: 0.005, uppercaseRatio: 0.1, titleCaseWords: 2, allCapsWords: 0 }, lexical: { uniqueWordCount: 100, typeTokenRatio: 0.5, hapaxLegomenaRatio: 0.1, charBigramEntropy: 0.1, charTrigramEntropy: 0.08, wordBigramEntropy: 0.1, brunetsIndex: 50, honoresStatistic: 10, nounLikeCount: 30, verbLikeCount: 25, adjectiveLikeCount: 20, functionWordRatio: 0.3, technicalTermDensity: 0.05, numberDensity: 0.01, dateLikePatterns: 2, urlLikePatterns: 0, localCooccurrenceEntropy: 0.05 }, temporal: { documentAge: 0, versionNumber: 0, sequenceIndex: 0, relativePosition: 0, changeMagnitude: 0, precedesEventCount: 0, followsEventCount: 0, isEventBoundary: 0, temporalExpressionCount: 0, hasExplicitDate: 0, hasRelativeTime: 0, hasDuration: 0, tenseDistribution: { past: 0, present: 0, future: 0, visitCount: 0, timeSinceLastVisit: 0 }, visitCount: 0, timeSinceLastVisit: 0 }, relations: { explicitRelationCount: 0, outgoingRelations: [], incomingRelations: [], hasExplicitReference: 0, referenceCount: 0, entityMentionCount: 0, uniqueEntities: [], localClusteringCoefficient: 0, avgConfidence: 0, minConfidence: 0, maxConfidence: 0 }, provenance: { isOriginal: 0, editingMarkers: 0, revisionNumber: 0, speakerConfidence: 0, hasPeerReview: 0, citationCount: 0, sourceReputation: 0 } }, ch.sensorFamilies)
      sampleVectors.push(sample)
    }
    const sampleSpans = enabledChannels.map(c => ({ channelId: c.channelId, start: 0, end: 0 }))
    const projection = selectProjection(sampleVectors, sampleSpans)
    this.projection = projection

    // Freeze normalization so every perception uses the same calibration.
    this.channelRegistry.freezeNormalization()

    // Cache the per-session projection in the world map builder.
    this.worldMap.setProjection(projection)

    // Seed the surface from the first passage's combined vector.
    const firstPassages = this.textWorld.getAllPassages().filter(p => p.level === 'paragraph')
    if (firstPassages.length > 0) {
      const firstObs = this.perceive(firstPassages[0].passageId)
      if (firstObs) {
        this.ensureSurfaceSamples(firstObs.combinedVector)
      }
    }

    // Hand modules
    this.handExecutor = new HandExecutor(this.textWorld)
    this.resolver = new CoordinateResolver(this.textWorld)
    this.retriever = new Retriever(this.textWorld)
    this.renderer = new Renderer()
    this.renderer.setLLMGenerator(new MockRenderLLM())

    // Safety
    this.guardEvaluator = createGuardEvaluator(this.textWorld)
    this.accessControl = createAccessControlManager()

    // Observer
    if (this.config.enableObserver) {
      this.traceRecorder = createTraceRecorder({ seed: this.config.seed }, this.config.seed)
      this.metricsComputer = createMetricsComputer(this.traceRecorder)
      this.leakageDetector = createLeakageDetector(this.traceRecorder, this.collector)
      this.reportGenerator = createReportGenerator(this.traceRecorder, this.metricsComputer, this.leakageDetector)
    }

    // Mouth/Speech
    if (this.config.enableSpeech) {
      this.mouth = createMouthAdapter(this.reader.getStateManager())
      this.mouth.setLLM(new MockMouthLLM())
      this.speaker = createSpeakerLoop(this.mouth, this.reader.getStateManager())
    }

    // Visualization
    if (this.config.enableVisualization && this.config.visualizationContainer) {
      this.panelController = createPanelController({
        container: this.config.visualizationContainer,
        onPassageSelect: (id) => this.handlePassageSelect(id),
        onActionSelect: (id) => this.handleActionSelect(id),
        onTimelineSelect: (event) => this.handleTimelineSelect(event),
        onResumeLive: () => this.updateVisualization()
      })
    }
  }

  // ---------------------------------------------------------------------------
  // World Population
  // ---------------------------------------------------------------------------

  addDocument(title: string, content: string, metadata: Record<string, unknown> = {}): void {
    this.textWorld.addDocument(title, content, metadata)
  }

  loadDocuments(docs: Array<{ title: string; content: string; metadata?: Record<string, unknown> }>): void {
    for (const doc of docs) {
      this.addDocument(doc.title, doc.content, doc.metadata || {})
    }
  }

  // ---------------------------------------------------------------------------
  // Surface samples
  // ---------------------------------------------------------------------------

  private surfaceSamples: SurfaceSample[] = []
  private surfaceSignature = ''

  private ensureSurfaceSamples(combinedVector: number[]): void {
    // Project the 96-dim combined vector into the six landscape dimensions.
    const x = normalizeDimension(this.projection, this.projection.x, combinedVector[this.projection.x])
    const z = normalizeDimension(this.projection, this.projection.z, combinedVector[this.projection.z])
    const height = normalizeDimension(this.projection, this.projection.height, combinedVector[this.projection.height])
    const value = normalizeDimension(this.projection, this.projection.value, combinedVector[this.projection.value])
    const hue = unitDimension(this.projection, this.projection.hue, combinedVector[this.projection.hue])
    const saturation = unitDimension(this.projection, this.projection.saturation, combinedVector[this.projection.saturation])

    this.surfaceSamples = [
      { x, z, height, value, hue, saturation }
    ]
    // Rebuild the terrain surface so the orb and objects appear on it.
    if (this.panelController?.landscapeViz) {
      this.panelController.landscapeViz.setSurfaceSamples(this.surfaceSamples)
    }
  }

  // ---------------------------------------------------------------------------
  // Session Management
  // ---------------------------------------------------------------------------

  startSession(): string {
    this.sessionId = `session_${uuidv4().slice(0, 8)}`
    this.stepCount = 0
    this.isRunning = true

    if (this.traceRecorder) {
      // The recorder owns the canonical session id; reports look it up by that id.
      const traceSessionId = this.traceRecorder.startSession(
        this.reader.getStateManager().getState().readerId,
        {
          seed: this.config.seed,
          enableSpeech: this.config.enableSpeech,
          enableVisualization: this.config.enableVisualization
        }
      )
      if (traceSessionId) this.sessionId = traceSessionId
    }

    // Start at first passage if available
    const passages = this.textWorld.getAllPassages().filter(p => p.level === 'paragraph')
    if (passages.length > 0) {
      this.perceive(passages[0].passageId)
    }

    return this.sessionId
  }

  endSession(): void {
    this.isRunning = false
    
    if (this.traceRecorder) {
      this.traceRecorder.endSession()
    }
    
    if (this.speaker) {
      this.speaker.endConversation()
    }

    // Leave any replay/preview banner and show the Reader's last live state.
    if (this.panelController) this.updateVisualization()
  }

  // ---------------------------------------------------------------------------
  // Main Perception
  // ---------------------------------------------------------------------------

  perceive(passageId: string): ReaderInput | null {
    const observation = this.reader.perceive(passageId)
    
    if (observation && this.traceRecorder) {
      this.traceRecorder.recordPerception(
        passageId,
        observation.combinedVector,
        this.reader.getStateManager().getUncertainty(),
        { passageId }
      )
    }

    // Timeline: perception is an event in the world/reader history. The replay
    // payload keeps the state at that moment so a timeline click can restore
    // the text, state vector and projected coordinate without re-running it.
    if (this.panelController && observation) {
      const passage = this.textWorld.getPassage(passageId)
      this.panelController.addTimelineEvent({
        timestamp: Date.now(),
        type: 'perception',
        label: `Érzékelés: ${passage ? passage.text.slice(0, 40) : passageId.slice(0, 12)}`,
        details: {
          channels: observation.anonymousChannels.length,
          dimensions: observation.combinedVector.length,
          uncertainty: this.reader.getStateManager().getUncertainty().toFixed(3)
        },
        passageId,
        replay: this.makeReplay(passageId)
      })
    }

    // Update visualization
    if (this.panelController && observation) {
      this.updateVisualization()
    }

    return observation
  }

  // ---------------------------------------------------------------------------
  // Navigation Step
  // ---------------------------------------------------------------------------

  /**
   * One navigation step. Concurrent calls share the same in-flight step:
   * rapid clicking must not interleave two action selections on one state.
   */
  async step(): Promise<NavigationStepResult | null> {
    if (this.stepInFlight) return this.stepInFlight

    const inFlight = this.performStep().finally(() => {
      this.stepInFlight = null
    })
    this.stepInFlight = inFlight
    return inFlight
  }

  private async performStep(): Promise<NavigationStepResult | null> {
    if (!this.isRunning) return null

    // 1. Reader chooses action
    const choice = this.reader.chooseAction()
    if (!choice) return null

    // 2. Trace action choice
    if (this.traceRecorder) {
      this.traceRecorder.recordActionChoice(
        choice.choiceId,
        choice.allOptions.length,
        choice.allOptions.findIndex(o => o.actionId === choice.selectedActionId),
        choice.scores,
        choice.entropy
      )
    }

    // 3. Add to timeline
    if (this.panelController) {
      this.panelController.addTimelineEvent({
        timestamp: Date.now(),
        type: 'action',
        label: `Választás: ${choice.selectedOption.label}`,
        details: { 
          actionType: choice.selectedOption.type,
          confidence: choice.confidence.toFixed(3),
          entropy: choice.entropy.toFixed(3)
        },
        replay: this.makeReplay()
      })
    }

    // 4. Hand executes
    const guardContext: GuardContext = {
      textWorld: this.textWorld,
      currentPassageId: this.reader.getCurrentPassageId(),
      visitedPassages: new Set(this.reader.getVisitedPassages()),
      sessionDuration: Date.now() - (this.traceRecorder?.getCurrentSession()?.startTime || Date.now()),
      actionCount: this.stepCount
    }

    const handResponse = this.handExecutor.execute(choice, guardContext)

    // 5. Trace execution
    if (this.traceRecorder) {
      this.traceRecorder.recordActionExecution(
        handResponse.requestId,
        handResponse.status,
        handResponse.resolvedAnchorId
      )
    }

    // 6. Resolve coordinate
    const resolution = this.resolver.resolve({
      requestId: handResponse.requestId,
      actionId: handResponse.selectedActionId,
      actionType: choice.selectedOption.type,
      targetAnchorId: handResponse.resolvedAnchorId,
      readerContext: {
        currentPassageId: this.reader.getCurrentPassageId(),
        visitedPassages: this.reader.getVisitedPassages(),
        pressure: choice.pressure,
        uncertainty: choice.uncertainty
      },
      timestamp: Date.now()
    })

    // 7. Retrieve source text
    const retrieval = handResponse.resolvedAnchorId
      ? this.retriever.fetchWithProvenance(handResponse.resolvedAnchorId, {
          requestId: handResponse.requestId,
          actionType: choice.selectedOption.type,
          readerState: choice.stateVector
        })
      : {
          retrievalId: `ret_${Date.now()}`,
          status: 'not_found' as const,
          passage: null,
          errorMessage: 'No anchor resolved',
          provenance: { requestId: handResponse.requestId, reason: 'no_anchor' }
        }

    // 8. Render
    const render = await this.renderer.render({
      requestId: `render_${Date.now()}`,
      passage: retrieval.passage,
      mode: 'verbatim',
      options: { includeMetadata: true, includeProvenance: true },
      timestamp: Date.now()
    })

    // 9. Record outcome
    const technicalSuccess = handResponse.status === 'resolved'
    const outcome: ActionOutcome = {
      choiceId: choice.choiceId,
      timestamp: Date.now(),
      status: handResponse.status,
      resolvedPassageId: handResponse.resolvedAnchorId,
      sourceText: retrieval.passage?.text || null,
      provenance: { handResponse, resolution, retrieval, render },
      technicalSuccess,
      readerSatisfaction: 0, // The Reader's own evaluation is a later research gate
      newObservation: null
    }

    // 10. Feedback to the Reader (learning) and then the next experience
    this.reader.recordActionOutcome(outcome)

    if (technicalSuccess && handResponse.resolvedAnchorId &&
        choice.selectedOption.type !== 'stop' && choice.selectedOption.type !== 'wait') {
      const newObservation = this.perceive(handResponse.resolvedAnchorId)
      if (newObservation) {
        outcome.newObservation = newObservation
      }
    }

    if (choice.selectedOption.type === 'stop') {
      this.isRunning = false
    }

    // 11. Trace outcome
    if (this.traceRecorder) {
      this.traceRecorder.recordOutcome(choice.choiceId, technicalSuccess, 0)
    }

    // 12. Timeline
    if (this.panelController) {
      this.panelController.addTimelineEvent({
        timestamp: Date.now(),
        type: 'outcome',
        label: `Kimenet: ${handResponse.status}`,
        details: { 
          resolved: handResponse.resolvedAnchorId,
          success: technicalSuccess,
          textLength: retrieval.passage?.text.length || 0
        },
        replay: this.makeReplay(handResponse.resolvedAnchorId || undefined)
      })
    }

    this.stepCount++

    // Update visualization
    if (this.panelController) {
      this.updateVisualization()
    }

    return { choice, outcome, handResponse, resolution, retrieval, render }
  }

  // ---------------------------------------------------------------------------
  // Auto-run
  // ---------------------------------------------------------------------------

  /**
   * Run the reader until the user stops the session.
   * Auto-roams freely; the Reader's own `stop` action is suppressed so only
   * the user's Stop Session ends it. The delayMs parameter is ignored – the
   * loop runs as fast as the Reader can choose actions.
   */
  async runUntilStopped(delayMs: number = 0): Promise<void> {
    while (this.isRunning) {
      // Suppress the Reader's own stop action during auto-roam so only the
      // user's Stop Session ends the loop.
      const originalChooseAction = this.reader.chooseAction.bind(this.reader)
      this.reader.chooseAction = (): any => {
        // Force 'continue' so the auto-roam never stops on Reader's stop
        return { selectedActionId: 'act_continue_000000', selectedOption: {
          actionId: 'act_continue_000000',
          type: 'continue',
          targetPassageId: null,
          label: 'Continue to next passage',
          features: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          metadata: { relationType: 'structural-next', confidence: 1.0, distance: 1, isVisited: false }
        } }
      }

      try {
        await this.step()
      } finally {
        // Restore the original chooseAction
        this.reader.chooseAction = originalChooseAction
      }

      if (delayMs > 0) {
        await new Promise(r => setTimeout(r, delayMs))
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Session Management
  // ---------------------------------------------------------------------------

  startSession(): string {

  // ---------------------------------------------------------------------------
  // Visualization Updates
  // ---------------------------------------------------------------------------

  private updateVisualization(): void {
    if (!this.panelController) return

    const snapshot = this.reader.getSnapshot()
    const currentObs = this.reader.getCurrentObservation()
    const currentPassageId = this.reader.getCurrentPassageId()
    const currentPassage = currentPassageId ? this.textWorld.getPassage(currentPassageId) ?? null : null

    // Current position from world map
    const currentNode = currentPassageId ? this.worldMap.getNodeByPassage(currentPassageId) : null
    const position = currentNode
      ? this.projectPosition(currentNode.position)
      : { x: 0, y: 0, z: 0 }

    // Build the per-session projection if not yet done.
    if (!this.projection) {
      const sampleVectors: number[][] = []
      const enabledChannels = this.channelRegistry.getEnabledChannels()
      for (const ch of enabledChannels) {
        const sample = this.channelRegistry.extractVector(
          { structure: { depth: 0, orderIndex: 0, totalSiblings: 0, hasParent: false, hasChildren: false, childCount: 0, positionInDocument: 0, isSectionStart: false, isSectionEnd: false, sectionLevel: 0 }, surface: { charLength: 10, tokenCount: 50, wordCount: 30, sentenceCount: 5, avgSentenceLength: 5, avgWordLength: 4, tokenRhythmEntropy: 0.1, punctuationDensity: 0.05, hasQuestionMark: 0, hasExclamationMark: 0, hasEllipsis: 0, hasQuotes: 0, wordRepetitionRate: 0.01, charRepetitionRate: 0.005, uppercaseRatio: 0.1, titleCaseWords: 2, allCapsWords: 0 }, lexical: { uniqueWordCount: 100, typeTokenRatio: 0.5, hapaxLegomenaRatio: 0.1, charBigramEntropy: 0.1, charTrigramEntropy: 0.08, wordBigramEntropy: 0.1, brunetsIndex: 50, honoresStatistic: 10, nounLikeCount: 30, verbLikeCount: 25, adjectiveLikeCount: 20, functionWordRatio: 0.3, technicalTermDensity: 0.05, numberDensity: 0.01, dateLikePatterns: 2, urlLikePatterns: 0, localCooccurrenceEntropy: 0.05 }, temporal: { documentAge: 0, versionNumber: 0, sequenceIndex: 0, relativePosition: 0, changeMagnitude: 0, precedesEventCount: 0, followsEventCount: 0, isEventBoundary: 0, temporalExpressionCount: 0, hasExplicitDate: 0, hasRelativeTime: 0, hasDuration: 0, tenseDistribution: { past: 0, present: 0, future: 0, visitCount: 0, timeSinceLastVisit: 0 }, visitCount: 0, timeSinceLastVisit: 0 }, relations: { explicitRelationCount: 0, outgoingRelations: [], incomingRelations: [], hasExplicitReference: 0, referenceCount: 0, entityMentionCount: 0, uniqueEntities: [], localClusteringCoefficient: 0, avgConfidence: 0, minConfidence: 0, maxConfidence: 0 }, provenance: { isOriginal: 0, editingMarkers: 0, revisionNumber: 0, speakerConfidence: 0, hasPeerReview: 0, citationCount: 0, sourceReputation: 0 } }, ch.sensorFamilies)
        sampleVectors.push(sample)
      }
      const sampleSpans = enabledChannels.map(c => ({ channelId: c.channelId, start: 0, end: 0 }))
      const projection = selectProjection(sampleVectors, sampleSpans)
      this.projection = projection
      this.channelRegistry.freezeNormalization()
      this.worldMap.setProjection(projection)
    }

    // Pass projection legend to the state panel.
    const projectionLegend = this.projection
      ? {
          x: this.projection.labels.x,
          z: this.projection.labels.z,
          height: this.projection.labels.height,
          value: this.projection.labels.value,
          hue: this.projection.labels.hue,
          saturation: this.projection.labels.saturation,
          scale: this.projection.scale,
          heightScale: this.projection.heightScale
        }
      : undefined

    this.panelController.updateStatePanel({
      snapshot,
      currentObservation: currentObs,
      currentPassage,
      readerPosition: position,
      projection: projectionLegend,
      dimensionsUsed: undefined
    })

    // Update landscape. All structurally known places are drawn; unvisited
    // ones stay dim (the "unexplored" part of the landscape).
    if (this.panelController.getLandscapeViz()) {
      const visited = new Set(this.reader.getVisitedPassages())
      const textObjects = this.worldMap.getMap().nodes.size > 0
        ? Array.from(this.worldMap.getMap().nodes.values()).map(node => ({
            passageId: node.passageId,
            position: this.projectPosition(node.position),
            visited: visited.has(node.passageId),
            current: node.passageId === currentPassageId
          }))
        : []

      this.panelController.updateLandscape({
        readerPosition: position,
        textObjects
      })
    }
  }

  /**
   * Project a multi-dimensional observation vector onto the per-session
   * visualization projection (X, Z, height, value, hue, saturation).
   * All remaining dimensions are flattened out.
   */
  projectPosition(p: number[]): { x: number; y: number; z: number } {
    if (!this.projection) return { x: 0, y: 0, z: 0 }

    const normalize = (index: number, raw: number) => {
      const range = this.projection.ranges[index] ?? DEFAULT_RANGE
      const unit = (raw - range.center) / range.halfRange
      return Math.max(-1, Math.min(1, unit))
    }

    const scale = this.projection.scale ?? 14
    const heightScale = this.projection.heightScale ?? 12

    return {
      x: normalize(this.projection.x, p[this.projection.x] || 0) * scale,
      y: normalize(this.projection.height, p[this.projection.height] || 0) * heightScale + 2,
      z: normalize(this.projection.z, p[this.projection.z] || 0) * scale
    }
  }

  /** State snapshot attached to a timeline event for later replay. */
  private makeReplay(passageId?: string): TimelineEvent['replay'] {
    const snapshot = this.reader.getSnapshot()
    const pid = passageId || this.reader.getCurrentPassageId() || undefined
    const node = pid ? this.worldMap.getNodeByPassage(pid) : null

    return {
      stateVector: [...snapshot.stateVector],
      uncertainty: snapshot.uncertainty,
      pressure: snapshot.pressure,
      observationCount: snapshot.observationCount,
      actionCount: snapshot.actionCount,
      visitedCount: snapshot.visitedPassages.length,
      memoryStrength: snapshot.memoryStats.strongestMemory?.strength ?? 0,
      position: node ? this.projectPosition(node.position) : { x: 0, y: 0, z: 0 },
      passageId: pid
    }
  }

  private replaySnapshot(event: TimelineEvent): ReaderSnapshot | null {
    const replay = event.replay
    if (!replay) return null

    const current = this.reader.getSnapshot()
    return {
      ...current,
      stateVector: [...replay.stateVector],
      uncertainty: replay.uncertainty,
      confidence: 1 - replay.uncertainty,
      pressure: replay.pressure,
      observationCount: replay.observationCount,
      actionCount: replay.actionCount,
      currentPassageId: replay.passageId ?? null,
      visitedPassages: current.visitedPassages.slice(0, replay.visitedCount),
      memoryStats: {
        ...current.memoryStats,
        strongestMemory: current.memoryStats.strongestMemory
          ? { ...current.memoryStats.strongestMemory, strength: replay.memoryStrength }
          : null
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Event Handlers
  // ---------------------------------------------------------------------------

  /**
   * A text object on the landscape is an Observer-side preview: it shows the
   * source passage but does not feed the Reader. Only the Reader's own action
   * loop is allowed to change its state.
   */
  private handlePassageSelect(passageId: string): void {
    const passage = this.textWorld.getPassage(passageId)
    if (!passage || !this.panelController) return

    const node = this.worldMap.getNodeByPassage(passageId)
    const position = node
      ? this.projectPosition(node.position)
      : this.reader.getCurrentPassageId()
        ? this.projectPosition(
            this.worldMap.getNodeByPassage(this.reader.getCurrentPassageId()!)?.position ?? [0, 0, 0]
          )
        : undefined

    this.panelController.updateStatePanel({
      snapshot: this.reader.getSnapshot(),
      currentObservation: null,
      currentPassage: passage,
      readerPosition: position,
      dimensionsUsed: { x: 0, height: 2, color: 3, scale: 12, heightOffset: EndolexisEngine.HEIGHT_OFFSET, heightScale: 4.8 },
      notice: {
        kind: 'preview',
        text: 'Kiválasztott szöveg előnézete – az Olvasó állapota nem változott.'
      }
    })
  }

  /** Restore the historical text, state and coordinate of a timeline event. */
  private handleTimelineSelect(event: TimelineEvent): void {
    if (!event.replay || !this.panelController) return

    const snapshot = this.replaySnapshot(event)
    if (!snapshot) return

    const passage = event.replay.passageId
      ? this.textWorld.getPassage(event.replay.passageId) ?? null
      : null

    this.panelController.updateStatePanel({
      snapshot,
      currentObservation: null,
      currentPassage: passage,
      readerPosition: event.replay.position,
      dimensionsUsed: { x: 0, height: 2, color: 3, scale: 12, heightOffset: EndolexisEngine.HEIGHT_OFFSET, heightScale: 4.8 },
      notice: {
        kind: 'replay',
        text: `Visszajátszás: ${new Date(event.timestamp).toLocaleTimeString()} – az akkori szöveg, állapot és koordináta.`
      }
    })
  }

  private handleActionSelect(actionId: string): void {
    // Manual action selection would go here
  }

  // ---------------------------------------------------------------------------
  // Speech (Optional)
  // ---------------------------------------------------------------------------

  async speakTurn(): Promise<void> {
    if (!this.speaker) return
    await this.speaker.takeTurn()
  }

  // ---------------------------------------------------------------------------
  // Observer Reports
  // ---------------------------------------------------------------------------

  async generateSessionReport(): Promise<string | null> {
    if (!this.traceRecorder || !this.reportGenerator || !this.sessionId) return null
    const report = await this.reportGenerator.generateSessionReport(this.sessionId)
    return this.reportGenerator.formatSessionReport(report)
  }

  async generateExperimentReport(experimentId: string, sessionIds: string[]): Promise<string | null> {
    if (!this.reportGenerator) return null
    const report = await this.reportGenerator.generateExperimentReport(experimentId, sessionIds, experimentId)
    return this.reportGenerator.formatExperimentReport(report)
  }

  // ---------------------------------------------------------------------------
  // Leakage Tests
  // ---------------------------------------------------------------------------

  async runLeakageTests(): Promise<void> {
    if (!this.leakageDetector || !this.sessionId) return
    await this.leakageDetector.runFullLeakageSuite(this.sessionId)
  }

  // ---------------------------------------------------------------------------
  // Accessors
  // ---------------------------------------------------------------------------

  getTextWorld(): TextWorld { return this.textWorld }
  getReader(): ReaderCore { return this.reader }
  getHandExecutor(): HandExecutor { return this.handExecutor }
  getResolver(): CoordinateResolver { return this.resolver }
  getRetriever(): Retriever { return this.retriever }
  getRenderer(): Renderer { return this.renderer }
  getTraceRecorder(): TraceRecorder | null { return this.traceRecorder }
  getPanelController(): PanelController | null { return this.panelController }

  isSessionActive(): boolean { return this.isRunning }
  getSessionId(): string | null { return this.sessionId }
  getStepCount(): number { return this.stepCount }

  // ---------------------------------------------------------------------------
  // Cleanup
  // ---------------------------------------------------------------------------

  dispose(): void {
    this.endSession()
    this.panelController?.dispose()
    this.renderer = new Renderer() // Reset
  }
}

// ============================================================================
// Factory
// ============================================================================

export function createEngine(config: Partial<EngineConfig> = {}): EndolexisEngine {
  return new EndolexisEngine(config)
}