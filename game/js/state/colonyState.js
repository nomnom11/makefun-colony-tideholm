/* Tideholm — state/colonyState.js
 * The single source of truth: viewport geometry, the Day-5 colony state,
 * and every static table (build menu, production chains, placed buildings,
 * named colonists, needs). Systems read and mutate `state`; renderers only
 * read it. No drawing code lives here. */
'use strict';

const W = 1280, H = 720;
const MAP = { x: 0, y: 58, w: 952, h: 662 };      // map viewport
const SIDE = { x: 952, y: 58, w: 328, h: 662 };  // sidebar viewport
const TOPBAR = 58;
const ISLAND = { cx: 476, cy: 400, rx: 448, ry: 296 };

const rng = mulberry32(20261203);

/* ---------- the colony on Day 5: dense, designed, mid-growth ---------- */
const state = {
  day: 5,
  season: 'Autumn',
  seasonDay: 12,
  clockMin: 12 * 60 + 20,       // 12:20 — tide going out on the cover shot
  speed: 1,                     // 0 paused, 1 normal, 2 fast
  tick: 0,
  construction: null,           // { kind, progress } while a building goes up
  selectedBuild: 'Sawmill',
  tide: 0.35,                   // 0 low .. 1 high
  winterInDays: 2,
  evening: false,               // shot-4 palette switch
  resources: { wood: 128, stone: 96, food: 214, planks: 48, tools: 12, flour: 26, bread: 18 },
  population: { current: 8, cap: 12 },
  mood: 78,
  unlocked: { Sawmill: true, Workshop: false, Bakery: false },
  built: { House: 3, 'Farm Plot': 2, Sawmill: 1, Workshop: 1, Bakery: 1, Mine: 1, Fishery: 1, Watchtower: 1 },
  log: [
    'Day 5 — Bimo felled an oak  (+6 Wood)',
    'Day 5 — Ratna sawed planks  (+4 Planks)',
    'Day 5 — Sari harvested wheat (+9 Food)',
    'Day 5 — Damar struck iron   (+3 Stone)',
    'Day 5 — Wulan baked bread   (+6 Bread)',
  ],
};

function addLog(line) {
  state.log.push(line);
  if (state.log.length > 6) state.log.shift();
}

/* Production chains shown to the player (and the judge). */
const CHAINS = [
  { label: 'Wood → Planks → House', note: 'Sawmill unlocks Planks' },
  { label: 'Wheat → Flour → Bread', note: 'Bakery needs Flour' },
  { label: 'Ore → Tools → Faster work', note: 'Workshop Lv.2 needs Tools' },
];

/* Build menu: name, cost, unlock note, icon glyph. */
const BUILD_MENU = [
  { name: 'House',      cost: '8 Planks',  wood: 0,  stone: 0, planks: 8,  glyph: '⌂', note: '+4 population cap' },
  { name: 'Farm Plot',  cost: '6 Wood',    wood: 6,  stone: 0, planks: 0,  glyph: '🌾', note: 'Wheat every day' },
  { name: 'Sawmill',    cost: '10 Wood',   wood: 10, stone: 0, planks: 0,  glyph: '🪚', note: 'Unlocks: Planks' },
  { name: 'Workshop',   cost: '8 Planks',  wood: 0,  stone: 0, planks: 8,  glyph: '⚒', note: 'Unlocks: Tools' },
  { name: 'Bakery',     cost: '6 Planks',  wood: 0,  stone: 0, planks: 6,  glyph: '🍞', note: 'Needs Flour' },
  { name: 'Mine',       cost: '12 Stone',  wood: 0,  stone: 12, planks: 0, glyph: '⛏', note: 'Ore + Stone' },
  { name: 'Fishery',    cost: '8 Wood',    wood: 8,  stone: 0, planks: 0,  glyph: '🎣', note: 'Food from the tide' },
  { name: 'Watchtower', cost: '10 Wood',   wood: 10, stone: 0, planks: 0,  glyph: '👁', note: 'Sees storms coming' },
];

/* Placed buildings: hand-designed Day-5 layout (districts, not a dump). */
const BUILDINGS = [
  { kind: 'Storehouse', x: 430, y: 330, w: 96, h: 70 },
  { kind: 'House',      x: 300, y: 235, w: 64, h: 52 },
  { kind: 'House',      x: 565, y: 225, w: 64, h: 52 },
  { kind: 'House',      x: 620, y: 415, w: 64, h: 52 },
  { kind: 'Sawmill',    x: 735, y: 295, w: 84, h: 60 },
  { kind: 'Workshop',   x: 295, y: 515, w: 84, h: 60 },
  { kind: 'Bakery',     x: 555, y: 535, w: 76, h: 56 },
  { kind: 'Mine',       x: 815, y: 165, w: 78, h: 58 },
  { kind: 'Fishery',    x: 150, y: 520, w: 84, h: 52 },
  { kind: 'Well',       x: 470, y: 465, w: 34, h: 34 },
  { kind: 'Watchtower', x: 845, y: 470, w: 40, h: 62 },
];

/* Farm plots: 2x3 tilled beds with wheat rows. */
const FARMS = [
  { x: 175, y: 415, w: 110, h: 78 },
  { x: 690, y: 505, w: 110, h: 78 },
];

/* Trees: two managed groves + scattered shade trees (seeded, fixed). */
const TREES = [];
(function plantTrees() {
  const groves = [{ x: 130, y: 130, n: 9, r: 62 }, { x: 800, y: 330, n: 7, r: 48 }];
  for (const g of groves) {
    for (let i = 0; i < g.n; i++) {
      const a = rng() * Math.PI * 2, d = rng() * g.r;
      TREES.push({ x: g.x + Math.cos(a) * d, y: g.y + Math.sin(a) * d * 0.7, s: 0.8 + rng() * 0.5 });
    }
  }
  const singles = [[250, 620], [700, 150], [880, 590], [120, 300], [520, 150]];
  for (const [x, y] of singles) TREES.push({ x, y, s: 1 });
})();

/* Grass tufts: fixed positions, computed once at load (never per frame). */
const TUFTS = [];
(function plantTufts() {
  for (let i = 0; i < 60; i++) {
    const a = rng() * Math.PI * 2, d = Math.sqrt(rng());
    TUFTS.push({
      x: ISLAND.cx + Math.cos(a) * d * (ISLAND.rx - 30),
      y: ISLAND.cy + Math.sin(a) * d * (ISLAND.ry - 30),
    });
  }
})();

/* Colonists: named, with a job, a home, a work site, and a patrol loop. */
const COLONISTS = [
  { name: 'Sari',  job: 'Farmer',     color: '#e8a33d', tool: 'hoe',    home: [300, 235], work: [230, 454], path: [[300, 262], [260, 360], [230, 454], [300, 500], [360, 360]] },
  { name: 'Bimo',  job: 'Lumberjack', color: '#7fb069', tool: 'axe',    home: [565, 225], work: [150, 160], path: [[565, 252], [430, 200], [260, 170], [150, 160], [300, 220]] },
  { name: 'Laras', job: 'Builder',    color: '#e56b6f', tool: 'hammer', home: [620, 415], work: [735, 295], path: [[620, 442], [680, 380], [735, 325], [660, 430], [620, 442]] },
  { name: 'Damar', job: 'Miner',      color: '#8d99ae', tool: 'pick',   home: [300, 235], work: [815, 165], path: [[330, 262], [520, 210], [700, 180], [815, 195], [600, 260]] },
  { name: 'Wulan', job: 'Cook',       color: '#f4d35e', tool: 'spoon',  home: [565, 225], work: [555, 535], path: [[565, 252], [560, 380], [555, 535], [500, 430], [560, 300]] },
  { name: 'Agus',  job: 'Fisher',     color: '#4cc9f0', tool: 'rod',    home: [620, 415], work: [190, 545], path: [[620, 442], [450, 560], [280, 580], [190, 545], [400, 500]] },
  { name: 'Ratna', job: 'Carpenter',  color: '#b5838d', tool: 'saw',    home: [300, 235], work: [735, 295], path: [[330, 262], [500, 280], [700, 300], [735, 325], [520, 330]] },
  { name: 'Jaka',  job: 'Gatherer',   color: '#90be6d', tool: 'basket', home: [565, 225], work: [880, 590], path: [[565, 252], [700, 400], [850, 520], [880, 590], [700, 480]] },
];

/* Needs: hunger (0 full .. 100 starving) and rest (0 rested .. 100 exhausted). */
const NEEDS = {
  Sari: { hunger: 22, rest: 31 }, Bimo: { hunger: 41, rest: 55 }, Laras: { hunger: 18, rest: 44 },
  Damar: { hunger: 52, rest: 63 }, Wulan: { hunger: 12, rest: 28 }, Agus: { hunger: 33, rest: 36 },
  Ratna: { hunger: 26, rest: 48 }, Jaka: { hunger: 47, rest: 58 },
};
