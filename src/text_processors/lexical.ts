/**
 * Lexical Processor - Extracts lexical patterns from text.
 * Part of the sensor families: Lexical patterns.
 */

import { TextWorldObservation } from '../textworld'

export interface LexicalSignal {
  // Word frequency features
  uniqueWordCount: number
  typeTokenRatio: number // unique words / total words
  hapaxLegomenaRatio: number // words appearing once / unique words
  
  // N-gram features (character and word)
  charBigramEntropy: number
  charTrigramEntropy: number
  wordBigramEntropy: number
  
  // Lexical richness
  brunetsIndex: number // W = N^(1-V^0.172) where V = type-token ratio
  honoresStatistic: number // Hapax-based richness measure
  
  // Part-of-speech proxies (heuristic)
  nounLikeCount: number // capitalized words not at sentence start
  verbLikeCount: number // words ending in common verb suffixes
  adjectiveLikeCount: number // words ending in common adj suffixes
  functionWordRatio: number // common function words / total words
  
  // Domain-specific vocabulary signals
  technicalTermDensity: number // words with caps/numbers/hyphens
  numberDensity: number
  dateLikePatterns: number
  urlLikePatterns: number
  
  // Co-occurrence signatures (top co-occurring words with current passage)
  // This would need a corpus - for now, local co-occurrence
  localCooccurrenceEntropy: number
  
  // Raw features
  topWords: Array<{word: string, count: number}>
}

const FUNCTION_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
  'by', 'from', 'as', 'is', 'was', 'are', 'were', 'be', 'been', 'being', 'have', 'has', 'had',
  'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'must', 'can',
  'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they',
  'me', 'him', 'her', 'us', 'them', 'my', 'your', 'his', 'her', 'its', 'our', 'their',
  'mine', 'yours', 'hers', 'ours', 'theirs', 'am', 'is', 'are', 'was', 'were'
])

const VERB_SUFFIXES = ['ing', 'ed', 'ize', 'ise', 'ate', 'ify', 'en']
const ADJ_SUFFIXES = ['able', 'ible', 'al', 'ful', 'less', 'ous', 'ive', 'ent', 'ant', 'ic', 'ical', 'ish', 'like', 'y']

export class LexicalProcessor {
  private tokenize(text: string): string[] {
    return text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []
  }

  private getCharNgrams(text: string, n: number): string[] {
    const clean = text.toLowerCase().replace(/\s+/g, '')
    const ngrams: string[] = []
    for (let i = 0; i <= clean.length - n; i++) {
      ngrams.push(clean.slice(i, i + n))
    }
    return ngrams
  }

  private getWordNgrams(tokens: string[], n: number): string[] {
    const ngrams: string[] = []
    for (let i = 0; i <= tokens.length - n; i++) {
      ngrams.push(tokens.slice(i, i + n).join(' '))
    }
    return ngrams
  }

  private entropy(items: string[]): number {
    const counts: Record<string, number> = {}
    for (const item of items) {
      counts[item] = (counts[item] || 0) + 1
    }
    const total = items.length
    if (total === 0) return 0
    return -Object.values(counts).reduce((acc, count) => {
      const p = count / total
      return acc + p * Math.log2(p)
    }, 0)
  }

  private brunetsIndex(tokens: string[]): number {
    const N = tokens.length
    const V = new Set(tokens).size / N
    if (N === 0 || V === 0) return 0
    return Math.pow(N, 1 - Math.pow(V, 0.172))
  }

  private honoresStatistic(tokens: string[]): number {
    const counts: Record<string, number> = {}
    for (const token of tokens) {
      counts[token] = (counts[token] || 0) + 1
    }
    const V = Object.keys(counts).length
    const V1 = Object.values(counts).filter(c => c === 1).length
    if (V === 0 || V1 === 0) return 0
    // When every word is a hapax (common in a short passage) the classic
    // formula divides by zero; floor the denominator so it stays finite.
    return 100 * Math.log10(V) / Math.max(1 - V1 / V, 1 / (V + 1))
  }

  process(observation: TextWorldObservation): LexicalSignal {
    const text = observation.passage.text
    const tokens = this.tokenize(text)
    const words = text.split(/\s+/).filter(w => w.length > 0)
    
    if (tokens.length === 0) {
      return this.emptySignal()
    }

    const uniqueWords = new Set(tokens)
    const uniqueCount = uniqueWords.size
    const typeTokenRatio = uniqueCount / tokens.length
    
    // Hapax legomena (words appearing once)
    const wordCounts: Record<string, number> = {}
    for (const token of tokens) {
      wordCounts[token] = (wordCounts[token] || 0) + 1
    }
    const hapaxCount = Object.values(wordCounts).filter(c => c === 1).length
    const hapaxLegomenaRatio = uniqueCount > 0 ? hapaxCount / uniqueCount : 0

    // N-gram entropies
    const charBigrams = this.getCharNgrams(text, 2)
    const charTrigrams = this.getCharNgrams(text, 3)
    const wordBigrams = this.getWordNgrams(tokens, 2)
    
    const charBigramEntropy = this.entropy(charBigrams)
    const charTrigramEntropy = this.entropy(charTrigrams)
    const wordBigramEntropy = this.entropy(wordBigrams)

    // Lexical richness indices
    const brunetsIndex = this.brunetsIndex(tokens)
    const honoresStatistic = this.honoresStatistic(tokens)

    // POS proxies
    let nounLikeCount = 0
    let verbLikeCount = 0
    let adjectiveLikeCount = 0
    let functionWordCount = 0
    let technicalTermCount = 0
    let numberCount = 0
    let dateLikeCount = 0
    let urlLikeCount = 0

    for (const word of words) {
      const lower = word.toLowerCase()
      
      // Function words
      if (FUNCTION_WORDS.has(lower)) {
        functionWordCount++
      }
      
      // Noun-like: capitalized mid-sentence (heuristic)
      if (/^[A-Z][a-z]+$/.test(word) && !/^[A-Z][a-z]+[.!?]/.test(word)) {
        nounLikeCount++
      }
      
      // Verb-like suffixes
      if (VERB_SUFFIXES.some(s => lower.endsWith(s))) {
        verbLikeCount++
      }
      
      // Adjective-like suffixes
      if (ADJ_SUFFIXES.some(s => lower.endsWith(s))) {
        adjectiveLikeCount++
      }
      
      // Technical terms: contains caps, numbers, hyphens, underscores
      if (/[A-Z].*[A-Z]|[0-9]|[-_][A-Za-z]/.test(word)) {
        technicalTermCount++
      }
      
      // Numbers
      if (/^\d+(\.\d+)?$/.test(word)) {
        numberCount++
      }
      
      // Date-like
      if (/\d{4}[-/.]\d{2}[-/.]\d{2}|\d{2}[-/.]\d{2}[-/.]\d{4}/.test(word)) {
        dateLikeCount++
      }
      
      // URL-like
      if (/https?:\/\/|www\./.test(word)) {
        urlLikeCount++
      }
    }

    const totalWords = words.length || 1
    const functionWordRatio = functionWordCount / totalWords
    const technicalTermDensity = technicalTermCount / totalWords
    const numberDensity = numberCount / totalWords

    // Local co-occurrence entropy (within passage)
    const localCooccurrenceEntropy = wordBigramEntropy

    // Top words
    const topWords = Object.entries(wordCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([word, count]) => ({ word, count }))

    return {
      uniqueWordCount: uniqueCount,
      typeTokenRatio,
      hapaxLegomenaRatio,
      charBigramEntropy,
      charTrigramEntropy,
      wordBigramEntropy,
      brunetsIndex,
      honoresStatistic,
      nounLikeCount,
      verbLikeCount,
      adjectiveLikeCount,
      functionWordRatio,
      technicalTermDensity,
      numberDensity,
      dateLikePatterns: dateLikeCount,
      urlLikePatterns: urlLikeCount,
      localCooccurrenceEntropy,
      topWords
    }
  }

  private emptySignal(): LexicalSignal {
    return {
      uniqueWordCount: 0,
      typeTokenRatio: 0,
      hapaxLegomenaRatio: 0,
      charBigramEntropy: 0,
      charTrigramEntropy: 0,
      wordBigramEntropy: 0,
      brunetsIndex: 0,
      honoresStatistic: 0,
      nounLikeCount: 0,
      verbLikeCount: 0,
      adjectiveLikeCount: 0,
      functionWordRatio: 0,
      technicalTermDensity: 0,
      numberDensity: 0,
      dateLikePatterns: 0,
      urlLikePatterns: 0,
      localCooccurrenceEntropy: 0,
      topWords: []
    }
  }

  processBatch(observations: TextWorldObservation[]): LexicalSignal[] {
    return observations.map(obs => this.process(obs))
  }
}