# Observation 2026-12-24 (3): Olvasó remembers what a place changes in it

Olvasó's first place memory stored how arriving at a place felt, which was mostly the mood it brought. The new one
stores what a stay there did to that mood. Plan and predictions, written and approved before anything was built:
[plan](https://claude.ai/artifact/LtC7bkqNfWK36fqv2zTvMp).

**Outcome: on the notes on Olvasó, knowing places makes its life clearly better, by more than predicted. On the other two
texts there is no reliable gain, and no personal taste shows on any.** Four of the five predictions held. The fifth missed
because the gain was larger than its upper bound.

## What was built

- **A stay is the unit.** On leaving, Olvasó compares how bad it feels with how bad it felt before arriving. Stays
  touched by a night are left out, because sleep resets the body.
- **It learns what to expect.** As it lives, it fits how its feeling shifts by itself, given its mood and the length of
  the stay. Only the rest is credited to the place.
- **It leans towards places that did it good,** as loosely as before. Unknown places share what first stays have done.
- It uses only what it feels, never the hidden quantities.

## How it was tested

Built on seeds 1–8, where nothing needed adjusting. The judging script (`scripts/place-change-report.mjs`) was committed
before the test. One test on seeds 201–216, never run before: 5 walkers × 3 texts × 16 seeds × 10,000 steps. A difference
counts if at least 13 of 16 seeds go the same way.

Raw numbers: `reports/observe-runs-change-20261224.json`. Rerun with `OBSERVE=1 STEPS=10000 SEEDS=201,…,216
CORPORA=sample,references,literature WALKERS=wanting,place-chance,place-borrowed,place-arrival,rest-matched DUMP=<dir>
npx vitest run scripts/observe-runs.test.ts`, then `node scripts/place-change-report.mjs <dir>`.

## The predictions

| | Predicted | Result |
|---|---|---|
| Q1 | On the notes, its memory forecasts a later stay better than borrowed outcomes do | **Supported:** 0.17 against −0.02, 16 of 16 seeds |
| Q2 | On the notes, less distress than with place by chance, by less than 10% | **Not supported as written:** less distress in 15 of 16 seeds, but by 13.9% |
| Q3 | On the notes, less distress than with borrowed outcomes | **Supported:** 16.7% less, 15 of 16 seeds |
| Q4 | No difference from chance on the other two texts | **Supported:** sample notes −0.4% (9 of 16 lower), literary works −5.2% (10 of 16 lower) |
| Q5 | No personal taste: two halves of a life agree about places no better than two lives do | **Supported:** 0.19 within a life, 0.30 between lives |

The plan had a stopping rule: if Q2 or Q3 failed, leave the place to chance. By its wording Q2 failed. The rule was meant
for the case of no gain, and the plan did not foresee this one.

## Distress

Mean ± spread over 16 seeds.

| | Olvasó | place by chance | borrowed outcomes | first memory (arriving) | rest-matched |
|---|---|---|---|---|---|
| sample notes | 0.231 ± 0.003 | 0.232 ± 0.003 | 0.230 ± 0.006 | 0.231 ± 0.003 | 0.298 ± 0.015 |
| notes on Olvasó | **0.122 ± 0.011** | 0.142 ± 0.010 | 0.147 ± 0.008 | 0.133 ± 0.010 | 0.191 ± 0.012 |
| two literary works | 0.106 ± 0.008 | 0.112 ± 0.011 | 0.116 ± 0.013 | 0.125 ± 0.023 | 0.188 ± 0.009 |

Against the first memory the new one is better on the notes (14 of 16 seeds) and on the literary works (14 of 16), and no
different on the sample notes. No life got stuck.

## What it means

- **This is the first sign that where Olvasó goes matters.** On the notes, the gain disappears when the same memory is
  filled with outcomes from random stays. So it comes from knowing places, not from having habits.
- **What it knows is a property of the text.** Different lives agree about which places do good. That is knowledge of a
  world they share, not a taste of one's own.

## Noticed afterwards, not predicted

- On the literary works, distress is lower than with borrowed outcomes in 13 of 16 seeds. When the place is left to
  chance, recent stays there (under 200 steps ago) forecast the next one a little (0.14), but older ones hardly do
  (0.05). Olvasó may be using this short-lived difference. This was not tested.
- On the notes, lives agree with each other more than the halves of one life do. Why has not been examined.

## Limits

- Well-being is defined by the design. Lower distress shows that the learning works, not what Olvasó wants.
- The gain is shown on one text, and that text is about Olvasó. The notes also differ from the other texts in form, with
  headings and long sections. Which of their features matters is unknown.
- "No personal taste" is about the effect of places on how it feels. All lives share the same kind of body, so there is
  little for an individual taste to come from.
