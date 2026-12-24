#!/usr/bin/env node
/**
 * Útvonal JSON preprocessor.
 *
 * Turns a large path export from the app ("Útvonal JSON", often 40–100 MB)
 * into two small files next to it:
 *
 *   <name>.digest.md   a readable digest: signature, documents, the life cut
 *                      into ten slices, favourite places with their text,
 *                      the strongest inner patterns, common event chains
 *   <name>.slim.json   the same path in a compact, columnar form (rounded
 *                      numbers, places as indices, relations left out since
 *                      they can be rebuilt), usually 10-20x smaller
 *
 * Usage:
 *   node scripts/path-digest.mjs logs/olvaso-utvonal-43694-lepes.json
 *   node scripts/path-digest.mjs <file.json> [--slices 10] [--felt] [--no-slim]
 *
 *   --slices N   how many equal slices of reading time (default 10)
 *   --felt       keep the 8 felt channels per moment in the slim file
 *   --no-slim    write only the digest
 *
 * Node 18+, no dependencies. Observer-side tooling: it only reads the export.
 */
import { readFileSync, writeFileSync, statSync } from 'node:fs'
import { basename } from 'node:path'

const args = process.argv.slice(2)
const file = args.find(a => !a.startsWith('--') && !/^\d+$/.test(a))
if (!file) {
  console.error('Usage: node scripts/path-digest.mjs <olvaso-utvonal.json> [--slices 10] [--felt] [--no-slim]')
  process.exit(1)
}
const slicesArg = args.indexOf('--slices')
const SLICES = slicesArg >= 0 ? Math.max(1, Number(args[slicesArg + 1]) || 10) : 10
const KEEP_FELT = args.includes('--felt')
const WRITE_SLIM = !args.includes('--no-slim')

const t0 = Date.now()
const sizeMb = statSync(file).size / 1e6
const data = JSON.parse(readFileSync(file, 'utf-8'))
const states = data.states ?? []
const events = data.events ?? []
const sig = data.signature ?? {}
if (!states.length) {
  console.error('No states in this file: is it an Útvonal JSON export?')
  process.exit(1)
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const r = (x, d = 3) => (Number.isFinite(x) ? Math.round(x * 10 ** d) / 10 ** d : null)
const pct = x => `${(100 * x).toFixed(1)}%`
const mean = xs => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)
const flat = t => String(t ?? '').replace(/\s+/g, ' ').trim()
const snippet = (t, n = 110) => {
  const f = flat(t)
  if (f.length <= n) return f
  const cut = f.slice(0, n)
  return cut.slice(0, Math.max(cut.lastIndexOf(' '), n - 15)) + '…'
}
const changedShare = ret => {
  const c = ret.filter(e => e.meta?.kind !== 'first')
  return c.length ? c.filter(e => e.meta?.kind === 'changed').length / c.length : 0
}
const md = t => String(t).replace(/\|/g, '\\|')

// Returns are compared like for like: this arrival with the previous arrival at
// the same place. Computed here from the states, so exports made before the
// measure was corrected (they compared with the last moment of the previous
// visit, usually a rest) read the same as new ones.
{
  const lastArrival = new Map(), kindAt = new Map(), present = new Set()
  states.forEach((s, i) => {
    if (i > 0 && s.passageId !== states[i - 1].passageId) {
      const a = lastArrival.get(s.passageId)
      if (present.has(s.passageId)) kindAt.set(s.id, { kind: !a ? 'first' : a.reading !== s.reading ? 'changed' : 'same', source: a?.id })
      lastArrival.set(s.passageId, s)
    }
    present.add(s.passageId)
  })
  for (const e of events) {
    const k = e.type === 'return' ? kindAt.get(e.stateId) : null
    if (!k) continue
    e.meta = { ...e.meta, kind: k.kind }
    if (k.source !== undefined) e.sourceStateId = k.source
  }
  const kinds = [...kindAt.values()].map(k => k.kind)
  const comparable = kinds.filter(k => k !== 'first').length
  delete sig.meaningfulReturnShare
  sig.changedReturnShare = comparable ? kinds.filter(k => k === 'changed').length / comparable : 0
  sig.comparableReturns = comparable
}

// Places: the export's own list (with text) if present, else from the states.
const placeInfo = new Map()
for (const p of data.places ?? []) placeInfo.set(p.passageId, p)
const titles = []
for (const p of data.places ?? []) if (p.documentIndex >= 0 && p.documentTitle) titles[p.documentIndex] = p.documentTitle
const docName = i => titles[i] ? `${i} · ${titles[i]}` : `document ${i}`

// ---------------------------------------------------------------------------
// One pass over the states
// ---------------------------------------------------------------------------
const visits = new Map(), returnsTo = new Map(), docVisits = new Map(), docPlaces = new Map()
const seen = new Set(), patternStates = new Map()
const longest = new Map()
let runDoc = -1, runLen = 0, runStart = 0, sleeps = 0
const stays = new Map()
states.forEach((s, i) => {
  const before = visits.get(s.passageId) ?? 0
  visits.set(s.passageId, before + 1)
  if (s.moved && before > 0) returnsTo.set(s.passageId, (returnsTo.get(s.passageId) ?? 0) + 1)
  docVisits.set(s.documentIndex, (docVisits.get(s.documentIndex) ?? 0) + 1)
  if (!seen.has(s.passageId)) {
    seen.add(s.passageId)
    docPlaces.set(s.documentIndex, (docPlaces.get(s.documentIndex) ?? 0) + 1)
  }
  if (s.slept) sleeps++
  if (s.reading >= 0) {
    let l = patternStates.get(s.reading)
    if (!l) patternStates.set(s.reading, (l = []))
    l.push(i)
  }
  if (s.documentIndex === runDoc) runLen++
  else {
    if (runDoc >= 0) {
      const best = longest.get(runDoc)
      if (!best || runLen > best.len) longest.set(runDoc, { len: runLen, from: runStart })
      const st = stays.get(runDoc) ?? []
      st.push(runLen)
      stays.set(runDoc, st)
    }
    runDoc = s.documentIndex; runLen = 1; runStart = s.readingTime
  }
})
if (runDoc >= 0) {
  const best = longest.get(runDoc)
  if (!best || runLen > best.len) longest.set(runDoc, { len: runLen, from: runStart })
  const st = stays.get(runDoc) ?? []
  st.push(runLen)
  stays.set(runDoc, st)
}

// ---------------------------------------------------------------------------
// Slices of reading time
// ---------------------------------------------------------------------------
const n = states.length
const size = Math.ceil(n / SLICES)
const firstSeenAt = new Map()
states.forEach((s, i) => { if (!firstSeenAt.has(s.passageId)) firstSeenAt.set(s.passageId, i) })
const eventsBySlice = Array.from({ length: SLICES }, () => [])
for (const e of events) {
  const k = Math.min(SLICES - 1, Math.floor((e.t ?? 0) / size))
  if (k >= 0) eventsBySlice[k].push(e)
}
const slices = Array.from({ length: SLICES }, (_, k) => {
  const from = k * size, to = Math.min(n, (k + 1) * size)
  const part = states.slice(from, to)
  const len = Math.max(1, part.length)
  const ev = eventsBySlice[k]
  const ret = ev.filter(e => e.type === 'return')
  const moves = part.filter(s => s.moved)
  let cross = 0
  for (let i = Math.max(1, from); i < to; i++) if (states[i].moved && states[i].documentIndex !== states[i - 1].documentIndex) cross++
  return {
    from, to,
    moved: moves.length / len,
    rest: part.filter(s => s.act === 'rest').length / len,
    returnsPer100: 100 * ret.length / len,
    changedReturns: changedShare(ret),
    pausesPer100: 100 * ev.filter(e => e.type === 'pause').length / len,
    firstVisits: part.filter((s, i) => firstSeenAt.get(s.passageId) === from + i).length,
    newPatterns: part.filter(s => s.newPattern).length,
    sleeps: part.filter(s => s.slept).length,
    crossShare: moves.length ? cross / moves.length : 0,
    distress: mean(part.map(s => s.distress ?? 0)),
    hidden: [0, 1, 2, 3].map(j => mean(part.map(s => s.hidden?.[j] ?? 0))),
  }
})

// ---------------------------------------------------------------------------
// Chains of three events
// ---------------------------------------------------------------------------
const ordered = events.slice().sort((a, b) => a.t - b.t || a.id - b.id)
const chains = new Map()
for (let i = 2; i < ordered.length; i++) {
  const c = `${ordered[i - 2].type}>${ordered[i - 1].type}>${ordered[i].type}`
  chains.set(c, (chains.get(c) ?? 0) + 1)
}
const topChains = [...chains.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10)

// ---------------------------------------------------------------------------
// Digest
// ---------------------------------------------------------------------------
const textOf = pid => {
  const p = placeInfo.get(pid)
  return p ? `„${md(snippet(p.text))}”` : `\`${pid}\``
}
const docOf = pid => placeInfo.get(pid)?.documentIndex ?? states.find(s => s.passageId === pid)?.documentIndex
const out = []
const w = s => out.push(s)
w(`# Olvasó's path: digest of ${basename(file)}`)
w('')
w(`Session \`${data.sessionId ?? '?'}\`${data.seed != null ? `, seed ${data.seed}` : ''}${data.exportedAt ? `, exported ${data.exportedAt}` : ''}. Source ${sizeMb.toFixed(1)} MB.`)
w('')
w(`**${n.toLocaleString('en')} moments**, ${seen.size.toLocaleString('en')} places in ${docVisits.size} documents, ${sleeps} sleeps, ` +
  `${events.length.toLocaleString('en')} events. ${data.places ? '' : '_(This export has no place texts: re-export with a newer app to see them.)_'}`)
w('')
w('## Signature')
w('')
w('| measure | value |')
w('|---|---|')
for (const [k, v] of Object.entries(sig)) {
  if (k === 'rates') w(`| events per 100 steps | ${Object.entries(v).map(([a, b]) => `${a} ${r(b, 1)}`).join(', ')} |`)
  else if (k === 'topChains') continue
  else w(`| ${k} | ${typeof v === 'number' ? r(v) : md(JSON.stringify(v))} |`)
}
w('')
w('## Documents')
w('')
w('| document | visits | share | places | longest stay (steps, from t) | mean stay |')
w('|---|---|---|---|---|---|')
for (const [d, v] of [...docVisits.entries()].sort((a, b) => b[1] - a[1])) {
  const lg = longest.get(d)
  w(`| ${md(docName(d))} | ${v} | ${pct(v / n)} | ${docPlaces.get(d) ?? 0} | ${lg ? `${lg.len} (t ${lg.from})` : '–'} | ${r(mean(stays.get(d) ?? []), 1)} |`)
}
w('')
w(`## The life in ${SLICES} slices of reading time`)
w('')
w('| slice | steps | moved | rest | returns/100 | changed returns | pauses/100 | first visits | new patterns | sleeps | moves between docs | distress | charge / steadiness / contact / effort |')
w('|---|---|---|---|---|---|---|---|---|---|---|---|---|')
slices.forEach((s, k) => w(`| ${k + 1} | ${s.from}–${s.to - 1} | ${pct(s.moved)} | ${pct(s.rest)} | ${r(s.returnsPer100, 1)} | ${pct(s.changedReturns)} | ${r(s.pausesPer100, 1)} | ${s.firstVisits} | ${s.newPatterns} | ${s.sleeps} | ${pct(s.crossShare)} | ${r(s.distress)} | ${s.hidden.map(h => r(h, 2)).join(' / ')} |`))
w('')
w('_Changed returns: how often it read a place differently from the previous time it arrived there._')
w('')
w('## Favourite places')
w('')
w('Most returned to (it came back here by moving, not by staying):')
w('')
w('| returns | visits | document | text |')
w('|---|---|---|---|')
for (const [pid, k] of [...returnsTo.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10)) {
  w(`| ${k} | ${visits.get(pid)} | ${docOf(pid)} | ${textOf(pid)} |`)
}
w('')
w('Most visited (including resting there):')
w('')
w('| visits | document | text |')
w('|---|---|---|')
for (const [pid, k] of [...visits.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10)) w(`| ${k} | ${docOf(pid)} | ${textOf(pid)} |`)
w('')
w('## Strongest inner patterns')
w('')
w(`It read itself as ${patternStates.size} different patterns over the whole life. The strongest, with the places that evoke them most:`)
w('')
for (const [pat, idx] of [...patternStates.entries()].sort((a, b) => b[1].length - a[1].length).slice(0, 6)) {
  const places = new Map(), acts = new Map(), docs = new Set()
  for (const i of idx) {
    const s = states[i]
    places.set(s.passageId, (places.get(s.passageId) ?? 0) + 1)
    acts.set(s.act, (acts.get(s.act) ?? 0) + 1)
    docs.add(s.documentIndex)
  }
  const usual = [...acts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0]
  const first = idx[0], last = idx[idx.length - 1]
  w(`- **Pattern ${pat}**: ${pct(idx.length / n)} of moments, t ${states[first].readingTime}–${states[last].readingTime}, ${docs.size} documents, usually *${usual}*. ` +
    [...places.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([pid, c]) => `${textOf(pid)} (${c})`).join('; '))
}
w('')
w('## Most common chains of three events')
w('')
for (const [c, k] of topChains) w(`- ${c}: ${k} (${pct(k / Math.max(1, ordered.length - 2))})`)
w('')
w(`_Made by scripts/path-digest.mjs in ${((Date.now() - t0) / 1000).toFixed(1)} s. Observer's reading of the path; nothing here was fed back to Olvasó._`)

const stem = file.replace(/\.json$/i, '')
writeFileSync(`${stem}.digest.md`, out.join('\n') + '\n')

// ---------------------------------------------------------------------------
// Slim copy: columnar, rounded, places as indices
// ---------------------------------------------------------------------------
if (WRITE_SLIM) {
  const ids = [...visits.keys()]
  const idx = new Map(ids.map((id, i) => [id, i]))
  const actNames = [...new Set(states.map(s => s.act))]
  const actIdx = new Map(actNames.map((a, i) => [a, i]))
  const typeNames = [...new Set(events.map(e => e.type))]
  const typeIdx = new Map(typeNames.map((a, i) => [a, i]))
  const kindNames = [...new Set(events.map(e => e.meta?.kind ?? ''))]
  const kindIdx = new Map(kindNames.map((a, i) => [a, i]))
  const col = f => states.map(f)
  const slim = {
    format: 'olvaso-path-slim/1',
    note: 'Columnar: states.<field>[i] is moment i. place indexes places[]; act indexes acts[]; events.type indexes eventTypes[], events.kind indexes eventKinds[], events.state is the moment index.',
    source: basename(file),
    sessionId: data.sessionId,
    seed: data.seed,
    exportedAt: data.exportedAt,
    signature: sig,
    documents: titles,
    places: ids.map(id => {
      const p = placeInfo.get(id)
      return { id, document: docOf(id), visits: visits.get(id), level: p?.level, text: p ? flat(p.text).slice(0, 400) : undefined }
    }),
    acts: actNames,
    eventTypes: typeNames,
    eventKinds: kindNames,
    states: {
      place: col(s => idx.get(s.passageId)),
      document: col(s => s.documentIndex),
      textPosition: col(s => s.textPosition),
      x: col(s => r(s.coords?.[0], 2)), y: col(s => r(s.coords?.[1], 2)), z: col(s => r(s.coords?.[2], 2)),
      reading: col(s => s.reading),
      act: col(s => actIdx.get(s.act)),
      moved: col(s => (s.moved ? 1 : 0)),
      slept: col(s => (s.slept ? 1 : 0)),
      newPattern: col(s => (s.newPattern ? 1 : 0)),
      distress: col(s => r(s.distress)),
      reward: col(s => r(s.reward)),
      charge: col(s => r(s.hidden?.[0])), steadiness: col(s => r(s.hidden?.[1])),
      contact: col(s => r(s.hidden?.[2])), effort: col(s => r(s.hidden?.[3])),
      ...(KEEP_FELT ? { felt: col(s => (s.felt ?? []).map(v => r(v, 2))) } : {}),
    },
    events: {
      type: events.map(e => typeIdx.get(e.type)),
      t: events.map(e => e.t),
      state: events.map(e => e.stateId),
      source: events.map(e => e.sourceStateId),
      intensity: events.map(e => r(e.intensity, 2)),
      kind: events.map(e => kindIdx.get(e.meta?.kind ?? '')),
    },
  }
  writeFileSync(`${stem}.slim.json`, JSON.stringify(slim))
  const slimMb = statSync(`${stem}.slim.json`).size / 1e6
  console.log(`slim:   ${stem}.slim.json (${slimMb.toFixed(1)} MB, ${(sizeMb / Math.max(0.001, slimMb)).toFixed(0)}x smaller)`)
}
console.log(`digest: ${stem}.digest.md`)
console.log(`${n} moments, ${seen.size} places, ${events.length} events in ${((Date.now() - t0) / 1000).toFixed(1)} s`)
