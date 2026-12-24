/**
 * Olvasó's body in the text world.
 *
 * A TypeScript port of the endolexis engine core (csikiati/endolexis,
 * reference/js/engine.js, stage 7), adapted so that its outside is MapEL's
 * text world instead of a visitor at a screen.
 *
 * - Four hidden quantities (charge, steadiness, contact, effort) that the
 *   entity never sees. It feels them only through scrambled channels, plus
 *   the felt act and an innate "how bad it feels".
 * - Patterns: online Gaussian clusters over [outside, felt inside]. The
 *   pattern it reads itself as is its current reading.
 * - Wanting without a goal: action values per pattern, learned from feeling
 *   better and from forecasting its own feeling well.
 * - Sleep instead of stopping: after a stretch of resting it falls asleep,
 *   the body drifts back to rest, a trace is kept, and the trace is read at
 *   waking with the waking world as dictionary.
 *
 * What is NOT ported: the observer's record of the true hidden state per
 * pattern (`hm` in endolexis). ChatEL showed that reading it as self-reading
 * is a leak. Nothing in this class lets a decision depend on `h` other than
 * through the felt channels.
 */

// ============================================================================
// Settings
// ============================================================================

export const BODY = {
  /** Outside channels: projected text senses, then "answered" and "jump". */
  NXP: 12,
  NX: 14,
  /** Felt channels: six scrambled, the felt act, how bad it feels. */
  FEEL: 6,
  NY: 8,
  /** Acts: rest, continue, structural neighbour, reference link, return, explore. */
  NA: 7,
  /**
   * Room for patterns. endolexis stopped at 60 for good, so after a few
   * hundred steps nothing new could form. Now, as in endolexis, something
   * new with no room is read as the nearest known pattern while awake, but
   * each night sleep merges patterns that turned out to be the same and
   * forgets rare old ones, so new patterns keep forming over a long life.
   */
  MAXC: 100,
  /**
   * 1: a full memory joins its two closest patterns at once, awake, to make
   * room. Tried and left off: Olvasó then fell into resting 97% of the time
   * and sleeping every ~16 moments (see reports/observation-20261213-memory.md).
   */
  MAKE_ROOM: 0,
  /** Sleep merges two patterns closer than this (same scale as THR). */
  MERGE_THR: 0.6,
  /** Most merges and forgettings in one night. */
  CONSOLIDATE_MAX: 4,
  /** Sleep forgets a pattern met fewer than FORGET_N times and not for FORGET_AGE moments. */
  FORGET_N: 3,
  FORGET_AGE: 600,
  /** Novelty threshold for a new pattern. ChatEL found 1.8 right for text. */
  THR: 1.8,
  SET: [0.5, 0.7, 0.45, 0.15],
  W: [1, 1.5, 0.6, 0.5],
  GAMMA: 0.8,
  KAPPA: 0.3,
  H: 5,
  TEMP: 0.05,
  PERIOD: 240,
  GMAX: 0.5,
  TRACE_MAX: 320,
  REPORT_LEN: 80,
  /** What it remembers of a place is a plain average at first, then follows new stays at this rate. */
  PLACE_RATE: 0.1,
  /** Until it has lived some stays, it expects its mood not to shift by itself. */
  SHIFT_RIDGE: 0.01,
  /** Consecutive rests after which it falls asleep. */
  RESTS_TO_SLEEP: 16,
  /** After this many moments awake, the next rest becomes sleep. */
  AWAKE_TO_SLEEP: 150,
  /** Ticks of one sleep (one gate cycle is PERIOD ticks). */
  SLEEP_TICKS: 120,
} as const

export const HNAMES = ['charge', 'steadiness', 'contact', 'effort'] as const

export const ACTS = ['rest', 'continue', 'structural_neighbor', 'reference_link', 'return', 'explore', 'look_back'] as const
export type BodyAct = (typeof ACTS)[number]

/** Who picks the acts: the body's own wanting, or one of the two controls. */
export type BodyPolicy = 'wanting' | 'random' | 'rest-matched'

/**
 * Who picks the place, once the kind of act is chosen:
 *   change    its own memory of what a stay at each place did to how it feels
 *   chance    evenly among the places the act could lead to
 *   borrowed  like change, but every stay is remembered with the outcome of
 *             another, random stay: as firm and as often corrected, knowing nothing
 *   arrival   its memory of how arriving at each place felt (the first version,
 *             which mostly stored the mood it brought there)
 */
export type PlacePolicy = 'change' | 'chance' | 'borrowed' | 'arrival'

/** One finished stay at a place, for the observer's record. */
export interface StayRecord {
  place: string
  /** The moment (age) it arrived. */
  at: number
  /** How much better it felt at the end than it expected from its mood and the length of the stay. */
  effect: number
  /** What it remembers of the stay: the effect, or for 'borrowed' another stay's. */
  remembered: number
}

/** How much each act costs the body (feeds effort). */
const ACT_COST: Record<BodyAct, number> = {
  rest: 0,
  continue: 0.25,
  structural_neighbor: 0.3,
  reference_link: 0.35,
  return: 0.25,
  explore: 0.4,
  look_back: 0.25,
}

// ============================================================================
// Helpers (as in endolexis)
// ============================================================================

export class ORng {
  s: number
  constructor(s: number) { this.s = (s >>> 0) || 1 }
  next(): number {
    let t = (this.s += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  normal(m = 0, sd = 1): number {
    const u = Math.max(1e-9, this.next()), v = this.next()
    return m + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
  }
  choice(p: number[]): number {
    const r = this.next(); let c = 0
    for (let i = 0; i < p.length; i++) { c += p[i]; if (r < c) return i }
    return p.length - 1
  }
}

const clip = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))
export const softmax = (v: number[]): number[] => {
  let m = -Infinity
  for (const x of v) m = Math.max(m, x)
  const e = v.map(x => Math.exp(x - m))
  const s = e.reduce((a, b) => a + b, 0)
  return e.map(x => x / s)
}
/** Solve the small symmetric system a·x = b (Gaussian elimination with pivoting). */
function solve(a: number[][], b: number[]): number[] {
  const n = b.length, m = a.map((row, i) => [...row, b[i]])
  for (let c = 0; c < n; c++) {
    let p = c
    for (let r = c + 1; r < n; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r
    ;[m[c], m[p]] = [m[p], m[c]]
    for (let r = c + 1; r < n; r++) {
      const f = m[r][c] / m[c][c]
      for (let k = c; k <= n; k++) m[r][k] -= f * m[c][k]
    }
  }
  const x = new Array(n).fill(0)
  for (let r = n - 1; r >= 0; r--) {
    let v = m[r][n]
    for (let k = r + 1; k < n; k++) v -= m[r][k] * x[k]
    x[r] = v / m[r][r]
  }
  return x
}
const r3 = (x: number) => Math.round(x * 1000) / 1000

/** Keep a reading only if it lasts `hold` moments; shorter runs take the previous one (endolexis `stab`). */
function stab(r: number[], hold = 3): number[] {
  const s = r.slice(); let i = 0
  while (i < s.length) {
    let j = i
    while (j < s.length && r[j] === r[i]) j++
    if (j - i < hold && i > 0) for (let q = i; q < j; q++) s[q] = s[i - 1]
    i = j
  }
  return s
}

// ============================================================================
// Types
// ============================================================================

/** What the text world does to the body in one moment. Observer-side facts. */
export interface WorldTouch {
  /** Share of the current passage's map neighbours already visited (0..1). */
  connected: number
  /** The Hand was asked for something and the world did not answer. */
  failed: boolean
}

export interface LiveResult {
  act: number
  reading: number
  reward: number | null
  felt: number
}

export interface SleepReport {
  age: number
  ticks: number
  dreamt: number[]
  report: number[]
}

/** Observer view of the body: for panels and reports, never for decisions. */
export interface BodySnapshot {
  mode: 'awake' | 'asleep'
  age: number
  hidden: number[]
  distress: number
  felt: number
  patterns: number
  /** Patterns ever formed; merged and forgotten ones are counted out of `patterns`. */
  patternsBorn: number
  patternsMerged: number
  patternsForgotten: number
  /** Stable name of the pattern it reads itself as now (-1 before the first). */
  reading: number
  lastAct: BodyAct
  lastReward: number | null
  rests: number
  sleeps: number
  actCounts: Record<BodyAct, number>
  lastReport: SleepReport | null
  novelty: number
  /** The felt channels of the last moment (as Olvasó feels them). */
  feltChannels: number[]
}

// ============================================================================
// The body
// ============================================================================

export class OlvasoBody {
  readonly seed: number
  private rng: ORng
  private A: number[][]
  private c: number[]
  private h: number[]
  private mu: number[][] = []
  private vr: number[][] = []
  private n: number[] = []
  private Q: number[][] = []
  private F: number[] = []
  private T: number[][] = []
  /** Stable name of each pattern (indices shift when patterns merge or are forgotten). */
  private pid: number[] = []
  private lastSeen: number[] = []
  private nextPid = 0
  private born = 0
  private merged = 0
  private forgotten = 0
  private xavg: number[] = new Array(BODY.NX).fill(0.5)
  private belief: number[] | null = null
  private felt = 0
  private hist: number[][] = []
  private prev = 0
  private reading = -1
  private mode: 'awake' | 'asleep' = 'awake'
  private trace: Array<{ y: number[]; k: number; g: number }> = []
  private reports: SleepReport[] = []
  private age = 0
  private rests = 0
  private awake = 0
  private sleeps = 0
  private lastAct = 0
  private lastR: number | null = null
  private lastNov = 0
  private lastXi: number[] = []
  private policy: BodyPolicy
  private restShare: number
  private placePolicy: PlacePolicy
  /**
   * What it remembers of each place, as a running average: how much good a stay
   * did it ('change', 'borrowed') or how arriving felt, negated ('arrival').
   * Higher is better, on the scale of what it feels.
   */
  private placeMemory = new Map<string, { value: number; n: number }>()
  /** The same for first stays anywhere: one expectation shared by all unknown places. */
  private newPlace = { value: 0, n: 0 }
  /** The stay it is in: how it felt before arriving and now, and whether a night makes it unusable. */
  private stay: { place: string; at: number; before: number; now: number; moments: number; skip: boolean; sleptLast: boolean } | null = null
  /** How its mood shifts over a stay by itself: least squares on mood and length, as normal equations. */
  private shiftXX: number[][] = Array.from({ length: 4 }, (_, i) => Array.from({ length: 4 }, (_, j) => (i === j ? BODY.SHIFT_RIDGE : 0)))
  private shiftXY: number[] = [0, 0, 0, 0]
  /** 'borrowed' only: outcomes to draw from, and the stream that draws. */
  private outcomes: number[] = []
  private borrowRng: ORng
  private stays: StayRecord[] = []
  private actCounts: number[] = new Array(BODY.NA).fill(0)

  // Senses: a fixed random projection of the anonymous text vector, adapted to its own running spread.
  private projSeed: number
  private projRows: number[][] = []
  private senseN = 0
  private senseMean: number[] = new Array(BODY.NXP).fill(0)
  private senseM2: number[] = new Array(BODY.NXP).fill(0)

  /**
   * `policy: 'random'` is the control: the same body, senses and learning, but
   * acts are drawn uniformly among those the world offers, ignoring its wanting.
   * `policy: 'rest-matched'` is the second control. The random walker differs
   * from Olvasó in two ways at once, it chooses differently and it rests much
   * less. This one rests with probability `restShare` and draws only its moves
   * uniformly, so what is left between the two is choosing, not resting. It
   * matches how much Olvasó rests, not when.
   */
  constructor(seed: number, policy: BodyPolicy = 'wanting', restShare?: number, placePolicy: PlacePolicy = 'change') {
    if (policy === 'rest-matched' && !(restShare !== undefined && restShare >= 0 && restShare <= 1)) {
      throw new Error("policy 'rest-matched' needs a restShare between 0 and 1")
    }
    this.policy = policy
    this.restShare = restShare ?? 0
    this.placePolicy = policy === 'wanting' ? placePolicy : 'chance'
    this.borrowRng = new ORng((seed ^ 0x3c6ef372) >>> 0)
    this.seed = seed >>> 0
    this.rng = new ORng(this.seed)
    const r = new ORng(this.seed ^ 0x5bd1e995)
    this.A = Array.from({ length: BODY.FEEL }, () => Array.from({ length: 4 }, () => r.normal(0, 1.8)))
    this.c = Array.from({ length: BODY.FEEL }, () => r.normal(0, 0.3))
    this.h = BODY.SET.slice()
    this.h[0] = 0.4
    this.projSeed = (this.seed ^ 0x9e3779b9) >>> 0
  }

  // --------------------------------------------------------------------------
  // Senses
  // --------------------------------------------------------------------------

  private ensureProjection(dim: number): void {
    if (this.projRows.length && this.projRows[0].length >= dim) return
    const r = new ORng(this.projSeed)
    const width = Math.max(dim, this.projRows[0]?.length ?? 0)
    this.projRows = Array.from({ length: BODY.NXP }, () =>
      Array.from({ length: width }, () => r.normal(0, 1 / Math.sqrt(width))))
  }

  /**
   * The outside it senses this moment: the anonymous text vector seen through
   * a fixed random projection, scaled by its own running spread, plus whether
   * its last reach was answered and how far it jumped.
   */
  sense(vector: number[], answered: number, jump: number): number[] {
    this.ensureProjection(vector.length)
    const raw = this.projRows.map(row => {
      let s = 0
      for (let i = 0; i < vector.length; i++) {
        const v = vector[i]
        if (Number.isFinite(v)) s += row[i] * clip(v, -6, 6)
      }
      return s
    })
    this.senseN++
    const x: number[] = []
    for (let i = 0; i < BODY.NXP; i++) {
      const d = raw[i] - this.senseMean[i]
      this.senseMean[i] += d / this.senseN
      this.senseM2[i] += d * (raw[i] - this.senseMean[i])
      const sd = this.senseN > 1 ? Math.sqrt(this.senseM2[i] / (this.senseN - 1)) : 0
      const z = sd > 1e-9 ? (raw[i] - this.senseMean[i]) / sd : 0
      x.push(0.5 + 0.4 * Math.tanh(z / 2))
    }
    x.push(answered, jump)
    return x.map(v => v + this.rng.normal(0, 0.04))
  }

  // --------------------------------------------------------------------------
  // Patterns
  // --------------------------------------------------------------------------

  private parts(x: number[], k: number): [number, number] {
    const mu = this.mu[k], v = this.vr[k]
    let a = 0, b = 0
    for (let i = 0; i < x.length; i++) {
      const d = x[i] - mu[i]
      const t = -0.5 * ((d * d) / v[i] + Math.log(2 * Math.PI * v[i]))
      if (i < BODY.NX) a += t; else b += t
    }
    return [a, b]
  }

  private loglik(xe: number[], xi: number[]): number[] {
    const x = xe.concat(xi)
    let N = 0
    for (const c of this.n) N += c
    return this.mu.map((_, k) => {
      const [a, b] = this.parts(x, k)
      return Math.log(this.n[k] / N) + a + b
    })
  }

  private interpret(xe: number[], xi: number[]): number[] {
    return this.mu.length ? softmax(this.loglik(xe, xi)) : []
  }

  private learn(xe: number[], xi: number[]): number {
    const x = xe.concat(xi)
    if (this.mu.length) {
      let k = 0, best = -Infinity
      for (let j = 0; j < this.mu.length; j++) {
        const [a, b] = this.parts(x, j)
        if (a + b > best) { best = a + b; k = j }
      }
      let ze = 0, zi = 0
      const mu = this.mu[k], v = this.vr[k]
      for (let i = 0; i < x.length; i++) {
        const z = (x[i] - mu[i]) ** 2 / v[i]
        if (i < BODY.NX) ze += z; else zi += z
      }
      const novel = Math.max(ze / BODY.NX, zi / BODY.NY)
      // Something new but no room: as in endolexis, it is read as the nearest
      // known pattern. Room is made at night, when sleep consolidates.
      if (novel < BODY.THR || (this.mu.length >= BODY.MAXC && !BODY.MAKE_ROOM)) {
        this.n[k] += 1
        this.lastSeen[k] = this.age
        const lr = Math.min(0.5, Math.max(1 / this.n[k], 0.02)), lv = Math.min(lr, 0.05)
        for (let i = 0; i < x.length; i++) {
          const d = x[i] - mu[i]
          mu[i] += lr * d
          v[i] = clip((1 - lv) * v[i] + lv * d * d, 0.01, 0.5)
        }
        return k
      }
      // Something new and no room: make room by joining the two closest patterns.
      if (this.mu.length >= BODY.MAXC) {
        // MAKE_ROOM: join the two closest at once (tested; see the report)
        const pair = this.closestPair()
        if (pair) this.mergePatterns(pair[0], pair[1])
      }
    }
    this.mu.push(x.slice())
    this.pid.push(this.nextPid++)
    this.lastSeen.push(this.age)
    this.born++
    this.vr.push(x.map(() => 0.3))
    this.n.push(1)
    this.Q.push(new Array(BODY.NA).fill(0))
    this.F.push(0.3)
    this.T.forEach(row => row.push(0))
    this.T.push(new Array(this.mu.length).fill(0))
    return this.mu.length - 1
  }

  /** How far apart two patterns are, on the scale of the novelty threshold. */
  private patternDistance(a: number, b: number): number {
    const ma = this.mu[a], mb = this.mu[b], va = this.vr[a], vb = this.vr[b]
    let ze = 0, zi = 0
    for (let i = 0; i < ma.length; i++) {
      // Judged by the tighter of the two, so a broad pattern cannot swallow its neighbours.
      const z = (ma[i] - mb[i]) ** 2 / Math.min(va[i], vb[i])
      if (i < BODY.NX) ze += z; else zi += z
    }
    return Math.max(ze / BODY.NX, zi / BODY.NY)
  }

  private closestPair(): [number, number, number] | null {
    let best: [number, number, number] | null = null
    for (let a = 0; a < this.mu.length; a++) {
      for (let b = a + 1; b < this.mu.length; b++) {
        const d = this.patternDistance(a, b)
        if (!best || d < best[2]) best = [a, b, d]
      }
    }
    return best
  }

  /** Join two patterns into the one met more often; what it learned of both is kept, weighted. */
  private mergePatterns(a: number, b: number): void {
    const [keep, gone] = this.n[a] >= this.n[b] ? [a, b] : [b, a]
    const na = this.n[keep], nb = this.n[gone], w = nb / (na + nb)
    const mk = this.mu[keep], mg = this.mu[gone], vk = this.vr[keep], vg = this.vr[gone]
    for (let i = 0; i < mk.length; i++) {
      const m = (1 - w) * mk[i] + w * mg[i]
      // Spreads are averaged, not widened: the two were already close, and a
      // widened spread would let merged patterns swallow ever more neighbours.
      vk[i] = clip((1 - w) * vk[i] + w * vg[i], 0.01, 0.5)
      mk[i] = m
    }
    for (let act = 0; act < BODY.NA; act++) this.Q[keep][act] = (1 - w) * this.Q[keep][act] + w * this.Q[gone][act]
    this.F[keep] = (1 - w) * this.F[keep] + w * this.F[gone]
    this.n[keep] = na + nb
    this.lastSeen[keep] = Math.max(this.lastSeen[keep], this.lastSeen[gone])
    this.T[keep].forEach((_, j) => (this.T[keep][j] += this.T[gone][j]))
    this.T.forEach(row => (row[keep] += row[gone]))
    const fold = (v: number[]) => { v[keep] += v[gone] }
    if (this.belief) fold(this.belief)
    this.hist.forEach(fold)
    if (this.prev === gone) this.prev = keep
    if (this.reading === gone) this.reading = keep
    this.trace.forEach(t => { if (t.k === gone) t.k = keep })
    this.removePattern(gone)
    this.merged++
  }

  /** Take pattern j out and shift every index that pointed past it. */
  private removePattern(j: number): void {
    for (const arr of [this.mu, this.vr, this.n, this.Q, this.F, this.T, this.pid, this.lastSeen] as unknown[][]) arr.splice(j, 1)
    this.T.forEach(row => row.splice(j, 1))
    const cut = (v: number[]) => {
      v.splice(j, 1)
      const tot = v.reduce((x, y) => x + y, 0)
      if (tot > 0) for (let i = 0; i < v.length; i++) v[i] /= tot
    }
    if (this.belief) cut(this.belief)
    this.hist.forEach(cut)
    const shift = (k: number) => (k > j ? k - 1 : k === j ? 0 : k)
    this.prev = shift(this.prev)
    this.reading = this.reading < 0 ? this.reading : shift(this.reading)
    this.trace.forEach(t => (t.k = shift(t.k)))
  }

  /**
   * Night work: join patterns that turned out to be the same, and let go of
   * ones met only a couple of times long ago. The pattern it woke in stays.
   */
  private consolidate(): void {
    for (let i = 0; i < BODY.CONSOLIDATE_MAX && this.mu.length > 2; i++) {
      const pair = this.closestPair()
      if (!pair || pair[2] >= BODY.MERGE_THR) break
      this.mergePatterns(pair[0], pair[1])
    }
    for (let i = 0; i < BODY.CONSOLIDATE_MAX && this.mu.length > 2; i++) {
      let j = -1
      for (let k = 0; k < this.mu.length; k++) {
        if (k !== this.prev && this.n[k] < BODY.FORGET_N && this.age - this.lastSeen[k] > BODY.FORGET_AGE) { j = k; break }
      }
      if (j < 0) break
      this.removePattern(j)
      this.forgotten++
    }
  }

  // --------------------------------------------------------------------------
  // The inside: hidden, felt only through scrambled channels
  // --------------------------------------------------------------------------

  private distress(h = this.h): number {
    let s = 0
    for (let i = 0; i < 4; i++) s += BODY.W[i] * (h[i] - BODY.SET[i]) ** 2
    return Math.sqrt(s)
  }

  private feel(acted: number): number[] {
    const y = this.A.map((row, j) =>
      Math.tanh(row.reduce((a, w, i) => a + w * (this.h[i] - 0.5), 0) + this.c[j]) + this.rng.normal(0, 0.08))
    y.push(acted + this.rng.normal(0, 0.1)) // the felt act
    y.push(3 * this.distress()) // innate: how bad it feels
    return y
  }

  /**
   * The text world moves the hidden quantities.
   * charge: a still world lets it sink below rest; novelty lifts it.
   * steadiness: too much novelty, or an unanswered reach, shakes it.
   * contact: follows how connected the place is to where it has been.
   * effort: follows what its acts cost.
   */
  private bodyStep(x: number[], act: number, touch: WorldTouch): void {
    let nov = 0
    for (let i = 0; i < BODY.NX; i++) {
      if (i < BODY.NXP) nov += Math.abs(x[i] - this.xavg[i])
      this.xavg[i] += 0.05 * (x[i] - this.xavg[i])
    }
    nov /= BODY.NXP
    this.lastNov = nov
    const h = this.h
    h[0] += 0.02 * (0.33 - h[0]) + 0.02 * Math.min(nov, 0.4)
    h[1] += 0.02 * (0.7 - h[1]) - 0.08 * Math.max(0, nov - 0.25) - (touch.failed ? 0.05 : 0)
    h[2] += 0.03 * (0.2 + 0.6 * clip(touch.connected, 0, 1) - h[2])
    h[3] = 0.85 * h[3] + 0.15 * ACT_COST[ACTS[act]]
    this.h = h.map(v => clip(v + this.rng.normal(0, 0.003), 0, 1))
  }

  private qv(b: number[], a: number): number {
    let s = 0
    for (let k = 0; k < b.length; k++) s += b[k] * this.Q[k][a]
    return s
  }

  // --------------------------------------------------------------------------
  // One moment awake
  // --------------------------------------------------------------------------

  /**
   * What it wants to do now, chosen from what it reads itself as.
   * `available[a]` says whether the world offers act a; if not, it rests.
   */
  choose(available: boolean[]): number {
    let act = 0
    if (this.mode === 'awake' && this.policy === 'random') {
      const offered = available.map((ok, a) => (ok ? a : -1)).filter(a => a >= 0)
      return offered[Math.floor(this.rng.next() * offered.length)] ?? 0
    }
    if (this.mode === 'awake' && this.policy === 'rest-matched') {
      if (this.rng.next() < this.restShare) return 0
      const moves = available.map((ok, a) => (ok ? a : -1)).filter(a => a > 0)
      return moves[Math.floor(this.rng.next() * moves.length)] ?? 0
    }
    if (this.mode === 'awake' && this.belief && this.belief.length) {
      const v: number[] = []
      for (let a = 0; a < BODY.NA; a++) v.push(this.qv(this.belief, a) / BODY.TEMP)
      act = this.rng.choice(softmax(v))
    } else if (this.mode === 'awake') {
      // Newborn: no patterns yet. It stirs at random.
      act = Math.floor(this.rng.next() * BODY.NA)
    }
    if (!available[act]) act = 0
    return act
  }

  /**
   * Which of the places the chosen act could lead to. It leans towards places
   * it remembers better, on the same scale and with the same looseness as when
   * it chooses acts (a reward is ten times the felt change). `u` in [0, 1)
   * comes from the place-picking stream, apart from the body's own.
   */
  choosePlace(places: Array<string | null>, u: number): number {
    if (places.length < 2) return 0
    if (this.placePolicy === 'chance') return Math.floor(u * places.length)
    const value = (id: string | null) => ((id !== null && this.placeMemory.get(id)) || this.newPlace).value
    const p = softmax(places.map(id => (10 * value(id)) / BODY.TEMP))
    let c = 0
    for (let i = 0; i < p.length; i++) { c += p[i]; if (u < c) return i }
    return p.length - 1
  }

  /** Tell it where it is after each moment it lives, so that it can tell its stays apart. */
  beAt(place: string, felt: number): void {
    const s = this.stay
    if (s && s.place === place) {
      s.now = felt
      s.moments++
      s.sleptLast = false
      return
    }
    if (s && !s.skip) this.endStay(s)
    // The very first stay has no "before", and one begun right after a night
    // has a "before" that sleep has already undone: neither can be judged.
    this.stay = { place, at: this.age, before: s ? s.now : felt, now: felt, moments: 1, skip: !s || s.sleptLast, sleptLast: false }
    if (this.placePolicy === 'arrival' && s) this.remember(place, -felt)
  }

  /**
   * It has left a place: how much better does it feel than before it came,
   * beyond what its mood and the length of the stay would have brought anyway?
   */
  private endStay(s: { place: string; at: number; before: number; now: number; moments: number }): void {
    const l = Math.log(s.moments)
    const x = [1, s.before, l, s.before * l]
    const change = s.before - s.now
    const beta = solve(this.shiftXX, this.shiftXY)
    const effect = change - x.reduce((a, v, i) => a + v * beta[i], 0)
    x.forEach((v, i) => {
      this.shiftXY[i] += v * change
      x.forEach((w, j) => { this.shiftXX[i][j] += v * w })
    })
    let remembered = effect
    if (this.placePolicy === 'borrowed') {
      if (this.outcomes.length) remembered = this.outcomes[Math.floor(this.borrowRng.next() * this.outcomes.length)]
      this.outcomes.push(effect)
    }
    if (this.placePolicy !== 'arrival') this.remember(s.place, remembered)
    if (this.keepStays) this.stays.push({ place: s.place, at: s.at, effect, remembered })
  }

  private remember(place: string, value: number): void {
    const follow = (m: { value: number; n: number }) => {
      m.n++
      m.value += Math.max(1 / m.n, BODY.PLACE_RATE) * (value - m.value)
    }
    let own = this.placeMemory.get(place)
    if (!own) {
      follow(this.newPlace)
      this.placeMemory.set(place, (own = { value: 0, n: 0 }))
    }
    follow(own)
  }

  /** Observer only: every finished stay, recorded once `keepStays` is set. */
  keepStays = false
  getStays(): StayRecord[] { return this.stays }

  /** Live the moment that followed `act`: feel, learn, and learn what acting did. */
  live(act: number, x: number[], touch: WorldTouch): LiveResult {
    this.age++
    const acted = act > 0 ? 1 : 0
    this.bodyStep(x, act, touch)
    const xi = this.feel(acted)
    this.lastXi = xi
    const k = this.learn(x, xi)
    const b2 = this.interpret(x, xi)
    if (this.T[this.prev]) this.T[this.prev][k] += 1
    const felt = xi[BODY.NY - 1] / 3

    // feel better, and forecast its own feeling well (its wish to understand itself)
    this.hist.push(this.belief || b2)
    let clar = 0
    if (this.hist.length > BODY.H) {
      const bo = this.hist.shift()!
      let pr = 0
      bo.forEach((p, j) => (pr += p * this.F[j]))
      const e = felt - pr
      bo.forEach((p, j) => (this.F[j] += 0.05 * p * e))
      clar = Math.abs(e)
    }
    let reward: number | null = null
    if (this.belief && this.belief.length) {
      reward = 10 * (this.felt - felt) - 0.1 * felt - BODY.KAPPA * 10 * clar
      let mx = -Infinity
      for (let a = 0; a < BODY.NA; a++) mx = Math.max(mx, this.qv(b2, a))
      const cur = this.qv(this.belief, act), tg = reward + BODY.GAMMA * mx
      for (let j = 0; j < this.belief.length; j++) this.Q[j][act] += 0.1 * this.belief[j] * (tg - cur)
    }

    this.belief = b2
    this.felt = felt
    this.prev = k
    this.reading = k
    this.lastAct = act
    this.lastR = reward
    this.actCounts[act]++
    this.rests = act === 0 ? this.rests + 1 : 0
    this.awake++
    return { act, reading: this.pid[k], reward, felt }
  }

  // --------------------------------------------------------------------------
  // Sleep
  // --------------------------------------------------------------------------

  shouldSleep(): boolean {
    if (this.mode !== 'awake') return false
    return this.rests >= BODY.RESTS_TO_SLEEP || (this.rests > 0 && this.awake >= BODY.AWAKE_TO_SLEEP)
  }

  private imagined(prev: number): number[] {
    const row = this.T[prev] || []
    const tot = row.reduce((a, b) => a + b, 0) + 0.01 * this.mu.length
    const out = new Array(BODY.NX).fill(0)
    this.mu.forEach((m, j) => {
      const p = ((row[j] || 0) + 0.01) / tot
      for (let i = 0; i < BODY.NX; i++) out[i] += p * m[i]
    })
    return out
  }

  private sleepTick(xReal: number[], t: number): void {
    // the body drifts back to rest, with slow restless spells; nothing is decided; the gate lets a little in
    const wander = [0.2 * Math.sin(t / 47), 0.18 * Math.sin(t / 71 + 1), 0.15 * Math.sin(t / 29 + 2), 0.05 * Math.sin(t / 19)]
    this.h = this.h.map((v, i) => clip(v + 0.05 * (BODY.SET[i] + wander[i] - v) + this.rng.normal(0, 0.01), 0, 1))
    const xi = this.feel(0)
    const ph = (t % BODY.PERIOD) / BODY.PERIOD
    const g = 0.03 + BODY.GMAX * (0.5 - 0.5 * Math.cos(2 * Math.PI * ph)) ** 2
    const im = this.imagined(this.prev)
    const x = xReal.map((v, i) => g * v + (1 - g) * im[i] + this.rng.normal(0, 0.1))
    let k = this.prev
    if (this.mu.length) {
      const row = this.T[this.prev] || [], ll = this.loglik(x, xi)
      const tot = row.reduce((a, b) => a + b, 0) + 0.01 * this.mu.length
      const p = softmax(ll.map((l, j) => l + Math.log(((row[j] || 0) + 0.01) / tot)))
      k = this.rng.choice(p)
    }
    this.prev = k
    this.reading = k
    this.trace.push({ y: xi.map(r3), k, g: r3(g) })
    if (this.trace.length > BODY.TRACE_MAX) this.trace.shift()
  }

  /**
   * Sleep for a while where it is, then wake. `xCue` is the outside at the
   * moment of waking: the night is read with it, so the report is written at waking.
   */
  sleep(xCue: number[], ticks: number = BODY.SLEEP_TICKS): SleepReport | null {
    this.mode = 'asleep'
    if (this.stay) this.stay.skip = this.stay.sleptLast = true // a night resets the body: no telling what the place did
    for (let t = 0; t < ticks; t++) this.sleepTick(xCue, t)
    this.sleeps++
    this.rests = 0
    this.awake = 0
    this.belief = null // waking: it reads itself afresh
    this.hist = []
    this.mode = 'awake'
    const report = this.wake(xCue, ticks)
    this.consolidate()
    return report
  }

  private wake(xCue: number[], ticks: number): SleepReport | null {
    const seg = this.trace.slice(-BODY.REPORT_LEN)
    if (!seg.length || !this.mu.length) return null
    const dreamt = seg.map(s => s.k)
    const report: number[] = []
    let prev = dreamt[0]
    for (const s of seg) {
      const im = this.imagined(prev)
      const x = xCue.map((v, i) => 0.7 * v + 0.3 * im[i])
      const ll = this.loglik(x, s.y)
      let b = 0
      for (let j = 1; j < ll.length; j++) if (ll[j] > ll[b]) b = j
      report.push(b)
      prev = b
    }
    const named = (ks: number[]) => stab(ks).map(k => this.pid[k])
    const rep = { age: this.age, ticks, dreamt: named(dreamt), report: named(report) }
    this.reports.unshift(rep)
    this.reports = this.reports.slice(0, 6)
    return rep
  }

  // --------------------------------------------------------------------------
  // Observer view
  // --------------------------------------------------------------------------

  snapshot(): BodySnapshot {
    const actCounts = {} as Record<BodyAct, number>
    ACTS.forEach((a, i) => (actCounts[a] = this.actCounts[i]))
    return {
      mode: this.mode,
      age: this.age,
      hidden: this.h.slice(),
      distress: this.distress(),
      felt: this.felt,
      patterns: this.mu.length,
      patternsBorn: this.born,
      patternsMerged: this.merged,
      patternsForgotten: this.forgotten,
      reading: this.reading >= 0 ? this.pid[this.reading] : -1,
      lastAct: ACTS[this.lastAct],
      lastReward: this.lastR,
      rests: this.rests,
      sleeps: this.sleeps,
      actCounts,
      lastReport: this.reports[0] ?? null,
      novelty: this.lastNov,
      feltChannels: this.lastXi.slice(),
    }
  }
}
