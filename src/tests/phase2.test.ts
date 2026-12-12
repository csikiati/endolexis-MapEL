/**
 * Phase 2 Tests - Sensor prototype and sensor validation (SensorBench).
 *
 * The gate from the system plan: at least some sensor signals distinguish text
 * places stably and reproducibly, and the difference does not come from a
 * human label leak. These tests exercise reproducibility, sensitivity,
 * formatting robustness, discrimination, ablation, non-redundancy and leaks.
 */

import { describe, it, expect, beforeAll } from 'vitest'
import {
  DEFAULT_SAMPLES,
  SensorBenchReport,
  SensorFamily,
  runSensorBench
} from '../sensorbench'
import {
  AnonymousCollector,
  toReaderInput
} from '../context/collector'
import { ChannelRegistry, createDefaultChannels } from '../context/channels'
import { TextProcessors } from '../text_processors'
import { TextWorld } from '../textworld'

describe('Phase 2: Sensor validation', () => {
  let report: SensorBenchReport

  beforeAll(() => {
    report = runSensorBench({ seed: 12345 })
  })

  it('passes the full SensorBench gate', () => {
    expect(report.passed).toBe(true)
    expect(report.summary.sampleCount).toBe(DEFAULT_SAMPLES.length)
    expect(report.summary.families).toHaveLength(6)
  })

  it('is reproducible for identical text and settings', () => {
    expect(report.reproducibility.passed).toBe(true)
    expect(report.reproducibility.readerInputStable).toBe(true)

    for (const check of report.reproducibility.checks) {
      expect(check.maxDistance).toBe(0)
    }
  })

  it('reacts to a relevant change in every sensor family', () => {
    const families = new Set<SensorFamily>(
      report.sensitivity.map(check => check.family)
    )
    expect(families.size).toBe(6)
    expect(report.sensitivity.every(check => check.changePassed)).toBe(true)

    for (const check of report.sensitivity) {
      expect(check.targetDistance, check.name).toBeGreaterThan(0.5)
    }
  })

  it('keeps unrelated families stable under a controlled change', () => {
    expect(report.sensitivity.every(check => check.isolationPassed)).toBe(true)

    for (const check of report.sensitivity) {
      expect(check.isolationDistance, check.name).toBeLessThan(0.05)
    }
  })

  it('is robust to formatting noise compared with a content change', () => {
    expect(report.robustness.length).toBe(
      DEFAULT_SAMPLES.length * report.summary.formatterCount
    )
    expect(report.robustness.every(check => check.passed)).toBe(true)

    for (const check of report.robustness) {
      expect(check.formatDistance, `${check.sampleId}/${check.variant}`)
        .toBeLessThan(0.75)
      expect(check.formatDistance, `${check.sampleId}/${check.variant}`)
        .toBeLessThan(check.semanticDistance * 0.6)
    }
  })

  it('discriminates text places far above chance', () => {
    const { discrimination } = report
    expect(discrimination.passed).toBe(true)
    expect(discrimination.accuracy).toBeGreaterThanOrEqual(0.9)
    expect(discrimination.accuracy).toBeGreaterThan(discrimination.chance)
    expect(discrimination.meanMargin).toBeGreaterThan(0.2)

    // Lexical and positional signals alone already separate these passages.
    expect(discrimination.perFamilyAccuracy.lexical).toBeGreaterThanOrEqual(0.8)
    expect(discrimination.perFamilyAccuracy.structure).toBeGreaterThanOrEqual(0.8)
    // Provenance is constant in this corpus, so it must not pretend to help.
    expect(discrimination.perFamilyAccuracy.provenance).toBeLessThanOrEqual(
      discrimination.chance + 0.01
    )
  })

  it('reports a leave-one-family-out ablation for every family', () => {
    const { ablation } = report
    expect(ablation.passed).toBe(true)
    expect(ablation.fullAccuracy).toBeGreaterThanOrEqual(0.9)
    expect(Object.keys(ablation.leaveOneOut).sort()).toEqual(
      [...report.summary.families].sort()
    )
    for (const family of report.summary.families) {
      expect(ablation.leaveOneOut[family]).toBeGreaterThanOrEqual(0)
      expect(ablation.leaveOneOut[family]).toBeLessThanOrEqual(1)
      expect(ablation.delta[family]).toBeCloseTo(
        ablation.fullAccuracy - ablation.leaveOneOut[family]
      )
    }
  })

  it('shows position and content carry independent information', () => {
    const { independence } = report
    expect(independence.passed).toBe(true)

    // Same text, moved: structure changes, content does not.
    expect(independence.structureOnly.structureDistance).toBeGreaterThan(0.5)
    expect(independence.structureOnly.contentDistance).toBeLessThan(0.05)

    // Same position, different text: content changes, structure does not.
    expect(independence.contentOnly.contentDistance).toBeGreaterThan(0.5)
    expect(independence.contentOnly.structureDistance).toBeLessThan(0.05)
  })

  it('reports pairwise family redundancy as a diagnostic', () => {
    const { redundancy } = report
    expect(redundancy.pairs).toHaveLength(15)
    expect(redundancy.maxAbsCorrelation).toBeLessThanOrEqual(1)

    // In this corpus structure and temporal both track document position.
    const pair = redundancy.pairs.find(
      p =>
        (p.a === 'structure' && p.b === 'temporal') ||
        (p.a === 'temporal' && p.b === 'structure')
    )
    expect(pair?.correlation).toBeGreaterThan(0.99)

    // Content and position families must not be the same signal.
    const contentPosition = redundancy.pairs.find(
      p =>
        (p.a === 'structure' && p.b === 'lexical') ||
        (p.a === 'lexical' && p.b === 'structure')
    )
    expect(Math.abs(contentPosition?.correlation ?? 0)).toBeLessThan(0.5)
  })

  it('never forwards ground truth, channel names or observer mapping to the Reader', () => {
    const { leak } = report
    expect(leak.passed).toBe(true)
    expect(leak.checks).toHaveLength(DEFAULT_SAMPLES.length)
    for (const check of leak.checks) {
      expect(check.findings, check.sampleId).toEqual([])
    }
    expect(leak.allowedFields).toEqual([
      'observationId',
      'timestamp',
      'anonymousChannels',
      'anonChannelId',
      'vector',
      'dimensionCount',
      'combinedVector'
    ])
  })

  it('produces a ReaderInput with no observer-only fields at runtime', () => {
    const world = new TextWorld()
    const document = world.addDocument(
      'Runtime leak check',
      'Ez egy rövid ellenőrző bekezdés a szivárgás vizsgálatához.'
    )
    const paragraph = world
      .getPassagesByDocument(document.documentId)
      .find(p => p.level === 'paragraph')!

    const observation = world.observe(paragraph.passageId)!
    const bundle = new TextProcessors().process(observation)
    const registry = new ChannelRegistry()
    createDefaultChannels(registry)
    const readerObservation = registry.processBundle(bundle)
    const collector = new AnonymousCollector(12345)
    const anonymous = collector.anonymize(readerObservation, {
      passageText: observation.passage.text,
      documentTitle: observation.documentContext.documentTitle,
      positionInDocument: observation.documentContext.positionInDocument
    })
    const input = toReaderInput(anonymous)

    expect('observerMapping' in input).toBe(false)
    expect('groundTruth' in input).toBe(false)
    expect(JSON.stringify(input)).not.toContain(observation.passage.text)
    expect(JSON.stringify(input)).not.toContain('structural-nav')
    expect(JSON.stringify(input)).not.toContain('Structural Navigation')
  })
})

describe('Phase 2: Sensor fixes found by the bench', () => {
  it('derives version numbers from version order, not from a hash suffix', () => {
    const world = new TextWorld()
    const doc = world.addDocument('Versions', 'First version text.')
    world.addVersion(doc.documentId, 'Second version text.')

    const version1 = world
      .getPassagesByDocument(doc.documentId, doc.versions.keys().next().value)
      .find(p => p.level === 'paragraph')!
    const version2 = world
      .getPassagesByDocument(doc.documentId)
      .find(p => p.level === 'paragraph')!

    const processors = new TextProcessors()
    const signal1 = processors.process(world.observe(version1.passageId)!).temporal
    const signal2 = processors.process(world.observe(version2.passageId)!).temporal

    expect(signal1.versionNumber).toBe(1)
    expect(signal2.versionNumber).toBe(2)
  })

  it('reports the real number of top-level siblings', () => {
    const world = new TextWorld()
    const doc = world.addDocument('Siblings', 'One.\n\nTwo.\n\nThree.')
    const paragraphs = world
      .getPassagesByDocument(doc.documentId)
      .filter(p => p.level === 'paragraph')

    const processors = new TextProcessors()
    const signal = processors.process(world.observe(paragraphs[1].passageId)!).structure
    expect(signal.totalSiblings).toBe(3)
    expect(signal.orderIndex).toBe(1)
  })

  it('passes verified document metadata to the provenance sensor', () => {
    const processors = new TextProcessors()

    const plainWorld = new TextWorld()
    const plainDoc = plainWorld.addDocument('Provenance', 'Same text.')
    const plain = processors.process(
      plainWorld.observe(
        plainWorld
          .getPassagesByDocument(plainDoc.documentId)
          .find(p => p.level === 'paragraph')!.passageId
      )!
    ).provenance

    const sourcedWorld = new TextWorld()
    const sourcedDoc = sourcedWorld.addDocument('Provenance', 'Same text.', {
      sourceType: 'journal',
      hasPeerReview: true,
      citationCount: 7,
      speakerConfidence: 0.9
    })
    const sourced = processors.process(
      sourcedWorld.observe(
        sourcedWorld
          .getPassagesByDocument(sourcedDoc.documentId)
          .find(p => p.level === 'paragraph')!.passageId
      )!
    ).provenance

    expect(sourced.sourceType).toBe('journal')
    expect(sourced.hasPeerReview).toBe(true)
    expect(sourced.citationCount).toBe(7)
    expect(sourced.speakerConfidence).toBe(0.9)
    expect(plain.sourceType).toBeNull()
    expect(plain.hasPeerReview).toBe(false)
  })

  it('generates deterministic anonymous channel identifiers', () => {
    const world = new TextWorld()
    const doc = world.addDocument('Anon', 'Anonymous channel id check.')
    const observation = world.observe(
      world
        .getPassagesByDocument(doc.documentId)
        .find(p => p.level === 'paragraph')!.passageId
    )!
    const bundle = new TextProcessors().process(observation)

    const ids = (seed: number): string[] => {
      const registry = new ChannelRegistry()
      createDefaultChannels(registry)
      const readerObservation = registry.processBundle(bundle)
      const collector = new AnonymousCollector(seed)
      return collector.anonymize(readerObservation, {
        passageText: '',
        documentTitle: '',
        positionInDocument: 0
      }).anonymousChannels.map(c => c.anonChannelId)
    }

    const first = ids(999)
    const second = ids(999)
    expect(first).toEqual(second)
    expect(first.every(id => /^ch_[0-9a-z]+$/.test(id))).toBe(true)
  })

  it('does not use random channel ids for custom registrations', () => {
    const registry = new ChannelRegistry()
    const a = registry.registerChannel({
      name: 'Custom channel',
      description: 'custom',
      sensorFamilies: ['surface'],
      enabled: true,
      weight: 1
    })
    const b = new ChannelRegistry().registerChannel({
      name: 'Custom channel',
      description: 'custom',
      sensorFamilies: ['surface'],
      enabled: true,
      weight: 1
    })
    expect(a.channelId).toBe(b.channelId)
  })
})
