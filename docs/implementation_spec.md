# Council Bot ’86 — desktop implementation brief

**Gameplay reference:** [V12](../prototypes/v12.html).

## Purpose and narrative

Council Bot appears sane again, but has taken over the Council. It replaces its traditional paper clue with three mandatory human proficiency tests. Two players cooperate, alternating at the same keyboard. Finish all three games in any order to reveal the hiding location of the physical prize (configured locally). The larger Council Bot story continues after the arcade.

## Shared experience

- First-generation NES-inspired pixel artwork, with enough sprite detail to identify characters and hazards; avoid excessively coarse placeholder rectangles. Consistent arcade typography, limited palettes, crisp integer scaling. Browser-first desktop game, offline-capable, no external runtime dependencies unless explicitly chosen by the maintainer.
- Main menu shows all three unlocked levels, not started / in progress / complete, and completed sub-level count. Completing a sub-level banks progress; exiting or losing never removes completed sub-levels. Persist progress locally; include a deliberate parent reset and test/skip controls that do not appear during normal play. Retries are unlimited. Omit the lives counter from the HUD and turn/status text. Target 15–25 minutes subject to family playtesting.
- Every start from the menu: full-screen Street Fighter-inspired slanted, outlined arcade typography, “Next is Player 1’s turn!” or “Next is Player 2’s turn!”, plus GO. After losing: “You lost!” before the next player's turn. After winning a non-final sub-level: “You won!” before the next player's turn. Freeze gameplay, countdowns and input until GO. Alternate players on attempts and sub-level completions; do not assign entire games by age.
- On completing an entire mini-game: animate a gold trophy engraved “Congratulations sisters!” and offer Return to menu. Bank completion immediately. After all three, unlock a persistent fourth Prize choice. Selecting it replays the ballroom finale: the two tiara-wearing rats waltz, three parakeets fly overhead, the camera pans to the trophy and Butter slowly crawls across it as the parakeets fly back in front of the cup. Reveal the locally configured prize clue at the victory crescendo. No accidental reset of completed progress.
- Original arcade transition themes for start, loss, win and trophy (prototype has short synthesized loops). Three distinct original gameplay songs inspired by Katamari Damacy's playful, syncopated, jazzy pop/funk energy, translated into NES pulse/triangle/noise voices. Selected tracks: Council Challenger for the menu, Ready Stance for the opening GO screen, Last Train to Lettuce for Butter, Pocket Kaiju for Invaders, and Neon Bento for Reactor. Keep the transition jingles, volume and mute controls. Unlock audio on interaction and stop the previous track when changing scenes.

## 1. Butter's Great Escape

Horizontal platforms in a miniature household. Butter the snail must reach lettuce at the top of each course. Collect it on the goal shelf or by touching the leaf while actively sliming. Show “Get the lettuce!” on the pre-course GO screen. The hazards are two rats and three parakeets, one blue and two silver. Controls: left/right scoot; up/down initiate slime, directional arrows steer freely; Space retracts into shell (stationary and safe from enemies, but slime countdown continues). While sliming, show Butter from above, facing his direction of travel. Use quiet shell-entry and shell-exit sounds and a single warning when the slime meter starts flashing. Green slime trail transitions to yellow and flashes orange before expiration. Slime expires harmlessly: fall onto first platform below, reset grip, grant brief protection. Holding Down when crossing a platform from above lands and exits slime; latch prevents accidental immediate re-entry while Down remains held. Horizontal entry also permits landing; ascending may pass through platforms. Slime is required for ascent and gaps. Rats can climb vertical center supports linking each platform to the nearest platform underneath; birds roam in air. Course layouts in V12 are the baseline. The Butter playtest adds two landing shelves on course three and uses pet speeds of 56/58/60 logical px/s. On the final course, pet contact uses an 11-pixel radius. All three courses give eight seconds of slime grip. Press Q while sliming for the same safe drop as slime expiry. No lethal falls. Contact with pet outside shell/grace is loss of current sub-level, then turn screen.

Pets roam independently of Butter’s position and shell state. After spawning or arriving on a platform, a rat wanders for 0.8–1.6 seconds before committing to a randomly chosen connecting support. It walks to the support and climbs to the next platform. Birds choose their own flight directions. Contact while sheltered is safe.

The table records V12 measurements. Retain the layouts and pet counts. Enemy speed and pursuit values are historical comparison points.

| Sub-level | Rats | Birds | Slime limit | Rat speed | Bird speed | Pursuit probability per decision |
|---|---:|---:|---:|---:|---:|---:|
| 1 | 2 | 1 | 7 s | 19 | 18 | 8% |
| 2 | 2 | 2 | 6 s | 26 | 24 | 38% |
| 3 | 2 | 3 | 5 s | 40 | 40 | 52% |

Speed is base logical px/s, randomized by individual movement; rat support-climbing speed is 85% of base. Final level faster but less relentlessly pursuing than V11 (36 → 40; 72% → 52%). Trail warning at 3.5 s remaining, flashes at 2 s. Prototype collision radius 8/10/12 px; spawn grace 2 s, fall landing grace 1.2 s. Revalidate routes and fairness at the shorter final timers, especially with a younger player. Leave openings to emerge and climb even on the final course. Optional adaptive assistance if repeated losses (not yet selected).

## 2. Council Invaders

Move with Left/Right and hold Space for deactivation pulses. Each of three levels has a Sneed wave, a Snood wave and a Snad wave. Bank each cleared wave and show a brief in-field Next Wave cue before continuing into the next formation with the same player and ship position. Bank a completed level immediately and keep the ship responsive through the final alien’s burst and a 0.2-second fade to white before the handoff or trophy. The gold nine-light menorah starts with one lit center candle. At independently randomized intervals of 5–10 seconds of active Invaders play, a pickup descends while more candles can be lit. Shooting or touching the descending flame bubble lights the next pair and adds two firing lanes at their wicks, up to nine. The pickup clock carries across waves and levels. Upgrades last through waves within a level. Losing a ship or finishing level 1 or 2 resets the weapon to its center candle. Each three-wave level starts with two spare ships. Show each spare as a miniature menorah ship. On impact the formation and projectiles freeze briefly, the field turns grey and the menorah flashes. Spending a spare returns the same player directly to the surviving formation. Once both spares are spent, the next hit restarts the current wave with a fresh pair. Cleared waves stay banked and a new wave within a level does not refill spares; clearing the ninth awards the trophy. Levels field 5/7/9 aliens per formation and fire 1/2/2 regular projectiles per volley. Attacks slow after repeated losses.

The clue drawings establish the silhouettes: a tufted Sneed with round eyes and five raised fingers across two hands; a long-headed Snood with a round mouth and three curling arms; and a fuzzy, squat Snad over seven short appendages. Render them in an ink-and-paper palette.

Each wave has a fixed number of controlled Council elders above the formation. The three waves contain 0/0/1 elders on level one, 0/1/2 on level two and 1/2/3 on level three. The elder wanders erratically and flashes a warning before firing three larger, faster bolts. A player pulse frees the elder, who departs safely. Clearing the alien formation completes the wave. The encounter is a Council Bot simulation. The gameplay track is *Pocket Kaiju*.

### Scoring and Go Infinite

One level is three waves. Both players share the score. A regular hit earns 100 points, a candle 150, a top-hatted Snood 200, an Evil Snad 250 and an elder rescue 300. Bonuses appear next to the score. Each award uses the current multiplier, rounded to the nearest point. The multiplier starts at 1×, gains 0.5× on the third wave clear and drops by 0.02× per second of active play down to 1×. Losing a ship resets it to 1×. Clearing a level in under 25 seconds without losing a ship builds the multiplier.

Regular volleys, elder warnings and Evil Snad shots start at randomized times. Wave 8 (level 3, wave 2) introduces one hidden reinforcement. Every seven waves the reserve grows by one. When a regular enemy falls, the column shifts down and a replacement drops from the top until the reserve runs out.

After level 3, the trophy screen offers Go Infinite. Level 4 starts with the campaign score, multiplier and candle upgrades. Mixed formations rotate through chevrons, staggered ranks and alternating columns. Evil Snads first patrol the last wave of level 6. Their ships track the player and flash before firing. Later pilots react faster and lead their shots. Their patrols cross the elders’ flight path. Starting at level 5, some Snoods wear top hats and bow ties. They aim at the ship and fire 34% faster projectiles. Movement speed and shot cadence plateau at level 35.

From level 4 on, Sneeds have a 12% chance to spawn with a violet bubble. This rises by four percentage points per level up to 80%. Evil Snads always have a red bubble. One volley breaks the bubble and earns 50 points. A second volley destroys the enemy. A blue pulse does both in one shot and earns both awards.

In infinite mode each freed elder has a 7% chance to drop a blue flame and a separate, mutually exclusive 7% chance to drop a green shield. Active or falling upgrades suppress duplicates. Shoot or catch either for 150 points. A shield absorbs one hit and protects the ship for another 0.65 seconds, preserving spares, upgrades and the multiplier. A ship loss removes blue fire and candle upgrades.

Players alternate on level clears. Each new level supplies three ships. From the end of level 3 onward, upgrades carry across levels. Losing the last ship ends the run. Retry restores the level 4 starting score and multiplier. Returning to the menu or reloading leaves the campaign trophy intact and discards the infinite run.

## 3. Chromatic Reactor

Mix two crystal lights at every difficulty. Each level rotates through five hue centers. With each stored crystal, move the two inputs farther apart and narrow the scoring wedge for the next shot. A drain eases both. The opening shot uses an 18° gap and ±36° target; the hardest shot uses a 74° gap and ±18° target. Add their RGB channels without clipping and display the resulting hue at the common saturation and brightness. Spin a 120° hue window on a shallow 44° arc. Use the same mapping for the displayed wedge, grading and laser impact. Indicate an off-scale result at the appropriate edge.

Begin each sublevel and retry with one of four crystals filled. A correct mix fills one, a miss drains one, and a miss while already empty loses the sublevel. Four filled crystals bank the sublevel. Continue ordinary guesses with the same player. Draining the last charge keeps play on the Reactor screen. Missing again while empty triggers the loss handoff. Use the win handoff for a clear. Play distinct firing, charge and drain cues. Cycle through five distinct recipes per difficulty, including after losses. Save charge and the next recipe with each result. All fuses are 30 seconds, beginning at GO or the next mix. Permit early firing with Space or the fire button.

## Desktop implementation approach

Use V12 as a playable behavioral reference. Refactor into shared state/menu/turn/trophy/audio layer and independently testable game modules rather than continuing to grow the monolithic prototype. Keep all final art and audio local to the project. Deferred concepts require review before implementation. Avoid redesigning working mechanics without checking with the maintainer.

Acceptance tests: fresh start and win/loss handoff for every game; countdown paused before GO; all mini-games playable in any order; all sub-level progress banked after losses/menu/reload; final trophies and all-complete reveal; Butter safe drops and downward landing, eight-second timers and exact pet counts, no impossible routes; shooter wave retry; Reactor wrapping and rendered wedge/hit-test equivalence, deterministic correct results from inputs, a fresh recipe on retry; audio mute and clean transition. Playtest with both players before locking difficulty. V12 JS syntax and all three slime timeout transitions were smoke-tested in Chromium; full campaign and final difficulty were not exhaustively tested.
