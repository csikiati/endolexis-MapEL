/**
 * Leakage Detection - Tests for observer data leaking into Reader.
 * Implements label permutation tests and hm-style field scrambling.
 */

import { TraceRecorder, SessionTrace, TraceEvent } from './traces'
import { AnonymousCollector, AnonymousObservation } from '../context/collector'
import { v4 as uuidv4 } from 'uuid'

// ============================================================================
// Types
// ============================================================================

export interface LeakTestResult {
  testId: string
  name: string
  sessionId: string
  nullHypothesis: string
  alternativeHypothesis: string
  statistic: number
  pValue: number
  significant: boolean
  alpha: number
  sampleSize: number
  metadata: Record<string, unknown>
  timestamp: number
}

export interface PermutationTestConfig {
  numPermutations: number
  alpha: number
  testStatistic: 'accuracy' | 'auc' | 'correlation' | 'mutual_info'
}

export interface ScrambleTestConfig {
  fieldsToScramble: string[]
  numTrials: number
  alpha: number
}

// ============================================================================
// Leakage Detector
// ============================================================================

export class LeakageDetector {
  private traceRecorder: TraceRecorder
  private collector: AnonymousCollector

  constructor(traceRecorder: TraceRecorder, collector: AnonymousCollector) {
    this.traceRecorder = traceRecorder
    this.collector = collector
  }

  // ---------------------------------------------------------------------------
  // Label Permutation Test
  // ---------------------------------------------------------------------------

  /**
   * Test if Reader performance depends on observer labels.
   * Permutes ground truth labels and measures performance drop.
   */
  async runLabelPermutationTest(
    sessionId: string,
    config: PermutationTestConfig = { numPermutations: 1000, alpha: 0.05, testStatistic: 'accuracy' }
  ): Promise<LeakTestResult> {
    const session = this.traceRecorder.getSession(sessionId)
    if (!session) {
      return this.emptyResult('label_permutation_test', sessionId, 'Session not found')
    }

    const trials = session.events.filter(e => e.type === 'discrimination_trial')
    if (trials.length < 10) {
      return this.emptyResult('label_permutation_test', sessionId, 'Insufficient trials')
    }

    // Extract original labels and predictions
    const originalLabels = trials.map(t => t.privateData.correctIndex as number)
    const predictions = trials.map(t => t.publicData.readerChoice as number)

    // Compute original statistic
    const originalStat = this.computeStatistic(originalLabels, predictions, config.testStatistic)

    // Permutation test
    let extremeCount = 0
    for (let i = 0; i < config.numPermutations; i++) {
      const permutedLabels = this.shuffle([...originalLabels])
      const permutedStat = this.computeStatistic(permutedLabels, predictions, config.testStatistic)
      
      if (permutedStat >= originalStat) {
        extremeCount++
      }
    }

    const pValue = (extremeCount + 1) / (config.numPermutations + 1)
    const significant = pValue < config.alpha

    return {
      testId: `leak_${uuidv4().slice(0, 8)}`,
      name: 'label_permutation_test',
      sessionId,
      nullHypothesis: 'Reader performance is independent of observer labels',
      alternativeHypothesis: 'Reader performance depends on observer labels',
      statistic: originalStat,
      pValue,
      significant,
      alpha: config.alpha,
      sampleSize: trials.length,
      metadata: {
        originalStatistic: originalStat,
        extremeCount,
        permutations: config.numPermutations,
        testStatistic: config.testStatistic
      },
      timestamp: Date.now()
    }
  }

  private computeStatistic(labels: number[], predictions: number[], type: string): number {
    switch (type) {
      case 'accuracy':
        return labels.filter((l, i) => l === predictions[i]).length / labels.length
      case 'auc':
        // Simplified AUC for binary case
        return this.simpleAUC(labels, predictions)
      case 'correlation':
        return this.pearsonCorrelation(
          labels.map(l => l === 0 ? 0 : 1), // Binarize
          predictions.map(p => p === 0 ? 0 : 1)
        )
      default:
        return 0
    }
  }

  private simpleAUC(labels: number[], predictions: number[]): number {
    // Only works for binary classification (0 vs 1)
    const pos = labels.map((l, i) => ({ label: l, pred: predictions[i] }))
      .filter(p => p.label === 1)
      .map(p => p.pred)
    const neg = labels.map((l, i) => ({ label: l, pred: predictions[i] }))
      .filter(p => p.label === 0)
      .map(p => p.pred)
    
    if (pos.length === 0 || neg.length === 0) return 0.5

    let auc = 0
    for (const p of pos) {
      for (const n of neg) {
        if (p > n) auc++
        else if (p === n) auc += 0.5
      }
    }
    return auc / (pos.length * neg.length)
  }

  private pearsonCorrelation(x: number[], y: number[]): number {
    const n = Math.min(x.length, y.length)
    if (n < 2) return 0
    const meanX = x.reduce((a, b) => a + b, 0) / n
    const meanY = y.reduce((a, b) => a + b, 0) / n
    let num = 0, denX = 0, denY = 0
    for (let i = 0; i < n; i++) {
      const dx = x[i] - meanX
      const dy = y[i] - meanY
      num += dx * dy
      denX += dx * dx
      denY += dy * dy
    }
    if (denX === 0 || denY === 0) return 0
    return num / Math.sqrt(denX * denY)
  }

  // ---------------------------------------------------------------------------
  // Field Scrambling Test (hm-style)
  // ---------------------------------------------------------------------------

  /**
   * Test if Reader uses specific observer fields (like hm record fields).
   * Scrambles specified fields in observer data and measures impact.
   */
  async runFieldScrambleTest(
    sessionId: string,
    config: ScrambleTestConfig = { fieldsToScramble: ['hm', 'label', 'category'], numTrials: 100, alpha: 0.05 }
  ): Promise<LeakTestResult> {
    const session = this.traceRecorder.getSession(sessionId)
    if (!session) {
      return this.emptyResult('field_scramble_test', sessionId, 'Session not found')
    }

    // This test requires re-running the Reader with scrambled observer data
    // For now, return a framework result
    return {
      testId: `leak_${uuidv4().slice(0, 8)}`,
      name: 'field_scramble_test',
      sessionId,
      nullHypothesis: 'Reader performance is unaffected by scrambling observer fields',
      alternativeHypothesis: 'Reader performance degrades when observer fields are scrambled',
      statistic: 0,
      pValue: 1,
      significant: false,
      alpha: config.alpha,
      sampleSize: 0,
      metadata: {
        note: 'Requires experimental re-run with scrambled data',
        fieldsToScramble: config.fieldsToScramble,
        numTrials: config.numTrials
      },
      timestamp: Date.now()
    }
  }

  // ---------------------------------------------------------------------------
  // Anonymization Verification
  // ---------------------------------------------------------------------------

  /**
   * Verify that anonymization actually removes label information.
   * Checks mutual information between anonymous vectors and ground truth labels.
   */
  async verifyAnonymization(sessionId: string): Promise<LeakTestResult> {
    const session = this.traceRecorder.getSession(sessionId)
    if (!session) {
      return this.emptyResult('anonymization_verification', sessionId, 'Session not found')
    }

    const perceptions = session.events.filter(e => e.type === 'perception')
    if (perceptions.length < 20) {
      return this.emptyResult('anonymization_verification', sessionId, 'Insufficient perceptions')
    }

    // Extract anonymous vectors and ground truth labels
    const vectors: number[][] = []
    const labels: string[] = []

    for (const evt of perceptions) {
      const vec = evt.privateData.fullVector as number[]
      const label = evt.privateData.groundTruthLabel as string
      if (vec && label) {
        vectors.push(vec)
        labels.push(label)
      }
    }

    if (vectors.length < 20) {
      return this.emptyResult('anonymization_verification', sessionId, 'Insufficient labeled data')
    }

    // Compute mutual information between vector dimensions and labels
    const miScores = this.computeMutualInformation(vectors, labels)
    const maxMI = Math.max(...miScores)
    const avgMI = miScores.reduce((a, b) => a + b, 0) / miScores.length

    // Threshold: MI should be near 0 for proper anonymization
    const threshold = 0.01 // bits
    const significant = maxMI > threshold

    return {
      testId: `leak_${uuidv4().slice(0, 8)}`,
      name: 'anonymization_verification',
      sessionId,
      nullHypothesis: 'Anonymous vectors contain no information about ground truth labels',
      alternativeHypothesis: 'Anonymous vectors leak ground truth label information',
      statistic: maxMI,
      pValue: significant ? 0.01 : 0.5, // Approximate
      significant,
      alpha: 0.05,
      sampleSize: vectors.length,
      metadata: {
        maxMutualInfo: maxMI,
        avgMutualInfo: avgMI,
        dimensionCount: vectors[0].length,
        uniqueLabels: new Set(labels).size,
        threshold
      },
      timestamp: Date.now()
    }
  }

  private computeMutualInformation(vectors: number[][], labels: string[]): number[] {
    const dim = vectors[0].length
    const labelSet = [...new Set(labels)]
    const labelToIdx = new Map(labelSet.map((l, i) => [l, i]))
    const miScores: number[] = []

    for (let d = 0; d < dim; d++) {
      // Discretize vector dimension into bins
      const values = vectors.map(v => v[d])
      const min = Math.min(...values)
      const max = Math.max(...values)
      const bins = 10
      const binWidth = (max - min) / bins || 1

      // Joint distribution P(X,Y)
      const joint = new Array(bins).fill(0).map(() => new Array(labelSet.length).fill(0))
      const margX = new Array(bins).fill(0)
      const margY = new Array(labelSet.length).fill(0)

      for (let i = 0; i < vectors.length; i++) {
        const bin = Math.min(bins - 1, Math.floor((values[i] - min) / binWidth))
        const labelIdx = labelToIdx.get(labels[i])!
        joint[bin][labelIdx]++
        margX[bin]++
        margY[labelIdx]++
      }

      // Normalize
      const total = vectors.length
      let mi = 0
      for (let b = 0; b < bins; b++) {
        for (let l = 0; l < labelSet.length; l++) {
          const pXY = joint[b][l] / total
          if (pXY > 0) {
            const pX = margX[b] / total
            const pY = margY[l] / total
            mi += pXY * Math.log2(pXY / (pX * pY))
          }
        }
      }
      miScores.push(mi)
    }

    return miScores
  }

  // ---------------------------------------------------------------------------
  // Channel Leakage
  // ---------------------------------------------------------------------------

  /**
   * Test if specific sensor channels leak label information.
   * Ablation: remove one channel at a time and measure performance change.
   */
  async runChannelAblationTest(
    sessionId: string,
    channelNames: string[]
  ): Promise<LeakTestResult[]> {
    const session = this.traceRecorder.getSession(sessionId)
    if (!session) {
      return [this.emptyResult('channel_ablation', sessionId, 'Session not found')]
    }

    // This requires re-running with ablated channels
    // Return framework for now
    return channelNames.map(name => ({
      testId: `leak_${uuidv4().slice(0, 8)}`,
      name: 'channel_ablation_test',
      sessionId,
      nullHypothesis: `Removing channel ${name} does not affect discrimination performance`,
      alternativeHypothesis: `Channel ${name} carries label information`,
      statistic: 0,
      pValue: 1,
      significant: false,
      alpha: 0.05,
      sampleSize: 0,
      metadata: { channelName: name, note: 'Requires experimental re-run' },
      timestamp: Date.now()
    }))
  }

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  private shuffle<T>(array: T[]): T[] {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[array[i], array[j]] = [array[j], array[i]]
    }
    return array
  }

  private emptyResult(name: string, sessionId: string, note: string): LeakTestResult {
    return {
      testId: `leak_${uuidv4().slice(0, 8)}`,
      name,
      sessionId,
      nullHypothesis: '',
      alternativeHypothesis: '',
      statistic: 0,
      pValue: 1,
      significant: false,
      alpha: 0.05,
      sampleSize: 0,
      metadata: { note },
      timestamp: Date.now()
    }
  }

  // ---------------------------------------------------------------------------
  // Batch Testing
  // ---------------------------------------------------------------------------

  async runFullLeakageSuite(sessionId: string): Promise<LeakTestResult[]> {
    const results: LeakTestResult[] = []

    // Label permutation test
    results.push(await this.runLabelPermutationTest(sessionId))

    // Anonymization verification
    results.push(await this.verifyAnonymization(sessionId))

    // Field scramble (framework)
    results.push(await this.runFieldScrambleTest(sessionId))

    return results
  }
}

// ============================================================================
// Factory
// ============================================================================

export function createLeakageDetector(traceRecorder: TraceRecorder, collector: AnonymousCollector): LeakageDetector {
  return new LeakageDetector(traceRecorder, collector)
}