/* Tideholm — ui/sidebarPanels.js
 * The sidebar, outside the map: the always-open build menu, the
 * production chains, and the named colonists with their needs. Layout is
 * fixed geometry — the menu cards here must match buildings/buildMenu.js. */
'use strict';

function drawSidebar() {
  ctx.fillStyle = '#12262e';
  ctx.fillRect(SIDE.x, SIDE.y, SIDE.w, SIDE.h);
  // Build menu header.
  ctx.fillStyle = '#1d3a47';
  ctx.fillRect(SIDE.x, SIDE.y, SIDE.w, 30);
  text('BUILD MENU  —  click to plan', SIDE.x + 12, SIDE.y + 21, 15, '#ffd60a', '800');
  // Build menu cards.
  for (let i = 0; i < BUILD_MENU.length; i++) {
    const item = BUILD_MENU[i];
    const y = MENU.y0 + i * MENU.step;
    const sel = item.name === state.selectedBuild;
    const affordable = canAfford(item);
    ctx.fillStyle = sel ? '#3a5a2a' : '#1d3a47';
    rr(MENU.x0, y, MENU.w, MENU.h, 6); ctx.fill();
    if (sel) { ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 2; rr(MENU.x0, y, MENU.w, MENU.h, 6); ctx.stroke(); }
    text(item.glyph + '  ' + item.name, MENU.x0 + 10, y + 17, 15, '#ffffff', '700');
    text(item.cost, MENU.x0 + MENU.w - 10, y + 17, 14, affordable ? '#ffd60a' : '#ff9e7a', '800', 'right');
    text(item.note, MENU.x0 + 10, y + 33, 11, '#9fc3d4', '600');
  }
  // Production chains panel.
  const chainsY = SIDE.y + 396;
  ctx.fillStyle = '#1d3a47';
  ctx.fillRect(SIDE.x, chainsY, SIDE.w, 30);
  text('PRODUCTION CHAINS', SIDE.x + 12, chainsY + 21, 14, '#ffd60a', '800');
  let cy = chainsY + 46;
  for (const ch of CHAINS) {
    text(ch.label, SIDE.x + 14, cy, 14, '#ffffff', '700');
    text(ch.note, SIDE.x + 14, cy + 16, 11, '#9fc3d4', '600');
    cy += 32;
  }
  // Colonists panel.
  const colY = SIDE.y + 516;
  ctx.fillStyle = '#1d3a47';
  ctx.fillRect(SIDE.x, colY, SIDE.w, 30);
  text('COLONISTS  —  8 named, at work', SIDE.x + 12, colY + 21, 14, '#ffd60a', '800');
  let ry = colY + 46;
  for (const c of COLONISTS.slice(0, 4)) {
    const n = NEEDS[c.name];
    ctx.fillStyle = c.color;
    ctx.beginPath(); ctx.arc(SIDE.x + 20, ry - 4, 6, 0, Math.PI * 2); ctx.fill();
    text(c.name + ' · ' + c.job, SIDE.x + 32, ry, 13, '#ffffff', '700');
    text('hunger ' + Math.round(n.hunger) + '%', SIDE.x + 200, ry, 11, n.hunger > 45 ? '#ff9e7a' : '#9fc3d4', '600');
    text('rest ' + Math.round(n.rest) + '%', SIDE.x + 280, ry, 11, n.rest > 55 ? '#ff9e7a' : '#9fc3d4', '600');
    ry += 19;
  }
  text('+ 4 more: Wulan, Agus, Ratna, Jaka', SIDE.x + 14, ry + 4, 11, '#9fc3d4', '600');
}
