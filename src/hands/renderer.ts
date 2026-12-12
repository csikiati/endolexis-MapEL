/**
 * Renderer - Handles display of source text and generated text separately.
 * Maintains strict separation between original source and LLM-generated content.
 */

import { SourcePassage } from './retriever'

// ============================================================================
// Types
// ============================================================================

export type RenderMode = 'verbatim' | 'excerpt' | 'summary' | 'paraphrase' | 'translation'

export interface RenderRequest {
  requestId: string
  passage: SourcePassage | null
  mode: RenderMode
  options: RenderOptions
  timestamp: number
}

export interface RenderOptions {
  maxLength?: number
  highlightSpan?: [number, number] // Character range to highlight
  includeMetadata?: boolean
  includeProvenance?: boolean
  language?: string // For translation
  summaryLength?: 'short' | 'medium' | 'long'
}

export interface RenderResult {
  requestId: string
  mode: RenderMode
  content: string
  isGenerated: boolean // True for summary/paraphrase/translation
  sourcePassageId: string | null
  provenance: RenderProvenance
  timestamp: number
}

export interface RenderProvenance {
  originalText: string
  originalSpan: [number, number]
  documentId: string
  documentTitle: string
  versionId: string
  generationMethod?: 'llm' | 'extractive' | 'human'
  generationModel?: string
  generationParams?: Record<string, unknown>
  warnings?: string[]
}

// ============================================================================
// Renderer
// ============================================================================

export class Renderer {
  private renderLog: RenderResult[] = []
  private maxLogSize = 5000
  private llmGenerator: LLMGenerator | null = null

  constructor() {}

  setLLMGenerator(generator: LLMGenerator): void {
    this.llmGenerator = generator
  }

  // ---------------------------------------------------------------------------
  // Main Rendering
  // ---------------------------------------------------------------------------

  async render(request: RenderRequest): Promise<RenderResult> {
    const startTime = Date.now()
    
    let result: RenderResult

    switch (request.mode) {
      case 'verbatim':
        result = this.renderVerbatim(request)
        break
      case 'excerpt':
        result = this.renderExcerpt(request)
        break
      case 'summary':
        result = await this.renderSummary(request)
        break
      case 'paraphrase':
        result = await this.renderParaphrase(request)
        break
      case 'translation':
        result = await this.renderTranslation(request)
        break
      default:
        result = this.createErrorResult(request, `Unknown render mode: ${request.mode}`)
    }

    result.timestamp = Date.now()
    this.renderLog.push(result)
    if (this.renderLog.length > this.maxLogSize) this.renderLog.shift()

    return result
  }

  // ---------------------------------------------------------------------------
  // Render Modes
  // ---------------------------------------------------------------------------

  private renderVerbatim(request: RenderRequest): RenderResult {
    if (!request.passage) {
      return this.createErrorResult(request, 'No passage provided')
    }

    let content = request.passage.text

    // Apply highlight if requested
    if (request.options.highlightSpan && request.options.highlightSpan[0] >= 0) {
      const [start, end] = request.options.highlightSpan
      if (start < content.length && end <= content.length && start < end) {
        content = content.slice(0, start) + '>>>' + content.slice(start, end) + '<<<' + content.slice(end)
      }
    }

    // Truncate if requested
    if (request.options.maxLength && content.length > request.options.maxLength) {
      content = content.slice(0, request.options.maxLength) + '...'
    }

    return {
      requestId: request.requestId,
      mode: 'verbatim',
      content,
      isGenerated: false,
      sourcePassageId: request.passage.passageId,
      provenance: {
        originalText: request.passage.text,
        originalSpan: request.passage.span,
        documentId: request.passage.documentId,
        documentTitle: request.passage.documentTitle,
        versionId: request.passage.versionId,
        warnings: []
      },
      timestamp: 0 // Set by caller
    }
  }

  private renderExcerpt(request: RenderRequest): RenderResult {
    if (!request.passage) {
      return this.createErrorResult(request, 'No passage provided')
    }

    const maxLen = request.options.maxLength || 500
    let content = request.passage.text

    if (content.length > maxLen) {
      // Try to cut at sentence boundary
      const truncated = content.slice(0, maxLen)
      const lastPeriod = Math.max(
        truncated.lastIndexOf('.'),
        truncated.lastIndexOf('!'),
        truncated.lastIndexOf('?')
      )
      if (lastPeriod > maxLen * 0.5) {
        content = truncated.slice(0, lastPeriod + 1) + ' [...]'
      } else {
        content = truncated + '...'
      }
    }

    return {
      requestId: request.requestId,
      mode: 'excerpt',
      content,
      isGenerated: false,
      sourcePassageId: request.passage.passageId,
      provenance: {
        originalText: request.passage.text,
        originalSpan: request.passage.span,
        documentId: request.passage.documentId,
        documentTitle: request.passage.documentTitle,
        versionId: request.passage.versionId,
        warnings: ['Excerpt may be truncated']
      },
      timestamp: 0
    }
  }

  private async renderSummary(request: RenderRequest): Promise<RenderResult> {
    if (!request.passage) {
      return this.createErrorResult(request, 'No passage provided')
    }

    if (!this.llmGenerator) {
      // Fallback: extractive summary (first N sentences)
      return this.extractiveSummary(request)
    }

    try {
      const length = request.options.summaryLength || 'medium'
      const prompt = this.buildSummaryPrompt(request.passage.text, length)
      const summary = await this.llmGenerator.generate(prompt, { maxTokens: length === 'short' ? 50 : length === 'medium' ? 150 : 300 })

      return {
        requestId: request.requestId,
        mode: 'summary',
        content: summary,
        isGenerated: true,
        sourcePassageId: request.passage.passageId,
        provenance: {
          originalText: request.passage.text,
          originalSpan: request.passage.span,
          documentId: request.passage.documentId,
          documentTitle: request.passage.documentTitle,
          versionId: request.passage.versionId,
          generationMethod: 'llm',
          generationModel: this.llmGenerator.modelName,
          generationParams: { length, prompt },
          warnings: ['Generated summary - verify against original']
        },
        timestamp: 0
      }
    } catch (error) {
      return this.extractiveSummary(request)
    }
  }

  private extractiveSummary(request: RenderRequest): RenderResult {
    if (!request.passage) {
      return this.createErrorResult(request, 'No passage provided')
    }

    const sentences = request.passage.text.split(/(?<=[.!?])\s+/).filter(s => s.trim().length > 0)
    const take = request.options.summaryLength === 'short' ? 1 : request.options.summaryLength === 'medium' ? 3 : 5
    const content = sentences.slice(0, take).join(' ')

    return {
      requestId: request.requestId,
      mode: 'summary',
      content,
      isGenerated: false, // Extractive, not generative
      sourcePassageId: request.passage.passageId,
      provenance: {
        originalText: request.passage.text,
        originalSpan: request.passage.span,
        documentId: request.passage.documentId,
        documentTitle: request.passage.documentTitle,
        versionId: request.passage.versionId,
        generationMethod: 'extractive',
        warnings: ['Extractive summary (first sentences)']
      },
      timestamp: 0
    }
  }

  private async renderParaphrase(request: RenderRequest): Promise<RenderResult> {
    if (!request.passage) {
      return this.createErrorResult(request, 'No passage provided')
    }

    if (!this.llmGenerator) {
      return this.createErrorResult(request, 'LLM generator not available for paraphrase')
    }

    try {
      const prompt = `Paraphrase the following text, preserving its exact meaning but using different words:\n\n${request.passage.text}`
      const paraphrase = await this.llmGenerator.generate(prompt, { maxTokens: 200 })

      return {
        requestId: request.requestId,
        mode: 'paraphrase',
        content: paraphrase,
        isGenerated: true,
        sourcePassageId: request.passage.passageId,
        provenance: {
          originalText: request.passage.text,
          originalSpan: request.passage.span,
          documentId: request.passage.documentId,
          documentTitle: request.passage.documentTitle,
          versionId: request.passage.versionId,
          generationMethod: 'llm',
          generationModel: this.llmGenerator.modelName,
          generationParams: { prompt },
          warnings: ['Generated paraphrase - verify against original']
        },
        timestamp: 0
      }
    } catch (error) {
      return this.createErrorResult(request, `Paraphrase failed: ${error}`)
    }
  }

  private async renderTranslation(request: RenderRequest): Promise<RenderResult> {
    if (!request.passage) {
      return this.createErrorResult(request, 'No passage provided')
    }

    if (!this.llmGenerator) {
      return this.createErrorResult(request, 'LLM generator not available for translation')
    }

    const targetLang = request.options.language || 'English'

    try {
      const prompt = `Translate the following text to ${targetLang}:\n\n${request.passage.text}`
      const translation = await this.llmGenerator.generate(prompt, { maxTokens: 300 })

      return {
        requestId: request.requestId,
        mode: 'translation',
        content: translation,
        isGenerated: true,
        sourcePassageId: request.passage.passageId,
        provenance: {
          originalText: request.passage.text,
          originalSpan: request.passage.span,
          documentId: request.passage.documentId,
          documentTitle: request.passage.documentTitle,
          versionId: request.passage.versionId,
          generationMethod: 'llm',
          generationModel: this.llmGenerator.modelName,
          generationParams: { prompt, targetLanguage: targetLang },
          warnings: ['Generated translation - verify against original']
        },
        timestamp: 0
      }
    } catch (error) {
      return this.createErrorResult(request, `Translation failed: ${error}`)
    }
  }

  private buildSummaryPrompt(text: string, length: string): string {
    const lengthGuide = {
      short: 'in 1-2 sentences',
      medium: 'in 3-5 sentences',
      long: 'in a paragraph'
    }
    return `Summarize the following text ${lengthGuide[length as keyof typeof lengthGuide]}:\n\n${text}`
  }

  private createErrorResult(request: RenderRequest, message: string): RenderResult {
    return {
      requestId: request.requestId,
      mode: request.mode,
      content: `[ERROR] ${message}`,
      isGenerated: true,
      sourcePassageId: request.passage?.passageId || null,
      provenance: {
        originalText: request.passage?.text || '',
        originalSpan: request.passage?.span || [0, 0],
        documentId: request.passage?.documentId || '',
        documentTitle: request.passage?.documentTitle || '',
        versionId: request.passage?.versionId || '',
        warnings: [message]
      },
      timestamp: 0
    }
  }

  // ---------------------------------------------------------------------------
  // Logs
  // ---------------------------------------------------------------------------

  getRenderLog(limit: number = 100): RenderResult[] {
    return this.renderLog.slice(-limit)
  }

  // ---------------------------------------------------------------------------
  // Verification
  // ---------------------------------------------------------------------------

  verifySourceFidelity(result: RenderResult): boolean {
    // For verbatim/excerpt, content should be substring of original
    if (!result.isGenerated && result.provenance.originalText) {
      return result.provenance.originalText.includes(result.content.replace('>>>', '').replace('<<<', '').replace(' [...]', '').replace('...', ''))
    }
    // For generated content, can't verify automatically
    return true
  }
}

// ============================================================================
// LLM Generator Interface
// ============================================================================

export interface LLMGenerator {
  modelName: string
  generate(prompt: string, options?: { maxTokens?: number; temperature?: number }): Promise<string>
}

// ============================================================================
// Mock Generator for Testing
// ============================================================================

export class MockLLMGenerator implements LLMGenerator {
  modelName = 'mock-generator'

  async generate(prompt: string, options?: { maxTokens?: number; temperature?: number }): Promise<string> {
    // Simulate generation delay
    await new Promise(resolve => setTimeout(resolve, 10))
    return `[MOCK GENERATED] ${prompt.slice(0, 50)}...`
  }
}

// ============================================================================
// Factory
// ============================================================================

export function createRenderer(): Renderer {
  return new Renderer()
}