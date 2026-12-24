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
import { ActionOutcome, ActionChoice, ActionOption } from './reader/actions'
import { OlvasoBody, ACTS, BODY, BodyPolicy, BodySnapshot, PlacePolicy, SleepReport, StayRecord, softmax } from './body/olvaso'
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
import type { SurfaceSample } from './visualization/terrain'
import type { CrystalFrame, CrystalNode, CrystalLink } from './visualization/crystal'
import { fitPca, projectPca, PcaBasis } from './visualization/pca'
import { PathRecorder, PathModel } from './observer/path'
import { lifeStory, understanding, snippetOf, PlaceInfo, LifeStory, Understanding } from './observer/lifestory'
import { selectProjection, normalizeDimension, unitDimension, VisualizationProjection } from './visualization/projection'
import { v4 as uuidv4 } from 'uuid'

/**
 * Neutral passage signals used only to calibrate the per-session projection
 * before any real passage has been perceived.
 */
const NEUTRAL_SIGNALS = { structure: { depth: 0, orderIndex: 0, totalSiblings: 0, hasParent: false, hasChildren: false, childCount: 0, positionInDocument: 0, isSectionStart: false, isSectionEnd: false, sectionLevel: 0 }, surface: { charLength: 10, tokenCount: 50, wordCount: 30, sentenceCount: 5, avgSentenceLength: 5, avgWordLength: 4, tokenRhythmEntropy: 0.1, punctuationDensity: 0.05, hasQuestionMark: 0, hasExclamationMark: 0, hasEllipsis: 0, hasQuotes: 0, wordRepetitionRate: 0.01, charRepetitionRate: 0.005, uppercaseRatio: 0.1, titleCaseWords: 2, allCapsWords: 0 }, lexical: { uniqueWordCount: 100, typeTokenRatio: 0.5, hapaxLegomenaRatio: 0.1, charBigramEntropy: 0.1, charTrigramEntropy: 0.08, wordBigramEntropy: 0.1, brunetsIndex: 50, honoresStatistic: 10, nounLikeCount: 30, verbLikeCount: 25, adjectiveLikeCount: 20, functionWordRatio: 0.3, technicalTermDensity: 0.05, numberDensity: 0.01, dateLikePatterns: 2, urlLikePatterns: 0, localCooccurrenceEntropy: 0.05 }, temporal: { documentAge: 0, versionNumber: 0, sequenceIndex: 0, relativePosition: 0, changeMagnitude: 0, precedesEventCount: 0, followsEventCount: 0, isEventBoundary: 0, temporalExpressionCount: 0, hasExplicitDate: 0, hasRelativeTime: 0, hasDuration: 0, tenseDistribution: { past: 0, present: 0, future: 0, visitCount: 0, timeSinceLastVisit: 0 }, visitCount: 0, timeSinceLastVisit: 0 }, relations: { explicitRelationCount: 0, outgoingRelations: [], incomingRelations: [], hasExplicitReference: 0, referenceCount: 0, entityMentionCount: 0, uniqueEntities: [], localClusteringCoefficient: 0, avgConfidence: 0, minConfidence: 0, maxConfidence: 0 }, provenance: { isOriginal: 0, editingMarkers: 0, revisionNumber: 0, speakerConfidence: 0, hasPeerReview: 0, citationCount: 0, sourceReputation: 0 } } as unknown as Parameters<ChannelRegistry['extractVector']>[0]

/** Fallback range for a dimension the projection has no range for. */
const DEFAULT_RANGE = { center: 0, halfRange: 1 }

// ============================================================================
// Types
// ============================================================================

export interface EngineConfig {
  reader: Partial<ReaderConfig>
  seed: number
  enableVisualization: boolean
  enableSpeech: boolean
  enableObserver: boolean
  /** Give Olvasó the endolexis body: it then chooses its own acts and sleeps instead of stopping. */
  enableBody: boolean
  /**
   * The controls: 'random' draws acts uniformly among those offered;
   * 'rest-matched' rests with probability `restShare` and draws only its moves
   * at random.
   */
  bodyPolicy: BodyPolicy
  /**
   * Who picks the place once the act is chosen: its memory of what places did
   * to how it feels, or one of the comparisons (see PlacePolicy). The two act
   * controls always leave the place to chance.
   */
  placePolicy: PlacePolicy
  /** For 'rest-matched': the share of moments to rest, taken from the Olvasó life it is compared with. */
  restShare?: number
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
  /** Vertical offset of the landscape, used by preview and replay notices. */
  static readonly HEIGHT_OFFSET = 22
  /** Above this many passages the crystal draws only known places plus sampled dust. */
  static readonly CRYSTAL_FULL_MAX = 3000
  static readonly CRYSTAL_DUST = 1200

  private config: EngineConfig
  
  // Core modules
  private textWorld: TextWorld
  private textProcessors: TextProcessors
  private channelRegistry: ChannelRegistry
  private collector: AnonymousCollector
  private profileStore: ProfileStore
  private worldMap: WorldMapBuilder
  private reader: ReaderCore
  private body: OlvasoBody | null = null
  private lastSleep: SleepReport | null = null
  /** Passage pairs Olvasó has walked between (sorted "a|b" keys). */
  private walked = new Set<string>()
  private sleptAt = 0
  /** Observer side: each passage's anonymous vector, and the crystal's axes. */
  private passageVectors = new Map<string, number[]>()
  private crystalBasis: PcaBasis | null = null
  /** Observer side: the path log, and each passage's place in reading order. */
  private path = new PathRecorder()
  private pathViewCache: PathModel | null = null
  private pathViewCacheAt = 0
  private textOrder = new Map<string, number>()
  private sleepCount = 0
  /** How long the observer sees a night (the body sleeps within one step). */
  static readonly NIGHT_MS = 2500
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
      enableBody: true,
      bodyPolicy: 'wanting',
      placePolicy: 'change',
      ...config
    }

    // Initialize core modules
    this.textWorld = new TextWorld({ linkDocuments: true })
    this.textProcessors = new TextProcessors()
    this.channelRegistry = new ChannelRegistry()
    createDefaultChannels(this.channelRegistry)
    this.collector = new AnonymousCollector(this.config.seed)
    this.profileStore = new ProfileStore()
    this.worldMap = new WorldMapBuilder(96, 0.01)
    this.reader = new ReaderCore({ ...this.config.reader, seed: this.config.seed })
    if (this.config.enableBody) this.body = new OlvasoBody(this.config.seed, this.config.bodyPolicy, this.config.restShare, this.config.placePolicy)
    this.pickState = EndolexisEngine.pickStart(this.config.seed)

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
        NEUTRAL_SIGNALS, ch.sensorFamilies)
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
    // The 1000-act session cap was a stop for the goal-driven reader's loops.
    // With a body Olvasó rests and sleeps on its own and only Stop ends the
    // session, so the cap would silently refuse every act after 1000 steps.
    if (this.config.enableBody) this.handExecutor.removeGuard('guard_session_limit')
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

  /** The seed this life was started with. */
  getSeed(): number { return this.config.seed }

  /**
   * Start a new life with another seed: a fresh Reader, body and anonymous
   * senses, on the same loaded texts. Only between sessions. Two runs on the
   * same text with the same seed are the same life; a new seed gives another.
   */
  setSeed(seed: number): void {
    if (this.isRunning) throw new Error('setSeed: stop the session first')
    this.config.seed = seed
    this.collector = new AnonymousCollector(seed)
    this.profileStore = new ProfileStore()
    // The map of the world it walked is its experience too: a new life starts without it.
    this.worldMap = new WorldMapBuilder(96, 0.01)
    if (this.projection) this.worldMap.setProjection(this.projection)
    this.handExecutor = new HandExecutor(this.textWorld)
    if (this.config.enableBody) this.handExecutor.removeGuard('guard_session_limit')
    this.reader = new ReaderCore({ ...this.config.reader, seed })
    this.reader.setTextWorld(this.textWorld)
    this.reader.setTextProcessors(this.textProcessors)
    this.reader.setChannelRegistry(this.channelRegistry)
    this.reader.setCollector(this.collector)
    this.reader.setProfileStore(this.profileStore)
    this.reader.setWorldMap(this.worldMap)
    this.body = this.config.enableBody ? new OlvasoBody(seed, this.config.bodyPolicy, this.config.restShare, this.config.placePolicy) : null
    this.pickState = EndolexisEngine.pickStart(seed)
    if (this.traceRecorder && this.metricsComputer) {
      this.leakageDetector = createLeakageDetector(this.traceRecorder, this.collector)
      this.reportGenerator = createReportGenerator(this.traceRecorder, this.metricsComputer, this.leakageDetector)
    }
    if (this.mouth) {
      this.mouth = createMouthAdapter(this.reader.getStateManager())
      this.mouth.setLLM(new MockMouthLLM())
      this.speaker = createSpeakerLoop(this.mouth, this.reader.getStateManager())
    }
    this.lastSleep = null
    this.sleptAt = 0
    this.sleepCount = 0
    this.walked.clear()
    this.path.clear()
    this.pathViewCache = null
    this.stepCount = 0
    this.sessionId = null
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
    if (!this.projection) return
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
    const landscape = this.panelController?.getLandscapeViz()
    if (landscape) {
      landscape.setSurfaceSamples(this.surfaceSamples)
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

    // Calibrate the senses on the world as it is now, then freeze them
    this.calibrateSenses()

    // Start at first passage if available
    const passages = this.textWorld.getAllPassages().filter(p => p.level === 'paragraph')
    this.path.clear()
    this.pathViewCache = null
    this.walked.clear()
    if (passages.length > 0) {
      this.perceive(passages[0].passageId)
      if (this.body) this.recordPathPoint(this.body, 'start', this.body.snapshot().patternsBorn)
    }

    return this.sessionId
  }

  /**
   * Calibrate sensor normalization on every passage of the current world and
   * freeze it, then rebuild the visualization projection from the same
   * anonymous vectors the Reader will receive. Before this, normalization was
   * frozen in the constructor with no samples, so raw values reached the Reader.
   */
  private calibrateSenses(): void {
    const passages = this.textWorld.getAllPassages()
    const bundles = passages
      .map(p => this.textWorld.observe(p.passageId))
      .filter((o): o is NonNullable<typeof o> => !!o)
      .map(o => ({ o, bundle: this.textProcessors.process(o) }))
    if (!bundles.length) return

    this.channelRegistry.calibrateNormalization(bundles.map(b => b.bundle))

    const vectors = bundles.map(({ o, bundle }) =>
      this.collector.anonymize(this.channelRegistry.processBundle(bundle), {
        passageText: o.passage.text,
        documentTitle: o.documentContext.documentTitle,
        positionInDocument: o.documentContext.positionInDocument
      }).combinedVector)
    const first = this.collector.anonymize(this.channelRegistry.processBundle(bundles[0].bundle), {
      passageText: '', documentTitle: '', positionInDocument: 0
    })
    let start = 0
    const spans = first.anonymousChannels.map(ch => {
      const span = { channelId: ch.anonChannelId, start, end: start + ch.dimensionCount }
      start += ch.dimensionCount
      return span
    })
    this.passageVectors = new Map(bundles.map(({ o }, i) => [o.passage.passageId, vectors[i]]))
    this.crystalBasis = fitPca(vectors, 3)
    this.textOrder = new Map()
    for (const doc of this.textWorld.getAllDocuments()) {
      const ordered = this.textWorld.getPassagesByDocument(doc.documentId)
        .sort((a, b) => a.span[0] - b.span[0] || (a.level === 'paragraph' ? -1 : 1))
      for (const p of ordered) this.textOrder.set(p.passageId, this.textOrder.size)
    }
    this.projection = selectProjection(vectors, spans)
    this.worldMap.setProjection(this.projection)
    this.ensureSurfaceSamples(vectors[0])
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
    const fromPassageId = this.reader.getCurrentPassageId()

    // 1. Olvasó chooses: from its body's wanting when it has one, else the Reader's scoring
    const choice = this.body ? this.chooseWithBody(this.body) : this.reader.chooseAction()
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

    // 10a. Remember the way it walked (observer side, for the crystal's links)
    const toPassageId = this.reader.getCurrentPassageId()
    if (fromPassageId && toPassageId && fromPassageId !== toPassageId) {
      this.walked.add([fromPassageId, toPassageId].sort().join('|'))
      const a = this.worldMap.getNodeByPassage(fromPassageId), b = this.worldMap.getNodeByPassage(toPassageId)
      if (a && b) this.worldMap.recordTraversal(a.nodeId, b.nodeId)
    }

    // 10b. The body lives the moment that followed its act
    if (this.body) this.feedBody(this.body, choice, technicalSuccess)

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
   * Run until the user stops the session. With a body, Olvasó picks every act
   * itself and rests or sleeps when it wants to; nothing is overridden.
   * `delayMs` leaves the browser time to draw between steps.
   */
  async runUntilStopped(delayMs: number = 120): Promise<void> {
    let sinceYield = 0
    while (this.isRunning) {
      const nights = this.sleepCount
      const result = await this.step()
      if (!result && !this.body) break
      // No graphics: run as fast as it goes, yielding now and then so the page stays responsive.
      if (this.panelController && !this.panelController.isGraphicsOn()) {
        if (++sinceYield >= 25) {
          sinceYield = 0
          await new Promise(r => setTimeout(r, 0))
        }
        continue
      }
      // A night is lived inside one step; give the observer time to see it.
      const wait = this.sleepCount > nights && delayMs > 0 ? EndolexisEngine.NIGHT_MS : delayMs
      if (wait > 0) {
        await new Promise(r => setTimeout(r, wait))
        if (this.sleepCount > nights) this.updateVisualization()
      }
    }
  }

  // ---------------------------------------------------------------------------
  // The body
  // ---------------------------------------------------------------------------

  /** Build a choice from the act the body wants, among the options the world offers. */
  private chooseWithBody(body: OlvasoBody): ActionChoice | null {
    const selector = this.reader.getActionSelector()
    const observation = this.reader.getCurrentObservation()
    const passageId = this.reader.getCurrentPassageId()
    if (!selector || !observation || !passageId) return null

    const visited = new Set(this.reader.getVisitedPassages())
    const options = selector.generateOptions(observation, passageId, visited, this.reader.getRecentPlaces())
    const byAct: ActionOption[][] = ACTS.map(a =>
      a === 'rest' ? options.filter(o => o.type === 'wait') : options.filter(o => o.type === a))
    if (!byAct[0].length) {
      byAct[0].push({
        actionId: `act_wait_${uuidv4().slice(0, 6)}`, type: 'wait', targetPassageId: null,
        label: 'Rest', features: [], metadata: { relationType: 'wait', confidence: 1, distance: 0, isVisited: false }
      })
    }
    const act = body.choose(byAct.map(list => list.length > 0))
    const list = byAct[act]
    // Among the places this kind of act could lead to, the body picks by what they did to it (or chance does, for the controls).
    const option = list[body.choosePlace(list.map(o => o.targetPassageId), this.bodyPick())]
    const selected = { ...option, label: act === 0 ? 'Pihenés' : option.label }

    const scores = options.map(o => (o.actionId === option.actionId ? 1 : 0))
    const snapshot = this.reader.getSnapshot()
    return {
      choiceId: `choice_${uuidv4().slice(0, 8)}`,
      timestamp: Date.now(),
      selectedActionId: option.actionId,
      selectedOption: selected,
      allOptions: options.some(o => o.actionId === option.actionId) ? options : [...options, option],
      scores,
      normalizedScores: softmax(scores),
      entropy: 0,
      confidence: 1,
      stateVector: [...snapshot.stateVector],
      pressure: snapshot.pressure,
      uncertainty: snapshot.uncertainty
    }
  }

  private pickState = 0
  /**
   * The place-picking stream follows the seed. Offset so that seed 12345, the
   * page's old fixed seed, still replays the lives exported before seeds.
   */
  private static pickStart(seed: number): number { return (0x2545f491 ^ ((seed - 12345) >>> 0)) >>> 0 }
  /** A small deterministic picker, separate from the body's own random stream. */
  private bodyPick(): number {
    this.pickState = (Math.imul(this.pickState ^ (this.pickState >>> 15), 0x2c1b3c6d) + 0x6d2b79f5) >>> 0
    return this.pickState / 4294967296
  }

  /** Share of the current passage's map neighbours it has already been to. */
  private connectedness(passageId: string | null): number {
    if (!passageId) return 0
    const node = this.worldMap.getNodeByPassage(passageId)
    if (!node) return 0
    const visited = new Set(this.reader.getVisitedPassages())
    const edges = this.worldMap.getAllEdges(node.nodeId)
    if (!edges.length) return 0
    let seen = 0
    for (const e of edges) {
      const other = this.worldMap.getNode(e.sourceId === node.nodeId ? e.targetId : e.sourceId)
      if (other && visited.has(other.passageId)) seen++
    }
    return seen / edges.length
  }

  private recordPathPoint(body: OlvasoBody, act: string, patternsBefore: number): void {
    const pid = this.reader.getCurrentPassageId()
    if (!pid) return
    const snap = body.snapshot()
    const states = this.path.getStates()
    const last = states[states.length - 1]
    const passage = this.textWorld.getPassage(pid)
    const v = this.passageVectors.get(pid)
    this.path.record({
      readingTime: states.length,
      passageId: pid,
      documentIndex: Math.max(0, this.textWorld.getAllDocuments().findIndex(d => d.documentId === passage?.documentId)),
      textPosition: this.textOrder.get(pid) ?? -1,
      coords: this.crystalBasis && v ? projectPca(this.crystalBasis, v) : [0, 0, 0],
      reading: snap.reading,
      newPattern: snap.patternsBorn > patternsBefore,
      felt: snap.feltChannels,
      act: act === 'wait' ? 'rest' : act,
      moved: last ? last.passageId !== pid : false,
      slept: false,
      hidden: snap.hidden,
      distress: snap.distress,
      reward: snap.lastReward
    })
  }

  /** The path so far as STATE_POINTS, EVENTS, RELATIONS and its signature (observer only). */
  getPathModel(): PathModel { return this.path.build() }

  /**
   * The path for export: the model plus the text of every place visited, so a
   * reader can see where Olvasó went (with visit counts).
   */
  getPathExport(): PathModel & { places: Array<{ passageId: string; documentIndex: number; documentTitle: string; level: string; visits: number; text: string }> } {
    const model = this.path.build()
    const visits = new Map<string, number>()
    const docOf = new Map<string, number>()
    for (const s of model.states) {
      visits.set(s.passageId, (visits.get(s.passageId) ?? 0) + 1)
      docOf.set(s.passageId, s.documentIndex)
    }
    const titles = this.textWorld.getAllDocuments().map(d => d.title)
    const places = Array.from(visits.entries())
      .sort((a, b) => b[1] - a[1])
      .flatMap(([passageId, n]) => {
        const p = this.textWorld.getPassage(passageId)
        if (!p) return []
        const documentIndex = docOf.get(passageId) ?? -1
        return [{ passageId, documentIndex, documentTitle: titles[documentIndex] ?? '', level: p.level, visits: n, text: p.text }]
      })
    return { ...model, places }
  }

  private placeInfo(passageId: string): PlaceInfo | null {
    const p = this.textWorld.getPassage(passageId)
    if (!p) return null
    const docs = this.textWorld.getAllDocuments()
    const documentIndex = docs.findIndex(d => d.documentId === p.documentId)
    return { passageId, documentIndex, documentTitle: docs[documentIndex]?.title ?? '', snippet: snippetOf(p.text) }
  }

  /** Observer's reading of the life so far: its story and its understanding (never fed back). */
  getLifeView(): { story: LifeStory; understanding: Understanding } | null {
    const model = this.getPathModelForView()
    const body = this.getBodySnapshot()
    if (!model || !body) return null
    const docs = this.textWorld.getAllDocuments()
    const docIndex = new Map(docs.map((d, i) => [d.documentId, i]))
    const knownPerDocument = new Map<number, number>()
    for (const node of this.worldMap.getMap().nodes.values()) {
      const p = this.textWorld.getPassage(node.passageId)
      const i = p ? docIndex.get(p.documentId) : undefined
      if (i !== undefined) knownPerDocument.set(i, (knownPerDocument.get(i) ?? 0) + 1)
    }
    const place = (pid: string) => this.placeInfo(pid)
    return {
      story: lifeStory(model.states, model.signature, place, knownPerDocument, docs.map(d => d.title), body.sleeps),
      understanding: understanding(model.states, place, {
        patternsNow: body.patterns, patternsBorn: body.patternsBorn, merged: body.patternsMerged, forgotten: body.patternsForgotten
      })
    }
  }

  private feedBody(body: OlvasoBody, choice: ActionChoice, technicalSuccess: boolean): void {
    const type = choice.selectedOption.type
    const act = type === 'wait' ? 0 : Math.max(0, ACTS.indexOf(type as typeof ACTS[number]))
    const observation = this.reader.getCurrentObservation()
    if (!observation) return
    const moved = act > 0 && technicalSuccess
    const jump = act === 0 ? 0 : (type === 'explore' || type === 'return' ? 1 : 0.5)
    const x = body.sense(observation.combinedVector, moved ? 1 : 0, jump)
    const touch = { connected: this.connectedness(this.reader.getCurrentPassageId()), failed: act > 0 && !technicalSuccess }
    const before = body.snapshot().patternsBorn
    const { felt } = body.live(act, x, touch)
    const here = this.reader.getCurrentPassageId()
    if (here) body.beAt(here, felt)

    this.recordPathPoint(body, choice.selectedOption.type, before)

    if (body.shouldSleep()) {
      const report = body.sleep(x)
      this.path.markSleep()
      this.lastSleep = report
      this.sleptAt = Date.now()
      this.sleepCount++
      if (this.panelController) {
        this.panelController.addTimelineEvent({
          timestamp: Date.now(),
          type: 'outcome',
          label: 'Alvás és ébredés',
          details: {
            ticks: report?.ticks ?? BODY.SLEEP_TICKS,
            patterns: body.snapshot().patterns,
            dreamt: report ? new Set(report.dreamt).size : 0,
            told: report ? new Set(report.report).size : 0
          },
          replay: this.makeReplay()
        })
      }
    }
  }

  /** Observer view of the body (never fed back to Olvasó). */
  getBodySnapshot(): BodySnapshot | null { return this.body ? this.body.snapshot() : null }
  /** Observer only: record every finished stay from now on, and read the record. */
  recordStays(): void { if (this.body) this.body.keepStays = true }
  getStays(): StayRecord[] { return this.body?.getStays() ?? [] }
  getLastSleep(): SleepReport | null { return this.lastSleep }

  // ---------------------------------------------------------------------------
  // Visualization Updates
  // ---------------------------------------------------------------------------

  private updateVisualization(): void {
    if (!this.panelController) return
    if (!this.panelController.isGraphicsOn()) {
      this.panelController.showBackgroundProgress(`${this.stepCount.toLocaleString('hu-HU')} lépés · ${this.sleepCount} alvás`)
      return
    }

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
          NEUTRAL_SIGNALS, ch.sensorFamilies)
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
      body: this.getBodySnapshot()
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

    const frame = this.buildCrystalFrame(currentPassageId)
    const model = this.getPathModelForView()
    if (model) {
      const byId = new Map(model.states.map(s => [s.id, s]))
      frame.events = model.events.flatMap(e => {
        const s = byId.get(e.stateId)
        if (!s || s.coords.length < 3) return []
        const kind = typeof e.meta.kind === 'string' ? e.meta.kind : undefined
        return [{ id: e.id, type: e.type, kind, unit: { x: s.coords[0], y: s.coords[1], z: s.coords[2] }, age: 0 }]
      })
      this.panelController.updatePathStrip({
        points: model.states.map(s => ({ t: s.readingTime, pos: s.textPosition, doc: s.documentIndex, moved: s.moved, slept: s.slept })),
        total: this.textOrder.size,
        marks: model.events
          .filter(e => (e.type === 'return' && e.meta.kind === 'changed') || (e.type === 'threshold' && e.meta.space === 'text'))
          .map(e => ({ t: e.t, type: e.type }))
      })
    }
    this.panelController.updateCrystal(frame)
  }

  /**
   * The path model for the screen, rebuilt at most every few steps on long
   * runs so drawing stays cheap. Export always builds it fresh.
   */
  private getPathModelForView(): PathModel | null {
    const n = this.path.getStates().length
    if (n === 0) return null
    const every = n < 200 ? 1 : n < 1000 ? 5 : 20
    // The model shares the recorder's live states array, so its length can't
    // tell how old the cache is: keep the length it was built at.
    if (!this.pathViewCache || n - this.pathViewCacheAt >= every || n < this.pathViewCacheAt) {
      this.pathViewCache = this.path.build()
      this.pathViewCacheAt = n
    }
    return this.pathViewCache
  }

  /**
   * The crystal: every known place in the unit cube of the first three
   * projected dimensions, the links the map knows, and the way it walked.
   */
  private buildCrystalFrame(currentPassageId: string | null): CrystalFrame {
    const basis = this.crystalBasis
    const unitOf = (passageId: string) => {
      const v = this.passageVectors.get(passageId)
      if (!basis || !v) return { x: 0, y: 0, z: 0 }
      const [x, y, z] = projectPca(basis, v)
      return { x, y, z }
    }
    const docs = this.textWorld.getAllDocuments().map(d => d.documentId)
    const visited = new Set(this.reader.getVisitedPassages())
    const map = this.worldMap.getMap()
    const known = new Set(Array.from(map.nodes.values()).map(n => n.passageId))
    // The observer sees the whole world: places not yet on Olvasó's map are dust.
    // A book has tens of thousands of passages; then only what Olvasó knows is
    // drawn, plus an even sample of paragraphs as dust to show the world's shape.
    let ids = Array.from(this.passageVectors.keys())
    if (ids.length > EndolexisEngine.CRYSTAL_FULL_MAX) {
      const paragraphs = ids.filter(id => this.textWorld.getPassage(id)?.level === 'paragraph')
      const every = Math.max(1, Math.ceil(paragraphs.length / EndolexisEngine.CRYSTAL_DUST))
      const keep = new Set(paragraphs.filter((_, i) => i % every === 0))
      ids = ids.filter(id => keep.has(id) || known.has(id) || visited.has(id) || id === currentPassageId)
    }
    const nodes: CrystalNode[] = ids.map(passageId => {
      const passage = this.textWorld.getPassage(passageId)
      return {
        passageId,
        unit: unitOf(passageId),
        visited: visited.has(passageId),
        known: known.has(passageId),
        current: passageId === currentPassageId,
        group: Math.max(0, docs.indexOf(passage?.documentId ?? '')),
        level: passage?.level ?? 'paragraph'
      }
    })
    const links: CrystalLink[] = []
    for (const edge of map.edges.values()) {
      const a = map.nodes.get(edge.sourceId), b = map.nodes.get(edge.targetId)
      if (!a || !b) continue
      links.push({
        a: a.passageId,
        b: b.passageId,
        kind: edge.relationTypes.includes('reference') ? 'reference' : 'structural',
        walked: this.walked.has([a.passageId, b.passageId].sort().join('|'))
      })
    }
    const body = this.getBodySnapshot()
    return {
      reader: currentPassageId ? unitOf(currentPassageId) : null,
      nodes,
      links,
      asleep: body?.mode === 'asleep' || Date.now() - this.sleptAt < EndolexisEngine.NIGHT_MS,
      distress: body?.distress ?? 0,
      groups: this.textWorld.getAllDocuments().map(d => d.title)
    }
  }

  /**
   * Project a multi-dimensional observation vector onto the per-session
   * visualization projection (X, Z, height, value, hue, saturation).
   * All remaining dimensions are flattened out.
   */
  projectPosition(p: number[]): { x: number; y: number; z: number } {
    const projection = this.projection
    if (!projection) return { x: 0, y: 0, z: 0 }

    const normalize = (index: number, raw: number) => {
      const range = projection.ranges[index] ?? DEFAULT_RANGE
      const unit = (raw - range.center) / range.halfRange
      return Math.max(-1, Math.min(1, unit))
    }

    const scale = projection.scale ?? 14
    const heightScale = projection.heightScale ?? 12

    return {
      x: normalize(projection.x, p[projection.x] || 0) * scale,
      y: normalize(projection.height, p[projection.height] || 0) * heightScale + 2,
      z: normalize(projection.z, p[projection.z] || 0) * scale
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