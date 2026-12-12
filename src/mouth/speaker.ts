/**
 * Speaker Loop - Manages the burst evaluation and selection cycle.
 * Implements ChatEL M2: burst candidates, self-evaluation, silence option, efference copy.
 */

import { MouthAdapter, MouthOffer, CandidateBurst, BurstEvaluation } from './adapter'
import { ReaderStateManager } from '../reader/state'
import { ReaderInput } from '../context/collector'
import { v4 as uuidv4 } from 'uuid'

// ============================================================================
// Types
// ============================================================================

export interface SpeakerTurn {
  turnId: string
  timestamp: number
  transcript: string
  offer: MouthOffer
  evaluations: BurstEvaluation[]
  chosenBurst: CandidateBurst | null
  spokenText: string | null // Null if silence chosen
  efferenceCopy: number[] // Predicted sensory consequences
  actualFeedback: ReaderInput | null // Actual sensory feedback after speaking
  predictionError: number | null
}

export interface SpeakerConfig {
  maxTurns: number
  autoAdvance: boolean // Automatically proceed after silence
  silenceTimeout: number // ms before auto-advance
  evaluationThreshold: number // Minimum alignment to speak
}

export interface ConversationState {
  transcript: string
  turnHistory: SpeakerTurn[]
  isActive: boolean
  lastSpeakerTime: number
  consecutiveSilence: number
}

// ============================================================================
// Speaker Loop
// ============================================================================

export class SpeakerLoop {
  private mouth: MouthAdapter
  private stateManager: ReaderStateManager
  private config: SpeakerConfig
  private conversation: ConversationState
  private turnLog: SpeakerTurn[] = []
  private maxLogSize = 1000

  constructor(
    mouth: MouthAdapter, 
    stateManager: ReaderStateManager, 
    config: Partial<SpeakerConfig> = {}
  ) {
    this.mouth = mouth
    this.stateManager = stateManager
    this.config = {
      maxTurns: 100,
      autoAdvance: true,
      silenceTimeout: 5000,
      evaluationThreshold: 0.3,
      ...config
    }
    this.conversation = {
      transcript: '',
      turnHistory: [],
      isActive: true,
      lastSpeakerTime: 0,
      consecutiveSilence: 0
    }
  }

  // ---------------------------------------------------------------------------
  // Main Turn Cycle
  // ---------------------------------------------------------------------------

  async takeTurn(): Promise<SpeakerTurn | null> {
    if (!this.conversation.isActive) return null
    if (this.conversation.turnHistory.length >= this.config.maxTurns) {
      this.conversation.isActive = false
      return null
    }

    const turnId = `turn_${uuidv4().slice(0, 8)}`
    const startTime = Date.now()

    // 1. Get Mouth offer
    const offer = await this.mouth.offer(this.conversation.transcript, 8)

    // 2. Reader evaluates candidates
    const readerState = this.stateManager.getStateVector()
    const evaluations = this.mouth.evaluateBursts(offer, readerState)

    // 3. Find chosen burst
    const chosenEval = evaluations.find(e => e.chosen)
    const chosenBurst = chosenEval 
      ? (chosenEval.burstId.includes('silence') ? offer.silenceOption : offer.candidates.find(c => c.burstId === chosenEval.burstId) || null)
      : null

    // 4. Determine spoken text
    const spokenText = chosenBurst?.text === '[silence]' ? null : chosenBurst?.text || null

    // 5. Generate efference copy (predicted sensory consequences)
    const efferenceCopy = this.generateEfferenceCopy(chosenBurst, readerState)

    // 6. Create turn record
    const turn: SpeakerTurn = {
      turnId,
      timestamp: startTime,
      transcript: this.conversation.transcript,
      offer,
      evaluations,
      chosenBurst,
      spokenText,
      efferenceCopy,
      actualFeedback: null,
      predictionError: null
    }

    // 7. Update transcript
    if (spokenText) {
      this.conversation.transcript += (this.conversation.transcript ? ' ' : '') + spokenText
      this.conversation.consecutiveSilence = 0
    } else {
      this.conversation.consecutiveSilence++
    }
    this.conversation.lastSpeakerTime = Date.now()
    this.conversation.turnHistory.push(turn)

    this.turnLog.push(turn)
    if (this.turnLog.length > this.maxLogSize) this.turnLog.shift()

    return turn
  }

  // ---------------------------------------------------------------------------
  // Feedback Processing (Efference Comparison)
  // ---------------------------------------------------------------------------

  processFeedback(turnId: string, feedback: ReaderInput): void {
    const turn = this.turnLog.find(t => t.turnId === turnId)
    if (!turn) return

    turn.actualFeedback = feedback
    
    // Compute prediction error between efference and actual
    if (turn.efferenceCopy.length > 0 && feedback.combinedVector.length > 0) {
      const dim = Math.min(turn.efferenceCopy.length, feedback.combinedVector.length)
      let sumSq = 0
      for (let i = 0; i < dim; i++) {
        const diff = feedback.combinedVector[i] - turn.efferenceCopy[i]
        sumSq += diff * diff
      }
      turn.predictionError = Math.sqrt(sumSq / dim)
    }

    // Update Reader state with self-generated observation
    this.stateManager.perceive(feedback.combinedVector)
  }

  private generateEfferenceCopy(burst: CandidateBurst | null, readerState: number[]): number[] {
    if (!burst || burst.text === '[silence]') {
      // Silence prediction: minimal change
      return readerState.map(v => v * 0.95) // Slight decay
    }

    // Predict next state based on burst features
    // Simplified: burst features influence state
    const burstFeatures = burst.features
    const dim = Math.min(readerState.length, burstFeatures.length)
    const prediction = [...readerState]
    
    for (let i = 0; i < dim; i++) {
      prediction[i] = readerState[i] * 0.9 + burstFeatures[i] * 0.1
    }
    
    return prediction
  }

  // ---------------------------------------------------------------------------
  // Control
  // ---------------------------------------------------------------------------

  startConversation(initialTranscript: string = ''): void {
    this.conversation = {
      transcript: initialTranscript,
      turnHistory: [],
      isActive: true,
      lastSpeakerTime: Date.now(),
      consecutiveSilence: 0
    }
  }

  endConversation(): void {
    this.conversation.isActive = false
  }

  pauseConversation(): void {
    this.conversation.isActive = false
  }

  resumeConversation(): void {
    this.conversation.isActive = true
  }

  // ---------------------------------------------------------------------------
  // Statistics
  // ---------------------------------------------------------------------------

  getConversationStats(): {
    totalTurns: number
    spokenTurns: number
    silentTurns: number
    avgWordsPerTurn: number
    avgPredictionError: number
    silenceRate: number
  } {
    const turns = this.turnLog
    const spokenTurns = turns.filter(t => t.spokenText !== null).length
    const silentTurns = turns.filter(t => t.spokenText === null).length
    const totalWords = turns.reduce((sum, t) => sum + (t.spokenText?.split(/\s+/).length || 0), 0)
    const predictionErrors = turns.filter(t => t.predictionError !== null).map(t => t.predictionError!)

    return {
      totalTurns: turns.length,
      spokenTurns,
      silentTurns,
      avgWordsPerTurn: turns.length > 0 ? totalWords / turns.length : 0,
      avgPredictionError: predictionErrors.length > 0 
        ? predictionErrors.reduce((a, b) => a + b, 0) / predictionErrors.length 
        : 0,
      silenceRate: turns.length > 0 ? silentTurns / turns.length : 0
    }
  }

  getRecentTurns(limit: number = 10): SpeakerTurn[] {
    return this.turnLog.slice(-limit)
  }

  getTranscript(): string {
    return this.conversation.transcript
  }

  isActive(): boolean {
    return this.conversation.isActive
  }

  // ---------------------------------------------------------------------------
  // Serialization
  // ---------------------------------------------------------------------------

  toJSON(): string {
    return JSON.stringify({
      config: this.config,
      conversation: this.conversation,
      turnLog: this.turnLog.slice(-100)
    })
  }

  static fromJSON(json: string, mouth: MouthAdapter, stateManager: ReaderStateManager): SpeakerLoop {
    const data = JSON.parse(json)
    const speaker = new SpeakerLoop(mouth, stateManager, data.config)
    speaker.conversation = data.conversation
    speaker.turnLog = data.turnLog || []
    return speaker
  }
}

// ============================================================================
// Factory
// ============================================================================

export function createSpeakerLoop(mouth: MouthAdapter, stateManager: ReaderStateManager, config?: Partial<SpeakerConfig>): SpeakerLoop {
  return new SpeakerLoop(mouth, stateManager, config)
}