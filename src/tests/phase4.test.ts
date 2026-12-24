/**
 * Phase 4: Olvasó's body. The endolexis body chooses its own acts in the text
 * world, rests and sleeps instead of stopping, and keeps going.
 */
import { describe, it, expect } from 'vitest'
import { createEngine } from '../engine'
import { TextWorld } from '../textworld'
import { SAMPLE_DOCS } from '../sample_docs'
import { OlvasoBody, BODY } from '../body/olvaso'

async function run(seed: number, steps: number) {
  const e = createEngine({ seed, enableVisualization: false })
  e.loadDocuments(SAMPLE_DOCS)
  e.startSession()
  const acts: string[] = []
  for (let i = 0; i < steps; i++) {
    const r = await e.step()
    expect(r).not.toBeNull()
    acts.push(e.getBodySnapshot()!.lastAct)
  }
  return { e, acts }
}

describe('Phase 4: the body', () => {
  it('roams by itself for 300 steps without stopping', async () => {
    const patterns: number[] = []
    for (const seed of [12345, 7, 99]) {
      const { e, acts } = await run(seed, 300)
      expect(e.isSessionActive()).toBe(true)
      const body = e.getBodySnapshot()!
      const kinds = new Set(acts.filter(a => a !== 'rest'))
      expect(kinds.size).toBeGreaterThanOrEqual(3)
      expect(acts.filter(a => a === 'rest').length / acts.length).toBeLessThan(0.85)
      const tw = e.getTextWorld()
      const visited = e.getReader().getVisitedPassages()
      expect(visited.length).toBeGreaterThanOrEqual(10)
      expect(new Set(visited.map(p => tw.getPassage(p)?.documentId)).size).toBeGreaterThanOrEqual(2)
      // At 300 steps the number of patterns runs from 4 to 65 over seeds, however the place is picked.
      expect(body.patterns).toBeGreaterThanOrEqual(3)
      patterns.push(body.patterns)
      expect(body.hidden.every(v => Number.isFinite(v))).toBe(true)
    }
    expect(patterns.reduce((a, b) => a + b) / patterns.length).toBeGreaterThanOrEqual(5)
  })

  it('is replayable from its seed', async () => {
    const a = await run(42, 120)
    const b = await run(42, 120)
    expect(a.acts).toEqual(b.acts)
    expect(a.e.getReader().getVisitedPassages()).toEqual(b.e.getReader().getVisitedPassages())
  })

  it('falls asleep after resting and tells its night at waking', () => {
    const body = new OlvasoBody(3)
    const vec = Array.from({ length: 40 }, (_, i) => Math.sin(i))
    for (let t = 0; t < BODY.RESTS_TO_SLEEP; t++) {
      body.live(0, body.sense(vec, 0, 0), { connected: 0.5, failed: false })
    }
    expect(body.shouldSleep()).toBe(true)
    const report = body.sleep(body.sense(vec, 0, 0))
    expect(report).not.toBeNull()
    expect(report!.report.length).toBeGreaterThan(0)
    const snap = body.snapshot()
    expect(snap.mode).toBe('awake')
    expect(snap.sleeps).toBe(1)
    expect(body.shouldSleep()).toBe(false)
  })

  it('only acts the world offers; otherwise it rests', () => {
    const body = new OlvasoBody(5)
    const onlyRest = [true, false, false, false, false, false]
    for (let t = 0; t < 50; t++) expect(body.choose(onlyRest)).toBe(0)
  })

  it('links documents only when asked to', () => {
    const linked = new TextWorld({ linkDocuments: true })
    const plain = new TextWorld()
    for (const d of SAMPLE_DOCS) {
      linked.addDocument(d.title, d.content, d.metadata)
      plain.addDocument(d.title, d.content, d.metadata)
    }
    const cross = (w: TextWorld) => w.getAllPassages().flatMap(p => w.getRelationsForPassage(p.passageId))
      .filter(r => r.type === 'reference' && w.getPassage(r.sourceId)?.documentId !== w.getPassage(r.targetId)?.documentId)
    expect(cross(linked).length).toBeGreaterThan(0)
    expect(cross(plain).length).toBe(0)
  })

  it('senses stay finite (calibrated normalization, finite Honoré statistic)', async () => {
    const { e } = await run(1, 20)
    const v = e.getReader().getCurrentObservation()!.combinedVector
    expect(v.every(x => Number.isFinite(x))).toBe(true)
  })

  it('keeps moving past 1000 acts (no hidden session cap with a body)', async () => {
    const e = createEngine({ seed: 1, enableVisualization: false })
    e.loadDocuments(SAMPLE_DOCS)
    e.startSession()
    let refused = 0
    for (let i = 0; i < 1300; i++) {
      const r = await e.step()
      if (i >= 1000 && r?.handResponse.status === 'refused') refused++
    }
    const late = e.getPathModel().states.slice(1000)
    expect(refused).toBe(0)
    expect(late.filter(s => s.moved).length).toBeGreaterThan(10)
  }, 60000)
})

describe('Phase 4: pattern memory consolidates in sleep', () => {
  it('keeps forming new patterns past the old cap, without falling into constant rest', async () => {
    const e = createEngine({ seed: 2, enableVisualization: false })
    e.loadDocuments(SAMPLE_DOCS)
    e.startSession()
    for (let i = 0; i < 2500; i++) await e.step()
    const s = e.getBodySnapshot()!
    expect(s.patterns).toBeLessThanOrEqual(BODY.MAXC)
    expect(s.patternsBorn).toBeGreaterThan(BODY.MAXC)
    expect(s.patternsMerged + s.patternsForgotten).toBe(s.patternsBorn - s.patterns)
    const late = e.getPathModel().states.slice(2000)
    expect(late.filter(p => p.act === 'rest').length / late.length).toBeLessThan(0.9)
    expect(late.some(p => p.newPattern)).toBe(true)
  }, 120000)

  it('names patterns stably, so a reading means the same pattern after a night', () => {
    const body = new OlvasoBody(5)
    const offered = new Array(BODY.NA).fill(true)
    const names = new Set<number>()
    for (let t = 0; t < 600; t++) {
      const act = body.choose(offered)
      const x = new Array(BODY.NX).fill(0).map((_, i) => 0.5 + 0.3 * Math.sin(t / (7 + i)))
      const r = body.live(act, x, { connected: 0.5, failed: false })
      expect(r.reading).toBeGreaterThanOrEqual(0)
      names.add(r.reading)
      if (body.shouldSleep()) body.sleep(x)
    }
    const s = body.snapshot()
    expect(Math.max(...names)).toBeLessThan(s.patternsBorn)
  })
})

describe('Book-sized worlds', () => {
  it('structure depth ends even if the parent has a parent', async () => {
    const { StructureProcessor } = await import('../text_processors')
    const grand = { passageId: 'g', parentId: undefined, childrenIds: [], level: 'paragraph', metadata: {}, text: 'g', span: [0, 1] }
    const parent = { ...grand, passageId: 'p', parentId: 'g' }
    const passage = { ...grand, passageId: 's', parentId: 'p', level: 'sentence' }
    const obs = { passage, structuralNeighbors: { parent, children: [] }, documentContext: { positionInDocument: 0 } }
    const signal = new StructureProcessor().process(obs as never)
    expect(signal).toBeTruthy()
  })

  it('passage ids do not collide on tens of thousands of passages', async () => {
    const { stableId } = await import('../textworld/world')
    const ids = new Set<string>()
    for (let i = 0; i < 200000; i++) ids.add(stableId('psg', 'doc', 'v1', i % 2 ? 'sentence' : 'paragraph', i, i + 17))
    expect(ids.size).toBe(200000)
  })
})
