# Council Bot ’86 · hunt_26_games

[Play the arcade](https://evanshap.github.io/hunt_26_games/) · [Watch the standalone finale](https://evanshap.github.io/hunt_26_games/finale/)

The standalone player includes the full prize reveal. Press Play to start with sound. It runs independently of saved game progress.


Council Bot has taken over the Council. To earn the next clue in a Hanukkah hunt, two players share a keyboard and pass three mandatory human proficiency tests. Pick any test, take turns after wins and losses, and collect three gold trophies.

## Play the arcade

Open [Council Bot ’86](prototypes/butter-playtest.html) directly, or open [the served playtest](http://127.0.0.1:8000/butter-playtest.html) using the server command below. Choose any of the three games. In Invaders, clear a Sneed, Snood and Snad wave in each level. A pulse frees a controlled elder from his wandering pod. In Butter, climb to the lettuce. Pets roam on their own. Hold Space to shelter when one crosses your path. Press Q while sliming to drop onto the nearest platform below. The kitchen has animated pixel sprites and cues for slime, landing and lettuce. The title menu plays *Council Challenger* on load when the browser allows autoplay, or after a click or keypress. Press GO to hear *Last Train to Lettuce* in Butter, *Neon Bento* in Chromatic Reactor, or *Pocket Kaiju* in Council Invaders. Adjust volume or mute from the menu. Audio settings and the next player survive reloads. Switching away pauses active play until Resume. It loads the same local player names, and saves progress separately from V12.

## Play the reference

Open [prototypes/v12.html](prototypes/v12.html) in a desktop browser. V12 uses prototype graphics. Gameplay is silent. Short synthesized jingles play on transition screens when sound is enabled. The first desktop milestone introduces original pixel art, gameplay music and sound effects together in one playable Butter course. For a consistent browser save across sessions, run this from the repository root with Python 3:

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory prototypes
```

Open [the arcade](http://127.0.0.1:8000/v12.html). Return using the same browser and address to resume. Select a test and press **GO!** to begin.

| Test | How to play |
| --- | --- |
| Butter’s Great Escape | Reach the lettuce. Scoot with Left/Right, enter slime with Up/Down, steer with the arrows and hold Space to shelter in your shell. |
| Council Invaders | Move with Left/Right and hold Space to send deactivation pulses. Clear three waves. |
| Chromatic Reactor | Predict the crystal mix. Drag the color arc or use the rotation buttons, then lock your guess before time runs out. |

## Local player names

To personalize turns on your computer, create `prototypes/settings.local.js` alongside the HTML. This optional file is ignored by Git. The first name gets the opening turn. Without the file, the game uses Player 1 and Player 2.

```js
window.huntSettings = { playerNames: ["First player", "Second player"] };
```

Optionally add a `prizeClue` string to the same settings object with your hiding-place clue. After all three games are complete, the Prize menu choice replays the ballroom finale and reveals this text. Reset Progress locks it again. Reload the page after editing. Player labels are independent of saved course progress.

## Proposed architecture

Keep the desktop game static and offline-capable. A single HTML entry point can load plain JavaScript modules from a local server. Use Canvas 2D for sprites and playfields, HTML buttons for menus and turn screens, and Web Audio for original music. Check art and music into the project so play needs no network requests.

One shared controller owns the active scene, player handoff, banked progress in localStorage, and the audio transition. Each of three game modules owns its stage, input and drawing, and reports a win or loss. Keep the current attempt in memory. Save a completed stage immediately. Use a separate save key for the desktop game so comparing builds preserves the reference campaign.

## Development

Start with [the implementation spec](docs/implementation_spec.md), then play the corresponding V12 stage. The desktop arcade has completed family playtesting and a two-player hunt run. For each approved milestone, make the smallest playable change and compare both versions at the same desktop size. Check the feel with a keyboard, including handing it to the next player. The [implementation plan](docs/plan.md) gives each milestone a play check.

Released under the [MIT License](LICENSE).
