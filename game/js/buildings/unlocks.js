/* Tideholm — buildings/unlocks.js
 * Unlocks and construction: buildings unlock chains of production, and
 * each new building costs resources now for capacity later — the choice
 * that costs something later. Placement is real: paying the cost adds the
 * building to the map. */
'use strict';

/* What each building unlocks once built. */
const UNLOCK_RULES = {
  Sawmill: 'planks',
  Workshop: 'tools',
  Bakery: 'bread',
};

function isUnlocked(chain) {
  if (chain === 'planks') return (state.built.Sawmill || 0) > 0;
  if (chain === 'tools') return (state.built.Workshop || 0) > 0;
  if (chain === 'bread') return (state.built.Bakery || 0) > 0;
  return true;
}

function menuItem(name) {
  return BUILD_MENU.find((m) => m.name === name);
}

function canAfford(item) {
  return state.resources.wood >= item.wood
    && state.resources.stone >= item.stone
    && state.resources.planks >= item.planks;
}

function payCost(item) {
  state.resources.wood -= item.wood;
  state.resources.stone -= item.stone;
  state.resources.planks -= item.planks;
}

/* Place a building at a free plot near the ghost preview. Returns true
 * when the building was placed (cost paid, map updated). */
function placeBuilding(name, x, y) {
  const item = menuItem(name);
  if (!item) return false;
  if (!canAfford(item)) {
    addLog('Not enough resources for ' + name + ' (' + item.cost + ') — Day ' + state.day);
    return false;
  }
  payCost(item);
  state.built[name] = (state.built[name] || 0) + 1;
  const kind = name === 'Farm Plot' ? 'Farm' : name;
  BUILDINGS.push({ kind, x: Math.round(x) - 40, y: Math.round(y) - 30, w: 80, h: 56 });
  if (UNLOCK_RULES[name]) {
    addLog('Built ' + name + ' — unlocked: ' + UNLOCK_RULES[name] + ' — Day ' + state.day);
  } else {
    addLog('Built ' + name + ' — Day ' + state.day);
  }
  if (name === 'House') state.population.cap += 4;
  return true;
}
