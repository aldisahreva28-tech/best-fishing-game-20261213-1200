# Lantern Tide

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/aldisahreva28-tech/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/aldisahreva28-tech/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

A quiet fishing game for the [make.fun best fishing game bounty](https://make.fun/bounty/best-fishing-game-20261213-1200).
One lake, three spots, four times of day, nine species — and a Mooncarp that
only rises at night under the Sunken Pier.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). No network, no build step.

- **Hold** mouse or Space to charge the cast, **release** to throw. Aim with
  the mouse: farther water holds bigger fish.
- Watch the bobber. When it dips and **!** appears, click fast to hook.
- **Hold** to reel. When the fish surges, **ease off** — if the tension meter
  fills, the line snaps; give it too much slack and it shakes the hook.
- Keys **1–3** (or the tabs) move between Reedbed Shallows, Lantern Channel
  and the Sunken Pier. Time passes with every cast: dawn, day, dusk, night.
  Species keep their own hours, so where and when you fish matters.
- **L** opens the logbook (species found, personal bests, recent catches).
  **S** opens the tackle shop: sell your creel, then upgrade rod (reel speed
  and cast reach), line (tension it can hold) and bait (bite speed and rare
  fish). Fill the logbook.

## Layout

- `game/index.html` — the page shell; everything loads from `game/`.
- `game/src/world.js` — spots, times of day, species, gear (data).
- `game/src/state.js` — game state, creel, coins, logbook, shop economy.
- `game/src/fishing.js` — casting, the bite, and the fight on the line.
- `game/src/render.js` — drawing the lake, the angler, and the fish.
- `game/src/ui.js` — HUD, catch card, logbook, and shop panels.
- `game/src/audio.js` — synthesized WebAudio sounds, no audio files.
- `game/src/main.js` — boot, input, game loop, screenshot staging (`?shot=`).
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game (dawn cast, the fight, a
  night catch, the shop).

## License

MIT — see `LICENSE`.
