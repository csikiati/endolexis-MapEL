/**
 * Phase 3 Tests - Controlled Reader discrimination.
 *
 * The default experiment uses a matched-surface control set: six word-order
 * permutations of the same paragraph. Surface statistics are identical, so a
 * surface-only rule is at chance; the lexical order signal still separates the
 * places. The Reader's combined anonymous vector must therefore beat both the
 * random and the surface-only baseline, across anonymization seeds.
 */

import { describe, it, expect, beforeAll } from 'vitest'
import {
  DECISION_RULES,
  TRIAL_CONDITIONS,
  buildMatchedSamples,
  buildStimuli,
  runDiscriminationExperiment,
  DiscriminationExperimentReport
} from '../experiments/discrimination'
import { DEFAULT_SAMPLES } from '../sensorbench'
import { TextWorld } from '../textworld'
import { TextProcessors } from '../text_processors'
import { ChannelRegistry, createDefaultChannels } from '../context/channels'

describe('Phase 3: Controlled Reader discrimination', () => {
  let report: DiscriminationExperimentReport
  let easyReport: DiscriminationExperimentReport

  beforeAll(() => {
    report = runDiscriminationExperiment({ seeds: [1, 2, 3, 4, 5] })
    easyReport = runDiscriminationExperiment({
      samples: DEFAULT_SAMPLES,
      seeds: [1, 2, 3]
    })
  })

  it('passes the discrimination gate on the matched-surface control set', () => {
    expect(report.passed).toBe(true)
    expect(report.gate.reasons).toEqual([])
    expect(report.stimulusCount).toBe(DEFAULT_SAMPLES.length * 2)
    expect(report.trialCountPerCondition).toBe(60)
  })

  it('separates the controlled text places stably across seeds', () => {
    const reader = report.summary['reader-combined']
    expect(reader.overallMean).toBeGreaterThanOrEqual(0.95)
    expect(reader.overallMin).toBeGreaterThanOrEqual(0.9)
    expect(reader.overallStd).toBeLessThanOrEqual(0.05)

    for (const condition of TRIAL_CONDITIONS) {
      expect(reader.conditionMean[condition], condition).toBeGreaterThanOrEqual(
        0.9
      )
    }

    for (const seed of report.perSeed) {
      expect(seed.rules['reader-combined'].overall.accuracy).toBeGreaterThanOrEqual(
        0.9
      )
    }
  })

  it('is not explainable by surface form or text length', () => {
    const surface = report.summary['surface-only']
    const length = report.summary['length-heuristic']
    const reader = report.summary['reader-combined']

    // Surface and length are at chance on this matched set.
    expect(surface.overallMean).toBeLessThanOrEqual(0.55)
    expect(length.overallMean).toBeLessThanOrEqual(0.55)

    // In particular, they cannot follow a same text through reformatting.
    expect(surface.conditionMean['reformatted-target']).toBeLessThanOrEqual(0.2)
    expect(length.conditionMean['reformatted-target']).toBeLessThanOrEqual(0.2)

    // The Reader beats both by a large margin.
    expect(report.gate.readerBeatsSurfaceOnReformat).toBeGreaterThanOrEqual(0.4)
    expect(report.gate.readerBeatsLengthOnReformat).toBeGreaterThanOrEqual(0.4)
    expect(reader.overallMean - surface.overallMean).toBeGreaterThanOrEqual(0.4)
    expect(reader.overallMean - length.overallMean).toBeGreaterThanOrEqual(0.4)
  })

  it('is far above the seeded random baseline', () => {
    const random = report.summary.random
    expect(random.overallMean).toBeGreaterThan(0.45)
    expect(random.overallMean).toBeLessThan(0.55)

    const reader = report.summary['reader-combined']
    expect(reader.overallMean - random.overallMean).toBeGreaterThanOrEqual(0.4)
  })

  it('carries the content signal in the Reader internal state', () => {
    const state = report.summary['reader-state']
    expect(state.overallMean).toBeGreaterThanOrEqual(0.9)
    expect(report.gate.stateOverallMean).toBeGreaterThanOrEqual(0.9)

    for (const seed of report.perSeed) {
      expect(Number.isFinite(seed.stateDiagnostics.meanPredictionError)).toBe(true)
      expect(seed.stateDiagnostics.meanPredictionError).toBeGreaterThanOrEqual(0)
      expect(seed.stateDiagnostics.meanUncertainty).toBeGreaterThan(0)
      expect(seed.stateDiagnostics.meanUncertainty).toBeLessThanOrEqual(1)
    }
  })

  it('separates same-content pairs from both different-content forms', () => {
    expect(report.gate.readerAucSameForm).toBeGreaterThanOrEqual(0.9)
    expect(report.gate.readerAucOtherForm).toBeGreaterThanOrEqual(0.9)

    for (const seed of report.perSeed) {
      const aucs = seed.rules['reader-combined'].pairwiseAuc
      expect(aucs.sameVsSameForm).toBeGreaterThanOrEqual(0.85)
      expect(aucs.sameVsOtherForm).toBeGreaterThanOrEqual(0.85)
    }
  })

  it('reports the content channel and observer vector as controls', () => {
    // Lexical content alone is sufficient on this set.
    expect(report.summary['lexical-only'].overallMean).toBeGreaterThanOrEqual(
      0.95
    )
    // Anonymization does not create the effect: the observer-side vector works.
    expect(
      report.summary['observer-combined'].overallMean
    ).toBeGreaterThanOrEqual(0.95)
  })

  it('shows why the easy diverse set is not a sufficient control', () => {
    // The diverse paragraphs are separable by surface form alone, so their
    // high Reader accuracy would be explainable by a formal cue.
    expect(easyReport.summary['reader-combined'].overallMean).toBeGreaterThanOrEqual(
      0.95
    )
    expect(easyReport.summary['surface-only'].overallMean).toBeGreaterThanOrEqual(
      0.95
    )
    expect(easyReport.passed).toBe(false)
    expect(easyReport.gate.reasons.join(' ')).toContain('surface-only')
  })

  it('constructs a genuinely matched-surface stimulus set', () => {
    const samples = buildMatchedSamples()
    const stimuli = buildStimuli(samples)
    expect(stimuli).toHaveLength(samples.length * 2)

    const world = new TextWorld()
    const bundles = stimuli.map(stimulus => {
      const document = world.addDocument(`matched:${stimulus.id}`, stimulus.text)
      const paragraph = world
        .getPassagesByDocument(document.documentId)
        .find(p => p.level === 'paragraph')!
      return new TextProcessors().process(world.observe(paragraph.passageId)!)
    })

    const registry = new ChannelRegistry()
    const formalFamilies = ['structure', 'temporal', 'relations', 'provenance'] as const

    // The formal sensors are identical across all permutations. Surface form is
    // identical within each form (canonical vs reformatted), but naturally
    // differs between those two forms.
    for (const family of formalFamilies) {
      const vectors = bundles.map(bundle =>
        registry.extractVector(bundle, [family])
      )
      for (const vector of vectors) {
        expect(vector, family).toEqual(vectors[0])
      }
    }

    const surfaceCanonical = bundles
      .filter((_, index) => index % 2 === 0)
      .map(bundle => registry.extractVector(bundle, ['surface']))
    const surfaceReformatted = bundles
      .filter((_, index) => index % 2 === 1)
      .map(bundle => registry.extractVector(bundle, ['surface']))
    for (const vector of surfaceCanonical) {
      expect(vector, 'surface canonical').toEqual(surfaceCanonical[0])
    }
    for (const vector of surfaceReformatted) {
      expect(vector, 'surface reformatted').toEqual(surfaceReformatted[0])
    }

    // The lexical signal is not: word order changes the n-gram pattern.
    const lexical = bundles.map(bundle =>
      registry.extractVector(bundle, ['lexical'])
    )
    const different = lexical.some(
      vector => JSON.stringify(vector) !== JSON.stringify(lexical[0])
    )
    expect(different).toBe(true)
  })

  it('keeps the channel weights as a sensor calibration, not a label', () => {
    const registry = new ChannelRegistry()
    createDefaultChannels(registry)

    const surface = registry.getChannel('surface-form')
    const lexical = registry.getChannel('lexical-content')
    expect(surface?.weight).toBeLessThan(lexical?.weight ?? 0)
    expect(registry.getChannel('content-style')).toBeUndefined()

    // Weights are applied before anonymization: the Reader only sees a number.
    const world = new TextWorld()
    const document = world.addDocument(
      'Weighting',
      'A rövid ellenőrző bekezdés a csatornasúlyozás vizsgálatához.'
    )
    const paragraph = world
      .getPassagesByDocument(document.documentId)
      .find(p => p.level === 'paragraph')!
    const bundle = new TextProcessors().process(
      world.observe(paragraph.passageId)!
    )
    const readerObservation = registry.processBundle(bundle)
    expect(readerObservation.channels.length).toBe(
      registry.getEnabledChannels().length
    )
    expect(readerObservation.combinedVector.length).toBe(
      readerObservation.channels.reduce(
        (sum, channel) => sum + channel.vector.length,
        0
      )
    )
  })
})
