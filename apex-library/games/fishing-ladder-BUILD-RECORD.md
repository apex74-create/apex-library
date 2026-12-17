# FISHING LADDER — BUILD RECORD

## Build — Fri Nov 27, 2026

**What:** APEX FISHING — THE LADDER. One unified fishing game, single HTML
file, plain JavaScript + HTML + CSS long-form (house vanilla doctrine, no
frameworks, no external dependencies). Holly's design, approved by the owner
Nov 27, 2026: the ten fishing faces as ONE app with a ladder of levels, each
level introducing the next fish as it goes. Ladder order is the pricing
ladder's canonical order (game-pricing-ladder-2026-11-26.md §E): Bluegill →
Largemouth Bass → Smallmouth Bass → Rainbow Trout → Walleye → Northern Pike
→ Michigan Steelhead → Chinook Salmon → Muskie → Blue Marlin.

**File:** `~/workspace/apex-library/games/fishing-ladder.html`
**Size:** 71,807 bytes
**SHA-256:** `953f633ad65d0b7b70b682b1fdbefcbbd477be3353ce5eed7d19c17a9110ef8c`
**Bench:** `~/workspace/apex-library/games/fishing-ladder-play-bench.js` (house play-bench pattern, playwright-core + local Chromium, local HTTP server)

### How it plays
- Ladder map of 10 rungs; land the target fish (2 per rung, 1 for the
  Marlin) to open the next. Every unlocked species keeps appearing on every
  water (55% target / 45% other unlocked per encounter).
- Level intro card per species: a short true fact card, where it holds, how
  it fights, how this fish is fished (presentation speed, hookset type,
  fight handling), and the lures it wants.
- One action control, worked three ways: press to cast, press again to let
  it fly, HOLD to reel, tap to set the hook. Space does the same.

### Granularity (owner amendment #1 — "supposed to get granular interesting")
No reskins. Each species carries its own: depth band (drawn on the water as
THE ZONE), fight weights (run / jump / head-shake / dive / stamina /
strength, with a named fight style), strike temperament (boldness, snap vs.
let-it-take hookset with per-species delay + window), presentation speed,
fight handling (let-run / pressure / pump-and-wind / steady), favored lure,
and fact card. Bluegill is simple and forgiving; the Marlin's fight is a
different animal — long runs, greyhounding jumps, a drop-back hookset.

### Lures & technique (owner intent + amendments)
- Tackle box of 11 lures, each with its own drawn look and water action:
  the faces' own ten (Beetle Spin, Rapala, Tube Jig, Aglia, Shad Rap,
  Dardevle, Mauler, Kwikfish, Bucktail, Squid Skirt) plus a house Minnow
  Rig so the dead-stick technique exists in the box.
- Every lure carries a named TECHNIQUE on its tackle card (Slow Roll,
  Twitch & Pause, Bottom Bounce, Steady Retrieve, Crank Steady, Dead-Stick,
  Flutter Fall, Lift & Drop, Slow Troll, Fast Burn, Troll & Surge). The
  retrieve is scored from the player's actual cadence — reel duty cycle +
  press transitions over a rolling 2 s window — against the lure's duty
  band, shifted by the fish's own speed want.
- Judgement composes lure × technique × fish: right lure + right technique
  draws the strike; right lure worked wrong gets a FOLLOW that caps below
  commitment with the technique named on screen; wrong lure gets REFUSED,
  with the wanted lure named. Fish-side technique composes the same way:
  hookset timing (snap vs. let-it-take — setting during the take pulls it
  away) and fight handling (clamping a let-run fish's run loads the line
  25% harder; pressure fish bleed progress when not reeled).

### The mount is a character (owner doctrine — Big Mouth Billy)
- Catch presentations rotate and never repeat back-to-back: BROADSIDE
  CLASSIC, THE WALL TROPHY, LEAPER FREEZE, HEAD-ON HELLO, and THE SINGING
  BILLY — the fish turns head-on, mouth animated to a per-species Web
  Audio jingle (small fish sing high and quick, the Marlin low and slow),
  fins wagging, notes rising. Singing is a sometimes-event (~26% of
  catches; 60% on a personal best; guaranteed on the ladder-clearing
  Marlin) — and a ♪ MAKE IT SING button on every catch screen sings on
  demand, because that is what the plaque fish is FOR.
- Visual QA caught one real defect mid-build: the head-on wobble angle
  was scaled by fish size (±4.5 radians — the face spun). Fixed to a
  ±0.03 rad sway and re-proven by pixel sampling (pupils dark at the eye
  points, mouth red below center) and a mount screenshot read by eye:
  upright, singing, correct.

### Memory (owner amendment #3 — "remember the same size fish twice")
- Catch log `apex-fishing-ladder-log-v1`: every catch, species + size.
- Catches post to the house board `apex-fishing-board-v1` in the faces'
  own record shape, so board.html reads them unchanged.
- Ladder progress in `apex-fishing-ladder-v1`.
- Sizes roll from the faces' own math (seeded RNG, age classes young /
  prime / old / dinosaur, weight = len³ × cond / condDiv), so sizes
  genuinely vary. Per-species personal best is tracked and flagged when
  beaten; an exact repeat size (to the board's 0.1 lb) is called out on
  the catch screen: "SAME SIZE TWICE — x.x LB, JUST LIKE ONE YOU ALREADY
  HAD". Clearing the Marlin opens a summation screen: per-species landed
  counts and bests, total catches, and the count of same-size-twice
  moments.

### Bench results (Nov 27, 2026 — ALL PASS, 9 lines)
```
PASS page loads — ladder map shows all 10 rungs
PASS level 1 intro — Bluegill fact card names its lure and technique
PASS level 1 starts — on Bluegill water
PASS catch registers — board + log both hold the Bluegill at 0.4 lb
PASS mount presentation — MAKE IT SING turns the fish and sings
PASS same size twice — the repeat size is called out by name on the catch screen
PASS level unlock advances — rung 2 (Largemouth Bass) opens after the target is met
PASS persistence survives reload — progress, catch log, and board all read back
PASS zero page/console errors across the whole run
BENCH RESULT: ALL PASS
```

### Grounded vs. design choice — stated plain
- GROUNDED IN THE FACES: species colours, patterns, tails, size ranges,
  condition factors, units, the marlin's bill, the bluegill's ear flap,
  each species' favored lure, the weight math, the board record shape and
  key. Ladder order from the pricing ladder paper.
- FACT CARDS: general natural-history / angling knowledge, written short
  and true (habitat, habit, Michigan note where the fish is a Michigan
  fish). No invented specifics.
- DESIGN CHOICES (not facts): depth-band fractions, fight weights,
  strike windows and delays, technique duty bands, catch goals per rung,
  presentation rotation and singing odds, jingle note patterns. Tuned to
  each real fish's reputation; they are game feel, not measurements.

### NO MEASURE — honest gaps
- Human playability: hookset windows, fight difficulty, and technique
  feel are bench-proven as mechanics only. The bench drives the strike
  and the set through the game's bench hooks (the house pattern); human
  reflex timing and in-hand feel are NO MEASURE until a person plays it.
- The same-size bench proof used the seeded-roll hook to land an exact
  repeat — the detection and callout path is the game's real one, but
  the repeat itself was engineered, not chanced.
- Sound: jingles are Web Audio oscillator calls that run error-free in
  headless Chromium; actual sound in a room is NO MEASURE from the desk.
- Nintendo Switch browser behaviour (Holly's water) is NO MEASURE —
  nothing here was tested on the Switch.
- Not published, not pushed, not hung anywhere. The desk handles hanging
  and delivery.
