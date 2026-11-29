# makefun-fighting-game

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/RealOverGrow/makefun-fighting-game/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/RealOverGrow/makefun-fighting-game/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

**Ember Clash** — a two-player fighting game that runs offline in a desktop browser from static files. Ember (fire) and Frost (ice) duel on a neon rooftop: health bars, a 60-second timer, best-of-3 rounds, meter that builds as you land hits, and a fireball / ice bolt that costs 50 meter.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` from any static server — no build step, no network requests, no assets outside `game/`.

## Controls (one keyboard, two players)

| | Move | Jump | Block | Jab | Heavy | Bolt (50 meter) |
|---|---|---|---|---|---|---|
| **Ember (P1)** | A / D | W | S | F | G | H |
| **Frost (P2)** | ← / → | ↑ | ↓ | K | L | O |

`Enter` starts and rematches · `R` restarts · `M` mutes.

## How it plays

- Jab is fast with short reach; heavy is slow, long and knocks back.
- Blocking stops damage but still chips 1 HP — don't turtle forever.
- Hits freeze the action for a frame (hitstop), shake the screen and burst sparks.
- A round ends in a K.O. or on time; the first to 2 rounds takes the match.
- Sound is synthesized in code (WebAudio) — there are no audio files.

## Files

- `game/index.html` — the page and canvas
- `game/src/main.js` — match flow: title, rounds, timer, K.O., rematch
- `game/src/fighter.js` — fighter states, moves and projectiles
- `game/src/config.js` — arena, moves and the two fighters
- `game/src/render.js` — rooftop arena, fighters, health and meter bars
- `game/src/input.js` — one keyboard, two players
- `game/src/audio.js` — synthesized hits, blocks and jingles
- `game/src/effects.js` — sparks, shake and hitstop
- `game/src/shots.js` — deterministic `?shot=` poses for the screenshots
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes `dossier.json`

---

<sub>Entered on [make.fun](https://make.fun/?ref=eter&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
