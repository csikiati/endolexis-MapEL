import { describe, it, expect } from 'vitest'
import { OlvasoBody, ORng, PlacePolicy } from '../body/olvaso'
import { createEngine } from '../engine'
import { RETURN_PLACES } from '../reader/actions'
import { SAMPLE_DOCS } from '../sample_docs'

const picks = (body: OlvasoBody, places: string[]) => {
  const n = new Array(places.length).fill(0)
  for (let i = 0; i < 1000; i++) n[body.choosePlace(places, (i + 0.5) / 1000)]++
  return n.map(k => k / 1000)
}

describe('Choosing the place', () => {
  /** Alternate stays: `good` lowers how bad it feels by `gain` each time, `bad` raises it by as much. */
  const live = (body: OlvasoBody, rounds: number, gain: number) => {
    let felt = 0.3
    body.beAt('start', felt)
    for (let i = 0; i < rounds; i++) {
      body.beAt('good', (felt -= gain))
      body.beAt('bad', (felt += gain))
    }
    body.beAt('end', felt)
  }

  it('leans towards places that did it good, whatever mood it came with', () => {
    const body = new OlvasoBody(1)
    live(body, 30, 0.01)
    const [good, bad] = picks(body, ['good', 'bad'])
    expect(good).toBeGreaterThan(0.8)
    expect(bad).toBeGreaterThan(0)
  })

  it('does not credit a place with a shift its mood makes everywhere', () => {
    const body = new OlvasoBody(1)
    body.keepStays = true
    const rng = new ORng(7)
    // How bad it feels falls back halfway to 0.2 at every place alike, plus chance.
    const felt = [0.2]
    for (let i = 1; i <= 1500; i++) felt.push(0.2 + 0.5 * (felt[i - 1] - 0.2) + rng.normal(0, 0.02))
    felt.forEach((v, i) => body.beAt(`p${i}`, v))
    const corr = (x: number[], y: number[]) => {
      const mx = x.reduce((a, v) => a + v, 0) / x.length, my = y.reduce((a, v) => a + v, 0) / y.length
      const c = (p: number[], mp: number, q: number[], mq: number) => p.reduce((a, v, i) => a + (v - mp) * (q[i] - mq), 0)
      return c(x, mx, y, my) / Math.sqrt(c(x, mx, x, mx) * c(y, my, y, my))
    }
    const late = body.getStays().slice(300).map(s => ({ i: Number(s.place.slice(1)), effect: s.effect }))
    const before = late.map(s => felt[s.i - 1])
    expect(corr(before, late.map(s => felt[s.i - 1] - felt[s.i]))).toBeGreaterThan(0.4) // the bare change follows the mood
    expect(Math.abs(corr(before, late.map(s => s.effect)))).toBeLessThan(0.1) // what is credited to the place does not
  })

  it('leaves out the first stay and stays touched by a night', () => {
    const body = new OlvasoBody(1)
    body.keepStays = true
    const vec = Array.from({ length: 40 }, (_, i) => Math.sin(i))
    body.beAt('start', 0.3)
    body.beAt('a', 0.2)
    body.beAt('slept', 0.2)
    body.sleep(body.sense(vec, 0, 0))
    body.beAt('after', 0.1)
    body.beAt('b', 0.1)
    body.beAt('c', 0.1)
    expect(body.getStays().map(s => s.place)).toEqual(['a', 'b'])
  })

  it('judges places it has never been to by what first stays have done', () => {
    const body = new OlvasoBody(1)
    live(body, 30, 0.01)
    const [new1, new2] = picks(body, ['x', 'y'])
    expect(new1).toBeCloseTo(new2, 2)
  })

  it('by chance picks evenly; the random walkers always leave the place to chance', () => {
    for (const body of [new OlvasoBody(1, 'wanting', undefined, 'chance'), new OlvasoBody(1, 'random')]) {
      live(body, 30, 0.05)
      expect(picks(body, ['good', 'bad'])).toEqual([0.5, 0.5])
    }
  })

  it('borrowed outcomes really happened, but tell the places apart no more than chance', () => {
    const body = new OlvasoBody(1, 'wanting', undefined, 'borrowed')
    body.keepStays = true
    live(body, 300, 0.01)
    const stays = body.getStays()
    const effects = new Set(stays.map(s => s.effect))
    expect(stays.every(s => effects.has(s.remembered))).toBe(true)
    const mean = (p: string) => { const v = stays.filter(s => s.place === p); return v.reduce((n, s) => n + s.remembered, 0) / v.length }
    expect(Math.abs(mean('good') - mean('bad'))).toBeLessThan(0.004) // the true difference is about 0.02
  })

  it('return offers the last different places, never the present one', async () => {
    for (const placePolicy of ['change', 'chance', 'borrowed', 'arrival'] as PlacePolicy[]) {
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
