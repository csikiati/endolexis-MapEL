/**
 * Reader State - Internal state representation for the Reader.
 * Based on Endolexis Olvaso/Entity patterns.
 */

import { v4 as uuidv4 } from 'uuid'

// ============================================================================
// Types
// ============================================================================

export interface ReaderState {
  // Core identity
  readerId: string
  sessionId: string
  
  // Dynamic state vector (anonymous, no human labels)
  stateVector: number[]
  stateDimension: number
  
  // Uncertainty/confidence
  uncertainty: number // 0-1
  confidence: number // 0-1
  
  // History
  observationCount: number
  actionCount: number
  lastObservationTime: number
  lastActionTime: number
  
  // Learning parameters
  learningRate: number
  adaptationRate: number
  
  // Internal dynamics (Endolexis-style)
  pressure: number // Accumulated drive/pressure
  saturation: number // State saturation level
  momentum: number[] // Momentum for each dimension
  
  // Memory traces
  recentStates: number[][] // Ring buffer of recent state vectors
  recentObservations: number[][] // Ring buffer of recent observations
  maxHistoryLength: number
}

// ============================================================================
// Reader State Management
// ============================================================================

export class ReaderStateManager {
  private state: ReaderState
  private readonly stateDimension: number

  constructor(stateDimension: number = 96, seed?: number) {
    this.stateDimension = stateDimension
    this.state = this.createInitialState(stateDimension, seed)
  }

  private createInitialState(dim: number, seed?: number): ReaderState {
    let rngState = seed || Date.now()
    const rng = () => {
      rngState = (rngState * 1664525 + 1013904223) % 4294967296
      return rngState / 4294967296
    }

    return {
      readerId: `reader_${uuidv4().slice(0, 8)}`,
      sessionId: `session_${uuidv4().slice(0, 8)}`,
      stateVector: Array.from({ length: dim }, () => (rng() - 0.5) * 0.1), // Small random init
      stateDimension: dim,
      uncertainty: 1.0,
      confidence: 0.0,
      observationCount: 0,
      actionCount: 0,
      lastObservationTime: 0,
      lastActionTime: 0,
      learningRate: 0.01,
      adaptationRate: 0.005,
      pressure: 0,
      saturation: 0,
      momentum: new Array(dim).fill(0),
      recentStates: [],
      recentObservations: [],
      maxHistoryLength: 100
    }
  }

  getState(): Readonly<ReaderState> {
    return this.state
  }

  getStateVector(): number[] {
    return [...this.state.stateVector]
  }

  getUncertainty(): number {
    return this.state.uncertainty
  }

  getConfidence(): number {
    return this.state.confidence
  }

  // ============================================================================
  // State Update (Perception)
  // ============================================================================

  perceive(observationVector: number[]): void {
    const now = Date.now()
    const dim = this.stateDimension
    
    // Pad/truncate observation to state dimension
    const obs = observationVector.slice(0, dim)
    while (obs.length < dim) obs.push(0)

    // Store in history
    this.state.recentObservations.push(obs)
    if (this.state.recentObservations.length > this.state.maxHistoryLength) {
      this.state.recentObservations.shift()
    }

    // Endolexis-style perception: state evolves based on observation
    // New state = state + learning_rate * (observation - state) + momentum
    for (let i = 0; i < dim; i++) {
      const error = obs[i] - this.state.stateVector[i]
      this.state.momentum[i] = this.state.momentum[i] * 0.9 + error * this.state.learningRate
      this.state.stateVector[i] += this.state.momentum[i]
    }

    // Update pressure (accumulated surprise/drive)
    const surprise = this.computeSurprise(obs)
    this.state.pressure = Math.min(1.0, this.state.pressure * 0.95 + surprise * 0.1)
    
    // Update saturation (how "full" the state is)
    const stateNorm = Math.sqrt(this.state.stateVector.reduce((sum, v) => sum + v * v, 0))
    this.state.saturation = Math.tanh(stateNorm)

    // Uncertainty decreases with more observations, increases with surprise
    this.state.uncertainty = Math.max(0.01, Math.min(1.0, 
      this.state.uncertainty * 0.99 + surprise * 0.1 - this.state.observationCount * 0.0001
    ))
    this.state.confidence = 1 - this.state.uncertainty

    this.state.observationCount++
    this.state.lastObservationTime = now

    // Store state snapshot
    this.state.recentStates.push([...this.state.stateVector])
    if (this.state.recentStates.length > this.state.maxHistoryLength) {
      this.state.recentStates.shift()
    }
  }

  private computeSurprise(observation: number[]): number {
    // Surprise = distance between prediction and observation
    // Prediction = current state (simplified)
    let sumSq = 0
    for (let i = 0; i < this.stateDimension; i++) {
      const diff = observation[i] - this.state.stateVector[i]
      sumSq += diff * diff
    }
    return Math.min(1.0, Math.sqrt(sumSq / this.stateDimension))
  }

  // ============================================================================
  // Action Effects
  // ============================================================================

  recordAction(actionVector: number[], outcome: 'success' | 'failure' | 'ambiguous'): void {
    const now = Date.now()
    const dim = this.stateDimension
    
    // Pad/truncate action vector
    const action = actionVector.slice(0, dim)
    while (action.length < dim) action.push(0)

    // Action modifies state (efference copy)
    for (let i = 0; i < dim; i++) {
      this.state.stateVector[i] += action[i] * this.state.adaptationRate
    }

    // Outcome affects pressure and uncertainty
    switch (outcome) {
      case 'success':
        this.state.pressure = Math.max(0, this.state.pressure - 0.1)
        this.state.uncertainty = Math.max(0.01, this.state.uncertainty * 0.9)
        break
      case 'failure':
        this.state.pressure = Math.min(1.0, this.state.pressure + 0.2)
        this.state.uncertainty = Math.min(1.0, this.state.uncertainty * 1.2)
        break
      case 'ambiguous':
        this.state.pressure = Math.min(1.0, this.state.pressure + 0.05)
        this.state.uncertainty = Math.min(1.0, this.state.uncertainty * 1.05)
        break
    }
    this.state.confidence = 1 - this.state.uncertainty

    this.state.actionCount++
    this.state.lastActionTime = now
  }

  // ============================================================================
  // Prediction (Efference)
  // ============================================================================

  predictNextObservation(): number[] {
    // Simple prediction: current state + momentum
    const prediction = new Array(this.stateDimension)
    for (let i = 0; i < this.stateDimension; i++) {
      prediction[i] = this.state.stateVector[i] + this.state.momentum[i]
    }
    return prediction
  }

  computePredictionError(actualObservation: number[]): number {
    const prediction = this.predictNextObservation()
    const dim = Math.min(prediction.length, actualObservation.length, this.stateDimension)
    let sumSq = 0
    for (let i = 0; i < dim; i++) {
      const diff = actualObservation[i] - prediction[i]
      sumSq += diff * diff
    }
    return Math.sqrt(sumSq / dim)
  }

  // ============================================================================
  // Discrimination
  // ============================================================================

  discriminate(optionVectors: number[][]): number[] {
    // Compute similarity between current state and each option
    // Returns activation/discrimination scores
    const scores: number[] = []
    const state = this.state.stateVector
    
    for (const option of optionVectors) {
      // Pad/truncate
      const opt = option.slice(0, this.stateDimension)
      while (opt.length < this.stateDimension) opt.push(0)
      
      // Cosine similarity
      let dot = 0, normState = 0, normOpt = 0
      for (let i = 0; i < this.stateDimension; i++) {
        dot += state[i] * opt[i]
        normState += state[i] * state[i]
        normOpt += opt[i] * opt[i]
      }
      const similarity = (normState > 0 && normOpt > 0) 
        ? dot / (Math.sqrt(normState) * Math.sqrt(normOpt))
        : 0
      
      scores.push(similarity)
    }
    
    return scores
  }

  // ============================================================================
  // Serialization
  // ============================================================================

  toJSON(): string {
    return JSON.stringify(this.state)
  }

  static fromJSON(json: string, stateDimension: number): ReaderStateManager {
    const data = JSON.parse(json)
    const manager = new ReaderStateManager(stateDimension)
    manager.state = data
    return manager
  }

  // Reset for new session
  reset(seed?: number): void {
    this.state = this.createInitialState(this.stateDimension, seed)
  }
}