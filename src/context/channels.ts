/**
 * Context Channels - Manages separated sensor groups (ManyReaders pattern).
 * Each channel group gets its own Reader instance with separate vocabulary.
 */

import { SensorBundle } from '../text_processors'
import { stableId } from '../textworld'

// ============================================================================
// Types
// ============================================================================

export interface ChannelConfig {
  channelId: string
  name: string // Human-readable name for observer only
  description: string
  sensorFamilies: string[] // Which sensor families this channel uses
  enabled: boolean
  weight: number // Relative importance
}

export interface ChannelOutput {
  channelId: string
  vector: number[] // Anonymized, normalized vector for Reader
  rawData: Partial<SensorBundle> // Original sensor data for observer
  metadata: {
    sensorFamiliesUsed: string[]
    dimensionCount: number
    normalizationParams: NormalizationParams
  }
}

export interface NormalizationParams {
  mean: number[]
  std: number[]
  min: number[]
  max: number[]
}

export interface ReaderObservation {
  observationId: string
  timestamp: number
  passageId: string
  channels: ChannelOutput[]
  // Anonymized combined vector (concatenated or selected channels)
  combinedVector: number[]
  // Channel IDs in order for combined vector
  channelOrder: string[]
}

// ============================================================================
// Channel Registry
// ============================================================================

export class ChannelRegistry {
  private channels: Map<string, ChannelConfig> = new Map()
  private normalizationStats: Map<string, NormalizationParams> = new Map()
  private sampleBuffers: Map<string, number[][]> = new Map()
  private readonly bufferSize = 1000
  private normalizationFrozen = false

  registerChannel(config: Omit<ChannelConfig, 'channelId'> & { channelId?: string }): ChannelConfig {
    // Deterministic default ID so a replayed session registers identical channels.
    const channelId = config.channelId ||
      stableId('chn', config.name, config.sensorFamilies.join(','))
    const fullConfig: ChannelConfig = { ...config, channelId }
    this.channels.set(channelId, fullConfig)
    this.sampleBuffers.set(channelId, [])
    return fullConfig
  }

  getChannel(channelId: string): ChannelConfig | undefined {
    return this.channels.get(channelId)
  }

  getAllChannels(): ChannelConfig[] {
    return Array.from(this.channels.values())
  }

  getEnabledChannels(): ChannelConfig[] {
    return Array.from(this.channels.values()).filter(c => c.enabled)
  }

  updateChannel(channelId: string, updates: Partial<ChannelConfig>): void {
    const channel = this.channels.get(channelId)
    if (channel) {
      this.channels.set(channelId, { ...channel, ...updates })
    }
  }

  removeChannel(channelId: string): void {
    this.channels.delete(channelId)
    this.normalizationStats.delete(channelId)
    this.sampleBuffers.delete(channelId)
  }

  // ============================================================================
  // Normalization
  // ============================================================================

  /**
   * Flatten the selected sensor families into a raw numeric vector.
   * Public so that SensorBench can validate raw sensor stability separately
   * from the Reader's running normalization.
   */
  extractVector(bundle: SensorBundle, sensorFamilies: string[]): number[] {
    const vector: number[] = []
    
    for (const family of sensorFamilies) {
      switch (family) {
        case 'structure': {
          const s = bundle.structure
          vector.push(
            s.depth, s.orderIndex, s.totalSiblings, s.hasParent ? 1 : 0,
            s.hasChildren ? 1 : 0, s.childCount, s.positionInDocument,
            s.isSectionStart ? 1 : 0, s.isSectionEnd ? 1 : 0, s.sectionLevel
          )
          break
        }
        case 'surface': {
          const s = bundle.surface
          vector.push(
            s.charLength, s.tokenCount, s.wordCount, s.sentenceCount,
            s.avgSentenceLength, s.avgWordLength, s.tokenRhythmEntropy,
            s.punctuationDensity, s.hasQuestionMark ? 1 : 0,
            s.hasExclamationMark ? 1 : 0, s.hasEllipsis ? 1 : 0,
            s.hasQuotes ? 1 : 0, s.wordRepetitionRate, s.charRepetitionRate,
            s.uppercaseRatio, s.titleCaseWords, s.allCapsWords
          )
          break
        }
        case 'lexical': {
          const s = bundle.lexical
          vector.push(
            s.uniqueWordCount, s.typeTokenRatio, s.hapaxLegomenaRatio,
            s.charBigramEntropy, s.charTrigramEntropy, s.wordBigramEntropy,
            s.brunetsIndex, s.honoresStatistic, s.nounLikeCount,
            s.verbLikeCount, s.adjectiveLikeCount, s.functionWordRatio,
            s.technicalTermDensity, s.numberDensity, s.dateLikePatterns,
            s.urlLikePatterns, s.localCooccurrenceEntropy
          )
          break
        }
        case 'temporal': {
          const s = bundle.temporal
          vector.push(
            s.documentAge || 0, s.versionNumber || 0, s.sequenceIndex,
            s.totalInSequence, s.relativePosition, s.changeMagnitude,
            s.precedesEventCount, s.followsEventCount, s.isEventBoundary ? 1 : 0,
            s.temporalExpressionCount, s.hasExplicitDate ? 1 : 0,
            s.hasRelativeTime ? 1 : 0, s.hasDuration ? 1 : 0,
            s.tenseDistribution.past || 0, s.tenseDistribution.present || 0,
            s.tenseDistribution.future || 0, s.visitCount,
            s.timeSinceLastVisit || 0
          )
          break
        }
        case 'relations': {
          const s = bundle.relations
          vector.push(
            s.explicitRelationCount, s.outgoingRelations.length, s.incomingRelations.length,
            s.hasExplicitReference ? 1 : 0, s.referenceCount,
            s.entityMentionCount, s.uniqueEntities.length,
            s.crossDocumentLinks, s.localClusteringCoefficient,
            s.avgConfidence, s.minConfidence, s.maxConfidence
          )
          break
        }
        case 'provenance': {
          const s = bundle.provenance
          vector.push(
            s.isOriginal ? 1 : 0, s.editingMarkers, s.revisionNumber || 0,
            s.speakerConfidence, s.hasPeerReview ? 1 : 0,
            s.citationCount || 0, s.sourceReputation || 0
          )
          break
        }
      }
    }
    
    return vector
  }

  private updateNormalizationParams(channelId: string, vector: number[]): void {
    const buffer = this.sampleBuffers.get(channelId) || []
    buffer.push(vector)
    if (buffer.length > this.bufferSize) {
      buffer.shift()
    }
    this.sampleBuffers.set(channelId, buffer)

    if (buffer.length >= 10) {
      const dims = vector.length
      const mean = new Array(dims).fill(0)
      const min = new Array(dims).fill(Infinity)
      const max = new Array(dims).fill(-Infinity)

      for (const sample of buffer) {
        for (let i = 0; i < dims; i++) {
          mean[i] += sample[i]
          min[i] = Math.min(min[i], sample[i])
          max[i] = Math.max(max[i], sample[i])
        }
      }

      for (let i = 0; i < dims; i++) {
        mean[i] /= buffer.length
      }

      const std = new Array(dims).fill(0)
      for (const sample of buffer) {
        for (let i = 0; i < dims; i++) {
          const diff = sample[i] - mean[i]
          std[i] += diff * diff
        }
      }
      for (let i = 0; i < dims; i++) {
        std[i] = Math.sqrt(std[i] / buffer.length) || 1
      }

      this.normalizationStats.set(channelId, { mean, std, min, max })
    }
  }

  private normalize(vector: number[], params: NormalizationParams): number[] {
    return vector.map((v, i) => {
      if (params.std[i] > 0) {
        return (v - params.mean[i]) / params.std[i]
      }
      return 0
    })
  }

  /**
   * Freeze the running normalization statistics.
   *
   * Controlled experiments need every stimulus to be comparable under the same
   * calibration. After freezing, processBundle no longer updates the sample
   * buffer; it applies the statistics collected during warm-up unchanged.
   */
  /**
   * Calibrate on a whole world at once and freeze: statistics over every
   * bundle, computed in one pass. The running buffer keeps only the last
   * 1,000 samples and recomputes on every sample, which on a large text both
   * takes minutes and calibrates on the last document alone.
   */
  calibrateNormalization(bundles: SensorBundle[]): void {
    this.resetNormalization()
    for (const channel of this.getEnabledChannels()) {
      const vectors = bundles.map(b => this.extractVector(b, channel.sensorFamilies))
      if (vectors.length < 10) continue
      const dims = vectors[0].length
      const mean = new Array(dims).fill(0)
      const min = new Array(dims).fill(Infinity)
      const max = new Array(dims).fill(-Infinity)
      for (const v of vectors) {
        for (let i = 0; i < dims; i++) {
          mean[i] += v[i]
          min[i] = Math.min(min[i], v[i])
          max[i] = Math.max(max[i], v[i])
        }
      }
      for (let i = 0; i < dims; i++) mean[i] /= vectors.length
      const std = new Array(dims).fill(0)
      for (const v of vectors) for (let i = 0; i < dims; i++) std[i] += (v[i] - mean[i]) ** 2
      for (let i = 0; i < dims; i++) std[i] = Math.sqrt(std[i] / vectors.length) || 1
      this.normalizationStats.set(channel.channelId, { mean, std, min, max })
    }
    this.normalizationFrozen = true
  }

  freezeNormalization(): void {
    this.normalizationFrozen = true
  }

  isNormalizationFrozen(): boolean {
    return this.normalizationFrozen
  }

  resetNormalization(): void {
    this.normalizationStats.clear()
    this.sampleBuffers.clear()
    for (const channelId of this.channels.keys()) {
      this.sampleBuffers.set(channelId, [])
    }
    this.normalizationFrozen = false
  }

  // ============================================================================
  // Main Processing
  // ============================================================================

  processBundle(bundle: SensorBundle): ReaderObservation {
    const enabledChannels = this.getEnabledChannels()
    const channelOutputs: ChannelOutput[] = []
    const combinedVector: number[] = []
    const channelOrder: string[] = []

    for (const channel of enabledChannels) {
      const rawVector = this.extractVector(bundle, channel.sensorFamilies)
      if (!this.normalizationFrozen) {
        this.updateNormalizationParams(channel.channelId, rawVector)
      }
      
      const params = this.normalizationStats.get(channel.channelId)
      const normalizedVector = (params ? this.normalize(rawVector, params) : rawVector)
        // The channel weight is part of the sensor calibration, not a label:
        // it scales the anonymous vector before the Reader ever sees it.
        .map(value => value * channel.weight)

      // Build raw data for observer (only selected sensor families)
      const rawData: Partial<SensorBundle> = {}
      for (const family of channel.sensorFamilies) {
        ;(rawData as Record<string, unknown>)[family] = (bundle as unknown as Record<string, unknown>)[family]
      }

      const output: ChannelOutput = {
        channelId: channel.channelId,
        vector: normalizedVector,
        rawData,
        metadata: {
          sensorFamiliesUsed: channel.sensorFamilies,
          dimensionCount: normalizedVector.length,
          normalizationParams: params || { mean: [], std: [], min: [], max: [] }
        }
      }

      channelOutputs.push(output)
      combinedVector.push(...normalizedVector)
      channelOrder.push(channel.channelId)
    }

    return {
      observationId: bundle.observationId,
      timestamp: bundle.timestamp,
      passageId: bundle.passageId,
      channels: channelOutputs,
      combinedVector,
      channelOrder
    }
  }
}

// ============================================================================
// Default Channel Configurations
// ============================================================================

export function createDefaultChannels(registry: ChannelRegistry): void {
  // Channel 1: Structural navigation
  registry.registerChannel({
    channelId: 'structural-nav',
    name: 'Structural Navigation',
    description: 'Document structure and positional signals',
    sensorFamilies: ['structure', 'temporal'],
    enabled: true,
    weight: 1.0
  })

  // Channel 2: Surface form (style, not identity)
  // Surface statistics are deliberately downweighted for identity comparison:
  // formatting changes them without changing the text place.
  registry.registerChannel({
    channelId: 'surface-form',
    name: 'Surface Form',
    description: 'Sentence length, punctuation and rhythm; style signals',
    sensorFamilies: ['surface'],
    enabled: true,
    weight: 0.25
  })

  // Channel 3: Lexical content
  registry.registerChannel({
    channelId: 'lexical-content',
    name: 'Lexical Content',
    description: 'Vocabulary and n-gram patterns; identity signals',
    sensorFamilies: ['lexical'],
    enabled: true,
    weight: 1.0
  })

  // Channel 4: Relational context
  registry.registerChannel({
    channelId: 'relational-context',
    name: 'Relational Context',
    description: 'Explicit relations, references, and entity connections',
    sensorFamilies: ['relations', 'provenance'],
    enabled: true,
    weight: 1.0
  })

  // Channel 5: Full spectrum (all sensors)
  registry.registerChannel({
    channelId: 'full-spectrum',
    name: 'Full Spectrum',
    description: 'All sensor families combined',
    sensorFamilies: ['structure', 'surface', 'lexical', 'temporal', 'relations', 'provenance'],
    enabled: false, // Disabled by default for separation
    weight: 0.25
  })

  // Channel 6: Minimal (structure only) - for ablation
  registry.registerChannel({
    channelId: 'minimal-structure',
    name: 'Minimal Structure',
    description: 'Only document structure signals',
    sensorFamilies: ['structure'],
    enabled: true,
    weight: 0.5
  })
}