/* Tideholm — colonists/colonistNeeds.js
 * Needs that pull against each other: hunger and rest. A hungry colonist
 * works slower; an exhausted one stops and walks home to sleep. Food is
 * eaten at meals, so the colony fails for a reason the player can see
 * coming (empty pantry, tired crew) instead of at random. */
'use strict';

/* Work effectiveness 0..1: hunger and exhaustion both drag it down. */
function colonistEffectiveness(name) {
  const n = NEEDS[name];
  const hungerFactor = n.hunger > 70 ? 0.5 : n.hunger > 45 ? 0.75 : 1;
  const restFactor = n.rest > 80 ? 0 : n.rest > 60 ? 0.5 : 1;
  return hungerFactor * restFactor;
}

function colonistMustRest(name) {
  return !!NEEDS[name].resting;
}

/* One needs tick per sim step: work makes colonists hungry and tired.
 * Rest uses hysteresis (start above 80, stop below 40) so a tired
 * colonist rests properly instead of flickering at the threshold. */
function tickNeeds() {
  for (const c of COLONISTS) {
    const n = NEEDS[c.name];
    if (!n.resting && n.rest > 80) n.resting = true;
    if (n.resting && n.rest < 40) n.resting = false;
    n.hunger = Math.min(100, n.hunger + 0.4);
    n.rest = clamp(n.rest + (n.resting ? -2 : 0.5), 0, 100);
  }
  // Meals: at 08:00 and 18:00 every colonist eats 1 food if any is stored.
  const hour = Math.floor(state.clockMin / 60);
  const minute = state.clockMin % 60;
  if ((hour === 8 || hour === 18) && minute === 0 && state.resources.food > 0) {
    const eaters = COLONISTS.length;
    const served = Math.min(eaters, state.resources.food);
    state.resources.food -= served;
    for (let i = 0; i < served; i++) NEEDS[COLONISTS[i].name].hunger = 5;
    if (served < eaters) addLog('Meal short! ' + (eaters - served) + ' colonists went hungry — Day ' + state.day);
  }
  // Mood follows the crew: hungry or exhausted colonists drag it down.
  let bad = 0;
  for (const c of COLONISTS) {
    if (NEEDS[c.name].hunger > 60 || NEEDS[c.name].rest > 70) bad += 1;
  }
  state.mood = clamp(92 - bad * 6 - (state.resources.food < 20 ? 10 : 0), 20, 98);
}
