#!/usr/bin/env node
/**
 * The predictions Q1-Q5 about remembering what a place changes, judged on
 * dumped lives (plan: https://claude.ai/artifact/LtC7bkqNfWK36fqv2zTvMp).
 *
 *   node scripts/place-change-report.mjs <dir>
 *
 * <dir> is the DUMP of scripts/observe-runs.test.ts with the walkers wanting,
 * place-chance, place-borrowed, place-arrival and rest-matched. Fixed before
 * the test runs:
 *
 * - A difference counts if at least 13 of 16 seeds go the same way.
 * - Forecast (Q1): for every stay, the average of what is remembered of the
 *   stays at that place that began at least 200 moments earlier (three or
 *   more), correlated over a life with what the stay really did. Olvasó's own
 *   memory against the borrowed one, seed by seed.
 * - Agreement about places (Q5): the average effect per place in the odd and
 *   in the even stays of a life, on places with three or more stays in each.
 *   Within a life: odd against even half. Between lives: the odd half of one
 *   against the even half of another, on the same terms, so that both compare
 *   halves of equal size (at least 20 common places).
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = process.argv[2]
const mean = xs => xs.reduce((a, b) => a + b, 0) / xs.length
const sd = xs => Math.sqrt(xs.reduce((a, x) => a + (x - mean(xs)) ** 2, 0) / (xs.length - 1))
const show = (xs, d = 3) => `${mean(xs).toFixed(d)} ± ${sd(xs).toFixed(d)}`
const corr = (x, y) => {
  const mx = mean(x), my = mean(y)
  let a = 0, b = 0, c = 0
  for (let i = 0; i < x.length; i++) { a += (x[i] - mx) * (y[i] - my); b += (x[i] - mx) ** 2; c += (y[i] - my) ** 2 }
  return a / Math.sqrt(b * c)
}

function forecast(stays) {
  const past = new Map(), guess = [], real = []
  for (const [place, at, effect, remembered] of stays) {
    const l = past.get(place) ?? past.set(place, []).get(place)
    const old = l.filter(s => at - s[0] >= 200)
    if (old.length >= 3) { guess.push(mean(old.map(s => s[1]))); real.push(effect) }
    l.push([at, remembered])
  }
  return { r: guess.length > 50 ? corr(guess, real) : NaN, n: guess.length }
}
function halves(stays) {
  const m = new Map()
  for (const [place, , effect] of stays) (m.get(place) ?? m.set(place, []).get(place)).push(effect)
  const odd = new Map(), even = new Map()
  for (const [p, v] of m) if (v.length >= 6) { odd.set(p, mean(v.filter((_, i) => i % 2))); even.set(p, mean(v.filter((_, i) => !(i % 2)))) }
  return { odd, even }
}
const agree = (a, b) => {
  const common = [...a.keys()].filter(p => b.has(p))
  return common.length >= 20 ? corr(common.map(p => a.get(p)), common.map(p => b.get(p))) : NaN
}
function measure(d) {
  const s = d.s, lived = s.slice(1), stood = new Map()
  for (const x of s) stood.set(x[0], (stood.get(x[0]) ?? 0) + 1)
  const last = lived.slice(-Math.floor(lived.length / 10)), f = forecast(d.stays)
  return {
    distress: mean(lived.map(x => x[5])), home: Math.max(...stood.values()) / s.length,
    rest: lived.filter(x => x[1] === 'rest').length / lived.length, moved: lived.filter(x => x[3]).length / lived.length,
    places: stood.size, stuck: last.filter(x => x[3]).length / last.length < 0.05,
    forecast: f.r, forecasts: f.n, halves: halves(d.stays)
  }
}

const lives = {}
for (const f of readdirSync(dir).filter(f => f.endsWith('.json'))) {
  const d = JSON.parse(readFileSync(join(dir, f), 'utf-8'))
  ;((lives[d.corpus] ??= {})[d.policy] ??= {})[d.seed] = measure(d)
}
const WALKERS = ['wanting', 'place-chance', 'place-borrowed', 'place-arrival', 'rest-matched']
const texts = ['sample', 'references', 'literature'].filter(t => lives[t])
const seedsOf = t => Object.keys(lives[t].wanting).map(Number).sort((a, b) => a - b)
const versus = (t, key, a, b) => {
  const s = seedsOf(t), A = s.map(x => lives[t][a][x][key]), B = s.map(x => lives[t][b][x][key]), need = (13 / 16) * s.length
  const lower = A.filter((x, i) => x < B[i]).length, higher = A.filter((x, i) => x > B[i]).length
  return { lower: lower >= need, higher: higher >= need, change: mean(A) / mean(B) - 1, text: `lower ${lower}/${s.length}, higher ${higher}/${s.length}` }
}
for (const t of texts) {
  const seeds = seedsOf(t), ok = xs => xs.filter(Number.isFinite)
  console.log(`\n## ${t} (seeds ${seeds[0]}–${seeds.at(-1)})\n\n| walker | distress | home share | rest | moved | places | forecast (lives, stays judged) | stuck |\n|---|---|---|---|---|---|---|---|`)
  for (const w of WALKERS) {
    const l = seeds.map(s => lives[t][w][s]), f = ok(l.map(x => x.forecast))
    console.log(`| ${w} | ${show(l.map(x => x.distress), 4)} | ${show(l.map(x => x.home))} | ${show(l.map(x => x.rest), 2)} | ${show(l.map(x => x.moved), 2)} | ${mean(l.map(x => x.places)).toFixed(0)} | ${f.length > 1 ? show(f, 2) : '–'} (${f.length}, ${mean(l.map(x => x.forecasts)).toFixed(0)}) | ${l.filter(x => x.stuck).length} |`)
  }
  console.log()
  for (const w of WALKERS.slice(1)) { const v = versus(t, 'distress', 'wanting', w); console.log(`- distress against ${w}: ${v.text}, ${(100 * v.change).toFixed(1)}%`) }
  const v = versus(t, 'forecast', 'wanting', 'place-borrowed'); console.log(`- forecast against place-borrowed: ${v.text}`)
  const h = seeds.map(s => lives[t].wanting[s].halves), within = ok(h.map(x => agree(x.odd, x.even))), between = []
  h.forEach((a, i) => h.forEach((b, j) => { if (i !== j) between.push(agree(a.odd, b.even)) }))
  const b = ok(between)
  console.log(`- agreement about places: within a life ${within.length ? mean(within).toFixed(2) : '–'} (${within.length} lives), between lives ${b.length ? mean(b).toFixed(2) : '–'} (${b.length} pairs)`)
  lives[t].agreement = [mean(within), mean(b)]
}
const N = 'references', yes = ok => (ok ? 'supported' : 'NOT supported')
const q2 = versus(N, 'distress', 'wanting', 'place-chance'), same = t => { const v = versus(t, 'distress', 'wanting', 'place-chance'); return !v.lower && !v.higher }
const [within, between] = lives[N].agreement
console.log(`
## Predictions

Q1 on the notes, its memory forecasts better than borrowed outcomes: ${yes(versus(N, 'forecast', 'wanting', 'place-borrowed').higher)}
Q2 on the notes, less distress than by chance, by less than 10%: ${yes(q2.lower && q2.change > -0.1)} (${(100 * q2.change).toFixed(1)}%)
Q3 on the notes, less distress than with borrowed outcomes: ${yes(versus(N, 'distress', 'wanting', 'place-borrowed').lower)}
Q4 no difference from chance on the sample notes: ${same('sample') ? 'yes' : 'no'}, on the literary works: ${same('literature') ? 'yes' : 'no'}: ${yes(same('sample') && same('literature'))}
Q5 no personal taste (within a life ${within.toFixed(2)}, between lives ${between.toFixed(2)}): ${yes(within - between <= 0.1)}`)
