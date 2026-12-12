/**
 * Mouth Adapter - LLM integration for speech/formulation (optional).
 * Implements ChatEL Phase II principles: short bursts, self-evaluation, no prompt labels.
 */

import { ReaderStateManager } from '../reader/state'
import { v4 as uuidv4 } from 'uuid'

// ============================================================================
// Types
// ============================================================================

export interface CandidateBurst {
  burstId: string
  text: string
  wordCount: number
  // Features for Reader evaluation (no human labels)
  features: number[]
  metadata: {
    promptUsed: string
    modelName: string
    temperature: number
    generatedAt: number
  }
}

export interface MouthOffer {
  offerId: string
  transcript: string // Current conversation context
  candidates: CandidateBurst[]
  silenceOption: CandidateBurst // Explicit silence/stop option
  timestamp: number
}

export interface BurstEvaluation {
  burstId: string
  wordCount: number
  scores: {
    relevance: number // How well it fits context
    fluency: number // Internal fluency score
    surprise: number // Prediction error if spoken
    alignment: number // Alignment with Reader state
  }
  chosen: boolean
  evaluationTime: number
}

export interface MouthConfig {
  maxBursts: number
  maxWordsPerBurst: number
  temperature: number
  includeSilence: boolean
  evaluationDimensions: number
}

// ============================================================================
// LLM Interface
// ============================================================================

export interface LLMProvider {
  modelName: string
  generate(prompt: string, options: { maxTokens: number; temperature: number; n?: number }): Promise<string[]>
  generateStream?(prompt: string, options: { maxTokens: number; temperature: number }): AsyncIterable<string>
}

// ============================================================================
// Mouth Adapter
// ============================================================================

export class MouthAdapter {
  private llm: LLMProvider | null = null
  private stateManager: ReaderStateManager
  private config: MouthConfig
  private offerLog: MouthOffer[] = []
  private evaluationLog: BurstEvaluation[] = []
  private maxLogSize = 1000

  constructor(stateManager: ReaderStateManager, config: Partial<MouthConfig> = {}) {
    this.stateManager = stateManager
    this.config = {
      maxBursts: 4,
      maxWordsPerBurst: 8,
      temperature: 0.7,
      includeSilence: true,
      evaluationDimensions: 8,
      ...config
    }
  }

  setLLM(llm: LLMProvider): void {
    this.llm = llm
  }

  // ---------------------------------------------------------------------------
  // Offer Generation
  // ---------------------------------------------------------------------------

  async offer(transcript: string, limitWords: number = 8): Promise<MouthOffer> {
    if (!this.llm) {
      return this.createEmptyOffer(transcript)
    }

    const offerId = `offer_${uuidv4().slice(0, 8)}`
    const maxWords = Math.min(limitWords, this.config.maxWordsPerBurst)
    const maxTokens = maxWords * 2 // Rough token estimate

    // Build prompt: only transcript, no Reader state labels
    const prompt = this.buildPrompt(transcript, maxWords)

    try {
      const llm = this.llm
      const generations = await llm.generate(prompt, {
        maxTokens,
        temperature: this.config.temperature,
        n: this.config.maxBursts
      })

      const candidates: CandidateBurst[] = generations.map((text, i) => ({
        burstId: `burst_${offerId}_${i}`,
        text: text.trim(),
        wordCount: text.trim().split(/\s+/).length,
        features: this.extractBurstFeatures(text, transcript),
        metadata: {
          promptUsed: prompt,
          modelName: llm.modelName,
          temperature: this.config.temperature,
          generatedAt: Date.now()
        }
      }))

      // Add silence option
      const silenceOption: CandidateBurst = {
        burstId: `burst_${offerId}_silence`,
        text: '[silence]',
        wordCount: 0,
        features: this.extractSilenceFeatures(),
        metadata: {
          promptUsed: 'silence',
          modelName: 'system',
          temperature: 0,
          generatedAt: Date.now()
        }
      }

      const offer: MouthOffer = {
        offerId,
        transcript,
        candidates,
        silenceOption,
        timestamp: Date.now()
      }

      this.offerLog.push(offer)
      if (this.offerLog.length > this.maxLogSize) this.offerLog.shift()

      return offer
    } catch (error) {
      return this.createEmptyOffer(transcript)
    }
  }

  private buildPrompt(transcript: string, maxWords: number): string {
    // Minimal prompt: only the transcript context
    // No Reader state labels, no emotional labels
    return `${transcript}\n\nContinue briefly (max ${maxWords} words):`
  }

  private extractBurstFeatures(burstText: string, context: string): number[] {
    // Extract features for Reader evaluation (anonymous, no labels)
    const features: number[] = []
    
    // Length features
    features.push(Math.min(1, burstText.length / 100))
    features.push(Math.min(1, burstText.split(/\s+/).length / 20))
    
    // Lexical overlap with context
    const burstWords = new Set(burstText.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [])
    const contextWords = new Set(context.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [])
    const overlap = [...burstWords].filter(w => contextWords.has(w)).length
    const union = new Set([...burstWords, ...contextWords]).size
    features.push(union > 0 ? overlap / union : 0)
    
    // Punctuation
    features.push((burstText.match(/[.!?]/g) || []).length / Math.max(1, burstText.length / 100))
    features.push((burstText.match(/[,;:]/g) || []).length / Math.max(1, burstText.length / 100))
    
    // Capitalization
    const words = burstText.split(/\s+/).filter(w => w.length > 0)
    const capitalized = words.filter(w => /^[A-Z]/.test(w)).length
    features.push(words.length > 0 ? capitalized / words.length : 0)
    
    // Question/statement
    features.push(burstText.includes('?') ? 1 : 0)
    features.push(burstText.includes('!') ? 1 : 0)
    
    // Pad to evaluationDimensions
    while (features.length < this.config.evaluationDimensions) features.push(0)
    return features.slice(0, this.config.evaluationDimensions)
  }

  private extractSilenceFeatures(): number[] {
    // Silence has distinct feature signature
    return new Array(this.config.evaluationDimensions).fill(0).map((_, i) => i === 0 ? -1 : 0)
  }

  private createEmptyOffer(transcript: string): MouthOffer {
    const offerId = `offer_${uuidv4().slice(0, 8)}_empty`
    const silenceOption: CandidateBurst = {
      burstId: `burst_${offerId}_silence`,
      text: '[silence]',
      wordCount: 0,
      features: this.extractSilenceFeatures(),
      metadata: { promptUsed: 'silence', modelName: 'system', temperature: 0, generatedAt: Date.now() }
    }
    return { offerId, transcript, candidates: [], silenceOption, timestamp: Date.now() }
  }

  // ---------------------------------------------------------------------------
  // Evaluation (by Reader)
  // ---------------------------------------------------------------------------

  evaluateBursts(offer: MouthOffer, readerStateVector: number[]): BurstEvaluation[] {
    const state = this.stateManager.getState()
    const evaluations: BurstEvaluation[] = []

    // Evaluate each candidate
    for (const candidate of offer.candidates) {
      const evaluation = this.evaluateSingleBurst(candidate, readerStateVector, state)
      evaluations.push(evaluation)
    }

    // Evaluate silence
    const silenceEval = this.evaluateSingleBurst(offer.silenceOption, readerStateVector, state)
    evaluations.push(silenceEval)

    // Reader chooses (highest alignment score)
    let bestIdx = 0
    let bestScore = -Infinity
    for (let i = 0; i < evaluations.length; i++) {
      const alignment = evaluations[i].scores.alignment
      if (alignment > bestScore) {
        bestScore = alignment
        bestIdx = i
      }
    }
    evaluations[bestIdx].chosen = true

    this.evaluationLog.push(...evaluations)
    if (this.evaluationLog.length > this.maxLogSize) this.evaluationLog.shift()

    return evaluations
  }

  private evaluateSingleBurst(
    candidate: CandidateBurst, 
    readerStateVector: number[], 
    state: ReturnType<ReaderStateManager['getState']>
  ): BurstEvaluation {
    // Compute alignment between burst features and Reader state
    const burstFeatures = candidate.features
    const dim = Math.min(burstFeatures.length, readerStateVector.length)
    
    let dot = 0, normBurst = 0, normState = 0
    for (let i = 0; i < dim; i++) {
      dot += burstFeatures[i] * readerStateVector[i]
      normBurst += burstFeatures[i] * burstFeatures[i]
      normState += readerStateVector[i] * readerStateVector[i]
    }
    const alignment = (normBurst > 0 && normState > 0) ? dot / (Math.sqrt(normBurst) * Math.sqrt(normState)) : 0

    // Relevance: lexical overlap (already in features[2])
    const relevance = burstFeatures[2] || 0

    // Fluency: inverse of perplexity proxy (simplified)
    const fluency = 1 - Math.min(1, candidate.wordCount / 20) * 0.5

    // Surprise: prediction error if this burst were spoken
    const predictionError = this.stateManager.computePredictionError(burstFeatures)
    const surprise = Math.min(1, predictionError)

    return {
      burstId: candidate.burstId,
      wordCount: candidate.wordCount,
      scores: { relevance, fluency, surprise, alignment },
      chosen: false,
      evaluationTime: Date.now()
    }
  }

  // ---------------------------------------------------------------------------
  // Steering (Optional Research Branch)
  // ---------------------------------------------------------------------------

  /**
   * Activation steering: modify LLM hidden states based on Reader state.
   * This is a research branch, not production-ready.
   */
  async steerAndOffer(
    transcript: string, 
    readerStateVector: number[], 
    steeringVector: number[],
    limitWords: number = 8
  ): Promise<MouthOffer> {
    // This would require access to LLM internals (activations)
    // For now, fall back to regular offer
    console.warn('Activation steering requires LLM internals access - not implemented')
    return this.offer(transcript, limitWords)
  }

  // ---------------------------------------------------------------------------
  // Logs
  // ---------------------------------------------------------------------------

  getOfferLog(limit: number = 50): MouthOffer[] {
    return this.offerLog.slice(-limit)
  }

  getEvaluationLog(limit: number = 100): BurstEvaluation[] {
    return this.evaluationLog.slice(-limit)
  }

  // ---------------------------------------------------------------------------
  // Statistics
  // ---------------------------------------------------------------------------

  getSpeechStats(): { totalOffers: number; totalBursts: number; silenceRate: number; avgBurstLength: number } {
    const totalOffers = this.offerLog.length
    let totalBursts = 0
    let silenceChosen = 0
    let totalWords = 0

    for (const evals of this.evaluationLog) {
      if (evals.chosen) {
        if (evals.burstId.includes('silence')) {
          silenceChosen++
        } else {
          totalWords += evals.wordCount
        }
        totalBursts++
      }
    }

    return {
      totalOffers,
      totalBursts,
      silenceRate: totalBursts > 0 ? silenceChosen / totalBursts : 0,
      avgBurstLength: totalBursts > 0 ? totalWords / totalBursts : 0
    }
  }
}

// ============================================================================
// Factory
// ============================================================================

export function createMouthAdapter(stateManager: ReaderStateManager, config?: Partial<MouthConfig>): MouthAdapter {
  return new MouthAdapter(stateManager, config)
}

// ============================================================================
// Mock LLM Provider (deterministic, for tests and LLM-free operation)
// ============================================================================

export class MockLLMGenerator implements LLMProvider {
  modelName = 'mock-llm'
  private counter = 0

  async generate(prompt: string, options: { maxTokens: number; temperature: number; n?: number }): Promise<string[]> {
    const n = options.n || 1
    const seedWords = (prompt.match(/[\p{L}\p{N}]+/gu) || []).slice(-3)
    const results: string[] = []
    for (let i = 0; i < n; i++) {
      this.counter++
      results.push(`[mock ${this.counter}] ${seedWords.join(' ') || 'folytatás'} ${i + 1}`)
    }
    return results
  }
}