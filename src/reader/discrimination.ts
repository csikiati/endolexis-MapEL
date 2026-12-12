/**
 * Discriminator - Tests the Reader's ability to discriminate between passages.
 * Experimental layer for controlled discrimination experiments.
 */

import { ReaderStateManager } from './state'
import { ReaderInput } from '../context/collector'
import { v4 as uuidv4 } from 'uuid'

// ============================================================================
// Types
// ============================================================================

export interface DiscriminationTrial {
  trialId: string
  timestamp: number
  type: 'same_different' | 'odd_one_out' | 'matching' | 'categorization'
  referenceObservation: ReaderInput
  targetObservations: ReaderInput[] // One is target, others distractors
  correctIndex: number // Which target matches reference (or is odd one out)
  readerChoice: number | null // Reader's selection
  readerScores: number[] // Discrimination scores for each target
  isCorrect: boolean | null
  responseTime: number | null
  metadata: Record<string, unknown>
}

export interface DiscriminationResult {
  trialId: string
  scores: number[] // Raw discrimination scores
  normalizedScores: number[] // Softmax normalized
  choice: number // Index of highest score
  confidence: number // Max normalized score
  entropy: number // Entropy of distribution
  isCorrect: boolean | null
}

export interface DiscriminationStats {
  totalTrials: number
  correctTrials: number
  accuracy: number
  avgConfidence: number
  avgEntropy: number
  avgResponseTime: number
  byType: Record<string, { trials: number; correct: number; accuracy: number }>
}

// ============================================================================
// Discriminator
// ============================================================================

export class Discriminator {
  private stateManager: ReaderStateManager
  private trials: DiscriminationTrial[] = []
  private maxTrials = 10000

  constructor(stateManager: ReaderStateManager) {
    this.stateManager = stateManager
  }

  // ---------------------------------------------------------------------------
  // Discrimination Methods
  // ---------------------------------------------------------------------------

  /**
   * Same-Different discrimination: Are reference and target the same passage?
   */
  discriminateSameDifferent(
    reference: ReaderInput,
    target: ReaderInput
  ): DiscriminationResult {
    const refVec = reference.combinedVector
    const targetVec = target.combinedVector
    
    // Cosine similarity as discrimination score
    const score = this.cosineSimilarity(refVec, targetVec)
    
    return {
      trialId: '',
      scores: [score],
      normalizedScores: [1.0],
      choice: 0,
      confidence: score,
      entropy: 0,
      isCorrect: null
    }
  }

  /**
   * Odd-One-Out: Which of the targets differs from the reference?
   */
  discriminateOddOneOut(
    reference: ReaderInput,
    targets: ReaderInput[]
  ): DiscriminationResult {
    const refVec = reference.combinedVector
    const scores = targets.map(t => this.cosineSimilarity(refVec, t.combinedVector))
    
    // Odd one out = lowest similarity
    const choice = scores.indexOf(Math.min(...scores))
    
    // Normalize (invert so higher = more different)
    const inverted = scores.map(s => 1 - s)
    const sum = inverted.reduce((a, b) => a + b, 0) || 1
    const normalized = inverted.map(v => v / sum)
    
    const maxNorm = Math.max(...normalized)
    const entropy = -normalized.reduce((sum, p) => sum + (p > 0 ? p * Math.log2(p) : 0), 0)
    
    return {
      trialId: '',
      scores,
      normalizedScores: normalized,
      choice,
      confidence: maxNorm,
      entropy,
      isCorrect: null
    }
  }

  /**
   * Matching: Which target matches the reference?
   */
  discriminateMatching(
    reference: ReaderInput,
    targets: ReaderInput[]
  ): DiscriminationResult {
    const refVec = reference.combinedVector
    const scores = targets.map(t => this.cosineSimilarity(refVec, t.combinedVector))
    
    // Match = highest similarity
    const choice = scores.indexOf(Math.max(...scores))
    
    // Softmax normalization
    const maxScore = Math.max(...scores)
    const expScores = scores.map(s => Math.exp(s - maxScore))
    const sum = expScores.reduce((a, b) => a + b, 0)
    const normalized = expScores.map(v => v / sum)
    
    const maxNorm = Math.max(...normalized)
    const entropy = -normalized.reduce((sum, p) => sum + (p > 0 ? p * Math.log2(p) : 0), 0)
    
    return {
      trialId: '',
      scores,
      normalizedScores: normalized,
      choice,
      confidence: maxNorm,
      entropy,
      isCorrect: null
    }
  }

  /**
   * Categorization: Which category does the reference belong to?
   * Categories represented by prototype observations
   */
  discriminateCategorization(
    reference: ReaderInput,
    categoryPrototypes: Map<string, ReaderInput>
  ): DiscriminationResult {
    const refVec = reference.combinedVector
    const categories = Array.from(categoryPrototypes.keys())
    const scores = categories.map(cat => 
      this.cosineSimilarity(refVec, categoryPrototypes.get(cat)!.combinedVector)
    )
    
    const choice = scores.indexOf(Math.max(...scores))
    
    const maxScore = Math.max(...scores)
    const expScores = scores.map(s => Math.exp(s - maxScore))
    const sum = expScores.reduce((a, b) => a + b, 0)
    const normalized = expScores.map(v => v / sum)
    
    const maxNorm = Math.max(...normalized)
    const entropy = -normalized.reduce((sum, p) => sum + (p > 0 ? p * Math.log2(p) : 0), 0)
    
    return {
      trialId: '',
      scores,
      normalizedScores: normalized,
      choice,
      confidence: maxNorm,
      entropy,
      isCorrect: null
    }
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    const len = Math.min(a.length, b.length)
    if (len === 0) return 0
    let dot = 0, normA = 0, normB = 0
    for (let i = 0; i < len; i++) {
      dot += a[i] * b[i]
      normA += a[i] * a[i]
      normB += b[i] * b[i]
    }
    if (normA === 0 || normB === 0) return 0
    return dot / (Math.sqrt(normA) * Math.sqrt(normB))
  }

  // ---------------------------------------------------------------------------
  // Trial Management
  // ---------------------------------------------------------------------------

  runTrial(
    type: DiscriminationTrial['type'],
    reference: ReaderInput,
    targets: ReaderInput[],
    correctIndex: number,
    metadata: Record<string, unknown> = {}
  ): DiscriminationTrial {
    const startTime = Date.now()
    
    let result: DiscriminationResult
    
    switch (type) {
      case 'same_different':
        result = this.discriminateSameDifferent(reference, targets[0])
        break
      case 'odd_one_out':
        result = this.discriminateOddOneOut(reference, targets)
        break
      case 'matching':
        result = this.discriminateMatching(reference, targets)
        break
      case 'categorization':
        // For categorization, targets are category prototypes
        const protoMap = new Map<string, ReaderInput>()
        targets.forEach((t, i) => protoMap.set(`cat_${i}`, t))
        result = this.discriminateCategorization(reference, protoMap)
        break
    }

    result.trialId = `trial_${uuidv4().slice(0, 8)}`
    const responseTime = Date.now() - startTime
    const isCorrect = result.choice === correctIndex

    const trial: DiscriminationTrial = {
      trialId: result.trialId,
      timestamp: startTime,
      type,
      referenceObservation: reference,
      targetObservations: targets,
      correctIndex,
      readerChoice: result.choice,
      readerScores: result.scores,
      isCorrect,
      responseTime,
      metadata
    }

    this.trials.push(trial)
    if (this.trials.length > this.maxTrials) {
      this.trials.shift()
    }

    return trial
  }

  // ---------------------------------------------------------------------------
  // Statistics
  // ---------------------------------------------------------------------------

  getStats(): DiscriminationStats {
    const completed = this.trials.filter(t => t.isCorrect !== null)
    const correct = completed.filter(t => t.isCorrect).length
    const total = completed.length
    
    const byType: DiscriminationStats['byType'] = {}
    for (const trial of completed) {
      if (!byType[trial.type]) {
        byType[trial.type] = { trials: 0, correct: 0, accuracy: 0 }
      }
      byType[trial.type].trials++
      if (trial.isCorrect) byType[trial.type].correct++
      byType[trial.type].accuracy = byType[trial.type].correct / byType[trial.type].trials
    }

    const avgConfidence = completed.length > 0
      ? completed.reduce((sum, t) => {
          const maxScore = Math.max(...t.readerScores)
          return sum + maxScore
        }, 0) / completed.length
      : 0

    const avgEntropy = completed.length > 0
      ? completed.reduce((sum, t) => {
          const scores = t.readerScores
          const maxS = Math.max(...scores)
          const expS = scores.map(s => Math.exp(s - maxS))
          const sumExp = expS.reduce((a, b) => a + b, 0)
          const norm = expS.map(v => v / sumExp)
          const entropy = -norm.reduce((s, p) => s + (p > 0 ? p * Math.log2(p) : 0), 0)
          return sum + entropy
        }, 0) / completed.length
      : 0

    const avgResponseTime = completed.length > 0
      ? completed.reduce((sum, t) => sum + (t.responseTime || 0), 0) / completed.length
      : 0

    return {
      totalTrials: this.trials.length,
      correctTrials: correct,
      accuracy: total > 0 ? correct / total : 0,
      avgConfidence,
      avgEntropy,
      avgResponseTime,
      byType
    }
  }

  getRecentTrials(limit: number = 100): DiscriminationTrial[] {
    return this.trials.slice(-limit)
  }

  getTrialsByType(type: DiscriminationTrial['type']): DiscriminationTrial[] {
    return this.trials.filter(t => t.type === type)
  }

  // ---------------------------------------------------------------------------
  // Controlled Experiments
  // ---------------------------------------------------------------------------

  /**
   * Run ablation: discriminate with one sensor family disabled
   */
  async runAblationStudy(
    getObservations: (families: string[]) => Promise<ReaderInput[]>,
    sensorFamilies: string[]
  ): Promise<Record<string, DiscriminationStats>> {
    const results: Record<string, DiscriminationStats> = {}
    
    // Full set
    const fullObs = await getObservations(sensorFamilies)
    // Would run trials with full observations...
    
    // Each family removed
    for (const family of sensorFamilies) {
      const ablatedFamilies = sensorFamilies.filter(f => f !== family)
      const ablatedObs = await getObservations(ablatedFamilies)
      // Run trials...
      results[`without_${family}`] = { 
        totalTrials: 0, correctTrials: 0, accuracy: 0, 
        avgConfidence: 0, avgEntropy: 0, avgResponseTime: 0, byType: {} 
      }
    }
    
    return results
  }

  // ---------------------------------------------------------------------------
  // Serialization
  // ---------------------------------------------------------------------------

  toJSON(): string {
    return JSON.stringify({
      trials: this.trials.slice(-1000)
    })
  }

  static fromJSON(json: string, stateManager: ReaderStateManager): Discriminator {
    const data = JSON.parse(json)
    const disc = new Discriminator(stateManager)
    disc.trials = data.trials || []
    return disc
  }

  clear(): void {
    this.trials.length = 0
  }
}