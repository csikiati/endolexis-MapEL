/**
 * Olvasó's path as an object of its own (observer side only).
 *
 * One shared data model, following References/olvaso_utvonal_haromretegu_reprezentacio.md:
 *   STATE_POINTS  one per step, with two clocks: reading time (step) and text position
 *   EVENTS        returns, pauses, turns, speed changes, detours, threshold crossings
 *   RELATIONS     walked links, returns to earlier states, reconnections
 * The geometric, temporal and topological layers are views over these tables,
 * and the path signature summarises all three.
 *
 * Two spaces are kept apart throughout:
 *   text space   where it is: the passage, and its place in the crystal (PCA coords)
 *   inner space  what it reads itself as: its current pattern and its felt channels
 *
 * Nothing here is fed back to Olvasó. Every event is an observation or a
 * structural finding; meaning hypotheses belong in reports, labelled as such.
 */

// ============================================================================
// Data model
// ============================================================================

export interface StatePoint {
  id: number
  /** Reading time: the step number. Always moves forward. */
  readingTime: number
  passageId: string
  documentIndex: number
  /** Text position: the passage's order in the world (document by document). Can go back. */
  textPosition: number
  /** Place in the crystal: first three principal directions of the anonymous vectors, in [-1, 1]. */
  coords: number[]
  /** The pattern it reads itself as. */
  reading: number
  /** A new pattern was born at this step. */
  newPattern: boolean
  /** Felt channels (scrambled inner state as Olvasó feels it). */
  felt: number[]
  act: string
  /** It moved to another passage at this step. */
  moved: boolean
  /** It slept at the end of this step. */
  slept: boolean
  /** Observer only: the hidden quantities it never sees. */
  hidden: number[]
  distress: number
  reward: number | null
}

export type PathEventType =
  | 'return'
  | 'pause'
  | 'turn'
  | 'acceleration'
  | 'slowing'
  | 'detour'
  | 'threshold'

export interface PathEvent {
  id: number
  type: PathEventType
  /** Reading time when the event is complete. */
  t: number
  stateId: number
  /** Earlier state the event refers to (a return's previous arrival at that place, the pause's start, ...). */
  sourceStateId: number | null
  intensity: number
  /** The event before and after it in reading time. */
  prevEventId: number | null
  nextEventId: number | null
  meta: Record<string, string | number | boolean>
}

export type PathRelationType = 'walk' | 'return' | 'reconnect' | 'cross-document'

export interface PathRelation {
  id: number
  type: PathRelationType
  /** For 'walk' and 'cross-document': passage ids. For 'return' and 'reconnect': state ids. */
  source: string | number
  target: string | number
  meta: Record<string, string | number | boolean>
}

export interface PathSignature {
  steps: number
  places: number
  documents: number
  moveShare: number
  /** Events per 100 steps, by type. */
  rates: Record<PathEventType, number>
  /**
   * Share of returns read differently from the previous arrival at the same
   * place, among the returns that have one (see `comparableReturns`).
   * Exports made before this measure carry `meaningfulReturnShare` instead,
   * which compared with the last moment of the previous visit.
   */
  changedReturnShare: number
  /** Returns to a place it had arrived at before: the base of `changedReturnShare`. */
  comparableReturns: number
  /** Share of pauses during which the inner reading kept changing. */
  innerMovingPauseShare: number
  meanTurnAngle: number
  textSpeed: number
  innerSpeed: number
  /** Independent loops in the walked graph (E - V + C), per place. */
  loopsPerPlace: number
  /** Share of places where the walked graph branches (degree >= 3). */
  branchingShare: number
  reconnectionsPer100: number
  crossDocumentShare: number
  /** Most common three-event chains, e.g. "pause>return>turn". */
  topChains: Array<{ chain: string; count: number }>
}

export interface PathModel {
  states: StatePoint[]
  events: PathEvent[]
  relations: PathRelation[]
  signature: PathSignature
}

// ============================================================================
// Settings
// ============================================================================

export const PATH = {
  /** A pause is at least this many steps without moving. */
  PAUSE_MIN: 3,
  /** A turn is a change of heading by more than this (degrees) between two moves. */
  TURN_DEG: 100,
  /** Window (in steps) for speed changes, and the ratio that counts as a change. */
  SPEED_WINDOW: 6,
  SPEED_RATIO: 2,
  /** A detour leaves the document and comes back within this many moves. */
  DETOUR_MAX: 12,
  /** A return to a place last visited this many steps ago or more is a reconnection. */
  RECONNECT_GAP: 15,
} as const

const dist = (a: number[], b: number[]) => {
  let s = 0
  for (let i = 0; i < Math.min(a.length, b.length); i++) s += (a[i] - b[i]) ** 2
  return Math.sqrt(s)
}
const sub = (a: number[], b: number[]) => a.map((v, i) => v - (b[i] ?? 0))
const norm = (a: number[]) => Math.sqrt(a.reduce((s, v) => s + v * v, 0))
const mean = (a: number[]) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0)
const round = (x: number, d = 3) => Math.round(x * 10 ** d) / 10 ** d

// ============================================================================
// Recorder
// ============================================================================

export class PathRecorder {
  private states: StatePoint[] = []

  record(point: Omit<StatePoint, 'id'>): StatePoint {
    const p = { ...point, id: this.states.length }
    this.states.push(p)
    return p
  }

  /** Mark that it slept at the end of the latest step. */
  markSleep(): void {
    const last = this.states[this.states.length - 1]
    if (last) last.slept = true
  }

  getStates(): StatePoint[] { return this.states }

  clear(): void { this.states = [] }

  build(): PathModel { return analyzePath(this.states) }
}

// ============================================================================
// Analysis
// ============================================================================

export function analyzePath(states: StatePoint[]): PathModel {
  const events: Array<Omit<PathEvent, 'id' | 'prevEventId' | 'nextEventId'>> = []
  const relations: Array<Omit<PathRelation, 'id'>> = []
  const add = (e: Omit<PathEvent, 'id' | 'prevEventId' | 'nextEventId'>) => events.push(e)

  // --- returns, reconnections, walks, document thresholds
  //
  // A return is compared like for like: this arrival with the previous arrival
  // at the same place. Comparing it with the last moment of the previous visit
  // mostly counts rests, because a resting moment feels different from an
  // arriving one anywhere, and Olvasó rests far more than the random walker.
  // The place a life starts in was not arrived at, so the first return to it
  // has nothing to be compared with ('first').
  const lastVisit = new Map<string, StatePoint>()
  const lastArrival = new Map<string, StatePoint>()
  const seenDocs = new Set<number>()
  const seenRegions = new Set<string>()
  const walks = new Map<string, number>()
  for (let i = 0; i < states.length; i++) {
    const s = states[i]
    const prev = i > 0 ? states[i - 1] : null
    if (prev && s.passageId !== prev.passageId) {
      const key = [prev.passageId, s.passageId].sort().join('|')
      walks.set(key, (walks.get(key) ?? 0) + 1)
      const earlier = lastVisit.get(s.passageId)
      if (earlier) {
        const arrival = lastArrival.get(s.passageId)
        const kind = !arrival ? 'first' : arrival.reading !== s.reading ? 'changed' : 'same'
        add({
          type: 'return', t: s.readingTime, stateId: s.id, sourceStateId: (arrival ?? earlier).id,
          intensity: arrival ? round(dist(arrival.felt, s.felt)) : 0,
          // gap: how long it was away, from the last moment of the previous visit
          meta: { kind, gap: s.readingTime - earlier.readingTime, immediate: s.readingTime - earlier.readingTime <= 2 }
        })
        relations.push({ type: 'return', source: (arrival ?? earlier).id, target: s.id, meta: { kind } })
        if (s.readingTime - earlier.readingTime >= PATH.RECONNECT_GAP) {
          relations.push({ type: 'reconnect', source: earlier.id, target: s.id, meta: { gap: s.readingTime - earlier.readingTime } })
        }
      }
      lastArrival.set(s.passageId, s)
      if (prev.documentIndex !== s.documentIndex) {
        relations.push({ type: 'cross-document', source: prev.passageId, target: s.passageId, meta: { from: prev.documentIndex, to: s.documentIndex } })
      }
    }
    if (!seenDocs.has(s.documentIndex)) {
      if (seenDocs.size > 0) add({ type: 'threshold', t: s.readingTime, stateId: s.id, sourceStateId: null, intensity: 1, meta: { space: 'text', kind: 'new document' } })
      seenDocs.add(s.documentIndex)
    }
    const region = s.coords.map(c => (c >= 0 ? '+' : '-')).join('')
    if (!seenRegions.has(region)) {
      if (seenRegions.size > 0) add({ type: 'threshold', t: s.readingTime, stateId: s.id, sourceStateId: null, intensity: 0.5, meta: { space: 'text', kind: 'new region', region } })
      seenRegions.add(region)
    }
    if (s.newPattern && i > 0) {
      add({ type: 'threshold', t: s.readingTime, stateId: s.id, sourceStateId: null, intensity: 1, meta: { space: 'inner', kind: 'new pattern', reading: s.reading } })
    }
    lastVisit.set(s.passageId, s)
  }
  for (const [key, count] of walks) {
    const [a, b] = key.split('|')
    relations.push({ type: 'walk', source: a, target: b, meta: { count } })
  }

  // --- pauses: runs without moving; still, or moving inside
  let runStart = -1
  const closePause = (end: number) => {
    const len = end - runStart + 1
    if (runStart >= 0 && len >= PATH.PAUSE_MIN) {
      const run = states.slice(runStart, end + 1)
      let readingChanges = 0
      let innerPath = 0
      for (let j = 1; j < run.length; j++) {
        if (run[j].reading !== run[j - 1].reading) readingChanges++
        innerPath += dist(run[j].felt, run[j - 1].felt)
      }
      add({
        type: 'pause', t: states[end].readingTime, stateId: states[end].id, sourceStateId: states[runStart].id,
        intensity: len,
        meta: { kind: readingChanges > 0 ? 'inner-moving' : 'still', readingChanges, innerPath: round(innerPath), slept: run.some(r => r.slept) }
      })
    }
    runStart = -1
  }
  for (let i = 0; i < states.length; i++) {
    if (!states[i].moved && i > 0) { if (runStart < 0) runStart = i } else if (runStart >= 0) closePause(i - 1)
  }
  if (runStart >= 0) closePause(states.length - 1)

  // --- turns: heading change between successive moves in the crystal
  const moves = states.filter((s, i) => i > 0 && s.moved)
  const turnAngles: number[] = []
  let lastHeading: number[] | null = null
  let lastPos: number[] | null = states[0]?.coords ?? null
  for (const s of moves) {
    if (!lastPos) { lastPos = s.coords; continue }
    const h = sub(s.coords, lastPos)
    if (norm(h) > 1e-6 && lastHeading && norm(lastHeading) > 1e-6) {
      const cos = h.reduce((acc, v, k) => acc + v * lastHeading![k], 0) / (norm(h) * norm(lastHeading))
      const angle = (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI
      turnAngles.push(angle)
      if (angle > PATH.TURN_DEG) {
        // which crystal axis reversed most
        const flips = h.map((v, k) => (Math.sign(v) !== Math.sign(lastHeading![k]) ? Math.abs(v) : 0))
        const axis = flips.indexOf(Math.max(...flips))
        add({ type: 'turn', t: s.readingTime, stateId: s.id, sourceStateId: null, intensity: round(angle / 180), meta: { angle: round(angle, 1), axis } })
      }
    }
    if (norm(h) > 1e-6) lastHeading = h
    lastPos = s.coords
  }

  // --- speed changes, separately in text space and inner space
  const textSpeed = states.map((s, i) => (i ? dist(s.coords, states[i - 1].coords) : 0))
  const innerSpeed = states.map((s, i) => (i ? dist(s.felt, states[i - 1].felt) : 0))
  const W = PATH.SPEED_WINDOW
  for (const [space, series] of [['text', textSpeed], ['inner', innerSpeed]] as const) {
    let cooldown = 0
    for (let i = 2 * W; i < series.length; i++) {
      if (cooldown > 0) { cooldown--; continue }
      const before = mean(series.slice(i - 2 * W, i - W)) + 1e-6
      const after = mean(series.slice(i - W, i))
      if (after / before >= PATH.SPEED_RATIO || before / (after + 1e-6) >= PATH.SPEED_RATIO) {
        const up = after > before
        add({
          type: up ? 'acceleration' : 'slowing', t: states[i - 1].readingTime, stateId: states[i - 1].id,
          sourceStateId: states[i - W].id, intensity: round(up ? after / before : before / (after + 1e-6)), meta: { space }
        })
        cooldown = W
      }
    }
  }

  // --- detours: leave the document, come back within a few moves
  {
    let home = states[0]?.documentIndex ?? 0
    let leftAt: StatePoint | null = null
    let movesAway = 0
    for (const s of moves) {
      if (leftAt === null) {
        if (s.documentIndex !== home) { leftAt = s; movesAway = 1 }
      } else {
        movesAway++
        if (s.documentIndex === home) {
          add({ type: 'detour', t: s.readingTime, stateId: s.id, sourceStateId: leftAt.id, intensity: movesAway, meta: { via: leftAt.documentIndex } })
          leftAt = null
        } else if (movesAway > PATH.DETOUR_MAX) {
          home = s.documentIndex // it settled elsewhere: not a detour
          leftAt = null
        }
      }
    }
  }

  // --- order, ids, and links between consecutive events
  events.sort((a, b) => a.t - b.t || a.type.localeCompare(b.type))
  const finalEvents: PathEvent[] = events.map((e, i) => ({
    ...e, id: i, prevEventId: i > 0 ? i - 1 : null, nextEventId: i < events.length - 1 ? i + 1 : null
  }))
  const finalRelations: PathRelation[] = relations.map((r, i) => ({ ...r, id: i }))

  return { states, events: finalEvents, relations: finalRelations, signature: signatureOf(states, finalEvents, finalRelations, turnAngles, textSpeed, innerSpeed) }
}

// ============================================================================
// Signature
// ============================================================================

function signatureOf(
  states: StatePoint[], events: PathEvent[], relations: PathRelation[],
  turnAngles: number[], textSpeed: number[], innerSpeed: number[]
): PathSignature {
  const n = Math.max(1, states.length)
  const per100 = (k: number) => round((100 * k) / n, 2)
  const types: PathEventType[] = ['return', 'pause', 'turn', 'acceleration', 'slowing', 'detour', 'threshold']
  const rates = {} as Record<PathEventType, number>
  for (const t of types) rates[t] = per100(events.filter(e => e.type === t).length)

  const returns = events.filter(e => e.type === 'return')
  const comparable = returns.filter(e => e.meta.kind !== 'first').length
  const pauses = events.filter(e => e.type === 'pause')

  // walked graph topology
  const walks = relations.filter(r => r.type === 'walk')
  const places = new Set(states.map(s => s.passageId))
  const adj = new Map<string, Set<string>>()
  for (const p of places) adj.set(p, new Set())
  for (const w of walks) {
    adj.get(String(w.source))?.add(String(w.target))
    adj.get(String(w.target))?.add(String(w.source))
  }
  let components = 0
  const seen = new Set<string>()
  for (const p of places) {
    if (seen.has(p)) continue
    components++
    const stack = [p]
    while (stack.length) {
      const q = stack.pop()!
      if (seen.has(q)) continue
      seen.add(q)
      for (const r of adj.get(q) ?? []) if (!seen.has(r)) stack.push(r)
    }
  }
  const loops = walks.length - places.size + components
  const branching = Array.from(adj.values()).filter(s => s.size >= 3).length

  // three-event chains, ignoring threshold events of the text region kind
  const seq = events.filter(e => !(e.type === 'threshold' && e.meta.kind === 'new region')).map(e => e.type)
  const chains = new Map<string, number>()
  for (let i = 2; i < seq.length; i++) {
    const c = `${seq[i - 2]}>${seq[i - 1]}>${seq[i]}`
    chains.set(c, (chains.get(c) ?? 0) + 1)
  }
  const topChains = Array.from(chains.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5)
    .map(([chain, count]) => ({ chain, count }))

  const moved = states.filter(s => s.moved).length
  return {
    steps: states.length,
    places: places.size,
    documents: new Set(states.map(s => s.documentIndex)).size,
    moveShare: round(moved / n),
    rates,
    changedReturnShare: comparable ? round(returns.filter(e => e.meta.kind === 'changed').length / comparable) : 0,
    comparableReturns: comparable,
    innerMovingPauseShare: pauses.length ? round(pauses.filter(e => e.meta.kind === 'inner-moving').length / pauses.length) : 0,
    meanTurnAngle: round(mean(turnAngles), 1),
    textSpeed: round(mean(textSpeed.slice(1))),
    innerSpeed: round(mean(innerSpeed.slice(1))),
    loopsPerPlace: round(loops / Math.max(1, places.size)),
    branchingShare: round(branching / Math.max(1, places.size)),
    reconnectionsPer100: per100(relations.filter(r => r.type === 'reconnect').length),
    crossDocumentShare: round(relations.filter(r => r.type === 'cross-document').length / Math.max(1, moved)),
    topChains
  }
}
