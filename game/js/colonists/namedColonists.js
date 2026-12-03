/* Tideholm — colonists/namedColonists.js
 * Eight named colonists who visibly go where they are told: each walks a
 * patrol loop between home and work site, pauses to work with a swinging
 * tool, and walks home to rest when exhausted. Names stay above heads so
 * the crew reads as people, not dots. */
'use strict';

/* Position on the patrol loop at time `t` (ms). Walk legs ease in and out;
 * the colonist pauses (works) at the work site leg. */
function colonistPos(c, t) {
  const pts = c.path;
  const segTime = 4200; // ms per leg
  const total = pts.length * segTime;
  const tt = (t + c.path[0][0] * 13) % total;
  const leg = Math.floor(tt / segTime);
  const f = (tt % segTime) / segTime;
  const a = pts[leg], b = pts[(leg + 1) % pts.length];
  const eased = f < 0.12 ? 0 : f > 0.88 ? 1 : (f - 0.12) / 0.76;
  const atWork = b[0] === c.work[0] && b[1] === c.work[1];
  return {
    x: lerp(a[0], b[0], eased),
    y: lerp(a[1], b[1], eased),
    moving: eased > 0 && eased < 1,
    working: !colonistMustRest(c.name) && eased === 1 && atWork,
    resting: colonistMustRest(c.name),
  };
}

function drawColonist(c, t) {
  const p = colonistPos(c, t);
  const bob = p.moving ? Math.abs(Math.sin(t / 160 + c.path[0][1])) * 2 : Math.sin(t / 500) * 0.8;
  const y = p.y - bob;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y + 2, 8, 3, 0, 0, Math.PI * 2); ctx.fill();
  // Body (tunic) + head.
  ctx.fillStyle = p.resting ? '#6c757d' : c.color;
  rr(p.x - 6, y - 16, 12, 15, 5); ctx.fill();
  ctx.fillStyle = '#f1c27d';
  ctx.beginPath(); ctx.arc(p.x, y - 21, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2e1e';
  ctx.beginPath(); ctx.arc(p.x, y - 23, 6.5, Math.PI, 0); ctx.fill();
  // Tool in hand, swinging while working.
  const swing = p.moving ? 0.3 : Math.sin(t / 240 + c.path[0][0]) * 0.5;
  ctx.save();
  ctx.translate(p.x + 8, y - 10);
  ctx.rotate(swing);
  ctx.strokeStyle = '#5b3a1e'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(7, -7); ctx.stroke();
  ctx.fillStyle = '#adb5bd';
  if (c.tool === 'axe' || c.tool === 'pick') { ctx.beginPath(); ctx.arc(8, -8, 3.5, 0, Math.PI * 2); ctx.fill(); }
  if (c.tool === 'hammer') ctx.fillRect(5, -11, 7, 5);
  if (c.tool === 'hoe') { ctx.beginPath(); ctx.moveTo(7, -7); ctx.lineTo(12, -2); ctx.lineTo(9, 0); ctx.closePath(); ctx.fill(); }
  if (c.tool === 'rod') { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(10, -12); ctx.stroke(); }
  if (c.tool === 'saw') ctx.fillRect(5, -10, 8, 3);
  if (c.tool === 'spoon') { ctx.beginPath(); ctx.arc(8, -9, 3, 0, Math.PI * 2); ctx.fill(); }
  if (c.tool === 'basket') { ctx.fillStyle = '#b08968'; ctx.fillRect(4, -6, 8, 6); }
  ctx.restore();
  // Name label above head — big, high-contrast, readable at 768px wide.
  outlineText(c.name, p.x, y - 30, 14, '#ffffff', '800');
  // Status line under the colonist.
  if (p.working) {
    ctx.fillStyle = '#ffd60a';
    ctx.font = '700 11px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('⚒ working', p.x, y + 16);
  } else if (p.resting) {
    ctx.fillStyle = '#adb5bd';
    ctx.font = '700 11px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('💤 resting', p.x, y + 16);
  }
}
