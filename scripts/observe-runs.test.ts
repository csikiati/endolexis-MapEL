/**
 * Step 4 observation runs (not part of the normal test suite).
 *
 *   OBSERVE=1 npx vitest run scripts/observe-runs.test.ts
 *   OBSERVE=1 STEPS=2000 SEEDS=1,2,3,4,5 CORPORA=sample,references npx vitest run scripts/observe-runs.test.ts
 *
 * For each corpus and seed these walkers live STEPS steps on the same body
 * (WALKERS picks some of them; wanting always runs first):
 *   wanting         Olvasó: the body chooses the act, and the place by what
 *                   stays there did to how it feels
 *   place-chance    the body chooses the act, chance the place
 *   place-borrowed  like wanting, but every stay is remembered with the outcome
 *                   of another, random stay: habits without knowing places
 *   place-arrival   the body chooses the act, and the place by how arriving
 *                   there felt (Olvasó's first place memory)
 *   rest-matched    rests as often as the wanting life of the same seed did, and
 *                   draws only its moves uniformly
 *   random          acts drawn uniformly from the offered ones
 * A claim about what Olvasó chooses should hold against rest-matched; a
 * difference from random alone may only be an effect of resting.
 *
 * Writes the path signature plus a few body numbers to
 * reports/observe-runs-<TAG>.json. DUMP=<dir> also writes every life moment by
 * moment (place, act, reading, slept, distress) and stay by stay for closer analysis.
 * Observer only: nothing here feeds back.
 */
import { describe, it } from 'vitest'
import { writeFileSync, mkdirSync, appendFileSync } from 'node:fs'
import { join } from 'node:path'
import { createEngine } from '../src/engine'
import { corpus } from './corpora'

const STEPS = Number(process.env.STEPS ?? 2000)
const SEEDS = (process.env.SEEDS ?? '1,2,3,4,5').split(',').map(Number)
const CORPORA = (process.env.CORPORA ?? 'sample,references').split(',')
const DUMP = process.env.DUMP
const WALKERS = {
  'wanting': { bodyPolicy: 'wanting', placePolicy: 'change' },
  'place-chance': { bodyPolicy: 'wanting', placePolicy: 'chance' },
  'place-borrowed': { bodyPolicy: 'wanting', placePolicy: 'borrowed' },
  'place-arrival': { bodyPolicy: 'wanting', placePolicy: 'arrival' },
  'rest-matched': { bodyPolicy: 'rest-matched', placePolicy: 'chance' },
  'random': { bodyPolicy: 'random', placePolicy: 'chance' }
} as const
const ASKED = process.env.WALKERS?.split(',')
// wanting first and always: rest-matched needs its rest share
const POLICIES = (Object.keys(WALKERS) as Array<keyof typeof WALKERS>).filter(w => w === 'wanting' || !ASKED || ASKED.includes(w))
const ROOT = join(__dirname, '..')

describe.skipIf(!process.env.OBSERVE)('observation runs', () => {
  it('walks every corpus × seed × policy', async () => {
    if (DUMP) mkdirSync(DUMP, { recursive: true })
    mkdirSync(join(ROOT, 'reports'), { recursive: true })
    const out: unknown[] = []
    for (const c of CORPORA) {
      const docs = corpus(c)
      for (const seed of SEEDS) {
        let restShare = 0
        for (const walker of POLICIES) {
          const t0 = Date.now()
          const e = createEngine({ seed, enableVisualization: false, ...WALKERS[walker], restShare })
          e.loadDocuments(docs)
          e.startSession()
          if (DUMP) e.recordStays()
          for (let i = 0; i < STEPS; i++) await e.step()
          const m = e.getPathModel()
          const body = e.getBodySnapshot()
          const lived = m.states.slice(1) // without the starting point, which is no act
          const rested = lived.filter(s => s.act === 'rest').length / lived.length
          if (walker === 'wanting') restShare = rested
          // Home: where it stood most often, as a place in its own document (0 = first, 1 = last).
          const stood = new Map<string, number>()
          m.states.forEach(s => stood.set(s.passageId, (stood.get(s.passageId) ?? 0) + 1))
          const [homeId, homeMoments] = Array.from(stood.entries()).sort((a, b) => b[1] - a[1])[0]
          const world = e.getTextWorld()
          const homeDoc = world.getPassage(homeId)!.documentId
          const inDoc = world.getPassagesByDocument(homeDoc).slice().sort((a, b) => a.span[0] - b.span[0] || b.span[1] - a.span[1])
          const total = e.getTextWorld().getAllDocuments()
            .reduce((n, d) => n + e.getTextWorld().getPassagesByDocument(d.documentId).length, 0)
          // How the walk changes over time: the run cut into ten equal slices.
          const firstSeen = new Map<string, number>()
          m.states.forEach(s => { if (!firstSeen.has(s.passageId)) firstSeen.set(s.passageId, s.readingTime) })
          const share = (from: number, to: number) => {
            const part = m.events.filter(ev => ev.t >= from && ev.t < to)
            const ret = part.filter(ev => ev.type === 'return')
            const comparable = ret.filter(ev => ev.meta.kind !== 'first')
            const states = m.states.slice(from, to)
            return {
              returnsPer100: +(100 * ret.length / (to - from)).toFixed(1),
              changedReturnShare: comparable.length ? +(comparable.filter(ev => ev.meta.kind === 'changed').length / comparable.length).toFixed(3) : 0,
              distress: +(states.reduce((n, s) => n + s.distress, 0) / Math.max(1, states.length)).toFixed(4),
              moveShare: +(states.filter(s => s.moved).length / (to - from)).toFixed(3),
              restShare: +(states.filter(s => s.act === 'rest').length / (to - from)).toFixed(3),
              placesSeen: new Set(states.map(s => s.passageId)).size,
              firstVisits: states.filter(s => firstSeen.get(s.passageId) === s.readingTime).length,
              newPatterns: states.filter(s => s.newPattern).length,
              pausesPer100: +(100 * part.filter(ev => ev.type === 'pause').length / (to - from)).toFixed(1)
            }
          }
          const q = Math.floor(m.states.length / 4)
          const tenth = Math.floor(m.states.length / 10)
          const deciles = Array.from({ length: 10 }, (_, i) => share(i * tenth, i === 9 ? m.states.length : (i + 1) * tenth))
          const row = {
            corpus: c, seed, policy: walker, steps: STEPS, passages: total,
            coverage: +(m.signature.places / total).toFixed(3),
            restShare: +rested.toFixed(3),
            distress: +(lived.reduce((n, s) => n + s.distress, 0) / lived.length).toFixed(4),
            home: {
              document: world.getDocument(homeDoc)?.title ?? '?',
              position: +(inDoc.findIndex(p => p.passageId === homeId) / Math.max(1, inDoc.length - 1)).toFixed(3),
              share: +(homeMoments / m.states.length).toFixed(3)
            },
            sleeps: body?.sleeps ?? null, patterns: body?.patterns ?? null,
            patternsBorn: body?.patternsBorn ?? null, patternsMerged: body?.patternsMerged ?? null, patternsForgotten: body?.patternsForgotten ?? null,
            signature: m.signature,
            firstQuarter: share(0, q), lastQuarter: share(3 * q, m.states.length), deciles,
            seconds: +((Date.now() - t0) / 1000).toFixed(1)
          }
          out.push(row)
          if (DUMP) {
            writeFileSync(join(DUMP, `${c}_${walker}_${seed}.json`), JSON.stringify({
              corpus: c, seed, policy: walker,
              s: m.states.map(s => [s.passageId, s.act, s.reading, s.moved ? 1 : 0, s.slept ? 1 : 0, +s.distress.toFixed(3), s.textPosition]),
              // finished stays: place, arrival moment, what the place did, what is remembered of it
              stays: e.getStays().map(s => [s.place, s.at, +s.effect.toFixed(5), +s.remembered.toFixed(5)])
            }))
          }
          // Progress goes to a file too: vitest holds console output until the end.
          appendFileSync(join(ROOT, 'reports', '.observe-progress.log'), JSON.stringify({ corpus: c, seed, policy: walker, coverage: row.coverage, seconds: row.seconds }) + '\n')
          console.log(JSON.stringify({ corpus: c, seed, policy: walker, coverage: row.coverage, seconds: row.seconds }))
        }
      }
    }
    mkdirSync(join(ROOT, 'reports'), { recursive: true })
    const file = join(ROOT, 'reports', `observe-runs-${process.env.TAG ?? 'latest'}.json`)
    writeFileSync(file, JSON.stringify(out, null, 1))
    console.log('wrote', file)
  }, 6 * 60 * 60 * 1000)
})
