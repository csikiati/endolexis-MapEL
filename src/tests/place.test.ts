import { describe, it, expect } from 'vitest'
import { OlvasoBody, PlacePolicy } from '../body/olvaso'
import { createEngine } from '../engine'
import { RETURN_PLACES } from '../reader/actions'
import { SAMPLE_DOCS } from '../sample_docs'

const picks = (body: OlvasoBody, places: string[]) => {
  const n = new Array(places.length).fill(0)
  for (let i = 0; i < 1000; i++) n[body.choosePlace(places, (i + 0.5) / 1000)]++
  return n.map(k => k / 1000)
}

describe('Choosing the place', () => {
  it('leans towards places where arriving felt better', () => {
    const body = new OlvasoBody(1)
    for (let i = 0; i < 5; i++) { body.rememberPlace('good', 0.2); body.rememberPlace('bad', 0.21) }
    const [good, bad] = picks(body, ['good', 'bad'])
    expect(good).toBeGreaterThan(0.8)
    expect(bad).toBeGreaterThan(0.05) // a small difference leaves room for both
  })

  it('judges places it has never been to by how new places have felt', () => {
    const body = new OlvasoBody(1)
    body.rememberPlace('a', 0.3)
    body.rememberPlace('b', 0.3)
    for (let i = 0; i < 30; i++) body.rememberPlace('a', 0.1)
    const [a, new1, new2] = picks(body, ['a', 'x', 'y'])
    expect(a).toBeGreaterThan(0.95)
    expect(new1).toBeCloseTo(new2, 2)
  })

  it('by chance picks evenly; the random walkers always leave the place to chance', () => {
    for (const body of [new OlvasoBody(1, 'wanting', undefined, 'chance'), new OlvasoBody(1, 'random')]) {
      for (let i = 0; i < 5; i++) { body.rememberPlace('good', 0.1); body.rememberPlace('bad', 0.9) }
      expect(picks(body, ['good', 'bad'])).toEqual([0.5, 0.5])
    }
  })

  it('shuffled memory is firm but belongs to another, fixed place', () => {
    const body = new OlvasoBody(1, 'wanting', undefined, 'shuffled')
    for (let i = 0; i < 5; i++) { body.rememberPlace('a', 0.1); body.rememberPlace('b', 0.9) }
    // With two places each stands in for the other.
    expect(picks(body, ['a', 'b'])).toEqual([0, 1])
  })

  it('return offers the last different places, never the present one', async () => {
    for (const placePolicy of ['memory', 'chance', 'shuffled'] as PlacePolicy[]) {
      const e = createEngine({ seed: 5, enableVisualization: false, placePolicy })
      e.loadDocuments(SAMPLE_DOCS)
      e.startSession()
      let checked = 0
      for (let i = 0; i < 300; i++) {
        const recent: string[] = []
        for (const s of e.getPathModel().states.slice().reverse()) if (!recent.includes(s.passageId)) recent.push(s.passageId)
        const r = await e.step()
        const offered = r!.choice.allOptions.filter(o => o.type === 'return').map(o => o.targetPassageId)
        expect(offered).toEqual(recent.slice(1, RETURN_PLACES + 1))
        if (r!.choice.selectedOption.type === 'return') checked++
      }
      expect(checked).toBeGreaterThan(0)
    }
  })
})
