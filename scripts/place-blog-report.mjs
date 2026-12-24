#!/usr/bin/env node
/**
 * The predictions B1-B6 about the place memory on a text that is not about
 * Olvasó, judged on dumped lives (plan: https://claude.ai/artifact/HHqAGKmWWEzetRL2KwnbTY).
 *
 *   node scripts/place-blog-report.mjs <dir>
 *
 * <dir> is the DUMP of scripts/observe-runs.test.ts with the texts blog-titles,
 * blog-plain and references and the walkers wanting, place-chance,
 * place-borrowed and rest-matched. Fixed before the test runs:
 *
 * - A difference counts if at least 13 of 16 seeds go the same way. A life in
 *   which a forecast cannot be judged counts for neither side.
 * - Gain: how far Olvasó's mean distress over the 16 seeds lies below the mean
 *   of place-chance, as a share of the latter. B4 and B5 compare these gains.
 * - Forecast: as in place-change-report.mjs (see place-lives.mjs).
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { mean, measure, show } from './place-lives.mjs'

const dir = process.argv[2]
const TITLES = 'blog-titles', PLAIN = 'blog-plain', NOTES = 'references'
const TEXTS = [TITLES, PLAIN, NOTES], WALKERS = ['wanting', 'place-chance', 'place-borrowed', 'rest-matched']

const lives = {}
for (const f of readdirSync(dir).filter(f => f.endsWith('.json'))) {
  const d = JSON.parse(readFileSync(join(dir, f), 'utf-8'))
  ;((lives[d.corpus] ??= {})[d.policy] ??= {})[d.seed] = measure(d)
}
const seeds = Object.keys(lives[TITLES].wanting).map(Number).sort((a, b) => a - b)
for (const t of TEXTS) for (const w of WALKERS) for (const s of seeds) if (!lives[t]?.[w]?.[s]) throw new Error(`Missing life: ${t} ${w} ${s}`)

const values = (t, w, key) => seeds.map(s => lives[t][w][s][key])
const versus = (t, key, other) => {
  const a = values(t, 'wanting', key), b = values(t, other, key), need = (13 / 16) * seeds.length
  const lower = a.filter((x, i) => x < b[i]).length, higher = a.filter((x, i) => x > b[i]).length
  return { lower: lower >= need, higher: higher >= need, change: mean(a) / mean(b) - 1, text: `lower ${lower}/${seeds.length}, higher ${higher}/${seeds.length}` }
}
const pct = x => `${(100 * x).toFixed(1)}%`

for (const t of TEXTS) {
  console.log(`\n## ${t} (seeds ${seeds[0]}–${seeds.at(-1)})\n\n| walker | distress | home share | rest | places | forecast (lives) | stuck |\n|---|---|---|---|---|---|---|`)
  for (const w of WALKERS) {
    const f = values(t, w, 'forecast').filter(Number.isFinite)
    console.log(`| ${w} | ${show(values(t, w, 'distress'), 4)} | ${show(values(t, w, 'home'))} | ${show(values(t, w, 'rest'), 2)} | ${mean(values(t, w, 'places')).toFixed(0)} | ${f.length > 1 ? show(f, 2) : '–'} (${f.length}) | ${values(t, w, 'stuck').filter(Boolean).length} |`)
  }
  console.log()
  for (const w of WALKERS.slice(1)) { const v = versus(t, 'distress', w); console.log(`- distress against ${w}: ${v.text}, ${pct(v.change)}`) }
  console.log(`- forecast against place-borrowed: ${versus(t, 'forecast', 'place-borrowed').text}`)
}
const yes = ok => (ok ? 'supported' : 'NOT supported')
const gain = t => -versus(t, 'distress', 'place-chance').change
const lower = (t, w) => versus(t, 'distress', w).lower
console.log(`
## Predictions

B1 on the blog, its memory forecasts better than borrowed outcomes: ${yes(versus(TITLES, 'forecast', 'place-borrowed').higher)}
B2 on the blog, less distress than by chance: ${yes(lower(TITLES, 'place-chance'))}
B3 on the blog, less distress than with borrowed outcomes: ${yes(lower(TITLES, 'place-borrowed'))}
B4 the gain on the blog (${pct(gain(TITLES))}) is smaller than on the notes (${pct(gain(NOTES))}): ${yes(gain(TITLES) < gain(NOTES))}
B5 titles do not matter: gain with (${pct(gain(TITLES))}) and without (${pct(gain(PLAIN))}) within 5 points: ${yes(Math.abs(gain(TITLES) - gain(PLAIN)) <= 0.05)}
B6 on the notes, less distress than by chance and than with borrowed outcomes: ${yes(lower(NOTES, 'place-chance') && lower(NOTES, 'place-borrowed'))}
Worse than chance on the blog (then chance should pick the place in the app): ${versus(TITLES, 'distress', 'place-chance').higher ? 'yes' : 'no'}`)
