/* Tideholm — ui/eventLog.js
 * The winter warning banner and the event log, overlaid on the bottom of
 * the map. The banner is the visible deadline: winter arrives in N days,
 * farms stop, food must be stockpiled — a failure the player can foresee. */
'use strict';

function drawBannerAndLog() {
  // Winter warning banner across the bottom of the map.
  ctx.fillStyle = 'rgba(18,38,46,0.92)';
  rr(14, H - 96, MAP.w - 28, 34, 8); ctx.fill();
  ctx.strokeStyle = '#7ec8e3'; ctx.lineWidth = 2;
  rr(14, H - 96, MAP.w - 28, 34, 8); ctx.stroke();
  const winterText = isWinter()
    ? '❄  WINTER IS HERE — farms are frozen, live off the stockpile!'
    : '❄  WINTER IN ' + state.winterInDays + ' DAYS — stockpile food & firewood! Farms stop growing when snow comes.';
  text(winterText, 28, H - 74, 15, '#bfe9ff', '800');
  // Event log.
  ctx.fillStyle = 'rgba(18,38,46,0.85)';
  rr(14, H - 56, MAP.w - 28, 44, 8); ctx.fill();
  state.log.slice(-2).forEach((line, i) => {
    text(line, 28, H - 38 + i * 17, 12, '#d8ecf3', '600');
  });
  // Tide readout on the map edge.
  text(tideLabel(), 14, 78, 12, '#eaf6fb', '700');
}
