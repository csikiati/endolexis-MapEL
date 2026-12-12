/**
 * Observer Metrics - Quantitative evaluation metrics for experiments.
 * Computes metrics without leaking to Reader.
 */

import { TraceRecorder, SessionTrace, TraceEvent } from './traces'

// ============================================================================
// Types
// ============================================================================

export interface MetricResult {
  metricId: string
  name: string
  value: number
  confidenceInterval?: [number, number]
  sampleSize: number
  timestamp: number
  metadata: Record<string, unknown>
}

export interface ExperimentMetrics {
  experimentId: string
  sessionIds: string[]
  metrics: MetricResult[]
  computedAt: number
  config: Record<string, unknown>
}

// ============================================================================
// Metric Computations
// ============================================================================

export class MetricsComputer {
  private traceRecorder: TraceRecorder

  constructor(traceRecorder: TraceRecorder) {
    this.traceRecorder = traceRecorder
  }

  // ---------------------------------------------------------------------------
  // Perception Metrics
  // ---------------------------------------------------------------------------

  computePerceptionStability(sessionId: string): MetricResult {
    const session = this.traceRecorder.getSession(sessionId)
    if (!session) return this.emptyMetric('perception_stability')

    const perceptions = session.events.filter(e => e.type === 'perception')
    if (perceptions.length < 2) return this.emptyMetric('perception_stability', perceptions.length)

    // For repeated visits to same passage, compute vector consistency
    const passageVectors = new Map<string, number[][]>()
    for (const evt of perceptions) {
      const pid = evt.publicData.passageId as string
      const vec = evt.privateData.fullVector as number[]
      if (pid && vec) {
        if (!passageVectors.has(pid)) passageVectors.set(pid, [])
        passageVectors.get(pid)!.push(vec)
      }
    }

    let totalSimilarity = 0
    let pairCount = 0
    for (const [_, vectors] of passageVectors) {
      if (vectors.length >= 2) {
        for (let i = 0; i < vectors.length - 1; i++) {
          for (let j = i + 1; j < vectors.length; j++) {
            totalSimilarity += this.cosineSimilarity(vectors[i], vectors[j])
            pairCount++
          }
        }
      }
    }

    const stability = pairCount > 0 ? totalSimilarity / pairCount : 0
    return {
      metricId: `metric_${Date.now()}`,
      name: 'perception_stability',
      value: stability,
      sampleSize: pairCount,
      timestamp: Date.now(),
      metadata: { repeatedPassages: passageVectors.size }
    }
  }

  computePerceptionSensitivity(sessionId: string, perturbationPairs: Array<{base: string, perturbed: string}>): MetricResult {
    const session = this.traceRecorder.getSession(sessionId)
    if (!session) return this.emptyMetric('perception_sensitivity')

    const perceptions = new Map<string, number[]>()
    for (const evt of session.events.filter(e => e.type === 'perception')) {
      const pid = evt.publicData.passageId as string
      const vec = evt.privateData.fullVector as number[]
      if (pid && vec) perceptions.set(pid, vec)
    }

    let detectedChanges = 0
    let totalPairs = 0

    for (const { base, perturbed } of perturbationPairs) {
      const baseVec = perceptions.get(base)
      const pertVec = perceptions.get(perturbed)
      if (baseVec && pertVec) {
        totalPairs++
        const similarity = this.cosineSimilarity(baseVec, pertVec)
        // Change detected if similarity drops significantly
        if (similarity < 0.9) detectedChanges++
      }
    }

    const sensitivity = totalPairs > 0 ? detectedChanges / totalPairs : 0
    return {
      metricId: `metric_${Date.now()}`,
      name: 'perception_sensitivity',
      value: sensitivity,
      sampleSize: totalPairs,
      timestamp: Date.now(),
      metadata: { detectedChanges, totalPairs }
    }
  }

  // ---------------------------------------------------------------------------
  // Discrimination Metrics
  // ---------------------------------------------------------------------------

  computeDiscriminationAccuracy(sessionId: string): MetricResult {
    const session = this.traceRecorder.getSession(sessionId)
    if (!session) return this.emptyMetric('discrimination_accuracy')

    const trials = session.events.filter(e => e.type === 'discrimination_trial')
    if (trials.length === 0) return this.emptyMetric('discrimination_accuracy')

    const correct = trials.filter(e => e.publicData.isCorrect === true).length
    const accuracy = correct / trials.length

    return {
      metricId: `metric_${Date.now()}`,
      name: 'discrimination_accuracy',
      value: accuracy,
      confidenceInterval: this.binomialCI(correct, trials.length),
      sampleSize: trials.length,
      timestamp: Date.now(),
      metadata: { correct, total: trials.length }
    }
  }

  computeDiscriminationAUC(sessionId: string): MetricResult {
    // Would need score distributions for positive/negative classes
    // Simplified: use confidence of correct vs incorrect
    const session = this.traceRecorder.getSession(sessionId)
    if (!session) return this.emptyMetric('discrimination_auc')

    const trials = session.events.filter(e => e.type === 'discrimination_trial')
    if (trials.length === 0) return this.emptyMetric('discrimination_auc')

    const correctConfidences = trials
      .filter(e => e.publicData.isCorrect === true)
      .map(e => e.publicData.confidence as number)
    const incorrectConfidences = trials
      .filter(e => e.publicData.isCorrect === false)
      .map(e => e.publicData.confidence as number)

    if (correctConfidences.length === 0 || incorrectConfidences.length === 0) {
      return this.emptyMetric('discrimination_auc', trials.length)
    }

    // Mann-Whitney U test approximation
    let u = 0
    for (const c of correctConfidences) {
      for (const ic of incorrectConfidences) {
        if (c > ic) u++
        else if (c === ic) u += 0.5
      }
    }
    const auc = u / (correctConfidences.length * incorrectConfidences.length)

    return {
      metricId: `metric_${Date.now()}`,
      name: 'discrimination_auc',
      value: auc,
      sampleSize: trials.length,
      timestamp: Date.now(),
      metadata: { correctCount: correctConfidences.length, incorrectCount: incorrectConfidences.length }
    }
  }

  // ---------------------------------------------------------------------------
  // Navigation Metrics
  // ---------------------------------------------------------------------------

  computeNavigationSuccessRate(sessionId: string): MetricResult {
    const session = this.traceRecorder.getSession(sessionId)
    if (!session) return this.emptyMetric('navigation_success_rate')

    const executions = session.events.filter(e => e.type === 'action_execution')
    if (executions.length === 0) return this.emptyMetric('navigation_success_rate')

    const resolved = executions.filter(e => e.publicData.status === 'resolved').length
    const rate = resolved / executions.length

    return {
      metricId: `metric_${Date.now()}`,
      name: 'navigation_success_rate',
      value: rate,
      confidenceInterval: this.binomialCI(resolved, executions.length),
      sampleSize: executions.length,
      timestamp: Date.now(),
      metadata: { resolved, total: executions.length }
    }
  }

  computeReturnUtility(sessionId: string): MetricResult {
    const session = this.traceRecorder.getSession(sessionId)
    if (!session) return this.emptyMetric('return_utility')

    const returns = session.events.filter(
      e => e.type === 'action_choice' && e.privateData.actionType === 'return'
    )
    if (returns.length === 0) return this.emptyMetric('return_utility')

    // Check outcomes after returns
    let usefulReturns = 0
    for (const ret of returns) {
      const choiceId = ret.publicData.choiceId as string
      const outcome = session.events.find(e => e.type === 'outcome' && e.publicData.choiceId === choiceId)
      if (outcome && outcome.publicData.technicalSuccess && Number(outcome.publicData.readerSatisfaction) > 0) {
        usefulReturns++
      }
    }

    const utility = usefulReturns / returns.length
    return {
      metricId: `metric_${Date.now()}`,
      name: 'return_utility',
      value: utility,
      sampleSize: returns.length,
      timestamp: Date.now(),
      metadata: { usefulReturns, totalReturns: returns.length }
    }
  }

  // ---------------------------------------------------------------------------
  // Learning Metrics
  // ---------------------------------------------------------------------------

  computePredictionErrorReduction(sessionId: string): MetricResult {
    const session = this.traceRecorder.getSession(sessionId)
    if (!session) return this.emptyMetric('prediction_error_reduction')

    const learningEvents = session.events.filter(e => e.type === 'learning_update')
    if (learningEvents.length < 10) return this.emptyMetric('prediction_error_reduction', learningEvents.length)

    const errors = learningEvents.map(e => e.publicData.predictionError as number)
    const firstHalf = errors.slice(0, Math.floor(errors.length / 2))
    const secondHalf = errors.slice(Math.floor(errors.length / 2))

    const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length
    const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length

    const reduction = firstAvg > 0 ? (firstAvg - secondAvg) / firstAvg : 0

    return {
      metricId: `metric_${Date.now()}`,
      name: 'prediction_error_reduction',
      value: reduction,
      sampleSize: errors.length,
      timestamp: Date.now(),
      metadata: { firstHalfAvg: firstAvg, secondHalfAvg: secondAvg }
    }
  }

  // ---------------------------------------------------------------------------
  // Speech Metrics
  // ---------------------------------------------------------------------------

  computeSpeechQuality(sessionId: string): MetricResult {
    const session = this.traceRecorder.getSession(sessionId)
    if (!session) return this.emptyMetric('speech_quality')

    const utterances = session.events.filter(e => e.type === 'speech_utterance' && !e.publicData.isSilence)
    if (utterances.length === 0) return this.emptyMetric('speech_quality')

    const predictionErrors = utterances
      .map(e => e.publicData.predictionError as number)
      .filter(e => e !== null) as number[]

    const avgError = predictionErrors.length > 0
      ? predictionErrors.reduce((a, b) => a + b, 0) / predictionErrors.length
      : 0

    // Lower prediction error = better speech quality (efference matches actual)
    const quality = Math.max(0, 1 - avgError)

    return {
      metricId: `metric_${Date.now()}`,
      name: 'speech_quality',
      value: quality,
      sampleSize: utterances.length,
      timestamp: Date.now(),
      metadata: { avgPredictionError: avgError, utteranceCount: utterances.length }
    }
  }

  computeSilenceRate(sessionId: string): MetricResult {
    const session = this.traceRecorder.getSession(sessionId)
    if (!session) return this.emptyMetric('silence_rate')

    const utterances = session.events.filter(e => e.type === 'speech_utterance')
    if (utterances.length === 0) return this.emptyMetric('silence_rate')

    const silenceCount = utterances.filter(e => e.publicData.isSilence).length
    const rate = silenceCount / utterances.length

    return {
      metricId: `metric_${Date.now()}`,
      name: 'silence_rate',
      value: rate,
      confidenceInterval: this.binomialCI(silenceCount, utterances.length),
      sampleSize: utterances.length,
      timestamp: Date.now(),
      metadata: { silenceCount, totalUtterances: utterances.length }
    }
  }

  // ---------------------------------------------------------------------------
  // Leak Detection
  // ---------------------------------------------------------------------------

  computeLabelLeakage(sessionId: string, labelExtractor: (privateData: Record<string, unknown>) => string | null): MetricResult {
    const session = this.traceRecorder.getSession(sessionId)
    if (!session) return this.emptyMetric('label_leakage')

    // Check if Reader performance correlates with observer labels
    // This is a simplified version - real implementation would use permutation test
    const trials = session.events.filter(e => e.type === 'discrimination_trial')
    if (trials.length < 20) return this.emptyMetric('label_leakage', trials.length)

    // Placeholder: would compare performance with/without label access
    return {
      metricId: `metric_${Date.now()}`,
      name: 'label_leakage',
      value: 0, // 0 = no leakage detected
      sampleSize: trials.length,
      timestamp: Date.now(),
      metadata: { note: 'Requires controlled permutation test' }
    }
  }

  // ---------------------------------------------------------------------------
  // Helper Methods
  // ---------------------------------------------------------------------------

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

  private binomialCI(successes: number, trials: number): [number, number] {
    if (trials === 0) return [0, 0]
    const p = successes / trials
    const z = 1.96 // 95% CI
    const se = Math.sqrt(p * (1 - p) / trials)
    return [Math.max(0, p - z * se), Math.min(1, p + z * se)]
  }

  private emptyMetric(name: string, sampleSize: number = 0): MetricResult {
    return {
      metricId: `metric_${Date.now()}`,
      name,
      value: 0,
      sampleSize,
      timestamp: Date.now(),
      metadata: { note: 'Insufficient data' }
    }
  }

  // ---------------------------------------------------------------------------
  // Batch Computation
  // ---------------------------------------------------------------------------

  computeAllMetrics(sessionId: string): MetricResult[] {
    return [
      this.computePerceptionStability(sessionId),
      this.computeDiscriminationAccuracy(sessionId),
      this.computeDiscriminationAUC(sessionId),
      this.computeNavigationSuccessRate(sessionId),
      this.computeReturnUtility(sessionId),
      this.computePredictionErrorReduction(sessionId),
      this.computeSpeechQuality(sessionId),
      this.computeSilenceRate(sessionId)
    ]
  }

  computeExperimentMetrics(experimentId: string, sessionIds: string[]): ExperimentMetrics {
    const allMetrics: MetricResult[] = []
    
    for (const sessionId of sessionIds) {
      const metrics = this.computeAllMetrics(sessionId)
      allMetrics.push(...metrics)
    }

    // Aggregate across sessions
    const aggregated = this.aggregateMetrics(allMetrics)

    return {
      experimentId,
      sessionIds,
      metrics: aggregated,
      computedAt: Date.now(),
      config: {}
    }
  }

  private aggregateMetrics(metrics: MetricResult[]): MetricResult[] {
    const byName = new Map<string, MetricResult[]>()
    for (const m of metrics) {
      if (!byName.has(m.name)) byName.set(m.name, [])
      byName.get(m.name)!.push(m)
    }

    const aggregated: MetricResult[] = []
    for (const [name, list] of byName) {
      const values = list.map(m => m.value)
      const avg = values.reduce((a, b) => a + b, 0) / values.length
      const sampleSize = list.reduce((sum, m) => sum + m.sampleSize, 0)
      
      aggregated.push({
        metricId: `metric_agg_${Date.now()}`,
        name,
        value: avg,
        sampleSize,
        timestamp: Date.now(),
        metadata: { 
          sessions: list.length,
          min: Math.min(...values),
          max: Math.max(...values),
          std: Math.sqrt(values.reduce((sum, v) => sum + (v - avg) ** 2, 0) / values.length)
        }
      })
    }

    return aggregated
  }
}

// ============================================================================
// Factory
// ============================================================================

export function createMetricsComputer(traceRecorder: TraceRecorder): MetricsComputer {
  return new MetricsComputer(traceRecorder)
}