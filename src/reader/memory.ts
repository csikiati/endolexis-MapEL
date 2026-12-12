/**
 * Reader Memory - Long-term and working memory for the Reader.
 * Stores visit history, patterns, and temporal context.
 */

import { v4 as uuidv4 } from 'uuid'

// ============================================================================
// Types
// ============================================================================

export interface VisitRecord {
  visitId: string
  passageId: string
  timestamp: number
  observationId: string
  stateVector: number[]
  uncertainty: number
  actionTaken?: string
  outcome?: 'success' | 'failure' | 'ambiguous'
  dwellTime: number // ms spent at this passage
}

export interface PassageMemory {
  passageId: string
  visitCount: number
  firstVisitTime: number
  lastVisitTime: number
  totalDwellTime: number
  avgUncertainty: number
  commonActions: Map<string, number> // action -> count
  outcomes: Map<string, number> // outcome -> count
  associatedPatterns: string[] // pattern IDs
  strength: number // Memory strength 0-1
}

export interface TemporalContext {
  currentSequence: VisitRecord[] // Current reading session
  recentPassages: string[] // Last N passage IDs
  returnHistory: Map<string, number[]> // passageId -> return timestamps
  sessionStartTime: number
}

export interface MemoryStats {
  totalVisits: number
  uniquePassages: number
  totalDwellTime: number
  avgDwellTime: number
  strongestMemory: PassageMemory | null
  weakestMemory: PassageMemory | null
}

// ============================================================================
// Reader Memory
// ============================================================================

export class ReaderMemory {
  private visits: VisitRecord[] = []
  private passageMemories: Map<string, PassageMemory> = new Map()
  private temporalContext: TemporalContext
  private maxVisits = 50000
  private maxPassageMemories = 10000
  private currentVisitStart: number = 0

  constructor() {
    this.temporalContext = {
      currentSequence: [],
      recentPassages: [],
      returnHistory: new Map(),
      sessionStartTime: Date.now()
    }
  }

  // ---------------------------------------------------------------------------
  // Visit Recording
  // ---------------------------------------------------------------------------

  startVisit(passageId: string, observationId: string, stateVector: number[], uncertainty: number): void {
    this.currentVisitStart = Date.now()
    
    // End previous visit if any
    if (this.temporalContext.currentSequence.length > 0) {
      const lastVisit = this.temporalContext.currentSequence[this.temporalContext.currentSequence.length - 1]
      lastVisit.dwellTime = this.currentVisitStart - lastVisit.timestamp
    }
  }

  endVisit(
    passageId: string, 
    observationId: string, 
    stateVector: number[], 
    uncertainty: number,
    actionTaken?: string,
    outcome?: 'success' | 'failure' | 'ambiguous'
  ): VisitRecord {
    const now = Date.now()
    const dwellTime = now - this.currentVisitStart
    
    const visit: VisitRecord = {
      visitId: `visit_${uuidv4().slice(0, 8)}`,
      passageId,
      timestamp: this.currentVisitStart,
      observationId,
      stateVector: [...stateVector],
      uncertainty,
      actionTaken,
      outcome,
      dwellTime
    }

    this.visits.push(visit)
    if (this.visits.length > this.maxVisits) {
      this.visits.shift()
    }

    // Update passage memory
    this.updatePassageMemory(visit)

    // Update temporal context
    this.temporalContext.currentSequence.push(visit)
    this.temporalContext.recentPassages.push(passageId)
    if (this.temporalContext.recentPassages.length > 50) {
      this.temporalContext.recentPassages.shift()
    }

    // Track returns
    const returns = this.temporalContext.returnHistory.get(passageId) || []
    returns.push(this.currentVisitStart)
    if (returns.length > 20) returns.shift()
    this.temporalContext.returnHistory.set(passageId, returns)

    this.currentVisitStart = now
    return visit
  }

  private updatePassageMemory(visit: VisitRecord): void {
    let memory = this.passageMemories.get(visit.passageId)
    
    if (!memory) {
      memory = {
        passageId: visit.passageId,
        visitCount: 0,
        firstVisitTime: visit.timestamp,
        lastVisitTime: visit.timestamp,
        totalDwellTime: 0,
        avgUncertainty: 0,
        commonActions: new Map(),
        outcomes: new Map(),
        associatedPatterns: [],
        strength: 0
      }
      this.passageMemories.set(visit.passageId, memory)
    }

    // Update stats
    memory.visitCount++
    memory.lastVisitTime = visit.timestamp
    memory.totalDwellTime += visit.dwellTime
    
    // Running average of uncertainty
    memory.avgUncertainty = (memory.avgUncertainty * (memory.visitCount - 1) + visit.uncertainty) / memory.visitCount

    if (visit.actionTaken) {
      const count = memory.commonActions.get(visit.actionTaken) || 0
      memory.commonActions.set(visit.actionTaken, count + 1)
    }

    if (visit.outcome) {
      const count = memory.outcomes.get(visit.outcome) || 0
      memory.outcomes.set(visit.outcome, count + 1)
    }

    // Memory strength: log-scaled visit count * recency * inverse uncertainty
    const recency = 1 / (1 + (Date.now() - memory.lastVisitTime) / (1000 * 60 * 60 * 24)) // Days
    memory.strength = Math.min(1.0, Math.log10(memory.visitCount + 1) * recency * (1 - memory.avgUncertainty))

    // Enforce max passage memories
    if (this.passageMemories.size > this.maxPassageMemories) {
      // Remove weakest memory
      let weakest: PassageMemory | null = null
      for (const m of this.passageMemories.values()) {
        if (!weakest || m.strength < weakest.strength) {
          weakest = m
        }
      }
      if (weakest) {
        this.passageMemories.delete(weakest.passageId)
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Memory Queries
  // ---------------------------------------------------------------------------

  getPassageMemory(passageId: string): PassageMemory | undefined {
    return this.passageMemories.get(passageId)
  }

  getVisitHistory(passageId: string, limit: number = 10): VisitRecord[] {
    return this.visits
      .filter(v => v.passageId === passageId)
      .slice(-limit)
      .reverse()
  }

  getRecentVisits(limit: number = 20): VisitRecord[] {
    return this.visits.slice(-limit).reverse()
  }

  getTemporalContext(): Readonly<TemporalContext> {
    return this.temporalContext
  }

  // Return intervals for a passage
  getReturnIntervals(passageId: string): number[] {
    const returns = this.temporalContext.returnHistory.get(passageId) || []
    const intervals: number[] = []
    for (let i = 1; i < returns.length; i++) {
      intervals.push(returns[i] - returns[i - 1])
    }
    return intervals
  }

  // Average return interval
  getAvgReturnInterval(passageId: string): number | null {
    const intervals = this.getReturnIntervals(passageId)
    if (intervals.length === 0) return null
    return intervals.reduce((a, b) => a + b, 0) / intervals.length
  }

  // Passages visited in current session
  getSessionPassages(): string[] {
    return [...this.temporalContext.recentPassages]
  }

  // Passages never returned to (one-time visits)
  getOneTimeVisits(): PassageMemory[] {
    return Array.from(this.passageMemories.values())
      .filter(m => m.visitCount === 1)
  }

  // Most frequently visited
  getMostVisited(limit: number = 10): PassageMemory[] {
    return Array.from(this.passageMemories.values())
      .sort((a, b) => b.visitCount - a.visitCount)
      .slice(0, limit)
  }

  // Strongest memories
  getStrongestMemories(limit: number = 10): PassageMemory[] {
    return Array.from(this.passageMemories.values())
      .sort((a, b) => b.strength - a.strength)
      .slice(0, limit)
  }

  // ---------------------------------------------------------------------------
  // Working Memory / Context
  // ---------------------------------------------------------------------------

  getWorkingMemory(windowSize: number = 5): VisitRecord[] {
    return this.temporalContext.currentSequence.slice(-windowSize)
  }

  // Predict next passage based on transition history
  predictNextPassage(currentPassageId: string): string | null {
    // Find visits where currentPassageId was visited, then see what followed
    const transitions: Record<string, number> = {}
    
    for (let i = 0; i < this.visits.length - 1; i++) {
      if (this.visits[i].passageId === currentPassageId) {
        const next = this.visits[i + 1].passageId
        transitions[next] = (transitions[next] || 0) + 1
      }
    }

    let bestNext: string | null = null
    let bestCount = 0
    for (const [passage, count] of Object.entries(transitions)) {
      if (count > bestCount) {
        bestCount = count
        bestNext = passage
      }
    }

    return bestNext
  }

  // ---------------------------------------------------------------------------
  // Statistics
  // ---------------------------------------------------------------------------

  getStats(): MemoryStats {
    const passages = Array.from(this.passageMemories.values())
    const totalVisits = this.visits.length
    const uniquePassages = passages.length
    const totalDwellTime = passages.reduce((sum, m) => sum + m.totalDwellTime, 0)
    const avgDwellTime = totalVisits > 0 ? totalDwellTime / totalVisits : 0

    let strongest: PassageMemory | null = null
    let weakest: PassageMemory | null = null

    for (const m of passages) {
      if (!strongest || m.strength > strongest.strength) strongest = m
      if (!weakest || m.strength < weakest.strength) weakest = m
    }

    return {
      totalVisits,
      uniquePassages,
      totalDwellTime,
      avgDwellTime,
      strongestMemory: strongest,
      weakestMemory: weakest
    }
  }

  // ---------------------------------------------------------------------------
  // Serialization
  // ---------------------------------------------------------------------------

  toJSON(): string {
    return JSON.stringify({
      visits: this.visits.slice(-1000), // Keep last 1000
      passageMemories: Array.from(this.passageMemories.entries()),
      temporalContext: {
        currentSequence: this.temporalContext.currentSequence.slice(-100),
        recentPassages: this.temporalContext.recentPassages,
        returnHistory: Array.from(this.temporalContext.returnHistory.entries()),
        sessionStartTime: this.temporalContext.sessionStartTime
      }
    })
  }

  static fromJSON(json: string): ReaderMemory {
    const data = JSON.parse(json)
    const memory = new ReaderMemory()
    memory.visits = data.visits || []
    memory.passageMemories = new Map(
      (data.passageMemories || []).map(([k, v]: [string, any]) => [
        k, { ...v, commonActions: new Map(v.commonActions), outcomes: new Map(v.outcomes) }
      ])
    )
    memory.temporalContext = {
      currentSequence: data.temporalContext?.currentSequence || [],
      recentPassages: data.temporalContext?.recentPassages || [],
      returnHistory: new Map(data.temporalContext?.returnHistory || []),
      sessionStartTime: data.temporalContext?.sessionStartTime || Date.now()
    }
    return memory
  }

  clear(): void {
    this.visits.length = 0
    this.passageMemories.clear()
    this.temporalContext = {
      currentSequence: [],
      recentPassages: [],
      returnHistory: new Map(),
      sessionStartTime: Date.now()
    }
  }
}