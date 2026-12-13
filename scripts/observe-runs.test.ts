/**
 * Step 4 observation runs (not part of the normal test suite).
 *
 *   OBSERVE=1 npx vitest run scripts/observe-runs.test.ts
 *   OBSERVE=1 STEPS=2000 SEEDS=1,2,3,4,5 CORPORA=sample,references npx vitest run scripts/observe-runs.test.ts
 *
 * For each corpus, seed and policy ('wanting' = the body chooses, 'random' =
 * the same body, but acts drawn uniformly from the offered ones) it walks
 * STEPS steps and writes the path signature plus a few body numbers to
 * reports/observe-runs-<date>.json. Observer only: nothing here feeds back.
 */
import { describe, it } from 'vitest'
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { createEngine } from '../src/engine'
import { SAMPLE_DOCS } from '../src/sample_docs'

const STEPS = Number(process.env.STEPS ?? 2000)
const SEEDS = (process.env.SEEDS ?? '1,2,3,4,5').split(',').map(Number)
const CORPORA = (process.env.CORPORA ?? 'sample,references').split(',')
const ROOT = join(__dirname, '..')

function corpus(name: string) {
  if (name === 'sample') return SAMPLE_DOCS
  // Attila's own Hungarian notes on Olvasó: a larger, real, heading-structured corpus.
  const dir = join(ROOT, 'References')
  return readdirSync(dir).filter(f => f.endsWith('.md')).sort().map(f => ({
    title: f.replace(/\.md$/, ''),
    content: readFileSync(join(dir, f), 'utf-8'),
    metadata: { source: f }
  }))
}

describe.skipIf(!process.env.OBSERVE)('observation runs', () => {
  it('walks every corpus × seed × policy', async () => {
    const out: unknown[] = []
    for (const c of CORPORA) {
      const docs = corpus(c)
      for (const seed of SEEDS) {
        for (const bodyPolicy of ['wanting', 'random'] as const) {
          const t0 = Date.now()
          const e = createEngine({ seed, enableVisualization: false, bodyPolicy })
          e.loadDocuments(docs)
          e.startSession()
          for (let i = 0; i < STEPS; i++) await e.step()
          const m = e.getPathModel()
          const body = e.getBodySnapshot()
          const total = e.getTextWorld().getAllDocuments()
            .reduce((n, d) => n + e.getTextWorld().getPassagesByDocument(d.documentId).length, 0)
          // How the walk changes over time: the run cut into ten equal slices.
          const firstSeen = new Map<string, number>()
          m.states.forEach(s => { if (!firstSeen.has(s.passageId)) firstSeen.set(s.passageId, s.readingTime) })
          const share = (from: number, to: number) => {
            const part = m.events.filter(ev => ev.t >= from && ev.t < to)
            const ret = part.filter(ev => ev.type === 'return')
            const states = m.states.slice(from, to)
            return {
              returnsPer100: +(100 * ret.length / (to - from)).toFixed(1),
              meaningfulReturnShare: ret.length ? +(ret.filter(ev => ev.meta.kind === 'meaningful').length / ret.length).toFixed(3) : 0,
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
            corpus: c, seed, policy: bodyPolicy, steps: STEPS, passages: total,
            coverage: +(m.signature.places / total).toFixed(3),
            sleeps: body?.sleeps ?? null, patterns: body?.patterns ?? null,
            patternsBorn: body?.patternsBorn ?? null, patternsMerged: body?.patternsMerged ?? null, patternsForgotten: body?.patternsForgotten ?? null,
            signature: m.signature,
            firstQuarter: share(0, q), lastQuarter: share(3 * q, m.states.length), deciles,
            seconds: +((Date.now() - t0) / 1000).toFixed(1)
          }
          out.push(row)
          console.log(JSON.stringify({ corpus: c, seed, policy: bodyPolicy, coverage: row.coverage, seconds: row.seconds }))
        }
      }
    }
    mkdirSync(join(ROOT, 'reports'), { recursive: true })
    const file = join(ROOT, 'reports', `observe-runs-${process.env.TAG ?? 'latest'}.json`)
    writeFileSync(file, JSON.stringify(out, null, 1))
    console.log('wrote', file)
  }, 6 * 60 * 60 * 1000)
})
