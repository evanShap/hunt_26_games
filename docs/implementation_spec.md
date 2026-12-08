# Council Bot ’86 — desktop implementation brief

**Gameplay reference:** [V12](../prototypes/v12.html).

## Purpose and narrative

Council Bot appears sane again, but has taken over the Council. It replaces its traditional paper clue with three mandatory human proficiency tests. Two players cooperate, alternating at the same keyboard. Finish all three games in any order to reveal the hiding location of the physical prize (configured locally). The larger Council Bot story continues after the arcade.

## Shared experience

- First-generation NES-inspired pixel artwork, with enough sprite detail to identify characters and hazards; avoid excessively coarse placeholder rectangles. Consistent arcade typography, limited palettes, crisp integer scaling. Browser-first desktop game, offline-capable, no external runtime dependencies unless explicitly chosen by the maintainer.
- Main menu shows all three unlocked levels, not started / in progress / complete, and completed sub-level count. Completing a sub-level banks progress; exiting or losing never removes completed sub-levels. Persist progress locally; include a deliberate parent reset and test/skip controls that do not appear during normal play. Retries are unlimited. Omit the lives counter from the HUD and turn/status text. Target 15–25 minutes subject to family playtesting.
- Every start from the menu: full-screen Street Fighter-inspired slanted, outlined arcade typography, “Next is Player 1’s turn!” or “Next is Player 2’s turn!”, plus GO. After losing: “You lost!” before the next player's turn. After winning a non-final sub-level: “You won!” before the next player's turn. Freeze gameplay, countdowns and input until GO. Alternate players on attempts and sub-level completions; do not assign entire games by age.
- On completing an entire mini-game: animate a gold trophy engraved “Congratulations sisters!” and offer Return to menu. Bank completion immediately. After all three, reveal configurable prize location persistently. No accidental reset of completed progress.
- Original arcade transition themes for start, loss, win and trophy (prototype has short synthesized loops). Three distinct original gameplay songs inspired by Katamari Damacy's playful, syncopated, jazzy pop/funk energy, translated into NES pulse/triangle/noise voices. Selected tracks: Lantern Circuit for the menu, Last Train to Lettuce for Butter, Pocket Kaiju for Invaders, and Neon Bento for Reactor. Keep the transition jingles, volume and mute controls. Unlock audio on interaction and stop the previous track when changing scenes.

## 1. Butter's Great Escape

Horizontal platforms in a miniature household. Butter the snail must reach lettuce at the top of each course. Show “Get the lettuce!” on the pre-course GO screen. The hazards are two rats and three parakeets, one blue and two silver. Controls: left/right scoot; up/down initiate slime, directional arrows steer freely; Space retracts into shell (stationary and safe from enemies, but slime countdown continues). While sliming, show Butter from above, facing his direction of travel. Use quiet shell-entry and shell-exit sounds and a single warning when the slime meter starts flashing. Green slime trail transitions to yellow and flashes orange before expiration. Slime expires harmlessly: fall onto first platform below, reset grip, grant brief protection. Holding Down when crossing a platform from above lands and exits slime; latch prevents accidental immediate re-entry while Down remains held. Horizontal entry also permits landing; ascending may pass through platforms. Slime is required for ascent and gaps. Rats can climb vertical center supports linking each platform to the nearest platform underneath; birds roam in air. Course layouts in V12 are the baseline. The Butter playtest adds two landing shelves on course three and uses pet speeds of 56/61/63 logical px/s. Press Q while sliming for the same safe drop as slime expiry. No lethal falls. Contact with pet outside shell/grace is loss of current sub-level, then turn screen.

Pets roam independently of Butter’s position and shell state. After spawning or arriving on a platform, a rat wanders for 0.8–1.6 seconds before committing to a randomly chosen connecting support. It walks to the support and climbs to the next platform. Birds choose their own flight directions. Contact while sheltered is safe.

The table records V12 measurements. Retain the layouts, pet counts and slime limits. Enemy speed and pursuit values are historical comparison points.

| Sub-level | Rats | Birds | Slime limit | Rat speed | Bird speed | Pursuit probability per decision |
|---|---:|---:|---:|---:|---:|---:|
| 1 | 2 | 1 | 7 s | 19 | 18 | 8% |
| 2 | 2 | 2 | 6 s | 26 | 24 | 38% |
| 3 | 2 | 3 | 5 s | 40 | 40 | 52% |

Speed is base logical px/s, randomized by individual movement; rat support-climbing speed is 85% of base. Final level faster but less relentlessly pursuing than V11 (36 → 40; 72% → 52%). Trail warning at 3.5 s remaining, flashes at 2 s. Prototype collision radius 8/10/12 px; spawn grace 2 s, fall landing grace 1.2 s. Revalidate routes and fairness at the shorter final timers, especially with a younger player. Leave openings to emerge and climb even on the final course. Optional adaptive assistance if repeated losses (not yet selected).

## 2. Council Invaders

Move with Left/Right and hold Space for deactivation pulses. Each of three levels has a Sneed wave, a Snood wave and a Snad wave. Bank each cleared wave and continue directly into the next formation with the same player and ship position. Hand off after a completed level. The gold nine-light menorah fires from its raised shamash. Each three-wave level starts with two spare ships. A hit spends a spare and hands the surviving formation to the next player. Once both spares are spent, the next hit restarts the current wave with a fresh pair. Cleared waves stay banked and a new wave within a level does not refill spares; clearing the ninth awards the trophy. Levels field 5/7/9 aliens per formation and fire 1/2/2 regular projectiles per volley. Attacks slow after repeated losses.

The clue drawings establish the silhouettes: a tufted Sneed with round eyes and five raised fingers across two hands; a long-headed Snood with a round mouth and three curling arms; and a fuzzy, squat Snad over seven short appendages. Render them in an ink-and-paper palette.

Each wave attempt has a 40% chance of a controlled Council elder in a pod above the formation. The elder wanders erratically and flashes a warning before firing three larger, faster bolts. A player pulse frees the elder, who departs safely. Clearing the alien formation completes the wave. The encounter is a Council Bot simulation. The gameplay track is *Pocket Kaiju*.

## 3. Chromatic Reactor

Current design supersedes XOR puzzle. Predict simple additive light mixes with pseudo-random crystal colors, including neighboring shades and three-input combinations, but avoid neutral/ambiguous outcomes. Inputs balanced; no output brightness or saturation controls. Medium saturation (prototype 68%) and high fixed brightness (94%). The output is normalized to a common display saturation/brightness so the only task is hue. For final implementation use additive RGB sums (without per-channel clipping, then extract hue); choose inputs that give clear, intuitive outputs. V12 currently uses circular hue averaging rather than exact RGB addition, a known approximation to resolve on desktop.

- Show inputs, start countdown only after GO. Spin the colors within a stationary shallow arc across bottom, intended to show roughly 40 degrees of the full hue wheel, wrapping smoothly. Fixed wedge target at center, no draggable reticle. Mouse drag or arrow keys/buttons; touch optional. The output laser must strike the corresponding displayed hue. If that hue is off-screen, indicate miss clearly (e.g. an edge arrow) rather than drawing a misleading impact.
- Lock/fire button permits early submission; otherwise countdown auto-fires. Animate lasers into crystals, then output crystal illuminates with resultant color, then laser to the picker. Pass precisely if impact falls within the visible wedge. Use circular angular distance with correct red wrap. Shrink wedge and countdown as stages advance. Same inputs on retry, alternate players; maintain learned information. Infinite attempts. Prototype stage timings 45/38/32/26 seconds, 2/2/3/3 crystals.
- **Known V12 UI mismatch to fix:** the prototype maps all 360 hues into a 140° drawn arc rather than the requested ~40° window; it draws a constant 22° wedge while acceptance thresholds vary. Make the rendered wedge exactly match the hit-test and the visible color window actually expose only a portion of the spectrum; test wrapping, off-screen result, drag sensitivity and timing. These are design requirements, not bugs to copy into production.

## Desktop implementation approach

Use V12 as a playable behavioral reference. Refactor into shared state/menu/turn/trophy/audio layer and independently testable game modules rather than continuing to grow the monolithic prototype. Keep all final art and audio local to the project. Deferred concepts require review before implementation. Avoid redesigning working mechanics without checking with the maintainer.

Acceptance tests: fresh start and win/loss handoff for every game; countdown paused before GO; all mini-games playable in any order; all sub-level progress banked after losses/menu/reload; final trophies and all-complete reveal; Butter safe drops and downward landing, level-specific timers and exact pet counts, no impossible routes; shooter wave retry; Reactor wrapping and rendered wedge/hit-test equivalence, deterministic correct results from inputs, retry without changing crystals; audio mute and clean transition. Playtest with both players before locking difficulty. V12 JS syntax and all three slime timeout transitions were smoke-tested in Chromium; full campaign and final difficulty were not exhaustively tested.
