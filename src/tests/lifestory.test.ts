import { describe, it, expect } from 'vitest'
import { lifeStory, understanding, snippetOf } from '../observer/lifestory'
import { analyzePath, StatePoint } from '../observer/path'
import { createEngine } from '../engine'
import { SAMPLE_DOCS } from '../sample_docs'

const pt = (i: number, pid: string, doc: number, reading: number, act = 'continue'): StatePoint => ({
  id: i, readingTime: i, passageId: pid, documentIndex: doc, textPosition: 0, coords: [i % 3, 0, 0], reading,
  newPattern: false, felt: [], act, moved: true, slept: false, hidden: [0.5, 0.7, 0.45, 0.15], distress: 0, reward: null
})

describe('The life story (observer)', () => {
  const states = ['a', 'b', 'a', 'c', 'a', 'b'].map((p, i) => pt(i, p, p === 'c' ? 1 : 0, p === 'a' ? 7 : 3, p === 'a' ? 'return' : 'continue'))
  const place = (pid: string) => ({ passageId: pid, documentIndex: pid === 'c' ? 1 : 0, documentTitle: pid === 'c' ? 'Két' : 'Egy', snippet: pid })

  it('names the favourite place by returns, where it dwells, and what it avoids', () => {
    const known = new Map([[0, 3], [1, 9]])
    const story = lifeStory(states, analyzePath(states).signature, place, known, ['Egy', 'Két'], 2)
    expect(story.favourite?.passageId).toBe('a')
    expect(story.favourite?.returns).toBe(2)
    expect(story.dwellsIn?.documentTitle).toBe('Egy')
    expect(story.avoids).toEqual({ documentTitle: 'Két', known: 9, visits: 1 })
  })

  it('shows each strong pattern by the places that evoke it and what it does there', () => {
    const u = understanding(states, place, { patternsNow: 2, patternsBorn: 2, merged: 0, forgotten: 0 })
    const p7 = u.strongest.find(p => p.pattern === 7)!
    const p3 = u.strongest.find(p => p.pattern === 3)!
    expect(p7).toMatchObject({ usualAct: 'return', documents: 1, share: 0.5 })
    expect(p7.places[0].passageId).toBe('a')
    expect(p3).toMatchObject({ usualAct: 'continue', documents: 2 })
  })

  it('cuts snippets at a word', () => {
    expect(snippetOf('egy  kettő\nhárom')).toBe('egy kettő három')
    const long = snippetOf('szó '.repeat(60))
    expect(long.endsWith('…')).toBe(true)
    expect(long.length).toBeLessThanOrEqual(91)
  })

  it('works on a live engine and exports place texts', async () => {
    const e = createEngine({ seed: 4, enableVisualization: false })
    e.loadDocuments(SAMPLE_DOCS)
    e.startSession()
    for (let i = 0; i < 300; i++) await e.step()
    const view = e.getLifeView()!
    expect(view.story.steps).toBe(301)
    expect(view.understanding.strongest.length).toBeGreaterThan(0)
    const exp = e.getPathExport()
    expect(exp.places.length).toBe(view.story.places)
    expect(exp.places[0].text.length).toBeGreaterThan(0)
  })
})
