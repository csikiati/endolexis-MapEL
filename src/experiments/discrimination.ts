/**
 * Phase 3 - Controlled Reader discrimination experiment.
 *
 * The experiment fixes the sensor calibration once (warm-up, then frozen
 * normalization) and compares several decision rules on exactly the same
 * stimuli:
 *
 *   - reader-combined   : the production Discriminator over anonymous vectors
 *   - observer-combined : the same cosine before anonymization (observer only)
 *   - reader-state      : cosine between the Reader's internal state encodings
 *   - surface-only      : surface family readout (formal-form control)
 *   - lexical-only      : lexical family readout (content control)
 *   - length-heuristic  : chooses the target with the closest text length
 *   - random            : seeded coin flip (chance baseline)
 *
 * Conditions separate the two axes the plan asks about:
 *
 *   identical             : same text, same form
 *   reformatted-target    : same text, modified form
 *   reformatted-distractor: same form, different text
 *   reformatted-both      : both targets modified, content decides
 *
 * Correct-target position is balanced. Every seed changes the anonymization
 * transform, so stability across seeds is measured rather than assumed.
 */

import { TextWorld } from '../textworld'
import { SensorBundle, TextProcessors } from '../text_processors'
import { ChannelRegistry, createDefaultChannels } from '../context/channels'
import {
  AnonymousCollector,
  ReaderInput,
  toReaderInput
} from '../context/collector'
import { ReaderCore } from '../reader/core'
import { Discriminator } from '../reader/discrimination'
import { ReaderStateManager } from '../reader/state'
import { DEFAULT_SAMPLES, BenchSample } from '../sensorbench'

// ============================================================================
// Types
// ============================================================================

export type StimulusForm = 'canonical' | 'reformatted'

export type TrialCondition =
  | 'identical'
  | 'reformatted-target'
  | 'reformatted-distractor'
  | 'reformatted-both'

export type DecisionRule =
  | 'reader-combined'
  | 'observer-combined'
  | 'reader-state'
  | 'surface-only'
  | 'lexical-only'
  | 'length-heuristic'
  | 'random'

export const TRIAL_CONDITIONS: TrialCondition[] = [
  'identical',
  'reformatted-target',
  'reformatted-distractor',
  'reformatted-both'
]

export const DECISION_RULES: DecisionRule[] = [
  'reader-combined',
  'observer-combined',
  'reader-state',
  'surface-only',
  'lexical-only',
  'length-heuristic',
  'random'
]

export interface Stimulus {
  id: string
  baseId: string
  form: StimulusForm
  text: string
}

export interface StimulusProfile {
  stimulus: Stimulus
  passageId: string
  readerInput: ReaderInput
  observerCombined: number[]
  surfaceVector: number[]
  lexicalVector: number[]
  stateVector: number[]
  uncertainty: number
  predictionError: number
}

interface Corpus {
  world: TextWorld
  profiles: StimulusProfile[]
}

export interface ConditionScore {
  condition: TrialCondition
  trials: number
  correct: number
  accuracy: number
}

export interface RuleScore {
  rule: DecisionRule
  conditions: Record<TrialCondition, ConditionScore>
  overall: ConditionScore
  pairwiseAuc: {
    sameVsSameForm: number | null
    sameVsOtherForm: number | null
  }
}

export interface SeedReport {
  seed: number
  rules: Record<DecisionRule, RuleScore>
  stateDiagnostics: {
    meanUncertainty: number
    meanPredictionError: number
  }
}

export interface RuleSummary {
  rule: DecisionRule
  overallMean: number
  overallStd: number
  overallMin: number
  conditionMean: Record<TrialCondition, number>
  conditionStd: Record<TrialCondition, number>
}

export interface DiscriminationGate {
  readerOverallMean: number
  readerWorstConditionMean: number
  readerWorstSeed: number
  readerAucSameForm: number
  readerAucOtherForm: number
  readerBeatsSurfaceOnReformat: number
  readerBeatsLengthOnReformat: number
  stateOverallMean: number
  passed: boolean
  reasons: string[]
}

export interface DiscriminationExperimentReport {
  seeds: number[]
  perSeed: SeedReport[]
  summary: Record<DecisionRule, RuleSummary>
  gate: DiscriminationGate
  trialCountPerCondition: number
  stimulusCount: number
  passed: boolean
}

export interface DiscriminationExperimentConfig {
  samples?: BenchSample[]
  seeds?: number[]
  conditions?: TrialCondition[]
  rules?: DecisionRule[]
}

// ============================================================================
// Helpers
// ============================================================================

function reformat(text: string): string {
  return text
    .replace(/([.!?])\s+/g, '$1\n')
    .replace(/ /g, '  ')
}

function cosine(a: number[], b: number[]): number {
  const dims = Math.min(a.length, b.length)
  if (dims === 0) return 0
  let dot = 0
  let normA = 0
  let normB = 0
  for (let i = 0; i < dims; i++) {
    dot += a[i] * b[i]
    normA += a[i] * a[i]
    normB += b[i] * b[i]
  }
  if (normA === 0 || normB === 0) return 0
  return dot / (Math.sqrt(normA) * Math.sqrt(normB))
}

function mean(values: number[]): number {
  return values.length > 0
    ? values.reduce((a, b) => a + b, 0) / values.length
    : 0
}

function std(values: number[]): number {
  if (values.length === 0) return 0
  const avg = mean(values)
  return Math.sqrt(mean(values.map(v => (v - avg) ** 2)))
}

/** Mann-Whitney AUC: probability that a positive score exceeds a negative. */
function auc(positive: number[], negative: number[]): number {
  if (positive.length === 0 || negative.length === 0) return 0
  let wins = 0
  let ties = 0
  for (const p of positive) {
    for (const n of negative) {
      if (p > n) wins++
      else if (p === n) ties++
    }
  }
  return (wins + ties * 0.5) / (positive.length * negative.length)
}

interface Scaler {
  mean: number[]
  scale: number[]
}

function fitScaler(vectors: number[][]): Scaler {
  const dims = vectors[0]?.length ?? 0
  const result: Scaler = { mean: [], scale: [] }
  for (let d = 0; d < dims; d++) {
    const column = vectors.map(v => v[d] ?? 0)
    const avg = mean(column)
    const deviation = std(column)
    const maxAbs = column.reduce((m, v) => Math.max(m, Math.abs(v)), 0)
    result.mean.push(avg)
    result.scale.push(Math.max(deviation, maxAbs * 0.05, 1e-3))
  }
  return result
}

function standardize(vector: number[], scaler: Scaler): number[] {
  return vector.map((value, i) =>
    Math.max(
      -10,
      Math.min(10, (value - (scaler.mean[i] ?? 0)) / (scaler.scale[i] || 1))
    )
  )
}

/** Build the controlled stimulus set: every text in canonical and reformatted form. */
export function buildStimuli(
  samples = DEFAULT_SAMPLES
): Stimulus[] {
  const stimuli: Stimulus[] = []
  for (const sample of samples) {
    stimuli.push({
      id: `${sample.id}:canonical`,
      baseId: sample.id,
      form: 'canonical',
      text: sample.text
    })
    stimuli.push({
      id: `${sample.id}:reformatted`,
      baseId: sample.id,
      form: 'reformatted',
      text: reformat(sample.text)
    })
  }
  return stimuli
}

/**
 * Matched-surface control set: every sample is a word-order permutation of the
 * same text. Surface statistics (length, token/word/sentence counts, rhythm,
 * punctuation, repetition) are therefore identical, while the lexical n-gram
 * patterns differ. A surface-only rule must fall to chance here.
 */
export function buildMatchedSamples(
  baseText: string = DEFAULT_SAMPLES[0].text,
  count: number = 6
): BenchSample[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `matched-${index}`,
    text: index === 0 ? baseText : permuteText(baseText, index + 1)
  }))
}

function permuteSentence(sentence: string, seed: number): string {
  const match = sentence.match(/^(.*?)([.!?])$/)
  if (!match) return sentence
  const words = match[1].split(' ')
  if (words.length < 5) return sentence
  const first = words[0]
  const last = words[words.length - 1]
  const middle = words.slice(1, -1)
  const rng = makeRng(seed)
  for (let i = middle.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[middle[i], middle[j]] = [middle[j], middle[i]]
  }
  return [first, ...middle, last].join(' ') + match[2]
}

function permuteText(text: string, seed: number): string {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence, index) => permuteSentence(sentence, seed * 101 + index))
    .join(' ')
}

// ============================================================================
// Corpus construction
// ============================================================================

function buildCorpus(stimuli: Stimulus[], seed: number): Corpus {
  const world = new TextWorld()
  const passageIds: string[] = []

  // One document per stimulus keeps structure, position, version and
  // provenance constant across stimuli; only the text changes.
  for (const stimulus of stimuli) {
    const document = world.addDocument(`stimulus:${stimulus.id}`, stimulus.text)
    const paragraph = world
      .getPassagesByDocument(document.documentId)
      .find(p => p.level === 'paragraph')
    if (!paragraph) {
      throw new Error(`Stimulus did not produce a paragraph: ${stimulus.id}`)
    }
    passageIds.push(paragraph.passageId)
  }

  const processors = new TextProcessors()
  const bundles: SensorBundle[] = passageIds.map(passageId => {
    const observation = world.observe(passageId)
    if (!observation) throw new Error(`Could not observe ${passageId}`)
    return processors.process(observation)
  })

  // Calibrate once on the whole stimulus set, then freeze. Every profile is
  // therefore produced with identical normalization statistics.
  const registry = new ChannelRegistry()
  createDefaultChannels(registry)
  for (const bundle of bundles) {
    registry.processBundle(bundle)
  }
  registry.freezeNormalization()

  const readerObservations = bundles.map(bundle => registry.processBundle(bundle))

  const collector = new AnonymousCollector(seed)
  const surfaceScaler = fitScaler(
    bundles.map(bundle => registry.extractVector(bundle, ['surface']))
  )
  const lexicalScaler = fitScaler(
    bundles.map(bundle => registry.extractVector(bundle, ['lexical']))
  )

  const profiles: StimulusProfile[] = stimuli.map((stimulus, index) => {
    const passageId = passageIds[index]
    const observation = world.observe(passageId)!
    const readerObservation = readerObservations[index]

    const anonymous = collector.anonymize(readerObservation, {
      passageText: observation.passage.text,
      documentTitle: observation.documentContext.documentTitle,
      positionInDocument: observation.documentContext.positionInDocument
    })

    // Canonical state: a fresh Reader with the same seed perceives the
    // stimulus once. This is the state the Reader would be in after a single
    // first encounter, not a running session state.
    const reader = new ReaderCore({
      seed,
      stateDimension: 96,
      enableLearning: false,
      enableMemory: false,
      enableActionSelection: false,
      enableDiscrimination: false
    })
    reader.setTextWorld(world)
    reader.setTextProcessors(processors)
    reader.setChannelRegistry(registry)
    reader.setCollector(collector)
    reader.perceive(passageId)

    const stateVector = reader.getStateManager().getStateVector()
    const combined = reader.getCurrentObservation()?.combinedVector ??
      toReaderInput(anonymous).combinedVector

    return {
      stimulus,
      passageId,
      readerInput: toReaderInput(anonymous),
      observerCombined: [...readerObservation.combinedVector],
      surfaceVector: standardize(
        registry.extractVector(bundles[index], ['surface']),
        surfaceScaler
      ),
      lexicalVector: standardize(
        registry.extractVector(bundles[index], ['lexical']),
        lexicalScaler
      ),
      stateVector,
      uncertainty: reader.getStateManager().getUncertainty(),
      predictionError: reader
        .getStateManager()
        .computePredictionError(combined)
    }
  })

  return { world, profiles }
}

// ============================================================================
// Trial generation and scoring
// ============================================================================

interface TrialSpec {
  condition: TrialCondition
  reference: number
  correct: number
  distractor: number
  correctPosition: 0 | 1
}

function buildTrials(
  sampleCount: number,
  conditions: TrialCondition[]
): TrialSpec[] {
  const trials: TrialSpec[] = []
  for (const condition of conditions) {
    for (let i = 0; i < sampleCount; i++) {
      for (let j = 0; j < sampleCount; j++) {
        if (i === j) continue
        const canonicalRef = i * 2
        const canonicalCorrect = i * 2
        const formattedCorrect = i * 2 + 1
        const canonicalDistractor = j * 2
        const formattedDistractor = j * 2 + 1

        let correct: number
        let distractor: number
        switch (condition) {
          case 'identical':
            correct = canonicalCorrect
            distractor = canonicalDistractor
            break
          case 'reformatted-target':
            correct = formattedCorrect
            distractor = canonicalDistractor
            break
          case 'reformatted-distractor':
            correct = canonicalCorrect
            distractor = formattedDistractor
            break
          case 'reformatted-both':
            correct = formattedCorrect
            distractor = formattedDistractor
            break
        }

        trials.push({
          condition,
          reference: canonicalRef,
          correct,
          distractor,
          correctPosition: 0
        })
        trials.push({
          condition,
          reference: canonicalRef,
          correct,
          distractor,
          correctPosition: 1
        })
      }
    }
  }
  return trials
}

function scoreOption(
  rule: DecisionRule,
  reference: ProfileWithIndex,
  option: ProfileWithIndex
): number {
  switch (rule) {
    case 'reader-combined':
      return cosine(reference.profile.readerInput.combinedVector, option.profile.readerInput.combinedVector)
    case 'observer-combined':
      return cosine(reference.profile.observerCombined, option.profile.observerCombined)
    case 'reader-state':
      return cosine(reference.profile.stateVector, option.profile.stateVector)
    case 'surface-only':
      return cosine(reference.profile.surfaceVector, option.profile.surfaceVector)
    case 'lexical-only':
      return cosine(reference.profile.lexicalVector, option.profile.lexicalVector)
    case 'length-heuristic':
      return -Math.abs(
        reference.profile.stimulus.text.length -
          option.profile.stimulus.text.length
      )
    case 'random':
      return 0
  }
}

interface ProfileWithIndex {
  index: number
  profile: StimulusProfile
}

function makeRng(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

function emptyConditionScore(condition: TrialCondition): ConditionScore {
  return { condition, trials: 0, correct: 0, accuracy: 0 }
}

function evaluateRule(
  rule: DecisionRule,
  trials: TrialSpec[],
  profiles: ProfileWithIndex[],
  rng: () => number
): RuleScore {
  const conditions = {} as Record<TrialCondition, ConditionScore>
  for (const condition of TRIAL_CONDITIONS) {
    conditions[condition] = emptyConditionScore(condition)
  }

  for (const trial of trials) {
    const reference = profiles[trial.reference]
    const correct = profiles[trial.correct]
    const distractor = profiles[trial.distractor]
    const options =
      trial.correctPosition === 0 ? [correct, distractor] : [distractor, correct]

    let choice: number
    if (rule === 'random') {
      choice = rng() < 0.5 ? 0 : 1
    } else {
      const scores = options.map(option => scoreOption(rule, reference, option))
      choice = scores[0] >= scores[1] ? 0 : 1
    }

    const wasCorrect = choice === trial.correctPosition
    const bucket = conditions[trial.condition]
    bucket.trials++
    if (wasCorrect) bucket.correct++
  }

  let totalTrials = 0
  let totalCorrect = 0
  for (const condition of TRIAL_CONDITIONS) {
    const bucket = conditions[condition]
    bucket.accuracy = bucket.trials > 0 ? bucket.correct / bucket.trials : 0
    totalTrials += bucket.trials
    totalCorrect += bucket.correct
  }

  // Pairwise separation: same content vs different content in both forms.
  const sameScores: number[] = []
  const sameFormDifferentScores: number[] = []
  const otherFormDifferentScores: number[] = []
  if (rule !== 'random') {
    const sampleCount = profiles.length / 2
    for (let i = 0; i < sampleCount; i++) {
      const canonical = profiles[i * 2]
      const formatted = profiles[i * 2 + 1]
      sameScores.push(scoreOption(rule, canonical, formatted))
      for (let j = 0; j < sampleCount; j++) {
        if (i === j) continue
        sameFormDifferentScores.push(
          scoreOption(rule, canonical, profiles[j * 2])
        )
        otherFormDifferentScores.push(
          scoreOption(rule, canonical, profiles[j * 2 + 1])
        )
      }
    }
  }

  return {
    rule,
    conditions,
    overall: {
      condition: 'identical',
      trials: totalTrials,
      correct: totalCorrect,
      accuracy: totalTrials > 0 ? totalCorrect / totalTrials : 0
    },
    pairwiseAuc: {
      sameVsSameForm:
        rule === 'random'
          ? null
          : auc(sameScores, sameFormDifferentScores),
      sameVsOtherForm:
        rule === 'random' ? null : auc(sameScores, otherFormDifferentScores)
    }
  }
}

// ============================================================================
// Experiment
// ============================================================================

export class DiscriminationExperiment {
  private readonly samples: BenchSample[]
  private readonly seeds: number[]
  private readonly conditions: TrialCondition[]
  private readonly rules: DecisionRule[]

  constructor(config: DiscriminationExperimentConfig = {}) {
    // The default is the matched-surface control set. The diverse SensorBench
    // paragraphs are available via config.samples for the easy sanity case.
    this.samples = config.samples ?? buildMatchedSamples()
    this.seeds = config.seeds ?? [1, 2, 3, 4, 5]
    this.conditions = config.conditions ?? TRIAL_CONDITIONS
    this.rules = config.rules ?? DECISION_RULES
  }

  run(): DiscriminationExperimentReport {
    const stimuli = buildStimuli(this.samples)
    const sampleCount = this.samples.length
    const trials = buildTrials(sampleCount, this.conditions)
    const perSeed: SeedReport[] = []

    for (const seed of this.seeds) {
      const corpus = buildCorpus(stimuli, seed)
      const profiles: ProfileWithIndex[] = corpus.profiles.map(
        (profile, index) => ({ index, profile })
      )
      const rng = makeRng(seed * 7919)

      const rules = {} as Record<DecisionRule, RuleScore>
      for (const rule of this.rules) {
        rules[rule] = evaluateRule(rule, trials, profiles, rng)
      }

      perSeed.push({
        seed,
        rules,
        stateDiagnostics: {
          meanUncertainty: mean(
            corpus.profiles.map(p => p.uncertainty)
          ),
          meanPredictionError: mean(
            corpus.profiles.map(p => p.predictionError)
          )
        }
      })
    }

    const summary = this.summarize(perSeed)
    const gate = this.evaluateGate(summary, perSeed)

    return {
      seeds: this.seeds,
      perSeed,
      summary,
      gate,
      trialCountPerCondition: trials.filter(
        t => t.condition === this.conditions[0]
      ).length,
      stimulusCount: stimuli.length,
      passed: gate.passed
    }
  }

  private summarize(
    perSeed: SeedReport[]
  ): Record<DecisionRule, RuleSummary> {
    const summary = {} as Record<DecisionRule, RuleSummary>
    for (const rule of this.rules) {
      const overall = perSeed.map(seed => seed.rules[rule].overall.accuracy)
      const conditionMean = {} as Record<TrialCondition, number>
      const conditionStd = {} as Record<TrialCondition, number>

      for (const condition of TRIAL_CONDITIONS) {
        const values = perSeed.map(
          seed => seed.rules[rule].conditions[condition].accuracy
        )
        conditionMean[condition] = mean(values)
        conditionStd[condition] = std(values)
      }

      summary[rule] = {
        rule,
        overallMean: mean(overall),
        overallStd: std(overall),
        overallMin: Math.min(...overall),
        conditionMean,
        conditionStd
      }
    }
    return summary
  }

  private evaluateGate(
    summary: Record<DecisionRule, RuleSummary>,
    perSeed: SeedReport[]
  ): DiscriminationGate {
    const reader = summary['reader-combined']
    const state = summary['reader-state']
    const surface = summary['surface-only']
    const length = summary['length-heuristic']
    const reasons: string[] = []

    if (reader.overallMean < 0.8) {
      reasons.push(
        `reader-combined overall accuracy ${reader.overallMean.toFixed(3)} < 0.8`
      )
    }

    const reformatConditions: TrialCondition[] = [
      'reformatted-target',
      'reformatted-both'
    ]
    const worstCondition = Math.min(
      ...TRIAL_CONDITIONS.map(c => reader.conditionMean[c])
    )
    if (worstCondition < 0.7) {
      reasons.push(
        `reader-combined worst condition ${worstCondition.toFixed(3)} < 0.7`
      )
    }

    const worstSeed = Math.min(
      ...perSeed.map(seed => seed.rules['reader-combined'].overall.accuracy)
    )
    if (worstSeed < 0.7) {
      reasons.push(`reader-combined worst seed ${worstSeed.toFixed(3)} < 0.7`)
    }

    const aucSame = mean(
      perSeed.map(
        seed =>
          seed.rules['reader-combined'].pairwiseAuc.sameVsSameForm ?? 0
      )
    )
    const aucOther = mean(
      perSeed.map(
        seed =>
          seed.rules['reader-combined'].pairwiseAuc.sameVsOtherForm ?? 0
      )
    )
    if (aucSame < 0.8) {
      reasons.push(`reader AUC (same vs same-form) ${aucSame.toFixed(3)} < 0.8`)
    }
    if (aucOther < 0.8) {
      reasons.push(`reader AUC (same vs other-form) ${aucOther.toFixed(3)} < 0.8`)
    }

    const beatsSurface = mean(
      reformatConditions.map(
        c => reader.conditionMean[c] - surface.conditionMean[c]
      )
    )
    if (beatsSurface < 0.15) {
      reasons.push(
        `reader does not beat surface-only on reformatting (${beatsSurface.toFixed(3)} < 0.15)`
      )
    }

    const beatsLength = mean(
      reformatConditions.map(
        c => reader.conditionMean[c] - length.conditionMean[c]
      )
    )
    if (beatsLength < 0.15) {
      reasons.push(
        `reader does not beat length heuristic on reformatting (${beatsLength.toFixed(3)} < 0.15)`
      )
    }

    if (state.overallMean <= 0.5) {
      reasons.push(
        `reader-state overall accuracy ${state.overallMean.toFixed(3)} is not above chance`
      )
    }

    return {
      readerOverallMean: reader.overallMean,
      readerWorstConditionMean: worstCondition,
      readerWorstSeed: worstSeed,
      readerAucSameForm: aucSame,
      readerAucOtherForm: aucOther,
      readerBeatsSurfaceOnReformat: beatsSurface,
      readerBeatsLengthOnReformat: beatsLength,
      stateOverallMean: state.overallMean,
      passed: reasons.length === 0,
      reasons
    }
  }
}

export function runDiscriminationExperiment(
  config: DiscriminationExperimentConfig = {}
): DiscriminationExperimentReport {
  return new DiscriminationExperiment(config).run()
}
