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
  NA: 6,
  MAXC: 60,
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
  /** Consecutive rests after which it falls asleep. */
  RESTS_TO_SLEEP: 16,
  /** After this many moments awake, the next rest becomes sleep. */
  AWAKE_TO_SLEEP: 150,
  /** Ticks of one sleep (one gate cycle is PERIOD ticks). */
  SLEEP_TICKS: 120,
} as const

export const HNAMES = ['charge', 'steadiness', 'contact', 'effort'] as const

export const ACTS = ['rest', 'continue', 'structural_neighbor', 'reference_link', 'return', 'explore'] as const
export type BodyAct = (typeof ACTS)[number]

/** How much each act costs the body (feeds effort). */
const ACT_COST: Record<BodyAct, number> = {
  rest: 0,
  continue: 0.25,
  structural_neighbor: 0.3,
  reference_link: 0.35,
  return: 0.25,
  explore: 0.4,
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
  private policy: 'wanting' | 'random'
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
   */
  constructor(seed: number, policy: 'wanting' | 'random' = 'wanting') {
    this.policy = policy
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
      if (novel < BODY.THR || this.mu.length >= BODY.MAXC) {
        this.n[k] += 1
        const lr = Math.min(0.5, Math.max(1 / this.n[k], 0.02)), lv = Math.min(lr, 0.05)
        for (let i = 0; i < x.length; i++) {
          const d = x[i] - mu[i]
          mu[i] += lr * d
          v[i] = clip((1 - lv) * v[i] + lv * d * d, 0.01, 0.5)
        }
        return k
      }
    }
    this.mu.push(x.slice())
    this.vr.push(x.map(() => 0.3))
    this.n.push(1)
    this.Q.push(new Array(BODY.NA).fill(0))
    this.F.push(0.3)
    this.T.forEach(row => row.push(0))
    this.T.push(new Array(this.mu.length).fill(0))
    return this.mu.length - 1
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
    return { act, reading: k, reward, felt }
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
    for (let t = 0; t < ticks; t++) this.sleepTick(xCue, t)
    this.sleeps++
    this.rests = 0
    this.awake = 0
    this.belief = null // waking: it reads itself afresh
    this.hist = []
    this.mode = 'awake'
    return this.wake(xCue, ticks)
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
    const rep = { age: this.age, ticks, dreamt: stab(dreamt), report: stab(report) }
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
      reading: this.reading,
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
