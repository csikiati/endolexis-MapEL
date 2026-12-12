/**
 * Dimension selection for the context landscape.
 *
 * The landscape shows only the six most informative dimensions of the
 * anonymized observation vector:
 *   - the first four feed the 3D surface (X, Z, height, and colour value),
 *   - the fifth drives hue,
 *   - the sixth drives saturation.
 * All remaining dimensions are flattened out of the representation.
 *
 * Importance is the variance of a dimension across the observed corpus, with
 * a redundancy penalty so that near-duplicate dimensions do not all become
 * separate axes. Only anonymized vectors ever enter this module.
 */

export interface ChannelSpan {
  channelId: string
  start: number
  end: number
}

export interface DimensionScore {
  index: number
  variance: number
  standardDeviation: number
  channelId: string
  score: number
}

export interface DimensionRange {
  center: number
  halfRange: number
  min: number
  max: number
}

export interface ProjectionLabels {
  x: string
  z: string
  height: string
  value: string
  hue: string
  saturation: string
}

export interface VisualizationProjection {
  x: number
  z: number
  height: number
  value: number
  hue: number
  saturation: number
  /** Horizontal scale: normalized dimension units to world units. */
  scale: number
  /** Vertical scale for the selected height dimension. */
  heightScale: number
  scores: DimensionScore[]
  ranges: Record<number, DimensionRange>
  labels: ProjectionLabels
}

const DEFAULT_INDICES = [0, 1, 2, 3, 4, 5]
const DEFAULT_RANGE: DimensionRange = { center: 0, halfRange: 1, min: -1, max: 1 }

export function channelForDimension(index: number, spans: ChannelSpan[]): string {
  const span = spans.find(s => index >= s.start && index < s.end)
  return span?.channelId ?? 'unassigned'
}

export function rankDimensions(vectors: number[][], spans: ChannelSpan[] = []): DimensionScore[] {
  if (vectors.length === 0) return []

  const dimensionCount = vectors.reduce((max, v) => Math.max(max, v.length), 0)
  if (dimensionCount === 0) return []

  const mean = new Array(dimensionCount).fill(0)
  for (const vector of vectors) {
    for (let i = 0; i < dimensionCount; i++) mean[i] += vector[i] ?? 0
  }
  for (let i = 0; i < dimensionCount; i++) mean[i] /= vectors.length

  const variance = new Array(dimensionCount).fill(0)
  for (const vector of vectors) {
    for (let i = 0; i < dimensionCount; i++) {
      const diff = (vector[i] ?? 0) - mean[i]
      variance[i] += diff * diff
    }
  }

  const scores: DimensionScore[] = []
  for (let i = 0; i < dimensionCount; i++) {
    const v = variance[i] / vectors.length
    scores.push({
      index: i,
      variance: v,
      standardDeviation: Math.sqrt(v),
      channelId: channelForDimension(i, spans),
      score: v
    })
  }

  // Highest variance first; lower index breaks ties deterministically.
  return scores.sort((a, b) => b.score - a.score || a.index - b.index)
}

function correlation(vectors: number[][], a: number, b: number): number {
  if (vectors.length < 3) return 0

  let meanA = 0
  let meanB = 0
  for (const v of vectors) {
    meanA += v[a] ?? 0
    meanB += v[b] ?? 0
  }
  meanA /= vectors.length
  meanB /= vectors.length

  let cov = 0
  let varA = 0
  let varB = 0
  for (const v of vectors) {
    const da = (v[a] ?? 0) - meanA
    const db = (v[b] ?? 0) - meanB
    cov += da * db
    varA += da * da
    varB += db * db
  }

  if (varA <= 1e-12 || varB <= 1e-12) return 0
  return cov / Math.sqrt(varA * varB)
}

/**
 * Pick up to six dimensions. The highest-variance dimension is taken first;
 * subsequent picks are penalised for correlation with already chosen axes so
 * the surface does not collapse onto a bundle of near-identical metrics.
 */
export function chooseDimensions(vectors: number[][], spans: ChannelSpan[] = [], count = 6): DimensionScore[] {
  const ranked = rankDimensions(vectors, spans)
  if (ranked.length === 0) return []

  const selected: DimensionScore[] = []
  const remaining = [...ranked]

  while (selected.length < count && remaining.length > 0) {
    let bestPosition = 0
    let bestAdjusted = -Infinity

    for (let i = 0; i < remaining.length; i++) {
      const candidate = remaining[i]
      let maxCorrelation = 0
      for (const chosen of selected) {
        maxCorrelation = Math.max(maxCorrelation, Math.abs(correlation(vectors, candidate.index, chosen.index)))
      }
      // A fully redundant axis is still available as a fallback, but only
      // after all less redundant axes have been used.
      const adjusted = candidate.score * Math.pow(1 - maxCorrelation, 2)
      if (adjusted > bestAdjusted) {
        bestAdjusted = adjusted
        bestPosition = i
      }
    }

    selected.push(remaining[bestPosition])
    remaining.splice(bestPosition, 1)
  }

  return selected
}

function rangeFor(vectors: number[][], index: number): DimensionRange {
  if (vectors.length === 0) return { ...DEFAULT_RANGE }

  let min = Infinity
  let max = -Infinity
  for (const vector of vectors) {
    const value = vector[index] ?? 0
    if (value < min) min = value
    if (value > max) max = value
  }

  if (!Number.isFinite(min) || !Number.isFinite(max)) return { ...DEFAULT_RANGE }
  const center = (min + max) / 2
  const halfRange = Math.max((max - min) / 2, 1e-6)
  return { center, halfRange, min, max }
}

function labelFor(index: number, spans: ChannelSpan[]): string {
  return `d${index} (${channelForDimension(index, spans)})`
}

/**
 * Build the fixed per-session projection. The returned object is intentionally
 * plain data so the engine can keep it stable for the whole session.
 */
export function selectProjection(
  vectors: number[][],
  spans: ChannelSpan[] = [],
  options: { scale?: number; heightScale?: number } = {}
): VisualizationProjection {
  const chosen = chooseDimensions(vectors, spans, 6)
  const indices: number[] = []
  for (const choice of chosen) indices.push(choice.index)

  for (const fallback of DEFAULT_INDICES) {
    if (indices.length >= 6) break
    if (!indices.includes(fallback)) indices.push(fallback)
  }

  const ranges: Record<number, DimensionRange> = {}
  for (const index of indices) ranges[index] = rangeFor(vectors, index)

  return {
    x: indices[0],
    z: indices[1],
    height: indices[2],
    value: indices[3],
    hue: indices[4],
    saturation: indices[5],
    scale: options.scale ?? 14,
    heightScale: options.heightScale ?? 12,
    scores: chosen,
    ranges,
    labels: {
      x: labelFor(indices[0], spans),
      z: labelFor(indices[1], spans),
      height: labelFor(indices[2], spans),
      value: labelFor(indices[3], spans),
      hue: labelFor(indices[4], spans),
      saturation: labelFor(indices[5], spans)
    }
  }
}

/** Map a raw dimension value to [-1, 1] using the projection's fixed range. */
export function normalizeDimension(projection: VisualizationProjection, index: number, raw: number): number {
  const range = projection.ranges[index] ?? DEFAULT_RANGE
  const unit = (raw - range.center) / range.halfRange
  return Math.max(-1, Math.min(1, unit))
}

/** Map a raw dimension value to [0, 1]. */
export function unitDimension(projection: VisualizationProjection, index: number, raw: number): number {
  return (normalizeDimension(projection, index, raw) + 1) / 2
}
