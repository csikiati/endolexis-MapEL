/**
 * Activation Steering - Experimental research branch for prompt-free state transfer.
 * Based on ChatEL steering experiments: modify LLM activations based on Reader state.
 * 
 * WARNING: This is a research prototype. Requires LLM internals access.
 */

import { ReaderStateManager } from '../reader/state'
import { v4 as uuidv4 } from 'uuid'

// ============================================================================
// Types
// ============================================================================

export interface SteeringVector {
  vectorId: string
  sourceState: number[] // Reader state that generated this steering vector
  targetLayer: number // LLM layer to steer
  direction: number[] // Activation direction (same dim as layer)
  magnitude: number // Scaling factor
  contrastLabel: string // 'shaky' vs 'calm' etc. (observer label only)
  createdAt: number
}

export interface SteeringExperiment {
  experimentId: string
  name: string
  steeringVectors: SteeringVector[]
  controlRuns: SteeringRun[]
  steeredRuns: SteeringRun[]
  status: 'pending' | 'running' | 'completed' | 'failed'
  createdAt: number
}

export interface SteeringRun {
  runId: string
  prompt: string
  steeringVectorId: string | null // Null for control
  generatedText: string
  evaluatorScores: Record<string, number> // Blind evaluator scores
  readerStateAtGeneration: number[]
  timestamp: number
}

export interface SteeringConfig {
  llmLayers: number
  layerDimension: number
  contrastPairs: string[] // e.g., ['shaky', 'calm']
  numSamplesPerPair: number
  evaluatorModel: string
}

// ============================================================================
// Steering Manager (Research Prototype)
// ============================================================================

export class SteeringManager {
  private stateManager: ReaderStateManager
  private steeringVectors: Map<string, SteeringVector> = new Map()
  private experiments: Map<string, SteeringExperiment> = new Map()
  private config: SteeringConfig

  constructor(stateManager: ReaderStateManager, config: Partial<SteeringConfig> = {}) {
    this.stateManager = stateManager
    this.config = {
      llmLayers: 24,
      layerDimension: 1024,
      contrastPairs: ['shaky', 'calm', 'uncertain', 'confident', 'exploring', 'settled'],
      numSamplesPerPair: 20,
      evaluatorModel: 'gpt-4',
      ...config
    }
  }

  // ---------------------------------------------------------------------------
  // Steering Vector Computation (Conceptual)
  // ---------------------------------------------------------------------------

  /**
   * Compute steering vector from contrastive Reader states.
   * In practice, this requires:
   * 1. Collect Reader states for contrastive conditions (e.g., high vs low uncertainty)
   * 2. Pass corresponding prompts through LLM, record activations at target layer
   * 3. Compute difference vector (CAV - Concept Activation Vector)
   * 4. Validate with blind evaluator
   */
  computeSteeringVector(
    positiveStates: number[][],
    negativeStates: number[][],
    targetLayer: number,
    contrastLabel: string
  ): SteeringVector | null {
    if (positiveStates.length === 0 || negativeStates.length === 0) return null
    if (targetLayer < 0 || targetLayer >= this.config.llmLayers) return null

    // Average states
    const posAvg = this.averageVectors(positiveStates)
    const negAvg = this.averageVectors(negativeStates)

    // Direction = positive - negative (in Reader state space)
    // This would need to be projected to LLM activation space
    // For now, store Reader-space direction as placeholder
    const dim = Math.min(posAvg.length, negAvg.length)
    const direction = new Array(dim)
    for (let i = 0; i < dim; i++) {
      direction[i] = posAvg[i] - negAvg[i]
    }

    // Normalize
    const norm = Math.sqrt(direction.reduce((sum, v) => sum + v * v, 0))
    if (norm > 0) {
      for (let i = 0; i < dim; i++) direction[i] /= norm
    }

    const vector: SteeringVector = {
      vectorId: `steer_${uuidv4().slice(0, 8)}`,
      sourceState: posAvg,
      targetLayer,
      direction: this.projectToLayerDim(direction, this.config.layerDimension),
      magnitude: 1.0,
      contrastLabel,
      createdAt: Date.now()
    }

    this.steeringVectors.set(vector.vectorId, vector)
    return vector
  }

  private averageVectors(vectors: number[][]): number[] {
    if (vectors.length === 0) return []
    const dim = vectors[0].length
    const avg = new Array(dim).fill(0)
    for (const v of vectors) {
      for (let i = 0; i < Math.min(dim, v.length); i++) {
        avg[i] += v[i]
      }
    }
    for (let i = 0; i < dim; i++) avg[i] /= vectors.length
    return avg
  }

  private projectToLayerDim(vector: number[], targetDim: number): number[] {
    // Random projection (in practice, would use learned projection)
    const result = new Array(targetDim).fill(0)
    for (let i = 0; i < targetDim; i++) {
      const srcIdx = Math.floor(i * vector.length / targetDim)
      if (srcIdx < vector.length) {
        result[i] = vector[srcIdx]
      }
    }
    return result
  }

  // ---------------------------------------------------------------------------
  // Experiment Management
  // ---------------------------------------------------------------------------

  createExperiment(name: string, steeringVectorIds: string[]): SteeringExperiment {
    const experiment: SteeringExperiment = {
      experimentId: `exp_${uuidv4().slice(0, 8)}`,
      name,
      steeringVectors: steeringVectorIds.map(id => this.steeringVectors.get(id)!).filter(Boolean),
      controlRuns: [],
      steeredRuns: [],
      status: 'pending',
      createdAt: Date.now()
    }
    this.experiments.set(experiment.experimentId, experiment)
    return experiment
  }

  async runControlTrial(experimentId: string, prompt: string, llmGenerate: (p: string) => Promise<string>): Promise<SteeringRun> {
    const experiment = this.experiments.get(experimentId)
    if (!experiment) throw new Error('Experiment not found')

    const generatedText = await llmGenerate(prompt)
    const run: SteeringRun = {
      runId: `run_${uuidv4().slice(0, 8)}`,
      prompt,
      steeringVectorId: null,
      generatedText,
      evaluatorScores: {},
      readerStateAtGeneration: this.stateManager.getStateVector(),
      timestamp: Date.now()
    }
    experiment.controlRuns.push(run)
    return run
  }

  async runSteeredTrial(
    experimentId: string, 
    prompt: string, 
    steeringVectorId: string,
    llmGenerateSteered: (prompt: string, steering: SteeringVector) => Promise<string>
  ): Promise<SteeringRun> {
    const experiment = this.experiments.get(experimentId)
    if (!experiment) throw new Error('Experiment not found')

    const steeringVector = this.steeringVectors.get(steeringVectorId)
    if (!steeringVector) throw new Error('Steering vector not found')

    const generatedText = await llmGenerateSteered(prompt, steeringVector)
    const run: SteeringRun = {
      runId: `run_${uuidv4().slice(0, 8)}`,
      prompt,
      steeringVectorId,
      generatedText,
      evaluatorScores: {},
      readerStateAtGeneration: this.stateManager.getStateVector(),
      timestamp: Date.now()
    }
    experiment.steeredRuns.push(run)
    return run
  }

  // ---------------------------------------------------------------------------
  // Evaluation (Blind)
  // ---------------------------------------------------------------------------

  async evaluateRuns(
    experimentId: string,
    evaluator: (textA: string, textB: string) => Promise<{ winner: 'A' | 'B'; confidence: number }>
  ): Promise<{ steeredWins: number; controlWins: number; ties: number }> {
    const experiment = this.experiments.get(experimentId)
    if (!experiment) throw new Error('Experiment not found')

    let steeredWins = 0, controlWins = 0, ties = 0

    // Pair each steered run with a control run
    for (let i = 0; i < Math.min(experiment.steeredRuns.length, experiment.controlRuns.length); i++) {
      const steered = experiment.steeredRuns[i]
      const control = experiment.controlRuns[i]

      // Randomize order for blind evaluation
      const [first, second] = Math.random() > 0.5 ? [steered, control] : [control, steered]
      const firstIsSteered = first === steered

      const result = await evaluator(first.generatedText, second.generatedText)
      
      if (result.winner === 'A') {
        if (firstIsSteered) steeredWins++; else controlWins++
      } else if (result.winner === 'B') {
        if (!firstIsSteered) steeredWins++; else controlWins++
      } else {
        ties++
      }

      // Record scores
      steered.evaluatorScores[`eval_${i}`] = firstIsSteered ? (result.winner === 'A' ? 1 : 0) : (result.winner === 'B' ? 1 : 0)
      control.evaluatorScores[`eval_${i}`] = firstIsSteered ? (result.winner === 'B' ? 1 : 0) : (result.winner === 'A' ? 1 : 0)
    }

    return { steeredWins, controlWins, ties }
  }

  // ---------------------------------------------------------------------------
  // Replication Check
  // ---------------------------------------------------------------------------

  checkReplication(experimentId: string, minReplicationRate: number = 0.6): boolean {
    const experiment = this.experiments.get(experimentId)
    if (!experiment) return false

    // Check if effect replicates across different seeds/runs
    // This is a simplified check
    const evals = [...experiment.steeredRuns, ...experiment.controlRuns]
      .flatMap(r => Object.values(r.evaluatorScores))
    
    if (evals.length === 0) return false

    const positiveRate = evals.filter(s => s > 0.5).length / evals.length
    return positiveRate >= minReplicationRate
  }

  // ---------------------------------------------------------------------------
  // Accessors
  // ---------------------------------------------------------------------------

  getSteeringVector(id: string): SteeringVector | undefined {
    return this.steeringVectors.get(id)
  }

  getAllSteeringVectors(): SteeringVector[] {
    return Array.from(this.steeringVectors.values())
  }

  getExperiment(id: string): SteeringExperiment | undefined {
    return this.experiments.get(id)
  }

  getAllExperiments(): SteeringExperiment[] {
    return Array.from(this.experiments.values())
  }

  // ---------------------------------------------------------------------------
  // Serialization
  // ---------------------------------------------------------------------------

  toJSON(): string {
    return JSON.stringify({
      config: this.config,
      steeringVectors: Array.from(this.steeringVectors.entries()),
      experiments: Array.from(this.experiments.entries())
    })
  }

  static fromJSON(json: string, stateManager: ReaderStateManager): SteeringManager {
    const data = JSON.parse(json)
    const manager = new SteeringManager(stateManager, data.config)
    manager.steeringVectors = new Map(data.steeringVectors || [])
    manager.experiments = new Map(data.experiments || [])
    return manager
  }
}

// ============================================================================
// Factory
// ============================================================================

export function createSteeringManager(stateManager: ReaderStateManager, config?: Partial<SteeringConfig>): SteeringManager {
  return new SteeringManager(stateManager, config)
}