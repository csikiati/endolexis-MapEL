import { describe, it, expect } from 'vitest'
import { createEngine } from '../engine'
import { SAMPLE_DOCS } from '../sample_docs'

async function life(e: ReturnType<typeof createEngine>, steps: number): Promise<string> {
  e.startSession()
  for (let i = 0; i < steps; i++) await e.step()
  const m = e.getPathModel()
  e.endSession()
  return m.states.map(s => `${s.passageId}:${s.act}:${s.reading}`).join('|')
}

describe('seed', () => {
  it('same seed on the same text replays the same life; another seed gives another', async () => {
    const e = createEngine({ seed: 1, enableVisualization: false })
    e.loadDocuments(SAMPLE_DOCS)
    e.setSeed(7)
    const a = await life(e, 150)
    e.setSeed(7)
    const b = await life(e, 150)
    e.setSeed(8)
    const c = await life(e, 150)
    expect(e.getSeed()).toBe(8)
    expect(b).toBe(a)
    expect(c).not.toBe(a)
    // A fresh life: the step counter and body start over.
    expect(e.getBodySnapshot()!.patternsBorn).toBeGreaterThan(0)
  })

  it('a reseeded engine matches one built with that seed', async () => {
    const fresh = createEngine({ seed: 42, enableVisualization: false })
    fresh.loadDocuments(SAMPLE_DOCS)
    const reseeded = createEngine({ seed: 3, enableVisualization: false })
    reseeded.loadDocuments(SAMPLE_DOCS)
    await life(reseeded, 30)
    reseeded.setSeed(42)
    expect(await life(reseeded, 150)).toBe(await life(fresh, 150))
  })

  it('refuses to reseed a running session', () => {
    const e = createEngine({ seed: 1, enableVisualization: false })
    e.loadDocuments(SAMPLE_DOCS)
    e.startSession()
    expect(() => e.setSeed(2)).toThrow()
  })
})
