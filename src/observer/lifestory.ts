/**
 * The observer's reading of Olvasó's life so far: what its wandering has made.
 *
 * Two views, both computed only from the recorded path and the world (never
 * fed back to Olvasó):
 *
 * - The life story: where it has been, its favourite place (most returned to),
 *   the document it dwells in, and the one it seems to avoid (it knows many
 *   places there but rarely goes).
 * - Its understanding: the inner patterns it tells apart, each shown by the
 *   places where Olvasó read itself as that pattern most often and by what it
 *   usually did there. A pattern is a family of places that feel the same to
 *   it; this is the closest thing to "what it has understood" we can show
 *   without putting words in its mouth.
 */

import { StatePoint, PathSignature } from './path'

export interface PlaceInfo {
  passageId: string
  documentIndex: number
  documentTitle: string
  snippet: string
}

export interface LifeStory {
  steps: number
  places: number
  sleeps: number
  documentsVisited: number
  favourite: (PlaceInfo & { visits: number; returns: number }) | null
  dwellsIn: { documentTitle: string; share: number } | null
  avoids: { documentTitle: string; known: number; visits: number } | null
  /** Share of returns read differently from the previous arrival there; null while there are none to compare. */
  changedReturnShare: number | null
}

export interface UnderstoodPattern {
  pattern: number
  /** Share of the recent moments read as this pattern. */
  share: number
  places: Array<PlaceInfo & { count: number }>
  /** What it most often did when it read itself as this pattern. */
  usualAct: string
  /** Number of documents its places come from. */
  documents: number
}

export interface Understanding {
  patternsNow: number
  patternsBorn: number
  merged: number
  forgotten: number
  /** The strongest patterns of the recent past (last WINDOW moments). */
  strongest: UnderstoodPattern[]
}

export const LIFE = {
  /** Recent moments used for "understanding now". */
  WINDOW: 2000,
  SHOWN_PATTERNS: 3,
  PLACES_PER_PATTERN: 2,
  SNIPPET: 90,
} as const

export function snippetOf(text: string, max: number = LIFE.SNIPPET): string {
  const flat = text.replace(/\s+/g, ' ').trim()
  if (flat.length <= max) return flat
  const cut = flat.slice(0, max)
  return cut.slice(0, Math.max(cut.lastIndexOf(' '), max - 15)) + '…'
}

export function lifeStory(
  states: StatePoint[],
  signature: PathSignature,
  place: (passageId: string) => PlaceInfo | null,
  knownPerDocument: Map<number, number>,
  titles: string[],
  sleeps: number
): LifeStory {
  const visits = new Map<string, number>()
  const returns = new Map<string, number>()
  const perDoc = new Map<number, number>()
  states.forEach((s, i) => {
    visits.set(s.passageId, (visits.get(s.passageId) ?? 0) + 1)
    perDoc.set(s.documentIndex, (perDoc.get(s.documentIndex) ?? 0) + 1)
    if (s.moved && i > 0 && (visits.get(s.passageId) ?? 0) > 1) returns.set(s.passageId, (returns.get(s.passageId) ?? 0) + 1)
  })

  // Favourite: the place it came back to most often (not where it sat longest).
  let favourite: LifeStory['favourite'] = null
  for (const [pid, r] of returns) {
    if (!favourite || r > favourite.returns) {
      const info = place(pid)
      if (info) favourite = { ...info, visits: visits.get(pid) ?? 0, returns: r }
    }
  }

  let dwellsIn: LifeStory['dwellsIn'] = null
  for (const [doc, n] of perDoc) {
    if (!dwellsIn || n / states.length > dwellsIn.share) dwellsIn = { documentTitle: titles[doc] ?? '?', share: n / states.length }
  }

  // Avoids: a document it knows well enough (several places on its map) but
  // spends the smallest share of its time in, per place known.
  let avoids: LifeStory['avoids'] = null
  let worst = Infinity
  for (const [doc, known] of knownPerDocument) {
    if (known < 5) continue
    const v = perDoc.get(doc) ?? 0
    const rate = v / known
    if (rate < worst && titles[doc] !== dwellsIn?.documentTitle) {
      worst = rate
      avoids = { documentTitle: titles[doc] ?? '?', known, visits: v }
    }
  }

  return {
    steps: states.length,
    places: visits.size,
    sleeps,
    documentsVisited: perDoc.size,
    favourite,
    dwellsIn,
    avoids,
    changedReturnShare: signature.comparableReturns ? signature.changedReturnShare : null,
  }
}

export function understanding(
  states: StatePoint[],
  place: (passageId: string) => PlaceInfo | null,
  counts: { patternsNow: number; patternsBorn: number; merged: number; forgotten: number }
): Understanding {
  const recent = states.slice(-LIFE.WINDOW).filter(s => s.reading >= 0)
  const byPattern = new Map<number, StatePoint[]>()
  for (const s of recent) {
    let l = byPattern.get(s.reading)
    if (!l) byPattern.set(s.reading, (l = []))
    l.push(s)
  }
  const strongest = Array.from(byPattern.entries())
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, LIFE.SHOWN_PATTERNS)
    .map(([pattern, ss]) => {
      const placeCount = new Map<string, number>()
      const actCount = new Map<string, number>()
      const docs = new Set<number>()
      for (const s of ss) {
        placeCount.set(s.passageId, (placeCount.get(s.passageId) ?? 0) + 1)
        actCount.set(s.act, (actCount.get(s.act) ?? 0) + 1)
        docs.add(s.documentIndex)
      }
      const places = Array.from(placeCount.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, LIFE.PLACES_PER_PATTERN)
        .flatMap(([pid, count]) => {
          const info = place(pid)
          return info ? [{ ...info, count }] : []
        })
      const usualAct = Array.from(actCount.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'rest'
      return { pattern, share: ss.length / Math.max(1, recent.length), places, usualAct, documents: docs.size }
    })
  return { ...counts, strongest }
}
