/**
 * A small principal component analysis for the crystal's axes: the three
 * directions along which the world's anonymous passage vectors differ most.
 * Power iteration with deflation; deterministic (fixed start vectors).
 */

export interface PcaBasis {
  mean: number[]
  scale: number[]
  axes: number[][]
  /** Per axis, the largest absolute coordinate seen, used to fill [-1, 1]. */
  extent: number[]
}

const finite = (v: number) => (Number.isFinite(v) ? v : 0)
/** Standardized value, winsorized so one extreme passage cannot own an axis. */
const standard = (v: number | undefined, mean: number, scale: number) =>
  Number.isFinite(scale) ? Math.max(-4, Math.min(4, (finite(v ?? 0) - mean) / scale)) : 0

export function fitPca(vectors: number[][], k = 3, iterations = 60): PcaBasis | null {
  if (vectors.length < 2) return null
  const d = Math.max(...vectors.map(v => v.length))
  const mean = new Array(d).fill(0)
  for (const v of vectors) for (let i = 0; i < d; i++) mean[i] += finite(v[i] ?? 0) / vectors.length
  const scale = new Array(d).fill(0)
  for (const v of vectors) for (let i = 0; i < d; i++) scale[i] += (finite(v[i] ?? 0) - mean[i]) ** 2 / vectors.length
  // A dimension that is constant up to rounding must not get a unit spread from
  // its rounding noise: give it an infinite scale so it contributes nothing.
  for (let i = 0; i < d; i++) {
    const sd = Math.sqrt(scale[i])
    scale[i] = sd > 1e-9 * (Math.abs(mean[i]) + 1) ? sd : Infinity
  }
  const X = vectors.map(v => Array.from({ length: d }, (_, i) => standard(v[i], mean[i], scale[i])))

  const axes: number[][] = []
  for (let a = 0; a < k; a++) {
    let w = Array.from({ length: d }, (_, i) => Math.sin(1 + i * (a + 1.37)))
    for (let it = 0; it < iterations; it++) {
      const next = new Array(d).fill(0)
      for (const x of X) {
        let dot = 0
        for (let i = 0; i < d; i++) dot += x[i] * w[i]
        for (let i = 0; i < d; i++) next[i] += dot * x[i]
      }
      for (const prev of axes) {
        let dot = 0
        for (let i = 0; i < d; i++) dot += next[i] * prev[i]
        for (let i = 0; i < d; i++) next[i] -= dot * prev[i]
      }
      const norm = Math.sqrt(next.reduce((s, v) => s + v * v, 0)) || 1
      w = next.map(v => v / norm)
    }
    axes.push(w)
  }
  const basis: PcaBasis = { mean, scale, axes, extent: new Array(k).fill(1) }
  const coords = vectors.map(v => projectPca(basis, v, false))
  basis.extent = axes.map((_, a) => Math.max(1e-9, ...coords.map(c => Math.abs(c[a]))))
  return basis
}

/** Coordinates of a vector on the basis; scaled into [-1, 1] unless raw. */
export function projectPca(basis: PcaBasis, v: number[], scaled = true): number[] {
  return basis.axes.map((axis, a) => {
    let s = 0
    for (let i = 0; i < axis.length; i++) s += axis[i] * standard(v[i], basis.mean[i], basis.scale[i])
    return scaled ? Math.max(-1, Math.min(1, s / basis.extent[a])) : s
  })
}
