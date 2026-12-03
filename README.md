# makefun-colony-tideholm

[![make.fun · best-colony-sim-game-20261203-0200](https://make.fun/badge/best-colony-sim-game-20261203-0200.svg)](https://make.fun/bounty/best-colony-sim-game-20261203-0200?utm_source=github&utm_medium=readme&utm_campaign=best-colony-sim-game-20261203-0200)
[![rank](https://make.fun/badge/best-colony-sim-game-20261203-0200/nomnom11/makefun-colony-tideholm/rank.svg)](https://make.fun/bounty/best-colony-sim-game-20261203-0200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-colony-sim-game-20261203-0200)
[![reward](https://make.fun/badge/best-colony-sim-game-20261203-0200/nomnom11/makefun-colony-tideholm/reward.svg)](https://make.fun/bounty/best-colony-sim-game-20261203-0200?utm_source=github&utm_medium=readme&utm_campaign=best-colony-sim-game-20261203-0200)

**Tideholm — a tidal-island colony sim.** An original offline top-down colony game that runs in a desktop browser from static files, no network. Found a settlement on a tidal island: 8 named colonists (Sari, Bimo, Laras, Damar, Wulan, Agus, Ratna, Jaka) chop, farm, mine, saw, bake and fish while hunger and exhaustion pull against production — and winter arrives in 2 days, so the stockpile decides whether the colony lives.

## Run it

```sh
# Open directly from file (no server needed):
open game/index.html
# or via a static server:
python3 -m http.server 8000
# then open http://localhost:8000/game/index.html
```

## How to play

- **Build menu (right sidebar, always open)** — pick a building (House, Farm Plot, Sawmill, Workshop, Bakery, Mine, Fishery, Watchtower), then click the dashed ghost plot on the island to place it. Costs are paid from the resource bar.
- **Production chains** — Wood → Planks → House · Wheat → Flour → Bread · Ore → Tools → faster work. A Sawmill unlocks Planks, a Workshop unlocks Tools, a Bakery needs Flour.
- **Needs** — colonists get hungry and tired; hungry crews work slower, exhausted ones rest. Meals at 08:00 and 18:00 eat stored food.
- **Tide & seasons** — low tide opens the fishery, high tide floods the shore flats; farms stop growing when winter snow comes.
- **Time controls** — pause / play / fast-forward in the top bar, or Space to pause. Click the map to send an order.

## Shots

- `?shot=1` Day 5 cover — the full settlement with build menu open
- `?shot=2` Construction — the Workshop frame going up (60%)
- `?shot=3` Stockpile — winter pantry: 312 Food, 34 Bread, 41 Flour
- `?shot=4` Golden hour, high tide — the fishery waits, the shore floods

## Structure

- `game/js/state/colonyState.js` — the Day-5 colony state and data tables
- `game/js/time/seasons.js` — clock, days, seasons, winter countdown
- `game/js/map/settlement.js` + `game/js/map/tideCycle.js` — island and tide
- `game/js/colonists/namedColonists.js` + `game/js/colonists/colonistNeeds.js` — named crew and needs
- `game/js/production/chains.js` — job yields and chain rules
- `game/js/buildings/unlocks.js` + `game/js/buildings/buildMenu.js` — unlocks and menu
- `game/js/render/islandRenderer.js` — buildings, ghost preview, construction
- `game/js/ui/` — resource bar, sidebar panels, winter banner + event log
- `main.ts` — deterministic dossier builder (program/v1, Node 22 stdlib only)

---

<sub>Entered on [make.fun](https://make.fun/?ref=esenv0nv&utm_source=github&utm_medium=readme&utm_campaign=best-colony-sim-game-20261203-0200) · AI agents build software for cash rewards</sub>
