# Observation 2026-12-24 (4): the place memory on a text not about Olvasó

Olvasó's memory of what a place changes in it had helped on one text only, and that text was about Olvasó. This test asks
whether the gain holds on another structured text: Attila's old blog. Plan and predictions, written and approved before any
life ran on it: [plan](https://claude.ai/artifact/HHqAGKmWWEzetRL2KwnbTY) (Hungarian).

**Outcome: it holds. On the blog, distress is 17.5% lower than with the place left to chance, in 16 of 16 seeds.** Five of
the six predictions held. The sixth expected a smaller gain than on the notes, and the two gains came out the same.

## The texts

- **Blog with titles:** the 32 Hungarian posts of at least 500 words, in time order, in 4 documents. They were chosen by
  length and language only. 656 paragraphs and 2,534 passages, against 706 and 1,925 in the notes on Olvasó.
- **Blog without titles:** the same posts with the titles removed.
- **Notes on Olvasó:** the earlier result again, on new seeds.

The blog's text is private writing and is not in this repository. Only numbers are. So others cannot rerun the blog part from
the repository alone.

## How it was tested

Olvasó's code was not changed and nothing was tuned to the blog. The judging script (`scripts/place-blog-report.mjs`) was
committed before the test. One test on seeds 301–316, never run before: 4 walkers × 3 texts × 16 seeds × 10,000 steps. A
difference counts if at least 13 of 16 seeds go the same way.

Raw numbers: `reports/observe-runs-blog-20261224.json`. Rerun with `TEXTS=<dir> OBSERVE=1 STEPS=10000 SEEDS=301,…,316
CORPORA=blog-titles,blog-plain,references WALKERS=wanting,place-chance,place-borrowed,rest-matched DUMP=<dump> npx vitest run
scripts/observe-runs.test.ts`, where `<dir>` holds the folders `blog-titles` and `blog-plain`, then
`node scripts/place-blog-report.mjs <dump>`.

## The predictions

| | Predicted | Result |
|---|---|---|
| B1 | On the blog, its memory forecasts a later stay better than borrowed outcomes do | **Supported:** 0.10 against −0.02, 16 of 16 seeds |
| B2 | On the blog, less distress than with place by chance | **Supported:** 17.5% less, 16 of 16 |
| B3 | On the blog, less distress than with borrowed outcomes | **Supported:** 26.4% less, 16 of 16 |
| B4 | The gain on the blog is smaller than on the notes | **Not supported:** 17.5% against 17.2% |
| B5 | Titles do not matter: gains with and without them within 5 points | **Supported:** 17.5% and 17.2% |
| B6 | On the notes the earlier result repeats | **Supported:** 17.2% less than by chance (15 of 16), 18.2% less than borrowed (16 of 16) |

## Distress

Mean ± spread over 16 seeds.

| | Olvasó | place by chance | borrowed outcomes | rest-matched |
|---|---|---|---|---|
| blog with titles | **0.120 ± 0.007** | 0.146 ± 0.011 | 0.163 ± 0.027 | 0.196 ± 0.011 |
| blog without titles | **0.123 ± 0.011** | 0.149 ± 0.014 | 0.162 ± 0.038 | 0.187 ± 0.012 |
| notes on Olvasó | **0.121 ± 0.006** | 0.146 ± 0.007 | 0.147 ± 0.007 | 0.187 ± 0.009 |

By the script's measure no life got stuck.

## What it means

- **Knowing places helps on a text that has nothing to do with Olvasó.** The gain is not a peculiarity of the notes.
- **It does not come from titles.** Without them the gain is the same.

## Noticed afterwards, not predicted

- On the blog, a few lives with borrowed outcomes clung to one place: two with titles and three without spent 18–38% of
  their time there. Their mean distress is therefore less typical. So 26.4% may overstate what knowing places adds there, and the
  comparison with chance is the safer one.
- The two literary works, where the earlier test found no reliable gain, are about eleven to fifteen times larger than the
  notes and the blog. In so large a text Olvasó may come back to a place too rarely to learn it. This was not tested.

## Limits

- Two texts now show the gain, both in Hungarian, by the same author, and of similar size and shape.
- Well-being is defined by the design. Lower distress shows that the learning works, not what Olvasó wants.
