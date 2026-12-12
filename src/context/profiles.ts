/**
 * Context Profiles - Sensor profiles for different contexts/passages.
 * Stores and retrieves sensor profiles for comparison and learning.
 */

import { SensorBundle } from '../text_processors'
import { ReaderInput } from './collector'

// ============================================================================
// Types
// ============================================================================

export interface SensorProfile {
  profileId: string
  passageId: string
  timestamp: number
  sensorBundle: SensorBundle
  anonymousObservation?: ReaderInput
  visitCount: number
  lastVisitTime: number
  metadata: Record<string, unknown>
}

export interface ProfileMatch {
  profile: SensorProfile
  similarity: number // 0-1
  channelSimilarities: Record<string, number>
}

// ============================================================================
// Profile Store
// ============================================================================

export class ProfileStore {
  private profiles: Map<string, SensorProfile> = new Map()
  private passageToProfile: Map<string, string> = new Map() // passageId -> profileId
  private maxProfiles = 10000

  addProfile(profile: Omit<SensorProfile, 'profileId'>): SensorProfile {
    const profileId = `prof_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
    const fullProfile: SensorProfile = { ...profile, profileId }
    
    // Enforce max size (remove oldest by lastVisitTime)
    if (this.profiles.size >= this.maxProfiles) {
      const oldest = Array.from(this.profiles.values())
        .sort((a, b) => a.lastVisitTime - b.lastVisitTime)[0]
      if (oldest) {
        this.profiles.delete(oldest.profileId)
        this.passageToProfile.delete(oldest.passageId)
      }
    }

    this.profiles.set(profileId, fullProfile)
    this.passageToProfile.set(profile.passageId, profileId)
    return fullProfile
  }

  getProfile(profileId: string): SensorProfile | undefined {
    return this.profiles.get(profileId)
  }

  getProfileByPassage(passageId: string): SensorProfile | undefined {
    const profileId = this.passageToProfile.get(passageId)
    return profileId ? this.profiles.get(profileId) : undefined
  }

  updateVisit(profileId: string): void {
    const profile = this.profiles.get(profileId)
    if (profile) {
      profile.visitCount++
      profile.lastVisitTime = Date.now()
    }
  }

  // ============================================================================
  // Similarity Search
  // ============================================================================

  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) return 0
    let dot = 0, normA = 0, normB = 0
    for (let i = 0; i < a.length; i++) {
      dot += a[i] * b[i]
      normA += a[i] * a[i]
      normB += b[i] * b[i]
    }
    if (normA === 0 || normB === 0) return 0
    return dot / (Math.sqrt(normA) * Math.sqrt(normB))
  }

  private channelCosineSimilarity(
    channelsA: ReaderInput['anonymousChannels'],
    channelsB: ReaderInput['anonymousChannels']
  ): Record<string, number> {
    const similarities: Record<string, number> = {}
    // Match by anonChannelId
    const mapB = new Map(channelsB.map(c => [c.anonChannelId, c.vector]))
    
    for (const channelA of channelsA) {
      const vectorB = mapB.get(channelA.anonChannelId)
      if (vectorB) {
        similarities[channelA.anonChannelId] = this.cosineSimilarity(channelA.vector, vectorB)
      }
    }
    return similarities
  }

  findSimilar(
    observation: ReaderInput,
    topK: number = 10,
    minSimilarity: number = 0.1
  ): ProfileMatch[] {
    const results: ProfileMatch[] = []

    for (const profile of this.profiles.values()) {
      if (!profile.anonymousObservation) continue

      const channelSims = this.channelCosineSimilarity(
        observation.anonymousChannels,
        profile.anonymousObservation.anonymousChannels
      )

      // Overall similarity = average of channel similarities
      const simValues = Object.values(channelSims)
      if (simValues.length === 0) continue
      
      const avgSimilarity = simValues.reduce((a, b) => a + b, 0) / simValues.length
      
      if (avgSimilarity >= minSimilarity) {
        results.push({
          profile,
          similarity: avgSimilarity,
          channelSimilarities: channelSims
        })
      }
    }

    return results
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, topK)
  }

  getAllProfiles(): SensorProfile[] {
    return Array.from(this.profiles.values())
  }

  getProfileCount(): number {
    return this.profiles.size
  }

  clear(): void {
    this.profiles.clear()
    this.passageToProfile.clear()
  }
}