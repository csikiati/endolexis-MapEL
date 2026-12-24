# Observation 2026-12-24 (2): Olvasó chooses its place

Olvasó now chooses the place as well as the act, by how arriving at each place felt. The predictions were written and
approved before anything was built: [plan and predictions](https://claude.ai/artifact/1AbKKYXBQJdmYHz5fG4qcH).

**Outcome: choosing the place does not make its life better in general, and there is no sign of taste.** Three of the
five predictions held. The two that expected a gain in well-being did not.

> The memory described here was replaced the same day: see `observation-20261224-change.md`. The shuffled walker exists
> only in the code of PR 15.

## What was built

- **Return** offers the last five different places it was at, for every walker.
- **Place memory:** a running average of its felt discomfort on arriving at each place. Only arrivals count, because
  resting there feels different from arriving anywhere. All unknown places share one expectation.
- **The choice** uses the same scale and looseness as the choice of acts. The built-in preference for new places is gone,
  for every walker.
- **Beyond the plan:** the list of what a place offers was cut at 9 entries, which would have dropped returns and
  exploring wherever links are many. It now has room for all of them, for every walker.

## How it was tested

Built on seeds 1–8; nothing needed adjusting. The judging script (`scripts/place-choice-report.mjs`) was committed
before the test. Then one test on seeds 101–108, never run before: 4 walkers × 3 texts × 8 seeds × 10,000 steps. A
prediction is supported if at least 7 of 8 seeds go its way on at least two of the three texts.

Raw numbers: `reports/observe-runs-place-20261224.json`. Rerun with `OBSERVE=1 STEPS=10000
SEEDS=101,102,103,104,105,106,107,108 CORPORA=sample,references,literature
WALKERS=wanting,place-chance,place-shuffled,rest-matched DUMP=<dir> npx vitest run scripts/observe-runs.test.ts`, then
`node scripts/place-choice-report.mjs <dir>`.

## The predictions

| | Predicted | Result |
|---|---|---|
| P1 | Lower distress than with the place left to chance, by less than 10% | **Not supported.** Better on the notes on Olvasó (−9.7%, 7 of 8 seeds), worse on the literary works (+10.5%, 7 of 8) and on the sample notes (+1.6%, 6 of 8) |
| P2 | Lower distress than with shuffled memory | **Not supported.** Better on the literary works (7 of 8), 6 of 8 on the notes on Olvasó, worse on the sample notes (0 of 8) |
| P3 | A stronger home than by chance; the shuffled walker too | **Supported**, both on all three texts |
| P4 | No taste shown: its top ten places carry over between the halves of a life no better than the shuffled walker's | **Supported.** Better in 3, 0 and 0 of 8 seeds |
| P5 | No more changed returns than the shuffled walker | **Supported.** More in 2, 5 and 3 of 8 seeds |

No life got stuck.

## The numbers

Mean ± spread over 8 seeds.

| | Olvasó | place by chance | shuffled memory | rest-matched |
|---|---|---|---|---|
| **sample notes:** distress | 0.232 ± 0.003 | 0.228 ± 0.011 | 0.225 ± 0.005 | 0.293 ± 0.015 |
| share of life at home | 0.17 | 0.11 | 0.31 | 0.12 |
| top ten carried over | 0.65 | 0.75 | 0.71 | 0.83 |
| **notes on Olvasó:** distress | 0.132 ± 0.008 | 0.146 ± 0.010 | 0.174 ± 0.032 | 0.176 ± 0.014 |
| share of life at home | 0.025 | 0.015 | 0.175 | 0.014 |
| top ten carried over | 0.06 | 0.13 | 0.21 | 0.33 |
| **two literary works:** distress | 0.124 ± 0.007 | 0.112 ± 0.014 | 0.174 ± 0.039 | 0.181 ± 0.008 |
| share of life at home | 0.023 | 0.010 | 0.278 | 0.006 |
| top ten carried over | 0.00 | 0.01 | 0.18 | 0.04 |

Against the rest-matched walker Olvasó's distress is still 21–32% lower, on every text and every seed. That comes from
choosing the act: the walker that leaves the place to chance has it too.

## Why it did not help (looked at afterwards, not predicted)

How Olvasó feels on arriving is almost entirely how it felt the moment before: that alone explains 94–97% of the
variation. Adding its memory of the place explains practically nothing more (0.02% or less). The hidden quantities move
slowly, a few percent per step, so one arrival hardly changes them. The memory of a place mostly stores the mood
Olvasó happened to bring there.

This also corrects the plan. It said that how a place felt carries over from one half of a life to the other (0.39 and
0.64) and took that as something to learn from. Most of it was probably mood too, because neighbouring places are
visited in the same stretch of time.

## Limits

- **The shuffled walker is a weaker control than intended.** It judges a place by another place's memory, so
  disappointment there never corrects it, and it clings to places far more than Olvasó. That makes P4 easy to pass.
  Against the walker that leaves the place to chance, Olvasó's top ten do not carry over better either (better in 2, 1
  and 0 of 8 seeds). This comparison was added after the building runs, before the test.
- On the literary works 10,000 steps are too short for places to carry over at all, so P4 says little there.
- "No taste shown" is about this memory. A memory that holds what a place changes could behave differently.
