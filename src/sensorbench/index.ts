/**
 * SensorBench - Phase 2 sensor validation harness.
 *
 * The bench answers the questions the system plan asks *before* any coordinate
 * space or navigation claim:
 *
 *   1. Reproducibility  - same text + settings => same sensor profile.
 *   2. Sensitivity      - a relevant change moves the relevant sensor family.
 *   3. Robustness       - formatting noise does not move it like content does.
 *   4. Discrimination   - the Reader-facing signal separates text places that
 *                         the experiment says must be separated.
 *   5. Non-redundancy   - position and content carry independent information.
 *   6. Label leak       - the Reader input contains no ground truth, channel
 *                         names or observer mapping.
 *
 * Every measurement is deterministic: worlds use stable IDs, profiles are
 * extracted from the raw sensor bundle, and the only randomness is a seed.
 */

import { TextWorld } from '../textworld'
import { SensorBundle, TextProcessors } from '../text_processors'
import { ChannelRegistry, createDefaultChannels } from '../context/channels'
import {
  AnonymousCollector,
  ReaderInput,
  toReaderInput
} from '../context/collector'

// ============================================================================
// Families and samples
// ============================================================================

export const SENSOR_FAMILIES = [
  'structure',
  'surface',
  'lexical',
  'temporal',
  'relations',
  'provenance'
] as const

export type SensorFamily = (typeof SENSOR_FAMILIES)[number]
export type FamilyVectorMap = Record<SensorFamily, number[]>
export type FamilyDistanceMap = Record<SensorFamily, number>

export interface BenchSample {
  id: string
  text: string
}

/**
 * Six Hungarian paragraphs with different topics, lengths and rhythms.
 * They deliberately avoid quotations, digits and proper-noun pairs so that
 * a content change does not accidentally also change the relations or temporal
 * sensors.
 */
export const DEFAULT_SAMPLES: BenchSample[] = [
  {
    id: 'river',
    text:
      'A folyó vize lassan emelkedett a hóolvadás után. A part menti fűzfa ágai a vízbe lógtak, ' +
      'és a hordalék apró szigeteket épített a kanyarban. A halászok hosszú csónakjai a sekély ' +
      'részeken vártak, míg a nap lebukott a dombok mögött.'
  },
  {
    id: 'processor',
    text:
      'A processzor minden órajelre több ezer utasítást hajt végre. A gyorsítótár csökkenti a ' +
      'memória késleltetését, a párhuzamos szálak pedig kitöltik a végrehajtó egységeket. ' +
      'A tervezők a hőleadást és az energiafogyasztást ugyanolyan gondosan mérik, mint a ' +
      'számítási teljesítményt.'
  },
  {
    id: 'yard',
    text:
      'A gyerekek az udvaron labdáztak, amikor a harang megszólalt. A kisebbek a homokozó szélén ' +
      'tornyokat építettek, a nagyobbak pedig versenyt futottak a kerítésig. A délutáni fény ' +
      'megnyújtotta az árnyékokat, és a levegőben por szállt.'
  },
  {
    id: 'library',
    text:
      'A könyvtár polcain régi kötetek sorakoztak, néhányuk lapszéle már elporladt. A kutatók ' +
      'csendben lapoztak, jegyzeteket készítettek, és néha összesúgtak egy-egy különös bekezdés ' +
      'fölött. Az olvasóterem ablakain át beszűrődő fény megvilágította a poros gerincű könyveket.'
  },
  {
    id: 'market',
    text:
      'A városi piacon reggel óta zajlott az élet. A zöldséges standokon friss paprika és ' +
      'paradicsom illatozott, a pékség előtt hosszú sor kígyózott. Az árusok hangosan kínálták ' +
      'portékáikat, a vevők pedig alkudoztak, miközben a kosarak megteltek.'
  },
  {
    id: 'trail',
    text:
      'A hegyi ösvény meredeken kanyargott a fenyők között. A köd lassan emelkedett, és a ' +
      'völgyből néha harangszó hallatszott. A túrázók botjaikkal tapogatták a csúszós köveket, ' +
      'a csúcs felé pedig egyre hidegebb lett a szél.'
  }
]

// ============================================================================
// Formatting perturbations (must be irrelevant to meaning)
// ============================================================================

export interface TextTransform {
  name: string
  apply: (text: string) => string
}

export const DEFAULT_FORMATTERS: TextTransform[] = [
  {
    name: 'soft-wrap',
    // Sentence boundary becomes a line break instead of a space.
    apply: text => text.replace(/([.!?])\s+/g, '$1\n')
  },
  {
    name: 'double-space',
    // Extra horizontal whitespace between words.
    apply: text => text.replace(/ /g, '  ')
  }
]

// ============================================================================
// Internal profile representation
// ============================================================================

interface ProfileRecord {
  index: number
  passageId: string
  vectors: FamilyVectorMap
  bundle: SensorBundle
}

interface Scaler {
  mean: number[]
  scale: number[]
}

interface WorldProfiles {
  world: TextWorld
  documentId: string
  profiles: ProfileRecord[]
}

const processors = new TextProcessors()
const extractionRegistry = new ChannelRegistry()

function profileWorld(world: TextWorld, documentId: string): WorldProfiles {
  const paragraphs = world
    .getPassagesByDocument(documentId)
    .filter(p => p.level === 'paragraph')
    .sort((a, b) => a.span[0] - b.span[0])

  const profiles: ProfileRecord[] = paragraphs.map((paragraph, index) => {
    const observation = world.observe(paragraph.passageId)
    if (!observation) {
      throw new Error(`SensorBench could not observe ${paragraph.passageId}`)
    }
    const bundle = processors.process(observation)
    const vectors = {} as FamilyVectorMap
    for (const family of SENSOR_FAMILIES) {
      vectors[family] = extractionRegistry.extractVector(bundle, [family])
    }
    return { index, passageId: paragraph.passageId, vectors, bundle }
  })

  return { world, documentId, profiles }
}

function buildProfiles(
  texts: string[],
  title = 'SensorBench corpus',
  metadata: Record<string, unknown> = {}
): WorldProfiles {
  const world = new TextWorld()
  const document = world.addDocument(title, texts.join('\n\n'), metadata)
  return profileWorld(world, document.documentId)
}

function replacementProfile(
  texts: string[],
  index: number,
  replacement: string,
  metadata: Record<string, unknown> = {}
): ProfileRecord {
  const replaced = texts.slice()
  replaced[index] = replacement
  return buildProfiles(replaced, 'SensorBench corpus', metadata).profiles[index]
}

// ============================================================================
// Numeric helpers
// ============================================================================

function mean(values: number[]): number {
  if (values.length === 0) return 0
  return values.reduce((a, b) => a + b, 0) / values.length
}

function std(values: number[], average: number): number {
  if (values.length === 0) return 0
  return Math.sqrt(mean(values.map(v => (v - average) ** 2)))
}

/**
 * Fit a robust per-dimension scale. A dimension that never varies in the
 * corpus would otherwise blow up tiny perturbations, so the scale has a floor
 * relative to the dimension's own magnitude.
 */
function fitScaler(vectors: number[][]): Scaler {
  const dims = vectors[0]?.length ?? 0
  const meanValues: number[] = []
  const scaleValues: number[] = []

  for (let dim = 0; dim < dims; dim++) {
    const column = vectors.map(v => v[dim] ?? 0)
    const avg = mean(column)
    const deviation = std(column, avg)
    const maxAbs = column.reduce((m, v) => Math.max(m, Math.abs(v)), 0)
    meanValues.push(avg)
    scaleValues.push(Math.max(deviation, maxAbs * 0.05, 1e-3))
  }

  return { mean: meanValues, scale: scaleValues }
}

/** Clip avoids one constant dimension dominating a whole distance. */
function standardize(vector: number[], scaler: Scaler): number[] {
  return vector.map((value, i) => {
    const z = (value - (scaler.mean[i] ?? 0)) / (scaler.scale[i] || 1)
    return Math.max(-10, Math.min(10, z))
  })
}

function rmsDistance(a: number[], b: number[]): number {
  const dims = Math.min(a.length, b.length)
  if (dims === 0) return 0
  let sum = 0
  for (let i = 0; i < dims; i++) {
    const d = a[i] - b[i]
    sum += d * d
  }
  return Math.sqrt(sum / dims)
}

function familyDistance(
  a: number[],
  b: number[],
  scaler: Scaler
): number {
  return rmsDistance(standardize(a, scaler), standardize(b, scaler))
}

function combinedDistance(distances: FamilyDistanceMap): number {
  const values = SENSOR_FAMILIES.map(family => distances[family])
  return Math.sqrt(mean(values.map(v => v * v)))
}

function fitScalers(profiles: ProfileRecord[]): Record<SensorFamily, Scaler> {
  const scalers = {} as Record<SensorFamily, Scaler>
  for (const family of SENSOR_FAMILIES) {
    scalers[family] = fitScaler(profiles.map(p => p.vectors[family]))
  }
  return scalers
}

function distancesBetween(
  a: ProfileRecord,
  b: ProfileRecord,
  scalers: Record<SensorFamily, Scaler>
): FamilyDistanceMap {
  const result = {} as FamilyDistanceMap
  for (const family of SENSOR_FAMILIES) {
    result[family] = familyDistance(a.vectors[family], b.vectors[family], scalers[family])
  }
  return result
}

function pearson(a: number[], b: number[]): number {
  const n = Math.min(a.length, b.length)
  if (n < 2) return 0
  const avgA = mean(a.slice(0, n))
  const avgB = mean(b.slice(0, n))
  let covariance = 0
  let varianceA = 0
  let varianceB = 0
  for (let i = 0; i < n; i++) {
    const da = a[i] - avgA
    const db = b[i] - avgB
    covariance += da * db
    varianceA += da * da
    varianceB += db * db
  }
  if (varianceA === 0 || varianceB === 0) return 0
  return covariance / Math.sqrt(varianceA * varianceB)
}

// ============================================================================
// Report types
// ============================================================================

export interface ReproducibilityCheck {
  sampleId: string
  perFamily: FamilyDistanceMap
  maxDistance: number
  passed: boolean
}

export interface ReproducibilityReport {
  checks: ReproducibilityCheck[]
  readerInputStable: boolean
  passed: boolean
}

export interface SensitivityCheck {
  name: string
  family: SensorFamily
  perFamily: FamilyDistanceMap
  targetDistance: number
  isolationDistance: number
  changePassed: boolean
  isolationPassed: boolean
  passed: boolean
}

export interface RobustnessCheck {
  sampleId: string
  variant: string
  perFamily: FamilyDistanceMap
  formatDistance: number
  semanticDistance: number
  passed: boolean
}

export interface DiscriminationReport {
  total: number
  correct: number
  accuracy: number
  chance: number
  meanMargin: number
  perFamilyAccuracy: Record<SensorFamily, number>
  passed: boolean
}

export interface AblationReport {
  fullAccuracy: number
  chance: number
  leaveOneOut: Record<SensorFamily, number>
  delta: Record<SensorFamily, number>
  passed: boolean
}

export interface IndependenceCheck {
  structureDistance: number
  contentDistance: number
  passed: boolean
}

export interface IndependenceReport {
  structureOnly: IndependenceCheck
  contentOnly: IndependenceCheck
  passed: boolean
}

export interface RedundancyPair {
  a: SensorFamily
  b: SensorFamily
  correlation: number
  constant: boolean
}

export interface RedundancyReport {
  pairs: RedundancyPair[]
  maxAbsCorrelation: number
  passed: boolean
}

export interface LeakCheck {
  sampleId: string
  passed: boolean
  findings: string[]
}

export interface LeakReport {
  checks: LeakCheck[]
  allowedFields: string[]
  passed: boolean
}

export interface SensorBenchReport {
  passed: boolean
  reproducibility: ReproducibilityReport
  sensitivity: SensitivityCheck[]
  robustness: RobustnessCheck[]
  discrimination: DiscriminationReport
  ablation: AblationReport
  independence: IndependenceReport
  redundancy: RedundancyReport
  leak: LeakReport
  summary: {
    families: SensorFamily[]
    sampleCount: number
    formatterCount: number
  }
}

// ============================================================================
// Bench
// ============================================================================

export interface SensorBenchConfig {
  samples?: BenchSample[]
  formatters?: TextTransform[]
  seed?: number
}

const CONTENT_FAMILIES: SensorFamily[] = ['surface', 'lexical', 'provenance']
const POSITION_FAMILIES: SensorFamily[] = ['structure', 'temporal']

export class SensorBench {
  private readonly samples: BenchSample[]
  private readonly formatters: TextTransform[]
  private readonly seed: number
  private readonly texts: string[]

  constructor(config: SensorBenchConfig = {}) {
    this.samples = config.samples ?? DEFAULT_SAMPLES
    this.formatters = config.formatters ?? DEFAULT_FORMATTERS
    this.seed = config.seed ?? 12345
    this.texts = this.samples.map(s => s.text)
  }

  run(): SensorBenchReport {
    const base = buildProfiles(this.texts)
    const scalers = fitScalers(base.profiles)

    const reproducibility = this.runReproducibility()
    const sensitivity = this.runSensitivity(base, scalers)
    const robustness = this.runRobustness(base, scalers)
    const discrimination = this.runDiscrimination(base, scalers)
    const ablation = this.runAblation(base, scalers)
    const independence = this.runIndependence(scalers)
    const redundancy = this.runRedundancy(base, scalers)
    const leak = this.runLeak()

    const passed =
      reproducibility.passed &&
      sensitivity.every(check => check.passed) &&
      robustness.every(check => check.passed) &&
      discrimination.passed &&
      ablation.passed &&
      independence.passed &&
      leak.passed

    return {
      passed,
      reproducibility,
      sensitivity,
      robustness,
      discrimination,
      ablation,
      independence,
      redundancy,
      leak,
      summary: {
        families: [...SENSOR_FAMILIES],
        sampleCount: this.samples.length,
        formatterCount: this.formatters.length
      }
    }
  }

  // --------------------------------------------------------------------------
  // 1. Reproducibility
  // --------------------------------------------------------------------------

  private runReproducibility(): ReproducibilityReport {
    const first = buildProfiles(this.texts)
    const second = buildProfiles(this.texts)
    const scalers = fitScalers(first.profiles)

    const checks: ReproducibilityCheck[] = this.samples.map((sample, index) => {
      const perFamily = distancesBetween(
        first.profiles[index],
        second.profiles[index],
        scalers
      )
      const maxDistance = Math.max(...SENSOR_FAMILIES.map(f => perFamily[f]))
      return {
        sampleId: sample.id,
        perFamily,
        maxDistance,
        passed: maxDistance <= 1e-9
      }
    })

    return {
      checks,
      readerInputStable: this.readerInputStable(this.samples[0]?.text ?? ''),
      passed: checks.every(check => check.passed)
    }
  }

  private readerInputStable(text: string): boolean {
    const first = this.readerInputFor(text, this.seed)
    const second = this.readerInputFor(text, this.seed)
    return (
      JSON.stringify(first.anonymousChannels) ===
        JSON.stringify(second.anonymousChannels) &&
      JSON.stringify(first.combinedVector) === JSON.stringify(second.combinedVector)
    )
  }

  private readerInputFor(text: string, seed: number): ReaderInput {
    const world = new TextWorld()
    const document = world.addDocument('SensorBench leak corpus', text)
    const paragraph = world
      .getPassagesByDocument(document.documentId)
      .find(p => p.level === 'paragraph')
    if (!paragraph) throw new Error('SensorBench: no paragraph to observe')

    const observation = world.observe(paragraph.passageId)
    if (!observation) throw new Error('SensorBench: observation failed')

    const bundle = processors.process(observation)
    const registry = new ChannelRegistry()
    createDefaultChannels(registry)
    const readerObservation = registry.processBundle(bundle)

    const collector = new AnonymousCollector(seed)
    const anonymous = collector.anonymize(readerObservation, {
      passageText: observation.passage.text,
      documentTitle: observation.documentContext.documentTitle,
      positionInDocument: observation.documentContext.positionInDocument
    })
    return toReaderInput(anonymous)
  }

  // --------------------------------------------------------------------------
  // 2. Sensitivity (controlled relevance)
  // --------------------------------------------------------------------------

  private runSensitivity(
    base: WorldProfiles,
    scalers: Record<SensorFamily, Scaler>
  ): SensitivityCheck[] {
    const checks: SensitivityCheck[] = []

    const push = (
      name: string,
      family: SensorFamily,
      changed: ProfileRecord,
      isolationFamilies: SensorFamily[]
    ) => {
      const perFamily = distancesBetween(base.profiles[0], changed, scalers)
      const targetDistance = perFamily[family]
      const isolationDistance = Math.max(
        ...isolationFamilies.map(f => perFamily[f])
      )
      const changePassed = targetDistance > 0.5
      const isolationPassed = isolationDistance < 0.05
      checks.push({
        name,
        family,
        perFamily,
        targetDistance,
        isolationDistance,
        changePassed,
        isolationPassed,
        passed: changePassed && isolationPassed
      })
    }

    // Position: the same paragraph appears first and last in an otherwise
    // identical document. Only positional families may move.
    const reordered = [...this.texts.slice(1), this.texts[0]]
    const moved = buildProfiles(reordered).profiles[this.texts.length - 1]
    push(
      'same text, different structure position',
      'structure',
      moved,
      CONTENT_FAMILIES
    )

    // Surface: punctuation and rhythm change without changing sentence
    // segmentation, so the structural child count stays identical.
    const surfaceVariant =
      'A folyó vize lassan emelkedett a hóolvadás után! A part menti fűzfa ágai a vízbe ' +
      'lógtak, és a hordalék apró szigeteket épített a kanyarban?! A halászok hosszú ' +
      'csónakjai a sekély részeken vártak, míg a nap lebukott a dombok mögött!'
    push(
      'same words, different surface punctuation',
      'surface',
      replacementProfile(this.texts, 0, surfaceVariant),
      ['structure', 'temporal', 'provenance']
    )

    // Lexical: a different vocabulary in the same structural slot.
    const lexicalVariant =
      'Az üzem csarnokában robotok szereltek alkatrészeket. A szalag folyamatosan mozgott, ' +
      'a karok pedig precízen illesztették a darabokat. A mérnökök a hibákat naplózták, és a ' +
      'folyamat sebességét finomhangolták.'
    push(
      'different vocabulary, same structure',
      'lexical',
      replacementProfile(this.texts, 0, lexicalVariant),
      ['structure', 'temporal', 'provenance']
    )

    // Temporal: add a second version with unchanged content.
    const versionedWorld = new TextWorld()
    const versioned = versionedWorld.addDocument(
      'SensorBench corpus',
      this.texts.join('\n\n')
    )
    versionedWorld.addVersion(versioned.documentId, this.texts.join('\n\n'))
    const version2 = profileWorld(versionedWorld, versioned.documentId)
    push(
      'same content, new document version',
      'temporal',
      version2.profiles[0],
      ['structure', 'surface', 'lexical', 'provenance']
    )

    // Relations: introduce an explicit quotation.
    const relationsVariant =
      'A kutató azt mondta: "a minta eredménye meglepő volt." ' + this.texts[0]
    push(
      'same paragraph plus an explicit quotation',
      'relations',
      replacementProfile(this.texts, 0, relationsVariant),
      ['structure', 'temporal']
    )

    // Provenance: identical text, different verified document metadata.
    const provenanceWorld = new TextWorld()
    const provenanceDoc = provenanceWorld.addDocument(
      'SensorBench corpus',
      this.texts.join('\n\n'),
      {
        author: 'Ismeretlen szerző',
        sourceType: 'web',
        hasPeerReview: true,
        citationCount: 12,
        sourceReputation: 0.8
      }
    )
    const provenanceProfile = profileWorld(
      provenanceWorld,
      provenanceDoc.documentId
    ).profiles[0]
    push(
      'same text, different source metadata',
      'provenance',
      provenanceProfile,
      ['structure', 'surface', 'lexical', 'temporal', 'relations']
    )

    return checks
  }

  // --------------------------------------------------------------------------
  // 3. Formatting robustness
  // --------------------------------------------------------------------------

  private runRobustness(
    base: WorldProfiles,
    scalers: Record<SensorFamily, Scaler>
  ): RobustnessCheck[] {
    const checks: RobustnessCheck[] = []

    for (let index = 0; index < this.samples.length; index++) {
      const original = base.profiles[index]

      // A semantic change at the same position gives the reference scale.
      let semanticDistance = 0
      for (let other = 0; other < this.samples.length; other++) {
        if (other === index) continue
        const changed = replacementProfile(
          this.texts,
          index,
          this.texts[other]
        )
        const distance = combinedDistance(
          distancesBetween(original, changed, scalers)
        )
        semanticDistance = Math.max(semanticDistance, distance)
      }

      for (const formatter of this.formatters) {
        const variantText = formatter.apply(this.texts[index])
        const variant = replacementProfile(this.texts, index, variantText)
        const perFamily = distancesBetween(original, variant, scalers)
        const formatDistance = combinedDistance(perFamily)
        checks.push({
          sampleId: this.samples[index].id,
          variant: formatter.name,
          perFamily,
          formatDistance,
          semanticDistance,
          passed:
            formatDistance < 0.75 &&
            (semanticDistance === 0 || formatDistance < semanticDistance * 0.6)
        })
      }
    }

    return checks
  }

  // --------------------------------------------------------------------------
  // 4. Discrimination and 5. ablation
  // --------------------------------------------------------------------------

  private classify(
    probe: ProfileRecord,
    gallery: ProfileRecord[],
    scalers: Record<SensorFamily, Scaler>,
    families: SensorFamily[]
  ): { bestIndex: number; bestDistance: number; margin: number } {
    const distances = gallery.map((candidate, index) => {
      const perFamily = distancesBetween(probe, candidate, scalers)
      const values = families.map(f => perFamily[f])
      return {
        index,
        distance: Math.sqrt(mean(values.map(v => v * v)))
      }
    })

    const sorted = distances.slice().sort((a, b) => a.distance - b.distance)
    const best = sorted[0]
    const runnerUp = sorted.find(entry => entry.index !== best.index)
    return {
      bestIndex: best.index,
      bestDistance: best.distance,
      margin: runnerUp ? runnerUp.distance - best.distance : 0
    }
  }

  private runDiscrimination(
    base: WorldProfiles,
    scalers: Record<SensorFamily, Scaler>
  ): DiscriminationReport {
    const total = this.samples.length * this.formatters.length
    let correct = 0
    let marginSum = 0
    const perFamilyCorrect: Record<SensorFamily, number> = {
      structure: 0,
      surface: 0,
      lexical: 0,
      temporal: 0,
      relations: 0,
      provenance: 0
    }

    for (const formatter of this.formatters) {
      for (let index = 0; index < this.samples.length; index++) {
        const probe = replacementProfile(
          this.texts,
          index,
          formatter.apply(this.texts[index])
        )
        const combined = this.classify(
          probe,
          base.profiles,
          scalers,
          SENSOR_FAMILIES as unknown as SensorFamily[]
        )
        if (combined.bestIndex === index) correct++
        marginSum += combined.margin

        for (const family of SENSOR_FAMILIES) {
          const single = this.classify(probe, base.profiles, scalers, [family])
          if (single.bestIndex === index) perFamilyCorrect[family]++
        }
      }
    }

    const accuracy = total > 0 ? correct / total : 0
    const perFamilyAccuracy = {} as Record<SensorFamily, number>
    for (const family of SENSOR_FAMILIES) {
      perFamilyAccuracy[family] = total > 0 ? perFamilyCorrect[family] / total : 0
    }

    return {
      total,
      correct,
      accuracy,
      chance: this.samples.length > 0 ? 1 / this.samples.length : 0,
      meanMargin: total > 0 ? marginSum / total : 0,
      perFamilyAccuracy,
      passed: accuracy >= 0.9
    }
  }

  private runAblation(
    base: WorldProfiles,
    scalers: Record<SensorFamily, Scaler>
  ): AblationReport {
    const accuracyWith = (families: SensorFamily[]): number => {
      const total = this.samples.length * this.formatters.length
      let correct = 0
      for (const formatter of this.formatters) {
        for (let index = 0; index < this.samples.length; index++) {
          const probe = replacementProfile(
            this.texts,
            index,
            formatter.apply(this.texts[index])
          )
          if (this.classify(probe, base.profiles, scalers, families).bestIndex === index) {
            correct++
          }
        }
      }
      return total > 0 ? correct / total : 0
    }

    const allFamilies = SENSOR_FAMILIES as unknown as SensorFamily[]
    const fullAccuracy = accuracyWith(allFamilies)
    const leaveOneOut = {} as Record<SensorFamily, number>
    const delta = {} as Record<SensorFamily, number>

    for (const family of SENSOR_FAMILIES) {
      const without = allFamilies.filter(f => f !== family)
      leaveOneOut[family] = accuracyWith(without)
      delta[family] = fullAccuracy - leaveOneOut[family]
    }

    return {
      fullAccuracy,
      chance: this.samples.length > 0 ? 1 / this.samples.length : 0,
      leaveOneOut,
      delta,
      passed: fullAccuracy >= 0.9 && fullAccuracy > 1 / Math.max(1, this.samples.length)
    }
  }

  // --------------------------------------------------------------------------
  // 6. Independence (position vs content)
  // --------------------------------------------------------------------------

  private runIndependence(
    scalers: Record<SensorFamily, Scaler>
  ): IndependenceReport {
    const base = buildProfiles(this.texts)

    // Same text, different position.
    const reordered = [...this.texts.slice(1), this.texts[0]]
    const moved = buildProfiles(reordered).profiles[this.texts.length - 1]
    const positionDiff = distancesBetween(base.profiles[0], moved, scalers)

    // Different text, same position.
    const replaced = replacementProfile(this.texts, 0, this.texts[1])
    const contentDiff = distancesBetween(base.profiles[0], replaced, scalers)

    const contentFamiliesDistance = mean(
      CONTENT_FAMILIES.map(f => positionDiff[f])
    )
    const positionFamiliesDistance = mean(
      POSITION_FAMILIES.map(f => contentDiff[f])
    )

    const structureOnly: IndependenceCheck = {
      structureDistance: positionDiff.structure,
      contentDistance: contentFamiliesDistance,
      passed: positionDiff.structure > 0.5 && contentFamiliesDistance < 0.05
    }

    const contentOnly: IndependenceCheck = {
      structureDistance: positionFamiliesDistance,
      contentDistance: mean(
        (['surface', 'lexical'] as SensorFamily[]).map(f => contentDiff[f])
      ),
      passed:
        positionFamiliesDistance < 0.05 &&
        mean((['surface', 'lexical'] as SensorFamily[]).map(f => contentDiff[f])) >
          0.5
    }

    return { structureOnly, contentOnly, passed: structureOnly.passed && contentOnly.passed }
  }

  // --------------------------------------------------------------------------
  // 7. Redundancy diagnostics
  // --------------------------------------------------------------------------

  private runRedundancy(
    base: WorldProfiles,
    scalers: Record<SensorFamily, Scaler>
  ): RedundancyReport {
    const matrices: Record<SensorFamily, number[]> = {
      structure: [],
      surface: [],
      lexical: [],
      temporal: [],
      relations: [],
      provenance: []
    }

    for (let i = 0; i < base.profiles.length; i++) {
      for (let j = i + 1; j < base.profiles.length; j++) {
        const perFamily = distancesBetween(
          base.profiles[i],
          base.profiles[j],
          scalers
        )
        for (const family of SENSOR_FAMILIES) {
          matrices[family].push(perFamily[family])
        }
      }
    }

    const pairs: RedundancyPair[] = []
    let maxAbsCorrelation = 0
    for (let i = 0; i < SENSOR_FAMILIES.length; i++) {
      for (let j = i + 1; j < SENSOR_FAMILIES.length; j++) {
        const a = SENSOR_FAMILIES[i]
        const b = SENSOR_FAMILIES[j]
        const constant =
          matrices[a].every(v => v === matrices[a][0]) ||
          matrices[b].every(v => v === matrices[b][0])
        const correlation = constant ? 0 : pearson(matrices[a], matrices[b])
        maxAbsCorrelation = Math.max(maxAbsCorrelation, Math.abs(correlation))
        pairs.push({ a, b, correlation, constant })
      }
    }

    return {
      pairs,
      maxAbsCorrelation,
      // Diagnostic only: two independent blocks are expected. The hard
      // non-redundancy evidence is the independence section.
      passed: pairs.filter(p => !p.constant).length > 0
    }
  }

  // --------------------------------------------------------------------------
  // 8. Label leak test
  // --------------------------------------------------------------------------

  private runLeak(): LeakReport {
    const allowedFields = [
      'observationId',
      'timestamp',
      'anonymousChannels',
      'anonChannelId',
      'vector',
      'dimensionCount',
      'combinedVector'
    ]
    const allowed = new Set(allowedFields)

    const world = new TextWorld()
    const document = world.addDocument(
      'SensorBench leak corpus',
      this.texts.join('\n\n')
    )
    const paragraphs = world
      .getPassagesByDocument(document.documentId)
      .filter(p => p.level === 'paragraph')

    const registry = new ChannelRegistry()
    createDefaultChannels(registry)
    const rawChannelIds = registry.getAllChannels().map(c => c.channelId)
    const sensorNames = registry
      .getAllChannels()
      .flatMap(c => [c.name, c.description, ...c.sensorFamilies])
      .filter(name => name.length >= 4)

    const collector = new AnonymousCollector(this.seed)
    const checks: LeakCheck[] = []

    for (const paragraph of paragraphs) {
      const observation = world.observe(paragraph.passageId)
      if (!observation) continue
      const bundle = processors.process(observation)
      const readerObservation = registry.processBundle(bundle)
      const anonymous = collector.anonymize(readerObservation, {
        passageText: observation.passage.text,
        documentTitle: observation.documentContext.documentTitle,
        positionInDocument: observation.documentContext.positionInDocument
      })
      const input = toReaderInput(anonymous)
      const findings: string[] = []

      const keys = collectKeys(input)
      for (const key of keys) {
        if (!allowed.has(key)) findings.push(`unexpected field: ${key}`)
      }

      const serialized = JSON.stringify(input)
      const normalized = serialized.replace(/\s+/g, ' ').toLowerCase()
      for (const sample of this.samples) {
        const needle = sample.text.replace(/\s+/g, ' ').toLowerCase()
        if (needle.length >= 30 && normalized.includes(needle.slice(0, 30))) {
          findings.push(`sample text leaked: ${sample.id}`)
        }
      }
      for (const channelId of rawChannelIds) {
        if (serialized.includes(channelId)) {
          findings.push(`raw channel id leaked: ${channelId}`)
        }
      }
      for (const name of sensorNames) {
        if (serialized.includes(name)) {
          findings.push(`sensor name leaked: ${name}`)
        }
      }
      if (
        Object.prototype.hasOwnProperty.call(input, 'observerMapping') ||
        Object.prototype.hasOwnProperty.call(input, 'groundTruth')
      ) {
        findings.push('observer mapping reachable from Reader input')
      }

      checks.push({
        sampleId: this.samples[checks.length]?.id ?? `sample_${checks.length}`,
        passed: findings.length === 0,
        findings
      })
    }

    return {
      checks,
      allowedFields,
      passed: checks.length > 0 && checks.every(check => check.passed)
    }
  }
}

function collectKeys(value: unknown, keys: Set<string> = new Set()): Set<string> {
  if (Array.isArray(value)) {
    for (const item of value) collectKeys(item, keys)
    return keys
  }
  if (value && typeof value === 'object') {
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      keys.add(key)
      collectKeys(nested, keys)
    }
  }
  return keys
}

/**
 * Convenience entry point used by reports and the UI.
 */
export function runSensorBench(config: SensorBenchConfig = {}): SensorBenchReport {
  return new SensorBench(config).run()
}
