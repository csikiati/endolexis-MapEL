/**
 * Anonymous Collector - Anonymizes channel outputs (GroupCollector pattern).
 * Removes developer labels, permutes channels, applies sign/scale/offset transforms.
 */

import { ReaderObservation, ChannelOutput, ChannelRegistry, createDefaultChannels } from './channels'

// ============================================================================
// Types
// ============================================================================

export interface AnonymizationTransform {
  channelId: string
  dimensionCount: number
  permutation: number[] // Index permutation for vector dimensions
  signFlips: number[] // +1 or -1 for each dimension
  scaleFactors: number[] // Multiplicative scaling
  offsets: number[] // Additive offsets
  timestamp: number
}

export interface AnonymousObservation {
  observationId: string
  timestamp: number
  // Anonymized channel vectors (channel IDs replaced with anon IDs)
  anonymousChannels: AnonymousChannelOutput[]
  // Combined anonymized vector
  combinedVector: number[]
  // Mapping for observer (kept separate from Reader)
  observerMapping: ObserverMapping
}

export interface AnonymousChannelOutput {
  anonChannelId: string // Anonymized identifier
  vector: number[]
  dimensionCount: number
}

/**
 * The only observation shape the Reader is allowed to see.
 * It intentionally contains no ground truth, observer mapping or channel names.
 */
export interface ReaderInput {
  observationId: string
  timestamp: number
  anonymousChannels: AnonymousChannelOutput[]
  combinedVector: number[]
}

export function toReaderInput(observation: AnonymousObservation): ReaderInput {
  return {
    observationId: observation.observationId,
    timestamp: observation.timestamp,
    anonymousChannels: observation.anonymousChannels.map(ch => ({
      anonChannelId: ch.anonChannelId,
      vector: [...ch.vector],
      dimensionCount: ch.dimensionCount
    })),
    combinedVector: [...observation.combinedVector]
  }
}

export interface ObserverMapping {
  observationId: string
  originalPassageId: string
  channelMapping: Map<string, string> // original channelId -> anonChannelId
  transforms: AnonymizationTransform[]
  groundTruth: {
    passageText: string
    documentTitle: string
    positionInDocument: number
    // Any other labels for evaluation
  }
}

// ============================================================================
// Anonymous Collector
// ============================================================================

export class AnonymousCollector {
  private transforms: Map<string, AnonymizationTransform> = new Map()
  private channelIdMap: Map<string, string> = new Map() // original -> anon
  private anonIdMap: Map<string, string> = new Map() // anon -> original
  private readonly rng: () => number
  private anonIdCounter = 0

  constructor(seed?: number) {
    // Simple seeded RNG for reproducibility
    let state = seed || Date.now()
    this.rng = () => {
      state = (state * 1664525 + 1013904223) % 4294967296
      return state / 4294967296
    }
  }

  // Generate a new anonymization transform for a channel
  private generateTransform(channelId: string, dimensionCount: number): AnonymizationTransform {
    const permutation = Array.from({ length: dimensionCount }, (_, i) => i)
    // Fisher-Yates shuffle
    for (let i = permutation.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1))
      ;[permutation[i], permutation[j]] = [permutation[j], permutation[i]]
    }

    const signFlips = Array.from({ length: dimensionCount }, () => this.rng() > 0.5 ? 1 : -1)
    const scaleFactors = Array.from({ length: dimensionCount }, () => 0.5 + this.rng() * 2) // 0.5-2.5
    const offsets = Array.from({ length: dimensionCount }, () => (this.rng() - 0.5) * 2) // -1 to 1

    return {
      channelId,
      dimensionCount,
      permutation,
      signFlips,
      scaleFactors,
      offsets,
      timestamp: Date.now()
    }
  }

  private applyTransform(vector: number[], transform: AnonymizationTransform): number[] {
    const result = new Array(vector.length)
    for (let i = 0; i < vector.length; i++) {
      const srcIdx = transform.permutation[i]
      if (srcIdx < vector.length) {
        result[i] = vector[srcIdx] * transform.signFlips[i] * transform.scaleFactors[i] + transform.offsets[i]
      } else {
        result[i] = 0
      }
    }
    return result
  }

  // Generate anonymous channel ID. Deterministic within a session so that
  // traces and anonymized observations can be replayed exactly.
  private generateAnonChannelId(): string {
    this.anonIdCounter++
    return `ch_${this.anonIdCounter.toString(36)}`
  }

  // ============================================================================
  // Main Anonymization
  // ============================================================================

  anonymize(observation: ReaderObservation, groundTruth: ObserverMapping['groundTruth']): AnonymousObservation {
    // Create/resolve channel ID mappings
    const channelMapping = new Map<string, string>()
    const transforms: AnonymizationTransform[] = []

    for (const channel of observation.channels) {
      let anonId = this.channelIdMap.get(channel.channelId)
      if (!anonId) {
        anonId = this.generateAnonChannelId()
        this.channelIdMap.set(channel.channelId, anonId)
        this.anonIdMap.set(anonId, channel.channelId)
      }
      channelMapping.set(channel.channelId, anonId)

      // Get or create transform
      let transform = this.transforms.get(channel.channelId)
      if (!transform || transform.dimensionCount !== channel.vector.length) {
        transform = this.generateTransform(channel.channelId, channel.vector.length)
        this.transforms.set(channel.channelId, transform)
      }
      transforms.push(transform)
    }

    // Apply transforms to each channel
    const anonymousChannels: AnonymousChannelOutput[] = []
    const combinedVector: number[] = []

    for (const channel of observation.channels) {
      const anonId = channelMapping.get(channel.channelId)!
      const transform = this.transforms.get(channel.channelId)!
      const anonVector = this.applyTransform(channel.vector, transform)

      anonymousChannels.push({
        anonChannelId: anonId,
        vector: anonVector,
        dimensionCount: anonVector.length
      })

      combinedVector.push(...anonVector)
    }

    // Shuffle channel order in combined vector (but keep mapping for observer)
    // Actually, we keep the order stable for the Reader, but observer knows mapping

    return {
      observationId: observation.observationId,
      timestamp: observation.timestamp,
      anonymousChannels,
      combinedVector,
      observerMapping: {
        observationId: observation.observationId,
        originalPassageId: observation.passageId,
        channelMapping,
        transforms,
        groundTruth
      }
    }
  }

  // ============================================================================
  // Observer Access
  // ============================================================================

  getChannelMapping(): Map<string, string> {
    return new Map(this.channelIdMap)
  }

  getTransforms(): Map<string, AnonymizationTransform> {
    return new Map(this.transforms)
  }

  reverseAnonymize(anonObservation: AnonymousObservation): ReaderObservation {
    // Reconstruct original observation for observer (not for Reader!)
    const channels: ChannelOutput[] = []
    
    for (const anonChannel of anonObservation.anonymousChannels) {
      const originalChannelId = this.anonIdMap.get(anonChannel.anonChannelId)
      if (!originalChannelId) continue

      const transform = this.transforms.get(originalChannelId)
      if (!transform) continue

      // Reverse transform
      const originalVector = new Array(anonChannel.vector.length)
      for (let i = 0; i < anonChannel.vector.length; i++) {
        const srcIdx = transform.permutation[i]
        if (srcIdx < originalVector.length) {
          originalVector[srcIdx] = (anonChannel.vector[i] - transform.offsets[i]) / 
                                   (transform.signFlips[i] * transform.scaleFactors[i])
        }
      }

      channels.push({
        channelId: originalChannelId,
        vector: originalVector,
        rawData: {},
        metadata: {
          sensorFamiliesUsed: [],
          dimensionCount: originalVector.length,
          normalizationParams: { mean: [], std: [], min: [], max: [] }
        }
      })
    }

    return {
      observationId: anonObservation.observationId,
      timestamp: anonObservation.timestamp,
      passageId: anonObservation.observerMapping.originalPassageId,
      channels,
      combinedVector: anonObservation.combinedVector,
      channelOrder: Array.from(anonObservation.observerMapping.channelMapping.keys())
    }
  }

  // Reset for new session
  reset(): void {
    this.transforms.clear()
    this.channelIdMap.clear()
    this.anonIdMap.clear()
    this.anonIdCounter = 0
  }
}

// ============================================================================
// Collector Factory with Default Channels
// ============================================================================

export function createCollectorWithDefaults(seed?: number): { collector: AnonymousCollector; registry: ChannelRegistry } {
  const registry = new ChannelRegistry()
  createDefaultChannels(registry)
  const collector = new AnonymousCollector(seed)
  return { collector, registry }
}