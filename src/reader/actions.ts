/**
 * Action Selector - Discrete action selection for the Reader.
 * Implements ActingReaders pattern: pressure/state -> intention -> action -> learning from consequence.
 */

import { ReaderStateManager } from './state'
import { ReaderInput } from '../context/collector'
import { WorldMapBuilder, NavigationContext, MapNode } from '../context/map'
import { v4 as uuidv4 } from 'uuid'

// ============================================================================
// Types
// ============================================================================

export type ActionType = 
  | 'continue'           // Next sequential passage
  | 'look_back'          // Previous sequential passage (visszalapoz)
  | 'structural_neighbor' // Parent, child, sibling
  | 'reference_link'     // Follow explicit reference/quote
  | 'return'             // Return to previous passage
  | 'explore'            // Jump to unvisited neighbor
  | 'stop'               // Stop/exit
  | 'wait'               // Wait for more input

export interface ActionOption {
  actionId: string
  type: ActionType
  targetPassageId: string | null // Null for stop/wait
  label: string // Observer label only
  // Anonymized features for Reader
  features: number[]
  // Metadata for Hand/Resolver
  metadata: {
    relationType?: string
    confidence?: number
    distance?: number
    isVisited?: boolean
  }
}

export interface ActionChoice {
  choiceId: string
  timestamp: number
  selectedActionId: string
  selectedOption: ActionOption
  allOptions: ActionOption[]
  scores: number[] // Raw scores for each option
  normalizedScores: number[] // Softmax probabilities
  entropy: number
  confidence: number
  // Internal state at choice time
  stateVector: number[]
  pressure: number
  uncertainty: number
}

export interface ActionOutcome {
  choiceId: string
  timestamp: number
  status: 'resolved' | 'ambiguous' | 'empty' | 'stale' | 'refused' | 'error'
  resolvedPassageId: string | null
  sourceText: string | null
  provenance: Record<string, unknown>
  // Feedback for learning
  technicalSuccess: boolean
  readerSatisfaction: number // -1 to 1, Reader's internal evaluation
  newObservation: ReaderInput | null
}

/** "Return" offers this many of the last different places it was at. */
export const RETURN_PLACES = 5

export interface ActionSelectorConfig {
  temperature: number // Softmax temperature
  explorationRate: number // Epsilon for epsilon-greedy
  pressureThreshold: number // Min pressure to act
  uncertaintyThreshold: number // Max uncertainty to act
  minOptions: number
  maxOptions: number
}

// ============================================================================
// Action Selector
// ============================================================================

export class ActionSelector {
  private stateManager: ReaderStateManager
  private worldMap: WorldMapBuilder
  private config: ActionSelectorConfig
  private choiceHistory: ActionChoice[] = []
  private outcomeHistory: ActionOutcome[] = []
  private readonly rng: () => number

  constructor(
    stateManager: ReaderStateManager,
    worldMap: WorldMapBuilder,
    config: Partial<ActionSelectorConfig> = {}
  ) {
    this.stateManager = stateManager
    this.worldMap = worldMap
    this.config = {
      temperature: 1.0,
      explorationRate: 0.1,
      pressureThreshold: 0.1,
      uncertaintyThreshold: 0.9,
      minOptions: 2,
      // Room for everything a place can offer: continue, look back, 4 neighbours,
      // 3 links, RETURN_PLACES returns, 3 to explore, stop and wait. A shorter
      // list silently cut returns and exploring wherever links were many.
      maxOptions: 14 + RETURN_PLACES,
      ...config
    }
    let rngState = Date.now()
    this.rng = () => {
      rngState = (rngState * 1664525 + 1013904223) % 4294967296
      return rngState / 4294967296
    }
  }

  // ---------------------------------------------------------------------------
  // Option Generation
  // ---------------------------------------------------------------------------

  generateOptions(
    currentObservation: ReaderInput,
    currentPassageId: string,
    visitedPassages: Set<string>,
    recentPlaces: string[]
  ): ActionOption[] {
    const options: ActionOption[] = []
    const navContext = this.worldMap.getNavigationContext(
      this.worldMap.getNodeByPassage(currentPassageId)?.nodeId || null
    )

    // 1. Continue (next sequential)
    const continueOption = this.createContinueOption(currentPassageId, visitedPassages)
    if (continueOption) options.push(continueOption)

    // 1b. Look back (previous sequential): the mirror of continue, so reading
    // has no built-in direction that drifts Olvasó toward the end of a text.
    options.push(this.createLookBackOption())

    // 2. Structural neighbors (parent, children, siblings)
    const structuralOptions = this.createStructuralOptions(currentPassageId, visitedPassages)
    options.push(...structuralOptions)

    // 3. Reference links (explicit relations)
    const referenceOptions = this.createReferenceOptions(currentPassageId, visitedPassages)
    options.push(...referenceOptions)

    // 4. Return to previous
    options.push(...this.createReturnOptions(currentPassageId, recentPlaces))

    // 5. Explore unvisited neighbors
    const exploreOptions = this.createExploreOptions(navContext, visitedPassages)
    options.push(...exploreOptions)

    // 6. Stop/Wait
    options.push(this.createStopOption())
    options.push(this.createWaitOption())

    // Limit options
    return options.slice(0, this.config.maxOptions)
  }

  private createContinueOption(currentPassageId: string, visited: Set<string>): ActionOption | null {
    // Would need TextWorld to get actual next passage
    // For now, return a template
    return {
      actionId: `act_continue_${uuidv4().slice(0, 6)}`,
      type: 'continue',
      targetPassageId: null, // Resolved by Hand
      label: 'Continue to next passage',
      features: this.encodeActionFeatures('continue', false, 1.0),
      metadata: { relationType: 'structural-next', confidence: 0.9, distance: 1, isVisited: false }
    }
  }

  private createLookBackOption(): ActionOption {
    return {
      actionId: `act_lookback_${uuidv4().slice(0, 6)}`,
      type: 'look_back',
      targetPassageId: null, // Resolved by Hand
      label: 'Look back to previous passage',
      features: this.encodeActionFeatures('look_back', false, 1.0),
      metadata: { relationType: 'structural-previous', confidence: 0.9, distance: 1, isVisited: false }
    }
  }

  private createStructuralOptions(currentPassageId: string, visited: Set<string>): ActionOption[] {
    const node = this.worldMap.getNodeByPassage(currentPassageId)
    if (!node) return []

    const options: ActionOption[] = []
    const edges = this.worldMap.getAllEdges(node.nodeId)

    for (const edge of edges.slice(0, 4)) { // Limit
      const neighborId = edge.sourceId === node.nodeId ? edge.targetId : edge.sourceId
      const neighbor = this.worldMap.getNode(neighborId)
      if (!neighbor) continue

      const isVisited = visited.has(neighbor.passageId)
      options.push({
        actionId: `act_struct_${uuidv4().slice(0, 6)}`,
        type: 'structural_neighbor',
        targetPassageId: neighbor.passageId,
        label: `Structural neighbor (${edge.relationTypes.join(', ')})`,
        features: this.encodeActionFeatures('structural_neighbor', isVisited, edge.weight),
        metadata: { 
          relationType: edge.relationTypes[0], 
          confidence: edge.weight, 
          distance: 1, 
          isVisited 
        }
      })
    }

    return options
  }

  private createReferenceOptions(currentPassageId: string, visited: Set<string>): ActionOption[] {
    const node = this.worldMap.getNodeByPassage(currentPassageId)
    if (!node) return []

    const options: ActionOption[] = []
    const edges = this.worldMap.getAllEdges(node.nodeId)

    for (const edge of edges) {
      if (!edge.relationTypes.some(t => ['reference', 'quote', 'reply', 'contradiction'].includes(t))) continue
      
      const neighborId = edge.sourceId === node.nodeId ? edge.targetId : edge.sourceId
      const neighbor = this.worldMap.getNode(neighborId)
      if (!neighbor) continue

      const isVisited = visited.has(neighbor.passageId)
      options.push({
        actionId: `act_ref_${uuidv4().slice(0, 6)}`,
        type: 'reference_link',
        targetPassageId: neighbor.passageId,
        label: `Reference link (${edge.relationTypes.join(', ')})`,
        features: this.encodeActionFeatures('reference_link', isVisited, edge.weight),
        metadata: { 
          relationType: edge.relationTypes[0], 
          confidence: edge.weight, 
          distance: 1, 
          isVisited 
        }
      })
    }

    return options.slice(0, 3)
  }

  /**
   * Back to one of the last different places it was at, latest first. (Before,
   * "return" always led to the last-but-one newly discovered place, which
   * stands still once nothing new is found and so made a home by itself.)
   */
  private createReturnOptions(currentPassageId: string, recentPlaces: string[]): ActionOption[] {
    return recentPlaces.filter(p => p !== currentPassageId).slice(0, RETURN_PLACES).map(targetPassageId => ({
      actionId: `act_return_${uuidv4().slice(0, 6)}`,
      type: 'return',
      targetPassageId,
      label: 'Return to an earlier place',
      features: this.encodeActionFeatures('return', true, 0.8),
      metadata: { relationType: 'return', confidence: 0.8, distance: 0, isVisited: true }
    }))
  }

  private createExploreOptions(navContext: NavigationContext, visited: Set<string>): ActionOption[] {
    const options: ActionOption[] = []
    
    for (const node of navContext.candidateNodes.slice(0, 3)) {
      if (visited.has(node.passageId)) continue
      
      options.push({
        actionId: `act_explore_${uuidv4().slice(0, 6)}`,
        type: 'explore',
        targetPassageId: node.passageId,
        label: `Explore unvisited (centrality: ${node.centrality.toFixed(2)})`,
        features: this.encodeActionFeatures('explore', false, node.centrality),
        metadata: { relationType: 'explore', confidence: node.centrality, distance: 2, isVisited: false }
      })
    }

    return options
  }

  private createStopOption(): ActionOption {
    return {
      actionId: `act_stop_${uuidv4().slice(0, 6)}`,
      type: 'stop',
      targetPassageId: null,
      label: 'Stop reading',
      features: this.encodeActionFeatures('stop', false, 0),
      metadata: { relationType: 'stop', confidence: 1.0, distance: 0, isVisited: false }
    }
  }

  private createWaitOption(): ActionOption {
    return {
      actionId: `act_wait_${uuidv4().slice(0, 6)}`,
      type: 'wait',
      targetPassageId: null,
      label: 'Wait for more input',
      features: this.encodeActionFeatures('wait', false, 0),
      metadata: { relationType: 'wait', confidence: 1.0, distance: 0, isVisited: false }
    }
  }

  private encodeActionFeatures(type: ActionType, isVisited: boolean, weight: number): number[] {
    // Fixed feature encoding for action types (12 dimensions)
    const typeEncoding: Record<ActionType, number[]> = {
      continue: [1,0,0,0,0,0,0,0],
      structural_neighbor: [0,1,0,0,0,0,0,0],
      reference_link: [0,0,1,0,0,0,0,0],
      return: [0,0,0,1,0,0,0,0],
      explore: [0,0,0,0,1,0,0,0],
      stop: [0,0,0,0,0,1,0,0],
      wait: [0,0,0,0,0,0,1,0],
      look_back: [0,0,0,0,0,0,0,1]
    }
    
    return [
      ...typeEncoding[type],
      isVisited ? 1 : 0,
      weight,
      0, 0 // Padding to 12
    ]
  }

  // ---------------------------------------------------------------------------
  // Action Selection
  // ---------------------------------------------------------------------------

  selectAction(
    currentObservation: ReaderInput,
    currentPassageId: string,
    visitedPassages: Set<string>,
    recentPlaces: string[]
  ): ActionChoice {
    const state = this.stateManager.getState()
    const options = this.generateOptions(currentObservation, currentPassageId, visitedPassages, recentPlaces)
    
    if (options.length < this.config.minOptions) {
      // Add dummy options if needed
      while (options.length < this.config.minOptions) {
        options.push(this.createWaitOption())
      }
    }

    // Score each option
    const scores = this.scoreOptions(options, state.stateVector)
    
    // Apply softmax with temperature
    const normalized = this.softmax(scores, this.config.temperature)
    
    // Epsilon-greedy exploration
    let choice: number
    if (this.rng() < this.config.explorationRate) {
      choice = Math.floor(this.rng() * options.length)
    } else {
      choice = normalized.indexOf(Math.max(...normalized))
    }

    // Compute entropy and confidence
    const entropy = -normalized.reduce((sum, p) => sum + (p > 0 ? p * Math.log2(p) : 0), 0)
    const confidence = normalized[choice]

    const choiceRecord: ActionChoice = {
      choiceId: `choice_${uuidv4().slice(0, 8)}`,
      timestamp: Date.now(),
      selectedActionId: options[choice].actionId,
      selectedOption: options[choice],
      allOptions: options,
      scores,
      normalizedScores: normalized,
      entropy,
      confidence,
      stateVector: [...state.stateVector],
      pressure: state.pressure,
      uncertainty: state.uncertainty
    }

    this.choiceHistory.push(choiceRecord)
    if (this.choiceHistory.length > 1000) this.choiceHistory.shift()

    return choiceRecord
  }

  private scoreOptions(options: ActionOption[], stateVector: number[]): number[] {
    return options.map(option => {
      // Score = dot product of state vector with option features
      // + bias from pressure/uncertainty
      let score = 0
      const minLen = Math.min(stateVector.length, option.features.length)
      for (let i = 0; i < minLen; i++) {
        score += stateVector[i] * option.features[i]
      }
      
      // Modulate by metadata
      score *= option.metadata.confidence || 1.0
      
      // Pressure encourages action (except stop/wait)
      if (option.type !== 'stop' && option.type !== 'wait') {
        score += stateVector.length > 12 ? stateVector[12] * 0.5 : 0 // Pressure proxy
      }
      
      // Uncertainty encourages exploration/wait
      if (option.type === 'explore' || option.type === 'wait') {
        score += (1 - (stateVector.length > 13 ? stateVector[13] : 0.5)) * 0.3
      }
      
      // Visited penalty for exploration
      if (option.type === 'explore' && option.metadata.isVisited) {
        score -= 0.5
      }
      
      return score
    })
  }

  private softmax(scores: number[], temperature: number): number[] {
    if (temperature <= 0) {
      // Argmax
      const result = new Array(scores.length).fill(0)
      result[scores.indexOf(Math.max(...scores))] = 1
      return result
    }
    
    const maxScore = Math.max(...scores)
    const expScores = scores.map(s => Math.exp((s - maxScore) / temperature))
    const sum = expScores.reduce((a, b) => a + b, 0)
    return expScores.map(v => v / sum)
  }

  // ---------------------------------------------------------------------------
  // Outcome Processing
  // ---------------------------------------------------------------------------

  recordOutcome(outcome: ActionOutcome): void {
    this.outcomeHistory.push(outcome)
    if (this.outcomeHistory.length > 1000) this.outcomeHistory.shift()

    // Find corresponding choice
    const choice = this.choiceHistory.find(c => c.choiceId === outcome.choiceId)
    if (choice) {
      // Update state based on outcome
      const outcomeValue = outcome.technicalSuccess ? 1 : outcome.status === 'ambiguous' ? 0.5 : 0
      const actionVector = choice.selectedOption.features
      this.stateManager.recordAction(actionVector, 
        outcome.technicalSuccess ? 'success' : outcome.status === 'ambiguous' ? 'ambiguous' : 'failure'
      )
    }
  }

  // ---------------------------------------------------------------------------
  // Statistics
  // ---------------------------------------------------------------------------

  getChoiceHistory(limit: number = 100): ActionChoice[] {
    return this.choiceHistory.slice(-limit)
  }

  getOutcomeHistory(limit: number = 100): ActionOutcome[] {
    return this.outcomeHistory.slice(-limit)
  }

  getActionDistribution(): Record<ActionType, number> {
    const dist: Record<ActionType, number> = {
      continue: 0, structural_neighbor: 0, reference_link: 0,
      return: 0, explore: 0, stop: 0, wait: 0, look_back: 0
    }
    for (const choice of this.choiceHistory) {
      dist[choice.selectedOption.type]++
    }
    return dist
  }

  getSuccessRateByAction(): Record<ActionType, { total: number; success: number; rate: number }> {
    const stats: Record<ActionType, { total: number; success: number; rate: number }> = {
      continue: { total: 0, success: 0, rate: 0 },
      structural_neighbor: { total: 0, success: 0, rate: 0 },
      reference_link: { total: 0, success: 0, rate: 0 },
      return: { total: 0, success: 0, rate: 0 },
      explore: { total: 0, success: 0, rate: 0 },
      stop: { total: 0, success: 0, rate: 0 },
      wait: { total: 0, success: 0, rate: 0 },
      look_back: { total: 0, success: 0, rate: 0 }
    }

    for (const outcome of this.outcomeHistory) {
      const choice = this.choiceHistory.find(c => c.choiceId === outcome.choiceId)
      if (choice) {
        const type = choice.selectedOption.type
        stats[type].total++
        if (outcome.technicalSuccess) stats[type].success++
        stats[type].rate = stats[type].total > 0 ? stats[type].success / stats[type].total : 0
      }
    }

    return stats
  }

  // ---------------------------------------------------------------------------
  // Serialization
  // ---------------------------------------------------------------------------

  toJSON(): string {
    return JSON.stringify({
      config: this.config,
      choiceHistory: this.choiceHistory.slice(-500),
      outcomeHistory: this.outcomeHistory.slice(-500)
    })
  }

  static fromJSON(json: string, stateManager: ReaderStateManager, worldMap: WorldMapBuilder): ActionSelector {
    const data = JSON.parse(json)
    const selector = new ActionSelector(stateManager, worldMap, data.config)
    selector.choiceHistory = data.choiceHistory || []
    selector.outcomeHistory = data.outcomeHistory || []
    return selector
  }
}