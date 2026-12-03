/* Tideholm — map/tideCycle.js
 * The tide: a slow sine over the game day. Low tide opens the fishery and
 * the shore flats; high tide floods the beach ring and pauses fishing.
 * The readout on the map edge tells the player which it is. */
'use strict';

function updateTide() {
  // Tide follows the game clock: two cycles per game day.
  const phase = (state.clockMin / (24 * 60)) * Math.PI * 4;
  state.tide = 0.5 + 0.5 * Math.sin(phase);
}

function tideLabel() {
  if (state.tide < 0.35) return 'TIDE: low — fishery open, shore flats exposed';
  if (state.tide > 0.65) return 'TIDE: high — shore floods, fishing paused';
  return 'TIDE: going out — fishery open';
}

function tideBlocksFishing() { return state.tide > 0.65; }
