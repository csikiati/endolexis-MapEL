/**
 * Candidate Generator - Generates candidate bursts for Mouth evaluation.
 * Supports multiple generation strategies.
 */

import { CandidateBurst, LLMProvider } from './adapter'
import { v4 as uuidv4 } from 'uuid'

// ============================================================================
// Types
// ============================================================================

export interface GenerationStrategy {
  name: string
  generate(context: string, count: number, maxWords: number): Promise<CandidateBurst[]>
}

export interface CandidateGeneratorConfig {
  strategies: GenerationStrategy[]
  defaultStrategy: string
  maxCandidates: number
  maxWordsPerBurst: number
}

// ============================================================================
// Built-in Strategies
// ============================================================================

export class LLMStrategy implements GenerationStrategy {
  name = 'llm'
  private llm: LLMProvider
  private temperature: number

  constructor(llm: LLMProvider, temperature: number = 0.7) {
    this.llm = llm
    this.temperature = temperature
  }

  async generate(context: string, count: number, maxWords: number): Promise<CandidateBurst[]> {
    const prompt = `${context}\n\nContinue briefly (max ${maxWords} words):`
    const maxTokens = maxWords * 2

    try {
      const generations = await this.llm.generate(prompt, {
        maxTokens,
        temperature: this.temperature,
        n: count
      })

      return generations.map((text, i) => ({
        burstId: `burst_llm_${uuidv4().slice(0, 8)}_${i}`,
        text: text.trim(),
        wordCount: text.trim().split(/\s+/).length,
        features: [],
        metadata: {
          promptUsed: prompt,
          modelName: this.llm.modelName,
          temperature: this.temperature,
          generatedAt: Date.now()
        }
      }))
    } catch {
      return []
    }
  }
}

export class TemplateStrategy implements GenerationStrategy {
  name = 'template'
  private templates: string[] = [
    'I see.',
    'Interesting.',
    'Tell me more.',
    'What happens next?',
    'I understand.',
    'Continue.',
    'Go on.',
    'And then?'
  ]

  async generate(context: string, count: number, maxWords: number): Promise<CandidateBurst[]> {
    const shuffled = [...this.templates].sort(() => Math.random() - 0.5)
    return shuffled.slice(0, count).map((text, i) => ({
      burstId: `burst_template_${uuidv4().slice(0, 8)}_${i}`,
      text,
      wordCount: text.split(/\s+/).length,
      features: [],
      metadata: {
        promptUsed: 'template',
        modelName: 'template',
        temperature: 0,
        generatedAt: Date.now()
      }
    }))
  }
}

export class ContextualStrategy implements GenerationStrategy {
  name = 'contextual'
  private llm: LLMProvider

  constructor(llm: LLMProvider) {
    this.llm = llm
  }

  async generate(context: string, count: number, maxWords: number): Promise<CandidateBurst[]> {
    // Extract key entities/topics from context
    const words = context.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []
    const freq: Record<string, number> = {}
    for (const w of words) freq[w] = (freq[w] || 0) + 1
    const topWords = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 5).map(e => e[0])

    const prompt = `Context keywords: ${topWords.join(', ')}\n\nGenerate a brief response (max ${maxWords} words) that relates to these topics:`
    const maxTokens = maxWords * 2

    try {
      const generations = await this.llm.generate(prompt, {
        maxTokens,
        temperature: 0.8,
        n: count
      })

      return generations.map((text, i) => ({
        burstId: `burst_contextual_${uuidv4().slice(0, 8)}_${i}`,
        text: text.trim(),
        wordCount: text.trim().split(/\s+/).length,
        features: [],
        metadata: {
          promptUsed: prompt,
          modelName: this.llm.modelName,
          temperature: 0.8,
          generatedAt: Date.now()
        }
      }))
    } catch {
      return []
    }
  }
}

export class RetrievalStrategy implements GenerationStrategy {
  name = 'retrieval'
  private corpus: string[]

  constructor(corpus: string[]) {
    this.corpus = corpus
  }

  async generate(context: string, count: number, maxWords: number): Promise<CandidateBurst[]> {
    // Simple retrieval: find corpus entries with word overlap
    const contextWords = new Set(context.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [])
    
    const scored = this.corpus.map(text => {
      const textWords = new Set(text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [])
      const overlap = [...contextWords].filter(w => textWords.has(w)).length
      return { text, overlap }
    }).sort((a, b) => b.overlap - a.overlap)

    return scored.slice(0, count).map(({ text }, i) => {
      const trimmed = text.split(/\s+/).slice(0, maxWords).join(' ')
      return {
        burstId: `burst_retrieval_${uuidv4().slice(0, 8)}_${i}`,
        text: trimmed,
        wordCount: trimmed.split(/\s+/).length,
        features: [],
        metadata: {
          promptUsed: 'retrieval',
          modelName: 'retrieval',
          temperature: 0,
          generatedAt: Date.now()
        }
      }
    })
  }
}

// ============================================================================
// Candidate Generator
// ============================================================================

export class CandidateGenerator {
  private strategies: Map<string, GenerationStrategy> = new Map()
  private defaultStrategy: string
  private maxCandidates: number
  private maxWordsPerBurst: number

  constructor(config: CandidateGeneratorConfig) {
    for (const s of config.strategies) {
      this.strategies.set(s.name, s)
    }
    this.defaultStrategy = config.defaultStrategy
    this.maxCandidates = config.maxCandidates
    this.maxWordsPerBurst = config.maxWordsPerBurst
  }

  addStrategy(strategy: GenerationStrategy): void {
    this.strategies.set(strategy.name, strategy)
  }

  removeStrategy(name: string): void {
    this.strategies.delete(name)
  }

  async generate(
    context: string, 
    options: { 
      strategy?: string; 
      count?: number; 
      maxWords?: number 
    } = {}
  ): Promise<CandidateBurst[]> {
    const strategyName = options.strategy || this.defaultStrategy
    const strategy = this.strategies.get(strategyName)
    
    if (!strategy) {
      throw new Error(`Strategy not found: ${strategyName}`)
    }

    const count = Math.min(options.count || this.maxCandidates, this.maxCandidates)
    const maxWords = Math.min(options.maxWords || this.maxWordsPerBurst, this.maxWordsPerBurst)

    return strategy.generate(context, count, maxWords)
  }

  async generateMultiStrategy(
    context: string,
    strategyCounts: Record<string, number>,
    maxWords: number
  ): Promise<CandidateBurst[]> {
    const allBursts: CandidateBurst[] = []
    
    for (const [strategyName, count] of Object.entries(strategyCounts)) {
      const strategy = this.strategies.get(strategyName)
      if (strategy) {
        const bursts = await strategy.generate(context, count, maxWords)
        allBursts.push(...bursts)
      }
    }

    // Shuffle and limit
    return allBursts
      .sort(() => Math.random() - 0.5)
      .slice(0, this.maxCandidates)
  }

  getAvailableStrategies(): string[] {
    return Array.from(this.strategies.keys())
  }
}

// ============================================================================
// Factory
// ============================================================================

export function createCandidateGenerator(llm: LLMProvider | null, corpus: string[] = []): CandidateGenerator {
  const strategies: GenerationStrategy[] = []
  
  if (llm) {
    strategies.push(new LLMStrategy(llm))
    strategies.push(new ContextualStrategy(llm))
  }
  strategies.push(new TemplateStrategy())
  
  if (corpus.length > 0) {
    strategies.push(new RetrievalStrategy(corpus))
  }

  return new CandidateGenerator({
    strategies,
    defaultStrategy: llm ? 'llm' : 'template',
    maxCandidates: 8,
    maxWordsPerBurst: 8
  })
}