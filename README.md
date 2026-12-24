# endolexis-MapEL

Reader-centred text-world prototype with a Three.js "context crystal" visualization.
The implementation follows the phase order of
`References/endolexis_olvaso_kozeppontu_rendszerterv.md` and the visualization
requirements of `References/olvaso_kontextustaj_vizualizacios_koncepcio.md`.

<img width="1944" height="968" alt="image" src="https://github.com/user-attachments/assets/5e58bfee-127c-4f9f-b45a-e015a299ca05" />

## What is implemented

| Phase | Status | Main evidence |
| --- | --- | --- |
| 0 – scaffold, types, determinism | done | `src/tests/phase0.test.ts` |
| 1 – TextWorld, Hand, Guard, Resolver | done | `src/tests/phase1.test.ts` |
| 2 – sensor bench and validity gates | done | `src/tests/phase2.test.ts`, `src/sensorbench/index.ts` |
| 3 – controlled discrimination experiment | done | `src/tests/phase3.test.ts`, `src/experiments/discrimination.ts` |
| 4 – Olvasó's body (endolexis port) | done | `src/tests/phase4.test.ts`, `src/body/olvaso.ts` |
| visualization prototype | working | smooth data-driven surface, per-session dimension projection, auto-roam loop, landscape legend |

Current test command result: **50 tests passing** in 5 files.


### Phase 2 – sensor validity

`SensorBench` checks reproducibility, sensitivity, formatting robustness,
discrimination, leave-one-family-out ablation, position/content independence,
redundancy, and label leakage. Corpus-standardized distances and clipping keep a
constant dimension from dominating the distance. The bench is also the place
where the sensor defects found during validation were fixed (version ordering,
paragraph counts, metadata provenance, deterministic anonymous channel IDs).

### Phase 3 – discrimination gate

The controlled set uses **matched surfaces**: every sentence is a word-order
permutation of the same words, preserving first/last words and punctuation.
Surface statistics are therefore identical across samples and only lexical
order differs. Five seeds are evaluated per condition.

Default matched set (5 seeds):

| Rule | AUC |
| --- | --- |
| reader-combined | 0.994 |
| surface-only | 0.500 |
| length-heuristic | 0.500 |
| random | ~0.503 |
| lexical-only | 1.000 |

The Reader gate passes in all reformatting conditions (identical, target,
distractor, both). The diverse sanity set is intentionally **not** used as the
gate: its surface-only baseline reaches 1.000, which shows why that set alone
would not prove content discrimination.

### Phase 4 – a body instead of a goal

Olvasó now has the body of the [endolexis](https://github.com/csikiati/endolexis) engine, ported from
`reference/js/engine.js` to `src/body/olvaso.ts`. Four hidden quantities (charge, steadiness, contact, effort) are
felt only through scrambled channels; it learns patterns over what it senses and feels, and acts to feel better and
to forecast its own feeling well. There is no goal and no forced step: Auto Run only calls `step()`.

The text world moves the hidden quantities: a still world lets charge sink (boredom) and novelty lifts it, too
much novelty or an unanswered reach shakes steadiness, contact follows how many of the current place's neighbours
it has already visited, and every act costs effort. Its acts are the Hands (continue, structural neighbour,
reference link, return, explore) plus rest. After a long rest, or a long day, it sleeps, and the night is read at
waking. The observer's record of the true hidden state per pattern was deliberately not ported (the leak ChatEL
found). The state panel shows the hidden quantities to the observer only.

Paragraphs of different documents that share content words are linked (`TextWorld({ linkDocuments: true })`, on in
the app, off in the controlled experiments), so Olvasó can cross between documents. Sensor normalization is now
calibrated on the whole world at session start; before, it was frozen with no samples and raw values (and an
infinite Honoré statistic) reached the Reader.

Notes: `reports/findings-20261213-related-repos.md`.

### Step 4 – the path as meaning

The observer records Olvasó's walk as a path (`src/observer/path.ts`). It holds state points on two clocks (reading
time, and position in the text), events (return, pause, turn, acceleration, slowing, detour, threshold), relations
(walk, return, reconnection, crossing between documents), topology (loops, branching) and a signature.
It is observer-only. In the app:

- **Események** shows the events on the crystal trail. Rings are returns: violet when it read the place
  differently from the previous time it arrived there, grey when it did not. Halos are pauses: green when it moved inside while standing still. Orange
  sparks are sharp turns, white flashes are thresholds. "Changed" is like for like: this arrival at a place against
  the previous arrival there. The first version compared with the last moment of the previous visit, which for Olvasó
  was usually a rest, and so mostly counted rests. In exports the share is now `changedReturnShare` (it was
  `meaningfulReturnShare`). `npm run digest` recomputes old exports with the new measure.
- The strip under the crystal plots position in the text against reading time, coloured by document. Blue columns
  are sleep.
- **Mag (seed).** Each Start Session begins a new life with a random seed, shown beside the step count and
  stored in the export (`olvaso-utvonal-<steps>-lepes-mag<seed>.json`). To replay a life on the same texts, type its
  seed before Start, or press **Ismét** to fill in the last one. Seed 12345 replays the lives exported before seeds
  existed: the page used to start with that seed every time.
- **Útvonal JSON** downloads the whole path model. A long run makes a big file (40–100 MB). To shrink it:
  `npm run digest -- logs/olvaso-utvonal-43694-lepes.json` writes two files next to it. The first,
  `….digest.md`, is a few-KB readable summary: the signature, documents, the life in ten slices, favourite
  places with their text, the strongest inner patterns, and common event chains. The second,
  `….slim.json`, is the same path in columnar form, about 9× smaller. Options: `--slices N`, `--felt`
  (keeps the felt channels) and `--no-slim`. A 117 MB file takes under 2 s.

**Visszalapoz (look back).** Besides "continue" to the next paragraph, the body can now step back to the
previous one. Without it every walk drifted forward: on a single text both Olvasó and the random control spent
the whole second half of a 40,000-step life in the last tenth of the text (7 seeds). With it, homes spread over
the text. The body now has seven acts, so lives started before this change don't replay with the same seed.

**Choosing the place.** Olvasó chooses the kind of act and then, when the act could lead to several places, the place
too. It remembers what its stays at each place did to how it feels: how much better or worse it left than before it came,
beyond what its mood and the length of the stay bring by themselves. It leans towards places that did it good. It uses
only what it feels, never the hidden quantities. Places it has never been to share one expectation: what first stays
have usually done. "Return" offers the last five different places it was at; before, it always led to
the last-but-one newly discovered place. Lives started before this change don't replay with the same seed. The
predictions made before the test, and how they came out: `reports/observation-20261224-change.md`. The first version
remembered how arriving felt, which was mostly the mood it brought: `reports/observation-20261224-place.md`.

Observation runs compare Olvasó with controls on the same body:
`OBSERVE=1 npx vitest run scripts/observe-runs.test.ts`. The **random walker** draws every act evenly from those
offered. The **rest-matched walker** rests as often as Olvasó did with the same seed and draws only its moves at
random. Olvasó differs from the random walker in two ways at once, it chooses differently and it rests much more, so
a claim about its choices should hold against the rest-matched walker. That control matches how much Olvasó rests, not
when. Three more walkers choose their acts as Olvasó does: **place-chance** leaves the place to chance,
**place-borrowed** remembers every stay with the outcome of another, random stay, and **place-arrival** uses the first
place memory. Report on these two changes: `reports/observation-20261224-controls.md`. Earlier reports:
`reports/observation-20261213-path.md` and `-memory.md`, both with a correction at the top.
With a body, the Hands' 1,000-act session cap is removed. It used to make every act fail silently after step 1,000.

Pattern memory no longer stops at 60. Each night, sleep merges patterns that turned out to be the same and forgets
rare old ones, so new patterns keep forming (cap 100, stable pattern names). Making room while awake was tried and
dropped, because it sent Olvasó into constant rest. See `reports/observation-20261213-memory.md`, which also covers
the 10,000-step runs.

`corpus/hu/` holds a corpus unrelated to Olvasó: Gárdonyi's *Egri csillagok* and Petőfi's *János vitéz*, both
public domain (`CORPORA=literature` in the observation script, about 28,000 passages). Loading a world this size
needed four fixes: linear paragraph linking, indexed links between documents, one-pass calibration over every
passage, and 64-bit passage ids.

In the app, **Szöveg betöltése** loads your own `.txt` or `.md` files. Each file becomes one document, and a book in
the MEK format (`*** PART +++` markers) becomes one document per part. Latin-2 files are detected. Above 3,000
passages the crystal draws only what Olvasó knows, plus an even sample of the rest as dust.

## How to run

```bash
npm install
npx tsc --noEmit
npx vitest run
npm run build
npx vite preview --port 4173
```

Open `http://localhost:4173/`.

## Using the prototype

1. **Sample Docs** loads three short Hungarian documents.
2. **Start Session** perceives the first paragraph and starts the Reader loop.
3. **Step** performs one perceive → choose → Hand → retrieve → feedback cycle.
4. **Auto Run** lets Olvasó roam by itself until the user clicks **Stop**. It chooses every act, rests and sleeps on its own.
5. **Timeline** items are replayable: clicking one restores the text, state
   vector, metrics and projected coordinate from that moment. **Élő nézet**
   returns to the live state.
6. **Places** in the crystal are clickable and open a passage preview.
   This is an Observer-side preview and does **not** change the Reader state.
7. **Kristály** (default) shows the context space as a glass cube seen from outside: every passage is a point
   placed by the three main directions of the world's anonymous vectors (PCA), coloured by document; bright
   points are visited, dim ones are on Olvasó's map, dust is still unknown. Golden lines are links between
   documents, cyan ones the ways it walked, and the fading trail is its journey. The orb turns warmer and pulses
   faster the worse it feels, and dims blue while it sleeps. **Forgás** toggles the slow rotation.
   **Pontok** draws every place as a single point and Olvasó as a small solid sphere (lighter, clearer on big
   worlds). **Grafika ki** stops all drawing, and Olvasó runs in the background many times faster; the Életút and
   Megértés panels keep updating, and **Grafika be** brings the view back. (The landscape views were dropped.)
8. **Report** prints the Observer session report (summary, metrics, leakage
   tests, event timeline) into the log.

## Architecture

- `src/textworld/world.ts` – deterministic documents, versions, passages,
  structural neighbours.
- `src/context/channels.ts` – channel extraction, real sensor weights applied
  before anonymization, frozen normalization for experiments.
- `src/context/collector.ts` – `AnonymousCollector`, `ReaderInput`, observer
  mapping. The Reader receives only anonymous vectors.
- `src/reader/core.ts` – perception, state update, action selection, feedback.
- `src/engine.ts` – orchestration of TextWorld, Reader, Hand, Resolver,
  Retriever, Renderer, Observer traces and panels.
- `src/visualization/terrain.ts` – perspective terrain, orb, fading trail,
  text objects, ray-picked passage preview.
- `src/visualization/panels.ts` – three-panel UI, state panel, timeline replay.
- `src/sensorbench/index.ts`, `src/experiments/discrimination.ts` – phase 2/3
  evidence, not part of the runtime app.

The projection is fixed per session: the six most informative dimensions are ranked by variance with a redundancy penalty. The first four feed the 3D surface (X, Z, height, and colour value), the fifth drives hue, the sixth drives saturation; all remaining dimensions are flattened out.

Fixed ranges (computed from observed corpus samples, then frozen) map each selected dimension to [-1, 1] (normalize) or [0, 1] (unit). The projection scales and labels are shown in the state panel.

## Known limits (deliberate, not hidden)

- The discriminator uses **cosine similarity of anonymized sensor vectors**, not
  a fully learned Reader state or a language model.
- The prototype does **not** claim navigation or reading comprehension. Phase 3
  only supports the weaker claim that the anonymized content channel separates
  matched-surface samples above chance.
- `surface-form` is down-weighted to 0.25 because surface statistics can
  separate documents without any content discrimination.
- Reader-side state in the controlled experiment is one-shot perception with a
  fresh `ReaderCore`; learning, memory and action selection are disabled there
  so the comparison is not confounded by session history.
- Sample documents and the report generator are synthetic/prototype material.
- The visualization is a visual metaphor, not a bijective 2D embedding of the
  full state space. Some panels show only the first 16 of 96 state dimensions,
  and the state panel labels this explicitly.
- The landscape surface is data-driven: height/colour come from the six most
  informative anonymized dimensions (ranked by variance with redundancy penalty),
  interpolated with Gaussian kernels for smooth transitions; no procedural noise
  is used.
- The body's couplings to the text world (how novelty, links and acts move the
  hidden quantities) are a first design, tuned on the three sample documents.
  New patterns form slowly, as in ChatEL: early in a life it reads itself as one
  or two patterns. The sample world (30 passages) is small for a long life.
