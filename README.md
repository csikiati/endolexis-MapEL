# endolexis-MapEL

Reader-centred text-world prototype with a Three.js "context landscape" visualization.
The implementation follows the phase order of
`References/endolexis_olvaso_kozeppontu_rendszerterv.md` and the visualization
requirements of `References/olvaso_kontextustaj_vizualizacios_koncepcio.md`.

<img width="1907" height="1129" alt="image" src="https://github.com/user-attachments/assets/25253859-ad58-4941-ab5f-b712634d6953" />
## What is implemented

| Phase | Status | Main evidence |
| --- | --- | --- |
| 0 – scaffold, types, determinism | done | `src/tests/phase0.test.ts` |
| 1 – TextWorld, Hand, Guard, Resolver | done | `src/tests/phase1.test.ts` |
| 2 – sensor bench and validity gates | done | `src/tests/phase2.test.ts`, `src/sensorbench/index.ts` |
| 3 – controlled discrimination experiment | done | `src/tests/phase3.test.ts`, `src/experiments/discrimination.ts` |
| visualization prototype | working | smooth data-driven surface, per-session dimension projection, auto-roam loop, landscape legend |

Current test command result: **44 tests passing** in 4 files.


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
4. **Auto Run** roams continuously until the user clicks **Stop**; the Reader's own `stop` action is suppressed so only the user's Stop Session ends it.
5. **Timeline** items are replayable: clicking one restores the text, state
   vector, metrics and projected coordinate from that moment. **Élő nézet**
   returns to the live state.
6. **Text objects** on the landscape are clickable and open a passage preview.
   This is an Observer-side preview and does **not** change the Reader state.
7. **Domborzat / Útvonal / Dimenzió** switch the camera view.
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
- Auto Run loops continuously until the user clicks **Stop**; the Reader's own
  `stop` action is suppressed during auto-roam so only the user's Stop Session
  ends the run.
