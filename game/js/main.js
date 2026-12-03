/* Tideholm — main.js
 * Boot, input, and the frame loop. Orchestrates the systems (clock, tide,
 * needs, production) and the renderers (map, colonists, top bar, sidebar,
 * banner). Screenshot shots (?shot=1..4) pick the initial state so each
 * of the four screenshots is a real render of this same game. */
'use strict';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

/* ---------- screenshot shots: one game, four honest renders ---------- */
function applyShotPreset() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot') || '1';
  if (shot === '2') {
    // Construction: the Workshop frame goes up, Laras on site.
    state.selectedBuild = 'Workshop';
    state.clockMin = 10 * 60 + 5;
    state.construction = { kind: 'Workshop', progress: 0.6 };
    addLog('Day 5 — Laras raises the Workshop frame (60% built)');
    addLog('Day 5 — Ratna delivers 8 Planks to the site');
  } else if (shot === '3') {
    // Stockpile: winter is close, the pantry is the story.
    state.selectedBuild = 'Bakery';
    state.clockMin = 17 * 60 + 30;
    state.resources.food = 312;
    state.resources.bread = 34;
    state.resources.flour = 41;
    addLog('Day 5 — Wulan baked 12 loaves for the winter store');
    addLog('Day 5 — Stockpile check: 312 Food, 34 Bread, 41 Flour');
  } else if (shot === '4') {
    // Golden hour, high tide: the fishery pauses, the shore floods.
    state.selectedBuild = 'Fishery';
    state.clockMin = 15 * 60;
    state.evening = true;
    addLog('Day 5 — High tide floods the shore flats');
    addLog('Day 5 — Agus mends nets while the fishery waits');
  }
}

/* ---------- simulation step ---------- */
let lastTickAt = 0;
function simTick(now) {
  if (state.speed === 0) return;
  if (now - lastTickAt < (state.speed === 2 ? 250 : 500)) return;
  lastTickAt = now;
  advanceClock(1);
  updateTide();
  tickNeeds();
  tickProduction(now);
}

/* ---------- input: speed, build menu, map orders ---------- */
canvas.addEventListener('click', (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * (W / r.width);
  const y = (e.clientY - r.top) * (H / r.height);
  // Speed buttons.
  for (let i = 0; i < 3; i++) {
    if (x >= 1150 + i * 34 && x <= 1178 + i * 34 && y >= 38 && y <= 60) {
      state.speed = i;
      addLog('Time ' + (i === 0 ? 'paused' : i === 1 ? 'normal speed' : 'fast-forward') + ' — Day ' + state.day);
      return;
    }
  }
  // Build menu cards.
  const item = menuItemAt(x, y);
  if (item) { selectBuild(item.name); return; }
  // Map click: on the ghost preview = place the building; elsewhere = order.
  if (x < MAP.w && y > TOPBAR) {
    if (x >= GHOST.x && x <= GHOST.x + GHOST.w && y >= GHOST.y && y <= GHOST.y + GHOST.h) {
      placeBuilding(state.selectedBuild, x, y);
    } else {
      addLog('Order given at (' + Math.round(x) + ',' + Math.round(y) + ') — Laras walks over — Day ' + state.day);
    }
  }
});
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space') { state.speed = state.speed === 0 ? 1 : 0; e.preventDefault(); }
});

/* ---------- frame loop ---------- */
function frame(now) {
  simTick(now);
  ctx.clearRect(0, 0, W, H);
  drawSeaAndIsland(now);
  for (const f of FARMS) drawFarm(f);
  for (const tr of TREES) drawTree(tr);
  for (const b of BUILDINGS) drawBuilding(b, now);
  drawGhostPreview();
  drawConstructionSite();
  for (const c of COLONISTS) drawColonist(c, now);
  drawEveningTint();
  drawTopBar();
  drawSidebar();
  drawBannerAndLog();
  requestAnimationFrame(frame);
}

applyShotPreset();
updateTide();
requestAnimationFrame(frame);
