/**
 * Temporal Processor - Extracts time and change signals.
 * Part of the sensor families: Time and change.
 */

import { TextWorldObservation } from '../textworld'

export interface TemporalSignal {
  // Document temporal metadata
  documentTimestamp: number | null
  documentAge: number | null // ms since document creation
  versionNumber: number | null
  
  // Passage position in temporal sequence
  sequenceIndex: number
  totalInSequence: number
  relativePosition: number // 0-1
  
  // Change signals (would need version comparison)
  changeMagnitude: number // 0-1, how much this differs from previous version
  changeType: 'none' | 'minor' | 'major' | 'structural'
  
  // Event ordering
  precedesEventCount: number
  followsEventCount: number
  isEventBoundary: boolean
  
  // Temporal expressions in text
  temporalExpressionCount: number
  hasExplicitDate: boolean
  hasRelativeTime: boolean
  hasDuration: boolean
  tenseDistribution: Record<string, number> // past, present, future
  
  // Reader history (would be populated by ReaderMemory)
  visitCount: number
  lastVisitTime: number | null
  timeSinceLastVisit: number | null
  firstVisitTime: number | null
}

export class TemporalProcessor {
  private temporalExpressions = [
    /\b(yesterday|today|tomorrow|now|then|later|earlier|before|after)\b/gi,
    /\b(\d{1,2}[:.]\d{2})\b/g, // time
    /\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/gi,
    /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi,
    /\b(\d{4})\b/g, // year
    /\b(seconds?|minutes?|hours?|days?|weeks?|months?|years?)\b/gi
  ]

  private tensePatterns = {
    past: /\b(was|were|had|did|went|came|saw|said|thought|felt|knew|took|gave|made|got)\b/gi,
    present: /\b(is|are|am|has|have|do|does|go|goes|come|comes|see|sees|say|says|think|thinks|feel|feels|know|knows|take|takes|give|gives|make|makes|get|gets)\b/gi,
    future: /\b(will|shall|going to|gonna|would|could|should|might|may)\b/gi
  }

  process(observation: TextWorldObservation): TemporalSignal {
    const { passage, documentContext } = observation
    const text = passage.text
    
    // Document version ordinal comes from the world's version order, never from
    // parsing an opaque stable ID (that would turn a hash into a fake sensor).
    const versionNumber = documentContext.versionNumber
    
    // Temporal expressions in text
    let temporalExpressionCount = 0
    let hasExplicitDate = false
    let hasRelativeTime = false
    let hasDuration = false
    
    for (const pattern of this.temporalExpressions) {
      const matches = text.match(pattern)
      if (matches) {
        temporalExpressionCount += matches.length
        if (/\d{4}[-/.]\d{2}/.test(matches[0]) || /\d{2}[-/.]\d{2}[-/.]\d{4}/.test(matches[0])) {
          hasExplicitDate = true
        }
        if (/yesterday|today|tomorrow|now|then|later|earlier|before|after/i.test(matches[0])) {
          hasRelativeTime = true
        }
        if (/seconds?|minutes?|hours?|days?|weeks?|months?|years?/i.test(matches[0])) {
          hasDuration = true
        }
      }
    }
    
    // Tense distribution
    const tenseDistribution: Record<string, number> = {}
    for (const [tense, pattern] of Object.entries(this.tensePatterns)) {
      const matches = text.match(pattern)
      tenseDistribution[tense] = matches ? matches.length : 0
    }
    
    // Passage position (from document context)
    const sequenceIndex = (passage.metadata.paragraphIndex as number) || 0
    
    return {
      documentTimestamp: null, // Would come from document metadata
      documentAge: null,
      versionNumber,
      sequenceIndex,
      totalInSequence: 0, // Would need document-level count
      relativePosition: documentContext.positionInDocument,
      changeMagnitude: 0, // Would need version comparison
      changeType: 'none',
      precedesEventCount: 0,
      followsEventCount: 0,
      isEventBoundary: passage.metadata.isSectionStart as boolean || false,
      temporalExpressionCount,
      hasExplicitDate,
      hasRelativeTime,
      hasDuration,
      tenseDistribution,
      visitCount: 0, // Populated by ReaderMemory
      lastVisitTime: null,
      timeSinceLastVisit: null,
      firstVisitTime: null
    }
  }

  // Update with reader history
  enrichWithHistory(signal: TemporalSignal, history: {
    visitCount: number
    lastVisitTime: number | null
    firstVisitTime: number | null
  }): TemporalSignal {
    const now = Date.now()
    return {
      ...signal,
      visitCount: history.visitCount,
      lastVisitTime: history.lastVisitTime,
      timeSinceLastVisit: history.lastVisitTime ? now - history.lastVisitTime : null,
      firstVisitTime: history.firstVisitTime
    }
  }

  processBatch(observations: TextWorldObservation[]): TemporalSignal[] {
    return observations.map(obs => this.process(obs))
  }
}