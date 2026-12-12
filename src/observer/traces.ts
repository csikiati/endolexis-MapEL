/**
 * Observer Traces - Comprehensive logging for experimental reproducibility.
 * Separates Observer (developer) view from Reader view.
 */

import { v4 as uuidv4 } from 'uuid'

// ============================================================================
// Types
// ============================================================================

export interface TraceEvent {
  eventId: string
  timestamp: number
  sessionId: string
  readerId: string
  type: TraceEventType
  // Core data (available to both Reader and Observer)
  publicData: Record<string, unknown>
  // Observer-only data (ground truth, labels, internal state)
  privateData: Record<string, unknown>
  // Metadata
  metadata: TraceMetadata
}

export type TraceEventType = 
  | 'session_start'
  | 'session_end'
  | 'perception'
  | 'action_choice'
  | 'action_execution'
  | 'outcome'
  | 'learning_update'
  | 'discrimination_trial'
  | 'speech_offer'
  | 'speech_evaluation'
  | 'speech_utterance'
  | 'error'
  | 'custom'

export interface TraceMetadata {
  seed: number
  version: string
  gitCommit?: string
  configHash: string
  // Reproducibility
  rngState?: number
  // Privacy
  piiFiltered: boolean
}

export interface SessionTrace {
  sessionId: string
  readerId: string
  startTime: number
  endTime: number | null
  events: TraceEvent[]
  config: Record<string, unknown>
  summary: SessionSummary
}

export interface SessionSummary {
  totalEvents: number
  perceptionCount: number
  actionCount: number
  discriminationTrials: number
  speechTurns: number
  errors: number
  avgUncertainty: number
  finalStateVector: number[]
}

// ============================================================================
// Trace Recorder
// ============================================================================

export class TraceRecorder {
  private currentSession: SessionTrace | null = null
  private sessions: Map<string, SessionTrace> = new Map()
  private configHash: string
  private seed: number
  private version: string

  constructor(config: Record<string, unknown>, seed: number, version: string = '0.1.0') {
    this.configHash = this.hashConfig(config)
    this.seed = seed
    this.version = version
  }

  private hashConfig(config: Record<string, unknown>): string {
    const str = JSON.stringify(config)
    let hash = 0
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0
    }
    return hash.toString(16)
  }

  // ---------------------------------------------------------------------------
  // Session Management
  // ---------------------------------------------------------------------------

  startSession(readerId: string, config: Record<string, unknown> = {}): string {
    const sessionId = `session_${uuidv4().slice(0, 8)}`
    this.currentSession = {
      sessionId,
      readerId,
      startTime: Date.now(),
      endTime: null,
      events: [],
      config,
      summary: {
        totalEvents: 0,
        perceptionCount: 0,
        actionCount: 0,
        discriminationTrials: 0,
        speechTurns: 0,
        errors: 0,
        avgUncertainty: 0,
        finalStateVector: []
      }
    }
    this.sessions.set(sessionId, this.currentSession)
    
    this.recordEvent({
      type: 'session_start',
      publicData: { sessionId, readerId },
      privateData: { config }
    })
    
    return sessionId
  }

  endSession(): SessionTrace | null {
    if (!this.currentSession) return null

    this.recordEvent({
      type: 'session_end',
      publicData: { sessionId: this.currentSession.sessionId },
      privateData: {}
    })

    this.currentSession.endTime = Date.now()
    this.updateSummary()
    
    const session = this.currentSession
    this.currentSession = null
    return session
  }

  getCurrentSession(): SessionTrace | null {
    return this.currentSession
  }

  getSession(sessionId: string): SessionTrace | undefined {
    return this.sessions.get(sessionId)
  }

  getAllSessions(): SessionTrace[] {
    return Array.from(this.sessions.values())
  }

  // ---------------------------------------------------------------------------
  // Event Recording
  // ---------------------------------------------------------------------------

  recordEvent(event: Omit<TraceEvent, 'eventId' | 'timestamp' | 'sessionId' | 'readerId' | 'metadata'>): void {
    if (!this.currentSession) return

    const fullEvent: TraceEvent = {
      eventId: `evt_${uuidv4().slice(0, 8)}`,
      timestamp: Date.now(),
      sessionId: this.currentSession.sessionId,
      readerId: this.currentSession.readerId,
      metadata: {
        seed: this.seed,
        version: this.version,
        configHash: this.configHash,
        piiFiltered: true
      },
      ...event
    }

    this.currentSession.events.push(fullEvent)
  }

  // Convenience methods for common event types
  recordPerception(
    passageId: string, 
    observationVector: number[], 
    uncertainty: number, 
    privateData: Record<string, unknown> = {}
  ): void {
    this.recordEvent({
      type: 'perception',
      publicData: { passageId, vectorDim: observationVector.length, uncertainty },
      privateData: { fullVector: observationVector, ...privateData }
    })
    if (this.currentSession) this.currentSession.summary.perceptionCount++
  }

  recordActionChoice(
    choiceId: string,
    options: number,
    selectedIndex: number,
    scores: number[],
    entropy: number,
    privateData: Record<string, unknown> = {}
  ): void {
    this.recordEvent({
      type: 'action_choice',
      publicData: { choiceId, options, selectedIndex, entropy },
      privateData: { scores, ...privateData }
    })
    if (this.currentSession) this.currentSession.summary.actionCount++
  }

  recordActionExecution(
    requestId: string,
    status: string,
    resolvedPassageId: string | null,
    privateData: Record<string, unknown> = {}
  ): void {
    this.recordEvent({
      type: 'action_execution',
      publicData: { requestId, status, resolvedPassageId },
      privateData
    })
  }

  recordOutcome(
    choiceId: string,
    technicalSuccess: boolean,
    readerSatisfaction: number,
    privateData: Record<string, unknown> = {}
  ): void {
    this.recordEvent({
      type: 'outcome',
      publicData: { choiceId, technicalSuccess, readerSatisfaction },
      privateData
    })
  }

  recordLearningUpdate(
    patternId: string,
    patternStrength: number,
    predictionError: number,
    privateData: Record<string, unknown> = {}
  ): void {
    this.recordEvent({
      type: 'learning_update',
      publicData: { patternId, patternStrength, predictionError },
      privateData
    })
  }

  recordDiscriminationTrial(
    trialId: string,
    type: string,
    isCorrect: boolean,
    confidence: number,
    entropy: number,
    privateData: Record<string, unknown> = {}
  ): void {
    this.recordEvent({
      type: 'discrimination_trial',
      publicData: { trialId, type, isCorrect, confidence, entropy },
      privateData
    })
    if (this.currentSession) this.currentSession.summary.discriminationTrials++
  }

  recordSpeechOffer(
    offerId: string,
    numCandidates: number,
    privateData: Record<string, unknown> = {}
  ): void {
    this.recordEvent({
      type: 'speech_offer',
      publicData: { offerId, numCandidates },
      privateData
    })
  }

  recordSpeechEvaluation(
    offerId: string,
    chosenBurstId: string,
    isSilence: boolean,
    alignment: number,
    privateData: Record<string, unknown> = {}
  ): void {
    this.recordEvent({
      type: 'speech_evaluation',
      publicData: { offerId, chosenBurstId, isSilence, alignment },
      privateData
    })
  }

  recordSpeechUtterance(
    turnId: string,
    text: string,
    isSilence: boolean,
    predictionError: number | null,
    privateData: Record<string, unknown> = {}
  ): void {
    this.recordEvent({
      type: 'speech_utterance',
      publicData: { turnId, textLength: text.length, isSilence, predictionError },
      privateData: { fullText: text, ...privateData }
    })
    if (this.currentSession) this.currentSession.summary.speechTurns++
  }

  recordError(error: Error, context: Record<string, unknown> = {}): void {
    this.recordEvent({
      type: 'error',
      publicData: { message: error.message, stack: error.stack },
      privateData: { context }
    })
    if (this.currentSession) this.currentSession.summary.errors++
  }

  recordCustom(type: string, publicData: Record<string, unknown>, privateData: Record<string, unknown> = {}): void {
    this.recordEvent({
      type: 'custom',
      publicData: { ...publicData, customType: type },
      privateData
    })
  }

  // ---------------------------------------------------------------------------
  // Summary & Export
  // ---------------------------------------------------------------------------

  private updateSummary(): void {
    if (!this.currentSession) return
    const s = this.currentSession.summary
    s.totalEvents = this.currentSession.events.length
    
    // Calculate avg uncertainty from perception events
    const perceptions = this.currentSession.events.filter(e => e.type === 'perception')
    if (perceptions.length > 0) {
      s.avgUncertainty = perceptions.reduce((sum, e) => sum + (e.publicData.uncertainty as number), 0) / perceptions.length
    }
  }

  exportSession(sessionId: string, includePrivate: boolean = false): string | null {
    const session = this.sessions.get(sessionId)
    if (!session) return null

    const exportData = {
      ...session,
      events: session.events.map(e => ({
        ...e,
        privateData: includePrivate ? e.privateData : {}
      }))
    }

    return JSON.stringify(exportData, null, 2)
  }

  exportAllSessions(includePrivate: boolean = false): string {
    const data = {
      version: this.version,
      seed: this.seed,
      configHash: this.configHash,
      sessions: Array.from(this.sessions.values()).map(s => ({
        ...s,
        events: s.events.map(e => ({
          ...e,
          privateData: includePrivate ? e.privateData : {}
        }))
      }))
    }
    return JSON.stringify(data, null, 2)
  }

  // ---------------------------------------------------------------------------
  // Replay Support
  // ---------------------------------------------------------------------------

  getReplayEvents(sessionId: string, eventTypes?: TraceEventType[]): TraceEvent[] {
    const session = this.sessions.get(sessionId)
    if (!session) return []
    
    if (!eventTypes) return session.events
    return session.events.filter(e => eventTypes.includes(e.type))
  }

  verifyReplay(sessionId: string, expectedEventCount: number): boolean {
    const session = this.sessions.get(sessionId)
    if (!session) return false
    return session.events.length === expectedEventCount
  }
}

// ============================================================================
// Factory
// ============================================================================

export function createTraceRecorder(config: Record<string, unknown>, seed: number): TraceRecorder {
  return new TraceRecorder(config, seed)
}