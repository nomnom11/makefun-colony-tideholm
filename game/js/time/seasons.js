/* Tideholm — time/seasons.js
 * The colony clock: game minutes, days, seasons, and the winter deadline.
 * One game day is 24 in-game hours; winter arrives on a date the player
 * can read in the banner, so a food shortage is foreseeable, not random. */
'use strict';

const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
const SEASON_LENGTH_DAYS = 30;

/* Advance the clock by `minutes`. Rolls days and seasons; returns true
 * when a new day dawned (callers use it for daily events). */
function advanceClock(minutes) {
  state.clockMin += minutes;
  if (state.clockMin < 24 * 60) return false;
  state.clockMin -= 24 * 60;
  state.day += 1;
  state.seasonDay += 1;
  if (state.seasonDay > SEASON_LENGTH_DAYS) {
    state.seasonDay = 1;
    const next = (SEASONS.indexOf(state.season) + 1) % SEASONS.length;
    state.season = SEASONS[next];
    addLog('Season changed: ' + state.season + ' begins — Day ' + state.day);
  }
  if (state.season === 'Autumn') {
    state.winterInDays = Math.max(0, SEASON_LENGTH_DAYS - state.seasonDay + 1);
  } else if (state.season === 'Winter') {
    state.winterInDays = 0;
  }
  return true;
}

function seasonLabel() {
  return state.season + ' · Day ' + state.seasonDay + ' of ' + SEASON_LENGTH_DAYS;
}

function isWinter() { return state.season === 'Winter'; }
