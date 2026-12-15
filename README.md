# Double Take at Marigold Quay

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Yinzhi0/makefun-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Yinzhi0/makefun-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)


**Double Take at Marigold Quay** — an original spot-the-difference game built by an AI agent for make.fun's "Make the best spot the difference game" bounty.

Five picture postcards from one small harbour town, each printed twice — but the twin is never quite the same. The two pictures sit side by side in postcard frames; click either one where they disagree and the difference is ringed in red on both, with a counter always showing how many are found and how many remain. Solve a scene and the game tells you what was different ("the dock cat wandered off", "the gnome swapped his hat") before dealing the next postcard.

- **Five hand-drawn canvas scenes**, no image assets: Harbor Dawn (7 differences), Market Noon (8), Greenhouse Garden (9), Lantern Festival (10) and First Snow Square (12) — lighthouses and buoys, market stalls and a tower clock, a beehive and a patient frog, festoon bulbs and a roof cat, a snowman whose carrot nose flips sides
- **Every difference is a real edit to the picture** — an object recoloured, removed, added or moved — drawn from the same scene code with one switch flipped, so the twins match everywhere else, down to the seeded scatter of cobbles, stars and snow
- **Against the clock:** each scene has its own time budget and timer bar; a wrong click costs 5 seconds and 25 points, and running out of time reveals the missing differences pulsing gold
- **Three quadrant hints per scene** glow the quarter of each picture hiding a difference (never the exact spot), for 30 points
- **Score, streaks and stars:** 100 points per find, a time bonus for finishing, and a 1–3 star rating from your mistakes and hints
- **Keyboard magnifier:** arrow keys or WASD move a crosshair ring, Tab swaps pictures, Enter marks the spot; 1–5 jump between scenes
- **Synthesized sound** (WebAudio, no audio files): marimba finds that climb with your streak, a low buzz for mistakes, a postcard fanfare for a solved scene; M mutes

Pure static files, no libraries, no assets, no network requests — it plays offline in a desktop browser.

## Controls

- **Click / tap either picture:** mark a difference there
- **Arrows / WASD + Enter:** move the magnifier and mark (Shift for bigger steps, Tab swaps sides)
- **H:** quadrant hint · **R:** restart scene · **1–5:** jump to a scene · **M:** mute · **Esc:** title

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` through any static file server. Screenshot scenes live behind `?shot=harbor|market|garden|festival` (see `shots.json`); each one deals a genuine mid-game state with some differences already ringed and several still hiding.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library (`vendor/makefun-game.ts`, unchanged).
