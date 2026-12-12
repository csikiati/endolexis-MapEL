/**
 * Surface Form Processor - Extracts surface-level textual features.
 * Part of the sensor families: Surface form.
 */

import { TextWorldObservation } from '../textworld'

export interface SurfaceSignal {
  // Length metrics
  charLength: number
  tokenCount: number
  wordCount: number
  sentenceCount: number
  
  // Rhythm metrics
  avgSentenceLength: number
  avgWordLength: number
  tokenRhythmEntropy: number // entropy of token lengths
  
  // Punctuation patterns
  punctuationDensity: number
  punctuationTypes: Record<string, number>
  hasQuestionMark: boolean
  hasExclamationMark: boolean
  hasEllipsis: boolean
  hasQuotes: boolean
  
  // Repetition patterns
  wordRepetitionRate: number // fraction of repeated words
  charRepetitionRate: number
  
  // Capitalization
  uppercaseRatio: number
  titleCaseWords: number
  allCapsWords: number
  
  // Raw text sample (first/last 100 chars)
  textPreview: string
}

export class SurfaceProcessor {
  private tokenize(text: string): string[] {
    // Simple tokenization - split on whitespace and punctuation
    return text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []
  }

  private countPunctuation(text: string): Record<string, number> {
    const counts: Record<string, number> = {}
    for (const char of text) {
      if (/[\p{P}\p{S}]/u.test(char)) {
        counts[char] = (counts[char] || 0) + 1
      }
    }
    return counts
  }

  private entropy(values: number[]): number {
    const sum = values.reduce((a, b) => a + b, 0)
    if (sum === 0) return 0
    return -values
      .filter(v => v > 0)
      .map(v => v / sum)
      .reduce((acc, p) => acc + p * Math.log2(p), 0)
  }

  process(observation: TextWorldObservation): SurfaceSignal {
    const text = observation.passage.text
    const tokens = this.tokenize(text)
    const words = text.split(/\s+/).filter(w => w.length > 0)
    const sentences = text.split(/(?<=[.!?])\s+/).filter(s => s.trim().length > 0)
    
    const punctuation = this.countPunctuation(text)
    const totalPunct = Object.values(punctuation).reduce((a, b) => a + b, 0)
    
    // Token length entropy
    const tokenLengths = tokens.map(t => t.length)
    const lengthCounts: Record<number, number> = {}
    for (const len of tokenLengths) {
      lengthCounts[len] = (lengthCounts[len] || 0) + 1
    }
    const tokenRhythmEntropy = this.entropy(Object.values(lengthCounts))
    
    // Word repetition
    const wordCounts: Record<string, number> = {}
    for (const word of words.map(w => w.toLowerCase())) {
      wordCounts[word] = (wordCounts[word] || 0) + 1
    }
    const repeatedWords = Object.values(wordCounts).filter(c => c > 1).length
    const wordRepetitionRate = words.length > 0 ? repeatedWords / Object.keys(wordCounts).length : 0
    
    // Character repetition
    const charCounts: Record<string, number> = {}
    for (const char of text.toLowerCase()) {
      charCounts[char] = (charCounts[char] || 0) + 1
    }
    const repeatedChars = Object.values(charCounts).filter(c => c > 1).length
    const charRepetitionRate = text.length > 0 ? repeatedChars / Object.keys(charCounts).length : 0

    // Capitalization
    const upperChars = text.match(/[A-Z]/g)?.length || 0
    const alphaChars = text.match(/[A-Za-z]/g)?.length || 1
    const uppercaseRatio = upperChars / alphaChars
    
    const titleCaseWords = words.filter(w => /^[A-Z][a-z]+$/.test(w)).length
    const allCapsWords = words.filter(w => /^[A-Z]{2,}$/.test(w)).length

    return {
      charLength: text.length,
      tokenCount: tokens.length,
      wordCount: words.length,
      sentenceCount: sentences.length,
      avgSentenceLength: sentences.length > 0 ? text.length / sentences.length : 0,
      avgWordLength: words.length > 0 ? text.length / words.length : 0,
      tokenRhythmEntropy,
      punctuationDensity: text.length > 0 ? totalPunct / text.length : 0,
      punctuationTypes: punctuation,
      hasQuestionMark: text.includes('?'),
      hasExclamationMark: text.includes('!'),
      hasEllipsis: text.includes('…') || text.includes('...'),
      hasQuotes: /["'„"''«»]/.test(text),
      wordRepetitionRate,
      charRepetitionRate,
      uppercaseRatio,
      titleCaseWords,
      allCapsWords,
      textPreview: text.slice(0, 100) + (text.length > 100 ? '...' : '')
    }
  }

  processBatch(observations: TextWorldObservation[]): SurfaceSignal[] {
    return observations.map(obs => this.process(obs))
  }
}