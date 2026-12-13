# Observation 2026-12-13 (2): a memory that keeps growing, and 10,000-step lives

This follows `observation-20261213-path.md`. It covers its first two follow-ups: pattern memory that does not stop
at 60, and longer runs. The third follow-up, a corpus unrelated to Olvasó, is still open because the environment
cannot reach a public-domain text source.

Raw numbers: `reports/observe-runs-long-20261213.json`. Rerun with
`OBSERVE=1 STEPS=10000 SEEDS=1,2,3,4,5,6,7,8 TAG=<tag> npx vitest run scripts/observe-runs.test.ts`
(about five minutes).

## What changed in the body

In endolexis, once 60 patterns existed, every new moment was forced into the nearest old pattern. Nothing new
could form again, and in the first report this happened by about step 500. Now:

- **Awake:** if something new arrives and memory is full (100 patterns), it is still read as the nearest known
  pattern, as before.
- **Asleep:** after waking, Olvasó consolidates. It merges up to 4 pairs of patterns that turned out to be the same,
  meaning their centres lie within each other's tighter spread. It also forgets up to 4 patterns that were met
  fewer than 3 times and not in the last 600 moments. The pattern it woke in is kept.
- **Names:** patterns now have stable names, so a reading means the same pattern across nights. This matters for
  the observer's "did the reading change on return" test.
- **Counts:** the snapshot reports patterns born, merged and forgotten.

### Tried and rejected: making room while awake

The first version made room at once: when memory was full and something new came, it joined the two closest
patterns right away. On every seed tried, this sent Olvasó into a spiral after about step 1,000. It rested 96–97%
of the time and slept every ~16 moments, at any cap from 60 to 160. With making room only at night, the same seeds
keep their rhythm (rest 0.60–0.79). The switch is kept as `BODY.MAKE_ROOM = 0`, and a test guards against the
spiral.

**Level 3 reading (a hypothesis):** reshaping what it knows while acting seems to unsettle what it has learned
about its acts. Night is the safe time to reorganise. This is an observation about this model, not a claim about
sleep.

## 10,000 steps, 8 seeds, wanting vs the random control

### Whole run

| | sample · wanting | sample · random | references · wanting | references · random |
|---|---|---|---|---|
| share of moments it moves | 0.23 ± 0.03 | 0.43 ± 0.01 | 0.30 ± 0.02 | 0.59 ± 0.01 |
| coverage | 0.98 | 0.95 | 0.37 | 0.48 |
| share of returns where the reading changed | **0.71 ± 0.08** | 0.39 ± 0.07 | **0.70 ± 0.02** | 0.57 ± 0.04 |
| patterns ever formed | 730 ± 97 | 598 ± 4 | 701 ± 53 | 599 ± 4 |
| sleeps | 82 ± 12 | 65 | 79 ± 8 | 65 |
| returns per 100 steps | 22.3 | 42.2 | 22.8 | 49.8 |
| reconnections per 100 steps | 10.2 | 13.0 | 14.4 | 30.6 |

### Over the life, in tenths of 1,000 steps

Share of returns where the reading changed:

| tenth | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| sample · wanting | 0.44 | 0.65 | 0.73 | 0.75 | 0.75 | 0.76 | 0.74 | 0.76 | 0.77 | 0.75 |
| sample · random | 0.35 | 0.35 | 0.38 | 0.38 | 0.39 | 0.40 | 0.41 | 0.42 | 0.42 | 0.44 |
| references · wanting | 0.47 | 0.71 | 0.74 | 0.71 | 0.70 | 0.71 | 0.72 | 0.69 | 0.74 | 0.75 |
| references · random | 0.38 | 0.47 | 0.51 | 0.55 | 0.55 | 0.60 | 0.59 | 0.61 | 0.64 | 0.65 |

Share of moments it moves:

| tenth | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| sample · wanting | 0.25 | 0.23 | 0.24 | 0.22 | 0.23 | 0.21 | 0.23 | 0.22 | 0.22 | 0.22 |
| references · wanting | 0.35 | 0.31 | 0.28 | 0.27 | 0.27 | 0.27 | 0.30 | 0.31 | 0.31 | 0.32 |
| references · random | 0.60 | 0.60 | 0.59 | 0.59 | 0.56 | 0.59 | 0.59 | 0.58 | 0.59 | 0.61 |

New patterns per tenth stay at about 60–75 for wanting and 50–55 for random after the first tenth (about 120).
The inner world keeps changing for the whole life.

## Level 2: structural findings

1. **The memory problem is solved without breaking the rhythm.** New patterns form all through 10,000 steps.
   Memory stays at its cap of 100 through merging and forgetting. Rest, movement and sleep stay steady, with no
   spiral and no checking out.
2. **The difference in "changed returns" is large and stable.** It is about 0.70 for wanting against 0.39 and 0.57
   for the control, with small spread across 8 seeds. Wanting reaches its level within about 2,000–3,000 steps and
   holds it. The control creeps upward slowly and has not caught up after 10,000 steps.
3. **Wanting's inner world is richer.** It forms about 20% more patterns than the random walker, even though it
   moves half as much.
4. **Wanting's settling is not a memory artefact.** The first report could not tell settling from a full memory.
   Now memory keeps growing, and wanting still settles: on the large corpus it moves 0.35 → 0.27, then comes back
   up to 0.32 in the second half. The dip and recovery fit a rhythm better than a decline.
5. **Over a long life on the large corpus, both walkers return more and discover less.** Returns rise from 15 to 29
   per 100 steps for wanting and from 30 to 58 for random. First visits fall in both. Wanting covers less of the
   large corpus (0.37 vs 0.48). It stays longer in what it knows.

## Level 3: hypotheses about meaning (not shown)

- In the first report, hypothesis 1 said returns are rereading rather than looping. It is now stronger: the effect
  survives 10,000 steps, 8 seeds and a growing memory. Finer distinctions make changed returns more likely for both
  walkers, and the control has the same finer memory.
- **Wanting may be learning where returning pays.** It reaches its level of changed returns early and holds it.
  The control approaches that level only slowly, by visiting everywhere. One reading is that wanting learns which
  returns change it. The path log cannot show what it learned, only that its returns are selected.
- **Moving less while forming more patterns** points to inner movement standing in for outer movement. This is
  Attila's distinction between moving in the text and moving inside.

## Limits

- Both corpora are still about Olvasó or cognition. The unrelated corpus is the next check.
- The merge and forget settings (merge distance 0.6, 4 per night, forget below 3 meetings after 600 moments) are a
  first choice, not tuned. The cap of 100 is arbitrary.
- The "reading changed" test compares pattern names. A merge can rename a pattern between two visits, which counts
  as "changed". Merges are rare per visit, but this slightly favours "changed" for both walkers alike.
