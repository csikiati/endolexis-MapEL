import { describe, it, expect } from 'vitest'
import { fitPca, projectPca } from '../visualization/pca'

describe('Crystal axes (PCA)', () => {
  it('spreads the passages and ignores constant or infinite dimensions', () => {
    const vectors = Array.from({ length: 40 }, (_, i) => {
      const t = (i / 39) * 2 - 1
      // dim 0 varies a lot, dim 1 a little, dim 2 is a huge constant
      return [10 * t, 0.5 * Math.sin(i), 123456.789, Infinity]
    })
    const basis = fitPca(vectors, 2)!
    expect(Math.abs(basis.axes[0][2])).toBeLessThan(1e-6)
    expect(Math.abs(basis.axes[0][3])).toBeLessThan(1e-6)
    const coords = vectors.map(v => projectPca(basis, v))
    expect(coords.every(c => c.every(x => Number.isFinite(x) && x >= -1 && x <= 1))).toBe(true)
    const xs = coords.map(c => c[0])
    expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(1.5)
  })

  it('is deterministic', () => {
    const v = Array.from({ length: 20 }, (_, i) => [i, (i * 7) % 5, Math.cos(i)])
    expect(fitPca(v)).toEqual(fitPca(v))
  })
})
