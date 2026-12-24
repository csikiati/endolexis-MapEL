# Observation 2026-12-13 (2): a memory that keeps growing, 10,000-step lives, and a corpus unrelated to Olvasó

> **Correction, 2026-12-24.** The share of "changed returns" in this report compared an arrival with the last moment of
> the previous visit. For Olvasó that moment was usually a rest, and resting moments feel different from arriving ones
> anywhere, so the number mostly counted rests. Compared like for like (arrival with previous arrival), Olvasó has no
> lead over the random walker. The conclusions drawn from it (structural finding 2 and the first two
> hypotheses) do not hold. "Wanting's inner world is richer" (finding 3) does not hold either: new patterns follow the
> number of sleeps, and Olvasó sleeps more often.
> The numbers below are left as they were measured. See `observation-20261224-controls.md`.

This follows `observation-20261213-path.md` and covers all three of its follow-ups:

- pattern memory that does not stop at 60,
- longer runs,
- a corpus unrelated to Olvasó: Gárdonyi's *Egri csillagok* (its five parts as five documents, with the ending
  joined to the fifth) and Petőfi's *János vitéz*. That is 28,446 passages. Attila supplied the texts, and they are
  kept in `corpus/hu/`.

Raw numbers: `reports/observe-runs-long-20261213.json`. Rerun with
`OBSERVE=1 STEPS=10000 SEEDS=1,2,3,4,5,6,7,8 CORPORA=sample,references,literature TAG=<tag> npx vitest run scripts/observe-runs.test.ts`
(about 35 minutes; progress goes to `reports/.observe-progress.log`).

## Making a book-sized world load

Before, the full literature corpus never finished loading. Four bugs were in the way, and all are fixed:

1. Every new paragraph searched the whole text for the previous paragraph.
2. Links between documents compared every paragraph pair from scratch. They now use a word index, with the same
   results.
3. Sense calibration recomputed its statistics on every passage and kept only the last 1,000. On a big text this
   meant it calibrated on the last document alone. It now uses every passage, in one pass. This changes the
   numbers slightly for the References notes (1,925 passages); the tables below are from the rerun.
4. Passage ids were 32-bit hashes, and on this corpus two collided. One passage silently overwrote another, which
   left a sentence whose parent had a parent. The structure sensor's depth loop then never ended. Ids are now
   64-bit, and the loop is fixed.

The literature world now starts in about 15 seconds. 10,000 steps take about 80 seconds for wanting and 125
seconds for random.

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

## 10,000 steps, 8 seeds, wanting vs the random control, three corpora

### Whole run

| | sample · wanting | sample · random | references · wanting | references · random | literature · wanting | literature · random |
|---|---|---|---|---|---|---|
| passages | 30 | 30 | 1,925 | 1,925 | 28,446 | 28,446 |
| share of moments it moves | 0.23 | 0.43 | 0.31 | 0.59 | 0.37 | 0.61 |
| coverage | 0.98 | 0.95 | 0.37 | 0.48 | 0.072 | 0.104 |
| share of returns where the reading changed | **0.71 ± 0.08** | 0.39 ± 0.07 | **0.70 ± 0.04** | 0.57 ± 0.04 | **0.66 ± 0.04** | 0.52 ± 0.06 |
| pauses per 100 steps | 9.0 | 7.3 | 7.8 | 4.3 | 7.3 | 3.8 |
| patterns ever formed | 730 ± 97 | 598 ± 4 | 693 ± 85 | 599 ± 3 | 667 ± 75 | 600 ± 3 |
| sleeps | 82 ± 12 | 65 | 77 ± 11 | 65 | 74 ± 11 | 65 |
| returns per 100 steps | 22.3 | 42.2 | 23.8 | 49.8 | 16.2 | 31.7 |
| reconnections per 100 steps | 10.2 | 13.0 | 15.0 | 30.6 | 6.2 | 13.6 |
| share of moves between documents | 0.18 | 0.12 | 0.34 | 0.31 | 0.26 | 0.27 |

### Over the life, in tenths of 1,000 steps

Share of returns where the reading changed:

| tenth | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| sample · wanting | 0.44 | 0.65 | 0.73 | 0.75 | 0.75 | 0.76 | 0.74 | 0.76 | 0.77 | 0.75 |
| sample · random | 0.35 | 0.35 | 0.38 | 0.38 | 0.39 | 0.40 | 0.41 | 0.42 | 0.42 | 0.44 |
| references · wanting | 0.41 | 0.65 | 0.70 | 0.72 | 0.73 | 0.73 | 0.72 | 0.76 | 0.76 | 0.76 |
| references · random | 0.38 | 0.49 | 0.55 | 0.55 | 0.55 | 0.60 | 0.60 | 0.62 | 0.63 | 0.64 |
| literature · wanting | 0.36 | 0.47 | 0.64 | 0.70 | 0.69 | 0.69 | 0.71 | 0.73 | 0.73 | 0.72 |
| literature · random | 0.35 | 0.39 | 0.42 | 0.45 | 0.52 | 0.53 | 0.58 | 0.58 | 0.60 | 0.62 |

Share of moments it moves:

| tenth | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| sample · wanting | 0.25 | 0.23 | 0.24 | 0.22 | 0.23 | 0.21 | 0.23 | 0.22 | 0.22 | 0.22 |
| references · wanting | 0.36 | 0.33 | 0.34 | 0.31 | 0.30 | 0.29 | 0.28 | 0.31 | 0.29 | 0.29 |
| literature · wanting | 0.37 | 0.40 | 0.36 | 0.32 | 0.37 | 0.37 | 0.37 | 0.37 | 0.36 | 0.37 |

The random walker's moving share stays flat in every corpus (0.42–0.44 on the sample, 0.56–0.61 on the notes, 0.59–0.64 on the novel).

After the first tenth (about 120 new patterns), each tenth adds about 55–80 new patterns for wanting and 50–55 for
random. This holds in every corpus, so the inner world keeps changing for the whole life.

## Level 2: structural findings

1. **The memory problem is solved without breaking the rhythm.** New patterns form all through 10,000 steps.
   Memory stays at its cap of 100 through merging and forgetting. Rest, movement and sleep stay steady, with no
   spiral and no checking out, in all three corpora.
2. **The difference in "changed returns" holds on a text that has nothing to do with Olvasó.** For wanting it is
   0.66–0.71 in every corpus, against 0.39–0.57 for the control, with small spread across 8 seeds. Wanting reaches
   about 0.70 within 2,000–4,000 steps and holds it. The control creeps up and has not caught up after 10,000 steps.
   On the novel it takes wanting longer to get there (tenth 3–4 rather than 2–3). That fits a bigger world.
3. **Wanting's inner world is richer.** It forms 11–22% more patterns than the random walker in every corpus, while
   moving about half as much.
4. **Wanting pauses about twice as often** as the control on the two larger corpora (7.3–7.8 against 3.8–4.3 per
   100 steps). It walks more tree-like paths, with fewer loops and fewer reconnections.
5. **Crossing between documents is a property of the world, not of wanting.** Both walkers make the same share of
   moves between documents in every corpus, except the tiny sample.
6. **In big worlds both walkers return more as life goes on**, and wanting covers less than the control. On the
   novel, wanting's returns rise from 12 to 20 per 100 steps while it still makes first visits at a steady rate.

## Level 3: hypotheses about meaning (not shown)

- In the first report, hypothesis 1 said returns are rereading rather than looping. It is now much stronger: the
  effect survives 10,000 steps, 8 seeds, a growing memory and a corpus unrelated to Olvasó. Finer distinctions make
  changed returns more likely for both walkers, and the control has the same finer memory.
- **Wanting may be learning where returning pays.** It reaches its level of changed returns early and holds it.
  The control approaches that level only slowly, by going everywhere. One reading is that wanting learns which
  returns change it. The path log cannot show what it learned, only that its returns are selected.
- **Moving less while forming more patterns** points to inner movement standing in for outer movement. This is
  Attila's distinction between moving in the text and moving inside.

## Limits

- The novel and the poem differ from the notes in form: Egri csillagok has many short dialogue paragraphs. Olvasó
  saw only 7% of it in 10,000 steps, so the findings describe a life in one region of the book, not a reading of it.
- The merge and forget settings (merge distance 0.6, 4 per night, forget below 3 meetings after 600 moments) are a
  first choice, not tuned. The cap of 100 is arbitrary.
- The "reading changed" test compares pattern names. A merge can rename a pattern between two visits, which counts
  as "changed". Merges are rare per visit, but this slightly favours "changed" for both walkers alike.
