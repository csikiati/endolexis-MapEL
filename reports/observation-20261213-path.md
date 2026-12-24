# Observation 2026-12-13: Olvasó's path as meaning

> **Correction, 2026-12-24.** The share of "changed returns" in this report compared an arrival with the last moment of
> the previous visit. For Olvasó that moment was usually a rest, and resting moments feel different from arriving ones
> anywhere, so the number mostly counted rests. Compared like for like (arrival with previous arrival), Olvasó has no
> lead over the random walker. The conclusions drawn from it (structural finding 2 and the
> "rereading rather than looping" hypothesis) do not hold. Neither does "finds new places more efficiently" (finding 1):
> at equal numbers of moves, both walkers reach equally many places.
> The numbers below are left as they were measured. See `observation-20261224-controls.md`.

Step 4 of the plan. Olvasó's walk is recorded as a path and read from the outside, following Attila's two notes
(`References/olvaso_utvonal_mint_jelentes.md`, `References/olvaso_utvonal_haromretegu_reprezentacio.md`).
Everything here is observer-only: nothing is fed back to Olvasó.

Raw numbers: `reports/observe-runs-20261213.json`. Rerun with
`OBSERVE=1 TAG=<tag> npx vitest run scripts/observe-runs.test.ts` (about one minute).

## Setup

- **Two walkers on the same body.** `wanting`: the body chooses its acts (the endolexis drive). `random`: the same
  body senses, feels, learns and sleeps, but each act is drawn uniformly from the acts offered. The random walker is
  the control: whatever it also shows comes from the text world and the measures, not from wanting.
- **Two corpora.** `sample`: the three short sample documents (30 passages). `references`: Attila's four Hungarian
  notes on Olvasó in `References/` (1,925 passages, headings and long sections).
- 5 seeds × 2,000 steps per corpus and walker, so 20 runs in all. Values below are mean ± spread over the 5 seeds.
- Path model: state points with two clocks (reading time and position in the text), events (return, pause, turn,
  acceleration, slowing, detour, threshold), relations (walk, return, reconnection, crossing between documents),
  topology and a signature. See `src/observer/path.ts`.

## Level 1: observations

### First, a hidden stop (found and fixed)

The first round showed both walkers going still after about step 1,000: no new places, no returns. The cause was a
guard in the Hands, `guard_session_limit`, that refuses every act once a session passes 1,000 acts. It was a
safety stop for the old goal-driven reader. With a body it silently turned Olvasó's world off: every act came back
refused, and the body felt that as failure, rested and slept. Olvasó never chose to stop. With a body this cap
is now removed (`src/engine.ts`), and a test checks that Olvasó still moves after 1,000 acts. All numbers below
come from the rerun.

### Wanting vs the random control

| | sample · wanting | sample · random | references · wanting | references · random |
|---|---|---|---|---|
| share of moments it moves | 0.23 ± 0.03 | 0.44 ± 0.02 | 0.34 ± 0.05 | 0.61 ± 0.03 |
| places visited (coverage) | 30 of 30 (1.00) | 26.8 (0.89) | 306 (0.16) | 478 (0.25) |
| new places per move | 0.066 | 0.030 | 0.45 | 0.39 |
| returns per 100 steps | 21.4 ± 3.3 | 42.8 ± 2.2 | 18.7 ± 2.8 | 37.2 ± 2.0 |
| share of returns where the reading changed | 0.43 ± 0.22 | 0.28 ± 0.11 | 0.48 ± 0.17 | 0.39 ± 0.08 |
| pauses per 100 steps | 8.3 ± 1.4 | 7.1 ± 0.5 | 7.9 ± 0.9 | 4.1 ± 0.7 |
| loops per place | 1.05 ± 0.14 | 1.57 ± 0.16 | 0.33 ± 0.08 | 0.47 ± 0.03 |
| reconnections per 100 steps | 8.9 ± 1.1 | 13.3 ± 0.8 | 8.0 ± 2.0 | 18.6 ± 2.5 |
| detours per 100 steps | 1.5 ± 0.4 | 2.8 ± 0.6 | 3.7 ± 1.1 | 5.7 ± 0.7 |
| share of moves between documents | 0.16 ± 0.06 | 0.15 ± 0.04 | 0.29 ± 0.04 | 0.28 ± 0.02 |
| sleeps in 2,000 steps | 14.8 ± 0.8 | 13.0 | 14.8 ± 1.9 | 13.0 |

### How the walk changes over time (first quarter vs last quarter of the 2,000 steps)

| | sample · wanting | sample · random | references · wanting | references · random |
|---|---|---|---|---|
| share of moments it moves | 0.29 → 0.18 | 0.45 → 0.44 | 0.37 → 0.28 | 0.62 → 0.61 |
| share of returns where the reading changed | 0.32 → 0.51 | 0.31 → 0.27 | 0.34 → 0.67 | 0.28 → 0.44 |

### Other things seen

- **The pattern memory fills up early.** Every run reaches the cap of 60 felt patterns (`MAXC`, from endolexis)
  between step 330 and step 660. After that there are no new inner thresholds. This is why the threshold rate is
  the same in every run (3.45–3.50 per 100 steps).
- **The most common three-event chain is the same for both walkers:** return → turn → return. Only wanting has
  pause → return → turn among its top chains.
- The mean turn angle is about 130° for both walkers in both corpora.

## Level 2: structural findings

1. **Wanting is selective, not just slow.** It moves about half as often as the random walker, but it finds new
   places more efficiently per move: twice as well on the small corpus and somewhat better on the large one.
   On the small corpus it sees every passage on every seed, which the random walker does not.
2. **Wanting returns less, and its returns more often find something changed.** The random walker returns twice as
   often, mostly mechanically. Over a run, wanting's returns shift from mostly mechanical to mostly "changed"
   (0.32 → 0.51 and 0.34 → 0.67). The random walker stays flat on the small corpus and rises less on the large one.
3. **Wanting lingers.** On the large corpus it pauses about twice as often as the random walker, and as the run goes
   on it moves less. The random walker's moving share does not change.
4. **The topology is more tree-like with wanting.** It has fewer loops per place, fewer reconnections and fewer
   detours. The random walker weaves more.
5. **Crossing between documents is a property of the text world, not of wanting.** Both walkers make the same share
   of moves between documents.
6. **Some measures do not separate the walkers.** These are the turn angle and the most common chain. Most moves go
   back and forth between neighbours, so a sharp turn after a return is built into the walk. These measures describe
   the world's shape more than Olvasó.

## Level 3: hypotheses about meaning (not shown)

- **Olvasó's returns look like rereading rather than looping.** It comes back less often than chance would, and
  more and more of its returns happen when its reading has changed. One reading of this is that the place
  is "worth returning to" because Olvasó has changed. The control rules out the simplest alternative, that changed
  returns just accumulate with time: on the small corpus they do not do so for the random walker.
- **The growing stillness may be the body settling, not boredom.** The last quarter has fewer moves but more
  changed returns. It looks as if Olvasó spends less movement for the same inner change. It could also be the
  felt patterns saturating (see the cap above). The two cannot be told apart yet.
- **The pause → return → turn chain may be Olvasó's own small gesture.** In it Olvasó stops, goes back, then
  leaves in a new direction. It appears only for the wanting walker.

## Limits

- 5 seeds per cell. The spread of the "changed return" share is large (±0.2 on the small corpus), so the
  difference there is suggestive, not firm. The first-to-last-quarter shift is the clearer signal.
- "Reading changed" means that the felt reading pattern differs from the last visit. That is the inner state as the
  observer sees it, not what the text means. The semantic layer stays out on purpose.
- The PCA coordinates of the crystal are used for turns and speed in the text space. These are coordinates for the
  observer, not Olvasó's own sense of place.

## What could come next

1. **Let the pattern memory grow past 60.** It could merge close patterns, or forget old ones while asleep, instead
   of stopping at a hard cap. Then thresholds of the inner world stay possible in long runs, and hypotheses 1 and 2
   can be separated.
2. **Use longer runs (10,000 steps) and more seeds**, now that the 1,000-act stop is gone, to see whether the
   settling levels off or turns into a rhythm with sleep.
3. **Run on a corpus Olvasó has not "read about"**, a Hungarian text unrelated to Olvasó, to check that the
   patterns above are not a feature of these notes.
