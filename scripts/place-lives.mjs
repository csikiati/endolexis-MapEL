/**
 * Measures of a dumped life (DUMP of scripts/observe-runs.test.ts), shared by
 * place-change-report.mjs, where they are explained, and place-blog-report.mjs.
 */
export const mean = xs => xs.reduce((a, b) => a + b, 0) / xs.length
export const sd = xs => Math.sqrt(xs.reduce((a, x) => a + (x - mean(xs)) ** 2, 0) / (xs.length - 1))
export const show = (xs, d = 3) => `${mean(xs).toFixed(d)} ± ${sd(xs).toFixed(d)}`
export const corr = (x, y) => {
  const mx = mean(x), my = mean(y)
  let a = 0, b = 0, c = 0
  for (let i = 0; i < x.length; i++) { a += (x[i] - mx) * (y[i] - my); b += (x[i] - mx) ** 2; c += (y[i] - my) ** 2 }
  return a / Math.sqrt(b * c)
}

export function forecast(stays) {
  const past = new Map(), guess = [], real = []
  for (const [place, at, effect, remembered] of stays) {
    const l = past.get(place) ?? past.set(place, []).get(place)
    const old = l.filter(s => at - s[0] >= 200)
    if (old.length >= 3) { guess.push(mean(old.map(s => s[1]))); real.push(effect) }
    l.push([at, remembered])
  }
  return { r: guess.length > 50 ? corr(guess, real) : NaN, n: guess.length }
}
export function halves(stays) {
  const m = new Map()
  for (const [place, , effect] of stays) (m.get(place) ?? m.set(place, []).get(place)).push(effect)
  const odd = new Map(), even = new Map()
  for (const [p, v] of m) if (v.length >= 6) { odd.set(p, mean(v.filter((_, i) => i % 2))); even.set(p, mean(v.filter((_, i) => !(i % 2)))) }
  return { odd, even }
}
export const agree = (a, b) => {
  const common = [...a.keys()].filter(p => b.has(p))
  return common.length >= 20 ? corr(common.map(p => a.get(p)), common.map(p => b.get(p))) : NaN
}
export function measure(d) {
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
