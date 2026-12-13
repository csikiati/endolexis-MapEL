# Findings 2026-12-13: what the other repos give MapEL

Read for step 1 of the plan: give Olvasó a body and an inner drive, so it navigates the text world by itself, then
show its journey in a better view. Repos read: `endolexis`, `ChatEL`, `olvaso-body`.

## Why MapEL's Olvasó does not roam today

- `Engine.runUntilStopped` (`src/engine.ts`) replaces the Reader's choice with a hardcoded
  `continue` (`targetPassageId: null`) on every step. The Reader never chooses; it walks one document in a straight
  line until the Hand cannot resolve "next".
- `readerSatisfaction` is always 0, so `ReaderCore.recordActionOutcome` has no signal to learn from.
- The Reader's own `stop` option exists and nothing makes it costly to choose.

So there is no navigation or learning yet. The 3-4 steps are the end of the straight line, not a choice.

## endolexis: the body we need already exists, and it is small

`csikiati/endolexis`, `src/endolexis/engine.py` (679 lines), with a JavaScript original in `reference/js/engine.js`
(315 lines) that the Python is a bit-exact port of.

- **Four hidden quantities** it never sees: charge, steadiness, contact, effort (`OL.SET` is the rest point).
  They are felt only through 6+ scrambled channels (`A`, `c`), plus one channel for "how bad it feels".
- **Patterns** are online Gaussian clusters over [outside, felt inside] (`learn`, threshold `OL.THR`, cap `MAXC`).
  The pattern it reads itself as is its current reading.
- **Acts come from wanting, not from a goal.** Action values `Q` per pattern, chosen by softmax of the belief.
  Reward = feeling better (`felt` falling) minus a small cost, minus `KAPPA` x how badly it forecast itself.
  Pressure against a threshold decides whether it acts at all.
- **Sleep instead of stopping.** Left without input it falls asleep, the body drifts to rest, a trace is kept and
  read at waking ("the report is written at waking"). A quiet Olvasó sleeps; it does not check out.
- 38 published experiments, with honest negative results. Relevant here: 13 (wanting and the guard: it learns from
  whether the world answered), 14-15 (mirrors: only what follows its acting becomes its own), 9 (housekeeping in
  sleep makes room to learn late), 12 (a vocabulary per processor beats one shared one).

## ChatEL: an Olvasó whose outside is text

`csikiati/ChatEL` uses the endolexis engine with text as the outside world. Lessons that carry over directly:

- **The observer leak** (`reports/findings-20261208-architecture.md`). The engine's `hm` table is the observer's
  record of the true hidden state. Reading it as "self-reading" made results look like perception when they were
  chance. Rule for MapEL: nothing the Reader decides may use observer-side data. MapEL's `AnonymousCollector` already
  follows this for the senses; the body must follow it too.
- **Event clock** (`findings-20261209-innerlife.md`). A pause lived as hundreds of quiet ticks floods the patterns;
  one event per word or passage keeps them meaningful. Threshold 1.8 instead of 2.5 gave enough patterns on text.
  MapEL's step is already an event clock.
- **A drive needs a direction** (`findings-20261212-m5.md`). A coupling learned only from hesitation form learned
  "emotion talk comes with unease" without the sign. A learned drive needs a teacher with a direction, such as a
  felt outcome over a longer stretch.
- Text senses that worked: length, rhythm, repetition, novelty, questions, address, emotional colour.

## olvaso-body: the live loop

`csikiati/olvaso-body` is a body for the physical room (Vosk/Whisper ears, OpenCV eyes, Piper voice), wired as
endolexis processor, hand and guard units, with a site that shows the mind: pressure vs threshold, felt states and
the word that reads each, expectation per hand, what followed each act. Two ideas carry over:

- Ids are never given as numbers; each entry gets a stable random code, so closeness of codes means nothing.
- The site's "mind" panel is a good model for MapEL's state panel.

## What this means for step 2

Port the endolexis engine core (from `reference/js/engine.js`) to TypeScript as Olvasó's body, and keep MapEL's
TextWorld, Hands, Resolver and anonymous senses as its outside. The text world moves the hidden quantities:

| Hidden quantity | Moved by, in the text world (proposal) |
| --- | --- |
| charge | spent by every step and more by far jumps; restored when a new passage fits what it already knows |
| steadiness | shaken by surprise (the passage is far from every pattern); restored by familiar ground |
| contact | rises when a new passage connects to visited ones (the map grows connected); falls in dead ends |
| effort | rises with jump distance and repeated failed Hand requests; falls when resting |

Its acts are MapEL's Hands (continue, structural neighbour, reference link, return, explore), plus rest. `stop`
becomes falling asleep, so Auto Run never needs to override the Reader. Success for step 2: long runs where it picks
its own paths, more than one document visited, sleep and waking, a pattern count that grows, replayable from the
seed, and tests. The observer can show the hidden quantities; the Reader never sees them.
