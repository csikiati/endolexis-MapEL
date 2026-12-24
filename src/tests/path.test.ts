import { describe, it, expect } from 'vitest'
import { analyzePath, StatePoint } from '../observer/path'
import { createEngine } from '../engine'
import { SAMPLE_DOCS } from '../sample_docs'

/** Build a path from a compact script: [passage, doc, coords, reading]. */
function path(script: Array<[string, number, number[], number]>): StatePoint[] {
  return script.map(([pid, doc, coords, reading], i) => ({
    id: i, readingTime: i, passageId: pid, documentIndex: doc, textPosition: 0, coords, reading,
    newPattern: false, felt: [reading, 0], act: 'x', moved: i > 0 && pid !== script[i - 1][0],
    slept: false, hidden: [0.5, 0.7, 0.45, 0.15], distress: 0, reward: null
  }))
}

describe('Path analysis', () => {
  it('compares a return with the previous arrival at that place', () => {
    const at = (p: string, reading: number): [string, number, number[], number] => [p, 0, [p === 'a' ? 0 : 1, 0, 0], reading]
    // start a, arrive b(1), back to a(1): the start was no arrival, then b(1) same, a(2) changed
    const m = analyzePath(path([at('a', 1), at('b', 1), at('a', 1), at('b', 1), at('a', 2)]))
    const returns = m.events.filter(e => e.type === 'return')
    expect(returns.map(e => e.meta.kind)).toEqual(['first', 'same', 'changed'])
    expect(returns.map(e => e.sourceStateId)).toEqual([0, 1, 2])
    expect(m.signature.comparableReturns).toBe(2)
    expect(m.signature.changedReturnShare).toBe(0.5)
  })

  it('does not count resting there as a changed return', () => {
    const at = (p: string, reading: number): [string, number, number[], number] => [p, 0, [p === 'a' ? 0 : 1, 0, 0], reading]
    // It always arrives at b as 1 and always leaves it resting as 9.
    const m = analyzePath(path([at('a', 1), at('b', 1), at('b', 9), at('a', 1), at('b', 1), at('b', 9), at('a', 1), at('b', 1)]))
    expect(m.signature.changedReturnShare).toBe(0)
    // Away from the last moment there, not from the arrival.
    expect(m.events.filter(e => e.type === 'return').map(e => e.meta.gap)).toEqual([3, 2, 3, 2])
  })

  it('finds pauses and whether it moved inside while still', () => {
    const m = analyzePath(path([
      ['a', 0, [0, 0, 0], 1], ['a', 0, [0, 0, 0], 1], ['a', 0, [0, 0, 0], 1], ['a', 0, [0, 0, 0], 1],
      ['b', 0, [1, 0, 0], 1], ['b', 0, [1, 0, 0], 2], ['b', 0, [1, 0, 0], 3], ['b', 0, [1, 0, 0], 4]
    ]))
    const pauses = m.events.filter(e => e.type === 'pause')
    expect(pauses.map(e => e.meta.kind)).toEqual(['still', 'inner-moving'])
  })

  it('finds a sharp turn and a detour through another document', () => {
    const m = analyzePath(path([
      ['a', 0, [0, 0, 0], 1], ['b', 0, [1, 0, 0], 1], ['c', 1, [0.2, 0, 0], 1], ['d', 0, [0.4, 0.5, 0], 1]
    ]))
    expect(m.events.some(e => e.type === 'turn')).toBe(true)
    expect(m.events.some(e => e.type === 'detour')).toBe(true)
    expect(m.relations.filter(r => r.type === 'cross-document')).toHaveLength(2)
  })

  it('counts loops in the walked graph', () => {
    // a-b-c-a is one loop over three places
    const m = analyzePath(path([['a', 0, [0, 0, 0], 1], ['b', 0, [1, 0, 0], 1], ['c', 0, [0, 1, 0], 1], ['a', 0, [0, 0, 0], 1]]))
    expect(m.signature.loopsPerPlace).toBeCloseTo(1 / 3, 3)
  })

  it('records the engine path with two clocks and links events in order', async () => {
    const e = createEngine({ seed: 3, enableVisualization: false })
    e.loadDocuments(SAMPLE_DOCS)
    e.startSession()
    for (let i = 0; i < 150; i++) await e.step()
    const m = e.getPathModel()
    expect(m.states).toHaveLength(151)
    expect(m.states.map(s => s.readingTime)).toEqual(m.states.map((_, i) => i))
    expect(m.states.every(s => s.textPosition >= 0 && s.coords.length === 3)).toBe(true)
    // the start point comes before any sensing, so only later points carry felt channels
    expect(m.states.slice(1).every(s => s.felt.length === 8)).toBe(true)
    expect(m.events.length).toBeGreaterThan(5)
    m.events.forEach((ev, i) => {
      expect(ev.prevEventId).toBe(i ? i - 1 : null)
      if (i) expect(ev.t).toBeGreaterThanOrEqual(m.events[i - 1].t)
    })
  })

  it('the random control is a different walker on the same body', async () => {
    const run = async (bodyPolicy: 'wanting' | 'random') => {
      const e = createEngine({ seed: 9, enableVisualization: false, bodyPolicy })
      e.loadDocuments(SAMPLE_DOCS)
      e.startSession()
      for (let i = 0; i < 120; i++) await e.step()
      return e.getPathModel().states.map(s => s.act).join(',')
    }
    expect(await run('wanting')).not.toEqual(await run('random'))
  })

  it('the rest-matched control rests as often as asked, and still moves at random', async () => {
    const run = async (restShare: number) => {
      const e = createEngine({ seed: 9, enableVisualization: false, bodyPolicy: 'rest-matched', restShare })
      e.loadDocuments(SAMPLE_DOCS)
      e.startSession()
      for (let i = 0; i < 1000; i++) await e.step()
      return e.getPathModel().states.slice(1).map(s => s.act)
    }
    const acts = await run(0.65)
    expect(Math.abs(acts.filter(a => a === 'rest').length / acts.length - 0.65)).toBeLessThan(0.05)
    expect(new Set(acts).size).toBeGreaterThan(4)
    expect((await run(0)).includes('rest')).toBe(false)
    expect(() => createEngine({ seed: 9, enableVisualization: false, bodyPolicy: 'rest-matched' })).toThrow('restShare')
  })
})
