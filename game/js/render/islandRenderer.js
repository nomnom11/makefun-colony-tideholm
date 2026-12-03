/* Tideholm — render/islandRenderer.js
 * Everything drawn on the map: buildings (each kind reads at a glance),
 * the ghost preview of the selected build, and the evening tint for the
 * night shot. One file, one job: turning state into pixels on the island. */
'use strict';

/* Ghost preview of the selected build, on a free plot north of the houses. */
const GHOST = { x: 560, y: 100, w: 84, h: 60 };

function drawGhostPreview() {
  ctx.save();
  ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
  rr(GHOST.x, GHOST.y, GHOST.w, GHOST.h, 6); ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#ffd60a'; rr(GHOST.x, GHOST.y, GHOST.w, GHOST.h, 6); ctx.fill();
  ctx.globalAlpha = 1;
  text('NEW: ' + state.selectedBuild.toUpperCase(), GHOST.x + GHOST.w / 2, GHOST.y - 8, 13, '#ffd60a', '800', 'center');
  text('Click map to place', GHOST.x + GHOST.w / 2, GHOST.y + GHOST.h + 16, 11, '#fff', '600', 'center');
  ctx.restore();
}

function drawBuilding(b, t) {
  const x = b.x, y = b.y, w = b.w, h = b.h;
  ctx.save();
  // Drop shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  rr(x + 3, y + 5, w, h, 6); ctx.fill();
  if (b.kind === 'House') {
    ctx.fillStyle = '#f4e9d0'; rr(x, y + 14, w, h - 14, 4); ctx.fill();
    ctx.fillStyle = '#bc6c25'; ctx.beginPath();
    ctx.moveTo(x - 4, y + 18); ctx.lineTo(x + w / 2, y - 6); ctx.lineTo(x + w + 4, y + 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#283618'; ctx.fillRect(x + w / 2 - 7, y + h - 22, 14, 22);
    ctx.fillStyle = '#ffd60a'; ctx.fillRect(x + 8, y + 24, 10, 10); ctx.fillRect(x + w - 18, y + 24, 10, 10);
    text('HOUSE', x + w / 2, y + h + 13, 10, '#fff', '700', 'center');
  } else if (b.kind === 'Storehouse') {
    ctx.fillStyle = '#dda15e'; rr(x, y + 12, w, h - 12, 5); ctx.fill();
    ctx.fillStyle = '#7f4f24'; ctx.beginPath();
    ctx.moveTo(x - 5, y + 18); ctx.lineTo(x + w / 2, y - 8); ctx.lineTo(x + w + 5, y + 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#283618'; ctx.fillRect(x + w / 2 - 11, y + h - 30, 22, 30);
    text('STOREHOUSE', x + w / 2, y - 12, 12, '#fff', '800', 'center');
  } else if (b.kind === 'Sawmill') {
    ctx.fillStyle = '#b08968'; rr(x, y + 16, w, h - 16, 5); ctx.fill();
    ctx.fillStyle = '#6c584c'; ctx.beginPath();
    ctx.moveTo(x - 4, y + 20); ctx.lineTo(x + w / 2, y - 4); ctx.lineTo(x + w + 4, y + 20); ctx.closePath(); ctx.fill();
    // Saw blade spinning slowly.
    ctx.save(); ctx.translate(x + w - 20, y + h - 14); ctx.rotate(t / 1200);
    ctx.fillStyle = '#e9ecef';
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#adb5bd';
    for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ctx.fillRect(-1, -12, 2, 6); }
    ctx.restore();
    ctx.fillStyle = '#8b5e3c'; ctx.fillRect(x + 8, y + h - 10, 34, 7);
    text('SAWMILL', x + w / 2, y + h + 13, 10, '#fff', '700', 'center');
  } else if (b.kind === 'Workshop') {
    ctx.fillStyle = '#9c6644'; rr(x, y + 14, w, h - 14, 5); ctx.fill();
    ctx.fillStyle = '#495057'; ctx.beginPath();
    ctx.moveTo(x - 4, y + 18); ctx.lineTo(x + w / 2, y - 6); ctx.lineTo(x + w + 4, y + 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd60a'; ctx.fillRect(x + 10, y + 26, 12, 9); ctx.fillRect(x + w - 22, y + 26, 12, 9);
    text('WORKSHOP', x + w / 2, y + h + 13, 10, '#fff', '700', 'center');
  } else if (b.kind === 'Bakery') {
    ctx.fillStyle = '#f4e9d0'; rr(x, y + 14, w, h - 14, 5); ctx.fill();
    ctx.fillStyle = '#bc6c25'; ctx.beginPath();
    ctx.moveTo(x - 4, y + 18); ctx.lineTo(x + w / 2, y - 6); ctx.lineTo(x + w + 4, y + 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6c584c'; ctx.beginPath(); ctx.arc(x + w / 2, y + h - 16, 12, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#ff9e00'; ctx.beginPath(); ctx.arc(x + w / 2, y + h - 16, 6, Math.PI, 0); ctx.fill();
    text('BAKERY', x + w / 2, y + h + 13, 10, '#fff', '700', 'center');
  } else if (b.kind === 'Mine') {
    ctx.fillStyle = '#6c757d'; ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x + 10, y + 6); ctx.lineTo(x + w - 10, y + 6); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#212529'; ctx.beginPath(); ctx.arc(x + w / 2, y + h - 8, 13, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#adb5bd'; ctx.beginPath(); ctx.arc(x + w / 2 - 14, y + 16, 4, 0, Math.PI * 2); ctx.fill();
    text('MINE', x + w / 2, y + h + 13, 10, '#fff', '700', 'center');
  } else if (b.kind === 'Fishery') {
    ctx.fillStyle = '#7fb069'; rr(x, y + 10, w, h - 10, 5); ctx.fill();
    ctx.fillStyle = '#386641'; ctx.beginPath();
    ctx.moveTo(x - 4, y + 14); ctx.lineTo(x + w / 2, y - 6); ctx.lineTo(x + w + 4, y + 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4cc9f0'; ctx.fillRect(x + 8, y + h - 12, w - 16, 7);
    text('FISHERY', x + w / 2, y + h + 13, 10, '#fff', '700', 'center');
  } else if (b.kind === 'Well') {
    ctx.fillStyle = '#8d99ae'; ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14213d'; ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#bc6c25'; ctx.fillRect(x + w / 2 - 12, y - 8, 24, 5);
    text('WELL', x + w / 2, y + h + 12, 10, '#fff', '700', 'center');
  } else if (b.kind === 'Watchtower') {
    ctx.fillStyle = '#7f4f24'; ctx.fillRect(x + w / 2 - 5, y + 14, 10, h - 14);
    ctx.fillStyle = '#9c6644'; rr(x - 2, y, w + 4, 18, 4); ctx.fill();
    ctx.fillStyle = '#ffd60a'; ctx.fillRect(x + w / 2 - 6, y + 4, 12, 10);
    text('TOWER', x + w / 2, y + h + 12, 10, '#fff', '700', 'center');
  } else {
    // Player-placed building of any kind: generic timber hall + its name.
    ctx.fillStyle = '#b08968'; rr(x, y + 14, w, h - 14, 5); ctx.fill();
    ctx.fillStyle = '#6c584c'; ctx.beginPath();
    ctx.moveTo(x - 4, y + 18); ctx.lineTo(x + w / 2, y - 6); ctx.lineTo(x + w + 4, y + 18); ctx.closePath(); ctx.fill();
    text(String(b.kind).toUpperCase(), x + w / 2, y + h + 13, 10, '#fff', '700', 'center');
  }
  ctx.restore();
}

/* Warm evening tint for the night shot (shot 4). */
function drawEveningTint() {
  if (!state.evening) return;
  ctx.fillStyle = 'rgba(48,24,72,0.15)';
  ctx.fillRect(MAP.x, MAP.y, MAP.w, MAP.h);
}

/* A building going up: timber frame + progress bar at the ghost plot. */
function drawConstructionSite() {
  if (!state.construction) return;
  const x = GHOST.x, y = GHOST.y, w = GHOST.w, h = GHOST.h;
  const p = state.construction.progress;
  ctx.save();
  ctx.strokeStyle = '#8b5e3c'; ctx.lineWidth = 4;
  ctx.strokeRect(x + 6, y + 8, w - 12, h - 8);
  ctx.beginPath();
  ctx.moveTo(x + 6, y + 8); ctx.lineTo(x + w / 2, y - 6); ctx.lineTo(x + w - 6, y + 8);
  ctx.moveTo(x + w / 2, y - 6); ctx.lineTo(x + w / 2, y + h);
  ctx.stroke();
  ctx.fillStyle = '#12262e';
  rr(x, y + h + 22, w, 10, 5); ctx.fill();
  ctx.fillStyle = '#ffd60a';
  rr(x, y + h + 22, w * p, 10, 5); ctx.fill();
  text(state.construction.kind.toUpperCase() + '  ' + Math.round(p * 100) + '%', x + w / 2, y + h + 46, 12, '#ffd60a', '800', 'center');
  ctx.restore();
}
