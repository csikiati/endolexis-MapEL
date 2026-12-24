#!/usr/bin/env node
/**
 * The five written predictions about the first place memory, judged on dumped
 * lives. Its walker place-shuffled exists only in the code of PR 15; kept as
 * the record of how that test was judged. The later test: place-change-report.mjs.
 *
 *   node scripts/place-choice-report.mjs <dir>
 *
 * <dir> is the DUMP of scripts/observe-runs.test.ts with the walkers wanting,
 * place-chance, place-shuffled and rest-matched. The rules were fixed before
 * the test runs: a comparison goes a way if at least 7 of 8 seeds do (ties go
 * neither way), and a prediction needs that on at least two of the three texts.
 *
 * Home: the place it spent most moments at. Carry-over: how many of the ten
 * places with most moments in the first half of a life are among the ten of
 * the second half. Stuck: changing place in under 5% of the last tenth.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = process.argv[2]
const mean = xs => xs.reduce((a, b) => a + b, 0) / xs.length
const sd = xs => Math.sqrt(xs.reduce((a, x) => a + (x - mean(xs)) ** 2, 0) / (xs.length - 1))
const show = xs => `${mean(xs).toFixed(3)} ± ${sd(xs).toFixed(3)}`

const count = s => { const m = new Map(); for (const x of s) m.set(x[0], (m.get(x[0]) ?? 0) + 1); return [...m].sort((a, b) => b[1] - a[1]) }
function measure(s) {
  const lived = s.slice(1), half = Math.floor(s.length / 2)
  const top = part => count(part).slice(0, 10).map(x => x[0])
  const first = top(s.slice(0, half)), second = new Set(top(s.slice(half)))
  const arrival = new Map()
  let returns = 0, changed = 0
  for (let i = 1; i < s.length; i++) {
    if (s[i][0] === s[i - 1][0]) continue
    if (arrival.has(s[i][0])) { returns++; if (arrival.get(s[i][0]) !== s[i][2]) changed++ }
    arrival.set(s[i][0], s[i][2])
  }
  const last = lived.slice(-Math.floor(lived.length / 10))
  return {
    distress: mean(lived.map(x => x[5])),
    home: count(s)[0][1] / s.length,
    carry: first.filter(p => second.has(p)).length / 10,
    changed: returns ? changed / returns : 0,
    rest: lived.filter(x => x[1] === 'rest').length / lived.length,
    moved: lived.filter(x => x[3]).length / lived.length,
    places: new Set(s.map(x => x[0])).size,
    lastMoved: last.filter(x => x[3]).length / last.length
  }
}

const lives = {}
for (const f of readdirSync(dir).filter(f => f.endsWith('.json'))) {
  const d = JSON.parse(readFileSync(join(dir, f), 'utf-8'))
  ;((lives[d.corpus] ??= {})[d.policy] ??= {})[d.seed] = measure(d.s)
}
const texts = ['sample', 'references', 'literature'].filter(t => lives[t])
const versus = {}
for (const t of texts) {
  const walkers = Object.keys(lives[t]), seeds = Object.keys(lives[t].wanting).map(Number).sort((a, b) => a - b)
  console.log(`\n## ${t} (seeds ${seeds.join(', ')})\n`)
  console.log('| walker | distress | home share | carry-over | changed returns | rest | moved | places | stuck lives |\n|---|---|---|---|---|---|---|---|---|')
  for (const w of ['wanting', 'place-chance', 'place-shuffled', 'rest-matched', 'random'].filter(w => walkers.includes(w))) {
    const l = seeds.map(s => lives[t][w][s])
    console.log(`| ${w} | ${['distress', 'home', 'carry', 'changed', 'rest', 'moved'].map(k => show(l.map(x => x[k]))).join(' | ')} | ${mean(l.map(x => x.places)).toFixed(0)} | ${l.filter(x => x.lastMoved < 0.05).length} |`)
  }
  versus[t] = (key, a, b) => {
    const A = seeds.map(s => lives[t][a][s][key]), B = seeds.map(s => lives[t][b][s][key])
    return { lower: A.filter((x, i) => x < B[i]).length, higher: A.filter((x, i) => x > B[i]).length, change: mean(A) / mean(B) - 1, n: seeds.length }
  }
}

const NEED = 7 / 8
const line = (name, key, a, b) => {
  const r = texts.map(t => versus[t](key, a, b))
  console.log(`- ${name}: ${r.map((x, i) => `${texts[i]} lower ${x.lower}/${x.n}, higher ${x.higher}/${x.n}, ${(100 * x.change).toFixed(1)}%`).join('; ')}`)
  return {
    lower: r.filter(x => x.lower >= NEED * x.n).length >= 2,
    higher: r.filter(x => x.higher >= NEED * x.n).length >= 2,
    gain: r.map(x => -x.change)
  }
}
console.log('\n## Predictions\n')
const p1 = line('distress, Olvasó against place by chance', 'distress', 'wanting', 'place-chance')
const p2 = line('distress, Olvasó against shuffled memory', 'distress', 'wanting', 'place-shuffled')
line('distress, Olvasó against rest-matched', 'distress', 'wanting', 'rest-matched')
line('distress, shuffled memory against place by chance', 'distress', 'place-shuffled', 'place-chance')
const p3a = line('home share, Olvasó against place by chance', 'home', 'wanting', 'place-chance')
const p3b = line('home share, shuffled memory against place by chance', 'home', 'place-shuffled', 'place-chance')
line('home share, Olvasó against shuffled memory', 'home', 'wanting', 'place-shuffled')
const p4 = line('carry-over, Olvasó against shuffled memory', 'carry', 'wanting', 'place-shuffled')
// Added after the building runs, before the test: the shuffled walker clings to its places, so chance is the plainer yardstick.
line('carry-over, Olvasó against place by chance (added)', 'carry', 'wanting', 'place-chance')
const p5 = line('changed returns, Olvasó against shuffled memory', 'changed', 'wanting', 'place-shuffled')
const say = ok => (ok ? 'supported' : 'NOT supported')
console.log(`
P1 lower distress than place by chance: ${say(p1.lower)}; by less than 10% on every text: ${p1.gain.every(g => g < 0.1) ? 'yes' : 'no'}
P2 lower distress than shuffled memory: ${say(p2.lower)}
P3 stronger home than by chance: ${say(p3a.higher)}; the shuffled walker too: ${say(p3b.higher)}
P4 no better carry-over than shuffled memory (no taste shown): ${say(!p4.higher)}
P5 no more changed returns than shuffled memory: ${say(!p5.higher)}`)
