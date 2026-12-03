/* Tideholm — map/settlement.js
 * The island itself: sea, beach, grass, curved dirt paths between
 * districts, farm plots, and trees. Layout is hand-designed (districts
 * with a purpose), decoration is seeded so it never moves between runs. */
'use strict';

function drawSeaAndIsland(t) {
  // Deep sea with a slow swell.
  const g = ctx.createLinearGradient(0, TOPBAR, 0, H);
  if (state.evening) { g.addColorStop(0, '#3a2a4d'); g.addColorStop(1, '#1d1533'); }
  else { g.addColorStop(0, '#155e75'); g.addColorStop(1, '#0c3a4d'); }
  ctx.fillStyle = g;
  ctx.fillRect(MAP.x, MAP.y, MAP.w, MAP.h);
  // Wave arcs.
  ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    const wy = 120 + i * 120 + Math.sin(t / 900 + i) * 6;
    ctx.moveTo(0, wy);
    for (let x = 0; x <= MAP.w; x += 24) ctx.lineTo(x, wy + Math.sin(x / 60 + t / 700 + i * 2) * 4);
    ctx.stroke();
  }
  // Beach ring (the tide line moves with state.tide).
  const beachRx = ISLAND.rx + 26 - state.tide * 14, beachRy = ISLAND.ry + 20 - state.tide * 10;
  ctx.fillStyle = state.evening ? '#c9a86a' : '#e9d8a6';
  ctx.beginPath(); ctx.ellipse(ISLAND.cx, ISLAND.cy, beachRx, beachRy, 0, 0, Math.PI * 2); ctx.fill();
  // Grass interior.
  ctx.fillStyle = state.evening ? '#4a6b35' : '#6a994e';
  ctx.beginPath(); ctx.ellipse(ISLAND.cx, ISLAND.cy, ISLAND.rx, ISLAND.ry, 0, 0, Math.PI * 2); ctx.fill();
  // Grass tufts (fixed positions, computed once at load).
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  for (const tuft of TUFTS) ctx.fillRect(tuft.x, tuft.y, 5, 2);
  drawPaths();
}

/* Curved dirt paths from the storehouse to each district — one gentle
 * bend per path so the map reads as walked, not drawn with a ruler. */
function drawPaths() {
  const hubs = [[300, 262], [565, 252], [620, 442], [735, 325], [295, 545], [555, 563], [815, 195], [192, 545], [470, 465], [845, 500], [230, 454], [745, 544]];
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (const [x, y] of hubs) {
    const mx = (478 + x) / 2 + 26, my = (368 + y) / 2 - 18;
    ctx.beginPath();
    ctx.moveTo(478, 368);
    ctx.quadraticCurveTo(mx, my, x, y);
    ctx.stroke();
  }
}

function drawFarm(f) {
  ctx.fillStyle = '#7a4a21';
  rr(f.x, f.y, f.w, f.h, 6); ctx.fill();
  ctx.fillStyle = '#5c3a1a';
  for (let r = 0; r < 3; r++) ctx.fillRect(f.x + 6, f.y + 8 + r * 24, f.w - 12, 5);
  // Wheat rows: golden where ripe, green where still growing.
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 9; c++) {
      const x = f.x + 14 + c * 11, y = f.y + 16 + r * 24;
      ctx.strokeStyle = r === 1 ? '#e9c46a' : '#a7c957';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 2, y - 9); ctx.stroke();
    }
  }
  text('WHEAT', f.x + f.w / 2, f.y + f.h - 6, 10, '#f4e9d0', '700', 'center');
}

function drawTree(tr) {
  const s = tr.s;
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(tr.x - 2 * s, tr.y - 2 * s, 4 * s, 8 * s);
  ctx.fillStyle = '#386641';
  ctx.beginPath(); ctx.arc(tr.x, tr.y - 10 * s, 11 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a7c59';
  ctx.beginPath(); ctx.arc(tr.x - 5 * s, tr.y - 14 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
}
