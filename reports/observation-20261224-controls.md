# Observation 2026-12-24: a fairer return measure and a second control

These are the first two next steps of the paper on Olvasó: compare returns like for like, and make the rest-matched
random walker a standard control. Both are observer-side. Olvasó's own life is not changed, and seeds replay as before.

Raw numbers: `reports/observe-runs-20261224.json`. Rerun (about 10 minutes when the seeds are split over 4 cores) with
`OBSERVE=1 STEPS=10000 SEEDS=1,2,3,4,5,6,7,8 CORPORA=sample,references,literature TAG=<tag> npx vitest run scripts/observe-runs.test.ts`.

## What changed

- **Changed returns.** An arrival at a place is compared with the previous *arrival* there. Before, it was compared
  with the last moment of the previous visit, which for Olvasó is usually a rest. A resting moment feels different from
  an arriving one anywhere, so the old number mostly counted rests. The first return to the starting place has no
  earlier arrival and is left out of the share.
- **Rest-matched walker.** It rests with the share its Olvasó twin (same text, same seed) rested, and draws its moves
  evenly from those offered. It matches how much Olvasó rests, not when.

Check: on the code of the paper's main comparison, the new measure gives 0.285 for Olvasó and 0.285 for the random
walker on the sample notes (8 seeds, 10,000 steps), which is the paper's 29% and 29%.

## 8 seeds × 10,000 steps, on the present code (seven acts, with look-back)

Mean ± spread over the seeds. The paper's figures came from the six-act code before look-back, so they differ.

| | Olvasó | rest-matched | random |
|---|---|---|---|
| **sample notes** (30 passages): distress | **0.229 ± 0.003** | 0.324 ± 0.021 | 0.632 ± 0.022 |
| changed returns, like for like | 0.30 ± 0.07 | 0.36 ± 0.06 | 0.29 ± 0.02 |
| changed returns, old measure | 0.66 | 0.81 | 0.38 |
| acts the world did not answer | 0.28 | 0.54 | 0.52 |
| **notes on Olvasó** (1,925): distress | **0.171 ± 0.009** | 0.228 ± 0.009 | 0.379 ± 0.022 |
| changed returns, like for like | 0.34 ± 0.12 | 0.37 ± 0.06 | 0.45 ± 0.03 |
| changed returns, old measure | 0.68 | 0.70 | 0.54 |
| acts the world did not answer | 0.21 | 0.27 | 0.27 |
| **two literary works** (28,446): distress | **0.129 ± 0.012** | 0.219 ± 0.016 | 0.346 ± 0.023 |
| changed returns, like for like | 0.24 ± 0.07 | 0.31 ± 0.06 | 0.37 ± 0.05 |
| changed returns, old measure | 0.62 | 0.64 | 0.46 |
| acts the world did not answer | 0.13 | 0.27 | 0.26 |

## What it shows

1. **The body result holds on the seven-act code, against both controls.** Olvasó's distress is lower than both
   walkers' on every text and every seed: 55–64% below random and 25–41% below rest-matched.
2. **There is no lead in changed returns.** Like for like, Olvasó's share is not above the rest-matched walker's on any
   text (higher in 1, 2 and 1 of 8 seeds). The old measure still gives the rest-matched walker the highest score,
   which confirms that it counted rests.
3. **Olvasó reaches into nothing less often.** "Continue" and "look back" only work from a paragraph. From a sentence, or
   at the edge of a document, the world does not answer, and that shakes its steadiness. Olvasó takes these acts less
   and is refused less than both controls. This is probably part of why its distress is lower; how large a part was not
   measured.

## Limits

- Well-being is defined by the design: Olvasó is built to lower its own discomfort. Lower distress shows that the
  learning works, not what Olvasó wants.
- "Reading changed" compares pattern names. When sleep merges two patterns, a place can seem changed because its
  pattern was renamed. This affects all three walkers.
- Finding 3 was noticed in these data, not predicted.

## Found on the way: "return" is not a return to the previous place

The `return` act always leads to the last-but-one *newly discovered* place, not to the place it was at before. While
nothing new is being discovered, that target does not move. On the sample notes, where all 30 places are soon known,
71–87% of all returns (averages of the three walkers) lead to one single place, and in all 24 lives that place is also the life's home (its most
visited place). So homes in the small world are made by this rule, for all three walkers. It is left as it is here,
because changing it would change the lives. It should be settled before places are given any meaning.
