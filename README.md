# Mara and the Sunken Bell

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/khaliefk/best-point-and-click-game-20261206-2000-r2/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/khaliefk/best-point-and-click-game-20261206-2000-r2/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Bounty: [Make the best point and click game on make.fun](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A point-and-click adventure in the browser. Mara, a lantern-keeper's apprentice, has one rising tide to relight the pier lantern and give the ferry bell back its voice, or the ferry passes in the dark.

## How to play

- Click to walk. Click glowing spots to use them; the cursor names the verb first ("Use Boat Hook on High Shelf Box").
- Click an inventory object to hold it, then click where it belongs. Click it again to put it down.
- Talk to Ranu the ferryman. He tells the whole story, and he remembers what you do, including a lie about his ferry token.
- WASD or arrow keys walk, E uses the nearest hotspot, Tab cycles hotspot focus, Enter activates, 1-9 hold objects or pick dialogue lines, Esc backs out, H asks for a hint, R restarts.
- The tide meter rises in real time and wrong guesses cost tide. Talking holds the tide still, so reading is safe. Light the lantern and fit the clapper, then ring the bell before the meter fills.

## The puzzle chain

Every step follows from the story Ranu tells. The boat hook pulls the high shelf box down for the brass key. The key opens the drawer for a wick and matches. Sailcloth takes the fish past the crab. The fish moves the cat off the oil flask. Ranu's lost ferry token buys his shell key, honestly or after a confession. The shell key opens the barnacle chest at the sunken shrine for the bell clapper. Wick, oil and flame light the lantern. Then the bell can call the ferry home.

Three scenes: the pier at dusk, the boathouse, and the sunken shrine with its mirror pool. The pool and the shrine stone reward a second look.

## Run it

Serve the game folder with any static server, or:

```
node serve.ts
```

Then open the printed localhost address. The entry hand-in program is `main.ts`:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/` plain static files, no build step, no network requests, no libraries. Everything is drawn with canvas paths and sounded with WebAudio oscillators.
- `game/src/` one job per file: `config` (palette and timing), `state` (game state and objective), `scenes` (hotspot geography), `dialogue` (Ranu's branching talk and memory), `inventory` (objects and cursor sentences), `puzzles` (the use table and hint ladder), `audio` (sea, bell, clicks), `characters` (Mara, Ranu, cat, gull), `render` (the three painted scenes), `ui` (tide meter, inventory strip, dialogue panel, title and endings), `input` (mouse and keyboard), `shots` (screenshot staging), `main` (boot and loop).
- `screenshots/` real renders of the game in a headless browser: the pier at the story's hinge, the title, a boathouse puzzle, and the ferry turning.
- `vendor/makefun-game.ts` the make.fun kit library, unchanged.

MIT licensed. See `LICENSE`.
