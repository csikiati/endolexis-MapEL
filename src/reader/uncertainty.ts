/**
 * Reader Uncertainty - Uncertainty quantification and management.
 */

import { ReaderStateManager } from './state'

// ============================================================================
// Types
// ============================================================================

export interface UncertaintyDecomposition {
  aleatoric: number // Irreducible uncertainty (noise in observations)
  epistemic: number // Reducible uncertainty (lack of knowledge)
  total: number
  confidence: number
}

export interface UncertaintySource {
  source: 'observation_noise' | 'model_uncertainty' | 'state_ambiguity' | 'prediction_error' | 'novelty'
  magnitude: number
  description: string
}

// ============================================================================
// Uncertainty Estimator
// ============================================================================

export class UncertaintyEstimator {
  private stateManager: ReaderStateManager
  private observationHistory: number[][] = []
  private predictionErrors: number[] = []
  private maxHistory = 500

  constructor(stateManager: ReaderStateManager) {
    this.stateManager = stateManager
  }

  // ---------------------------------------------------------------------------
  // Main Estimation
  // ---------------------------------------------------------------------------

  estimate(observationVector: number[]): UncertaintyDecomposition {
    const state = this.stateManager.getState()
    const dim = state.stateDimension
    
    const obs = observationVector.slice(0, dim)
    while (obs.length < dim) obs.push(0)

    // Aleatoric: variance in recent observations (observation noise)
    const aleatoric = this.computeAleatoricUncertainty(obs)
    
    // Epistemic: uncertainty from model/state (lack of knowledge)
    const epistemic = this.computeEpistemicUncertainty(obs)
    
    const total = Math.min(1.0, aleatoric + epistemic)
    const confidence = 1 - total

    return { aleatoric, epistemic, total, confidence }
  }

  private computeAleatoricUncertainty(observation: number[]): number {
    if (this.observationHistory.length < 10) return 0.5

    // Compute variance of recent observations
    const dim = observation.length
    const recent = this.observationHistory.slice(-50)
    const variances: number[] = []

    for (let d = 0; d < dim; d++) {
      const values = recent.map(o => o[d])
      const mean = values.reduce((a, b) => a + b, 0) / values.length
      const variance = values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / values.length
      variances.push(variance)
    }

    // Average variance across dimensions, normalized
    const avgVariance = variances.reduce((a, b) => a + b, 0) / variances.length
    return Math.min(1.0, avgVariance * 10) // Scale factor
  }

  private computeEpistemicUncertainty(observation: number[]): number {
    const state = this.stateManager.getState()
    
    // Base epistemic uncertainty from state uncertainty
    let epistemic = state.uncertainty * 0.5
    
    // Add novelty component (how different from known patterns)
    const novelty = this.computeNovelty(observation)
    epistemic += novelty * 0.3
    
    // Add prediction error component
    const predError = state.observationCount > 0 
      ? this.stateManager.computePredictionError(observation)
      : 1.0
    epistemic += predError * 0.2

    return Math.min(1.0, epistemic)
  }

  private computeNovelty(observation: number[]): number {
    if (this.observationHistory.length < 5) return 1.0

    // Minimum distance to any previous observation
    let minDist = Infinity
    for (const prev of this.observationHistory.slice(-100)) {
      let sumSq = 0
      for (let i = 0; i < observation.length; i++) {
        const diff = observation[i] - prev[i]
        sumSq += diff * diff
      }
      const dist = Math.sqrt(sumSq / observation.length)
      minDist = Math.min(minDist, dist)
    }

    // Convert distance to novelty (0-1)
    return Math.min(1.0, minDist * 2)
  }

  // ---------------------------------------------------------------------------
  // Source Decomposition
  // ---------------------------------------------------------------------------

  decomposeSources(observationVector: number[]): UncertaintySource[] {
    const sources: UncertaintySource[] = []
    const state = this.stateManager.getState()
    const dim = state.stateDimension
    
    const obs = observationVector.slice(0, dim)
    while (obs.length < dim) obs.push(0)

    // 1. Observation noise
    if (this.observationHistory.length >= 10) {
      const noise = this.computeAleatoricUncertainty(obs)
      if (noise > 0.1) {
        sources.push({
          source: 'observation_noise',
          magnitude: noise,
          description: 'Variability in repeated observations of similar passages'
        })
      }
    }

    // 2. Model uncertainty (state uncertainty)
    if (state.uncertainty > 0.1) {
      sources.push({
        source: 'model_uncertainty',
        magnitude: state.uncertainty * 0.5,
        description: 'Internal model uncertainty from limited experience'
      })
    }

    // 3. State ambiguity (multiple similar patterns)
    const ambiguity = this.computeStateAmbiguity(obs)
    if (ambiguity > 0.1) {
      sources.push({
        source: 'state_ambiguity',
        magnitude: ambiguity,
        description: 'Current state matches multiple learned patterns'
      })
    }

    // 4. Prediction error
    const predError = state.observationCount > 0 
      ? this.stateManager.computePredictionError(obs)
      : 1.0
    if (predError > 0.1) {
      sources.push({
        source: 'prediction_error',
        magnitude: predError * 0.2,
        description: 'Difference between predicted and actual observation'
      })
    }

    // 5. Novelty
    const novelty = this.computeNovelty(obs)
    if (novelty > 0.1) {
      sources.push({
        source: 'novelty',
        magnitude: novelty * 0.3,
        description: 'Observation differs significantly from all past experience'
      })
    }

    return sources
  }

  private computeStateAmbiguity(observation: number[]): number {
    // How many patterns match this observation reasonably well?
    // This would need access to LearningEngine patterns
    // For now, use a proxy based on state saturation
    const state = this.stateManager.getState()
    return state.saturation * 0.5
  }

  // ---------------------------------------------------------------------------
  // History Management
  // ---------------------------------------------------------------------------

  recordObservation(observationVector: number[]): void {
    const state = this.stateManager.getState()
    const dim = state.stateDimension
    
    const obs = observationVector.slice(0, dim)
    while (obs.length < dim) obs.push(0)

    this.observationHistory.push(obs)
    if (this.observationHistory.length > this.maxHistory) {
      this.observationHistory.shift()
    }
  }

  recordPredictionError(error: number): void {
    this.predictionErrors.push(error)
    if (this.predictionErrors.length > this.maxHistory) {
      this.predictionErrors.shift()
    }
  }

  // ---------------------------------------------------------------------------
  // Calibration
  // ---------------------------------------------------------------------------

  calibrate(groundTruthErrors: number[]): number {
    // Given ground truth errors, compute calibration metric
    // Returns ECE (Expected Calibration Error) approximation
    if (groundTruthErrors.length === 0) return 0

    const bins = 10
    const binCounts = new Array(bins).fill(0)
    const binErrors = new Array(bins).fill(0)
    const binConfidences = new Array(bins).fill(0)

    for (const error of groundTruthErrors) {
      const confidence = 1 - error
      const bin = Math.min(bins - 1, Math.floor(confidence * bins))
      binCounts[bin]++
      binErrors[bin] += error
      binConfidences[bin] += confidence
    }

    let ece = 0
    for (let i = 0; i < bins; i++) {
      if (binCounts[i] > 0) {
        const avgError = binErrors[i] / binCounts[i]
        const avgConfidence = binConfidences[i] / binCounts[i]
        ece += (binCounts[i] / groundTruthErrors.length) * Math.abs(avgConfidence - (1 - avgError))
      }
    }

    return ece
  }
}