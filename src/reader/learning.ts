/**
 * Reader Learning - Pattern learning and adaptation mechanisms.
 * Implements Endolexis-style interpret, loglik, learn mechanisms.
 */

import { ReaderStateManager } from './state'

// ============================================================================
// Types
// ============================================================================

export interface LearningEvent {
  eventId: string
  timestamp: number
  type: 'perception' | 'action' | 'outcome' | 'prediction_error'
  observationVector: number[]
  stateVector: number[]
  actionVector?: number[]
  outcome?: 'success' | 'failure' | 'ambiguous'
  predictionError?: number
  metadata: Record<string, unknown>
}

export interface Pattern {
  patternId: string
  prototype: number[] // Representative vector
  count: number
  strength: number // 0-1
  lastSeen: number
  associatedActions: Map<string, number> // action pattern -> success rate
  contexts: string[] // Context tags
}

export interface LearningStats {
  totalEvents: number
  patternCount: number
  avgPredictionError: number
  recentAdaptationRate: number
}

// ============================================================================
// Learning Engine
// ============================================================================

export class LearningEngine {
  private stateManager: ReaderStateManager
  private patterns: Map<string, Pattern> = new Map()
  private eventLog: LearningEvent[] = []
  private maxEvents = 10000
  private maxPatterns = 1000
  private patternThreshold = 0.85 // Similarity threshold for pattern matching
  private readonly rng: () => number

  constructor(stateManager: ReaderStateManager, seed?: number) {
    this.stateManager = stateManager
    let rngState = seed || Date.now()
    this.rng = () => {
      rngState = (rngState * 1664525 + 1013904223) % 4294967296
      return rngState / 4294967296
    }
  }

  // ============================================================================
  // Event Recording
  // ============================================================================

  recordPerception(observationVector: number[]): void {
    const state = this.stateManager.getState()
    this.logEvent({
      type: 'perception',
      observationVector,
      stateVector: state.stateVector,
      metadata: { uncertainty: state.uncertainty, pressure: state.pressure }
    })
  }

  recordAction(actionVector: number[], outcome: 'success' | 'failure' | 'ambiguous'): void {
    const state = this.stateManager.getState()
    this.logEvent({
      type: 'action',
      observationVector: [],
      stateVector: state.stateVector,
      actionVector,
      outcome,
      metadata: {}
    })
  }

  recordPredictionError(predictionError: number): void {
    const state = this.stateManager.getState()
    this.logEvent({
      type: 'prediction_error',
      observationVector: [],
      stateVector: state.stateVector,
      predictionError,
      metadata: {}
    })
  }

  private logEvent(event: Omit<LearningEvent, 'eventId' | 'timestamp'>): void {
    const fullEvent: LearningEvent = {
      ...event,
      eventId: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      timestamp: Date.now()
    }
    this.eventLog.push(fullEvent)
    if (this.eventLog.length > this.maxEvents) {
      this.eventLog.shift()
    }
  }

  // ============================================================================
  // Pattern Learning (interpret/loglik/learn)
  // ============================================================================

  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) return 0
    let dot = 0, normA = 0, normB = 0
    for (let i = 0; i < a.length; i++) {
      dot += a[i] * b[i]
      normA += a[i] * a[i]
      normB += b[i] * b[i]
    }
    if (normA === 0 || normB === 0) return 0
    return dot / (Math.sqrt(normA) * Math.sqrt(normB))
  }

  private findMatchingPattern(vector: number[]): Pattern | null {
    let bestMatch: Pattern | null = null
    let bestSimilarity = this.patternThreshold

    for (const pattern of this.patterns.values()) {
      const sim = this.cosineSimilarity(vector, pattern.prototype)
      if (sim > bestSimilarity) {
        bestSimilarity = sim
        bestMatch = pattern
      }
    }

    return bestMatch
  }

  learnFromObservation(observationVector: number[]): Pattern | null {
    const state = this.stateManager.getState()
    const dim = state.stateDimension
    
    // Pad/truncate
    const vec = observationVector.slice(0, dim)
    while (vec.length < dim) vec.push(0)

    // Find or create pattern
    let pattern = this.findMatchingPattern(vec)
    
    if (pattern) {
      // Update existing pattern (running average)
      const alpha = 0.1 // Learning rate for pattern prototype
      for (let i = 0; i < dim; i++) {
        pattern.prototype[i] = pattern.prototype[i] * (1 - alpha) + vec[i] * alpha
      }
      pattern.count++
      pattern.strength = Math.min(1.0, pattern.strength + 0.01)
      pattern.lastSeen = Date.now()
    } else if (this.patterns.size < this.maxPatterns) {
      // Create new pattern
      const patternId = `pat_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
      pattern = {
        patternId,
        prototype: [...vec],
        count: 1,
        strength: 0.5,
        lastSeen: Date.now(),
        associatedActions: new Map(),
        contexts: []
      }
      this.patterns.set(patternId, pattern)
    }

    return pattern
  }

  learnActionOutcome(actionVector: number[], outcome: 'success' | 'failure' | 'ambiguous', contextPatternId?: string): void {
    if (!contextPatternId) return
    
    const pattern = this.patterns.get(contextPatternId)
    if (!pattern) return

    const actionKey = this.vectorToKey(actionVector)
    const currentRate = pattern.associatedActions.get(actionKey) || 0.5
    
    // Update success rate with exponential moving average
    const outcomeValue = outcome === 'success' ? 1 : outcome === 'failure' ? 0 : 0.5
    const newRate = currentRate * 0.9 + outcomeValue * 0.1
    pattern.associatedActions.set(actionKey, newRate)
  }

  private vectorToKey(vector: number[]): string {
    // Quantize vector to string key
    return vector.map(v => Math.round(v * 100)).join(',')
  }

  // ============================================================================
  // Log-likelihood / Scoring
  // ============================================================================

  scoreObservation(observationVector: number[]): number {
    // Log-likelihood of observation under learned patterns
    const dim = this.stateManager.getState().stateDimension
    const vec = observationVector.slice(0, dim)
    while (vec.length < dim) vec.push(0)

    let maxLogLik = -Infinity
    for (const pattern of this.patterns.values()) {
      const sim = this.cosineSimilarity(vec, pattern.prototype)
      if (sim > 0) {
        const logLik = Math.log(sim) + Math.log(pattern.strength)
        maxLogLik = Math.max(maxLogLik, logLik)
      }
    }

    return maxLogLik === -Infinity ? -10 : maxLogLik
  }

  scoreAction(actionVector: number[], contextVector: number[]): number {
    // Score action based on learned patterns in context
    const pattern = this.findMatchingPattern(contextVector)
    if (!pattern) return 0.5 // Neutral

    const actionKey = this.vectorToKey(actionVector)
    const successRate = pattern.associatedActions.get(actionKey)
    return successRate || 0.5
  }

  // ============================================================================
  // Adaptation
  // ============================================================================

  adapt(observationVector: number[], targetVector: number[]): void {
    // Adjust state toward target (supervised adaptation)
    const state = this.stateManager.getState()
    const dim = state.stateDimension
    
    const obs = observationVector.slice(0, dim)
    while (obs.length < dim) obs.push(0)
    
    const target = targetVector.slice(0, dim)
    while (target.length < dim) target.push(0)

    const adaptationRate = state.adaptationRate
    for (let i = 0; i < dim; i++) {
      const error = target[i] - obs[i]
      state.stateVector[i] += error * adaptationRate
    }
  }

  // ============================================================================
  // Statistics & Inspection
  // ============================================================================

  getStats(): LearningStats {
    const recentEvents = this.eventLog.slice(-100)
    const predictionErrors = recentEvents
      .filter(e => e.type === 'prediction_error' && e.predictionError !== undefined)
      .map(e => e.predictionError!)
    
    const avgPredictionError = predictionErrors.length > 0
      ? predictionErrors.reduce((a, b) => a + b, 0) / predictionErrors.length
      : 0

    return {
      totalEvents: this.eventLog.length,
      patternCount: this.patterns.size,
      avgPredictionError,
      recentAdaptationRate: this.stateManager.getState().adaptationRate
    }
  }

  getPatterns(): Pattern[] {
    return Array.from(this.patterns.values())
      .sort((a, b) => b.strength - a.strength)
  }

  getPattern(patternId: string): Pattern | undefined {
    return this.patterns.get(patternId)
  }

  getRecentEvents(count: number = 100): LearningEvent[] {
    return this.eventLog.slice(-count)
  }

  // ============================================================================
  // Serialization
  // ============================================================================

  toJSON(): string {
    return JSON.stringify({
      patterns: Array.from(this.patterns.entries()),
      eventLog: this.eventLog.slice(-1000), // Keep last 1000
      patternThreshold: this.patternThreshold
    })
  }

  static fromJSON(json: string, stateManager: ReaderStateManager): LearningEngine {
    const data = JSON.parse(json)
    const engine = new LearningEngine(stateManager)
    engine.patterns = new Map(data.patterns.map(([k, v]: [string, any]) => [
      k, { ...v, associatedActions: new Map(v.associatedActions) }
    ]))
    engine.eventLog = data.eventLog || []
    engine.patternThreshold = data.patternThreshold || 0.85
    return engine
  }

  clear(): void {
    this.patterns.clear()
    this.eventLog.length = 0
  }
}