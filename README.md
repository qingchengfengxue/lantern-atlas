# Lantern Atlas — The Hollow Tide Survey

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/qingchengfengxue/lantern-atlas/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/qingchengfengxue/lantern-atlas/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

An original 2D space-exploration game that runs from static files with no network request.
You fly the survey ship **Nightjar**, spend wick on folds or daylight on drifts, sweep the
lantern over worlds and signals, land a rover, and bring a chart and three relics home.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

- `WASD` thrust and steer; the ship keeps its momentum, so braking matters.
- `Shift` fold-burn (6 wick, short cooldown); click the map to set a drift course.
- `Space` hold to sweep the lantern; a full sweep charts a world or solves a site.
- `E` land near a world; `F` collect a sample when close to a named site.
- `T` refit bay with nine upgrades; `M` mute; `P` pause.
- On the surface: `A/D` drive, `Space` sweep, `E` sample, `F` return to ship.

## What is in the chart

- 12 named worlds in three sectors (Ember Shelf, Glass Veil, Quiet Reach), 36 named sites.
- 8 anomalies with distinct effects: ion squalls drain wick, signal blooms reveal data.
- A Meridian Gate route, a 9-day tide clock, resource economy (wick, glow, samples, hull, relics).
- 9 refits, 6 guild contracts, 12 feats and a discovery log that records what was found.
- Deterministic shot states in `game/src/shots.js` produce the four real browser screenshots.

## Source layout

`src/config.js` holds the catalogue; `src/state.js` builds a run; `src/ship.js` and
`src/surface.js` simulate flight and rover; `src/economy.js` handles discoveries and
contracts; `src/render-space.js` and `src/render-surface.js` draw; `src/hud.js` draws the
instruments; `src/main.js` boots the frame loop.

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the unchanged kit library in `vendor/makefun-game.ts`.
