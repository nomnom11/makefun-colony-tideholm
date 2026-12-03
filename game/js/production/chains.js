/* Tideholm — production/chains.js
 * The production chains: what each job yields, what unlocks what, and how
 * winter and the tide throttle output. Every yield is visible in the
 * resource bar, and every chain is printed in the sidebar, so depth is
 * seen, not just simulated. */
'use strict';

/* Job yields per production tick, before effectiveness multipliers. */
const JOB_YIELDS = {
  Farmer:     { resource: 'food',   amount: 3, verb: 'harvested wheat' },
  Lumberjack: { resource: 'wood',   amount: 2, verb: 'felled an oak' },
  Builder:    { resource: 'stone',  amount: 1, verb: 'shaped stone' },
  Miner:      { resource: 'stone',  amount: 2, verb: 'struck iron' },
  Cook:       { resource: 'bread',  amount: 1, verb: 'baked bread', needs: 'flour' },
  Fisher:     { resource: 'food',   amount: 2, verb: 'hauled in fish' },
  Carpenter:  { resource: 'planks', amount: 1, verb: 'sawed planks', needs: 'wood' },
  Gatherer:   { resource: 'food',   amount: 1, verb: 'gathered berries' },
};

/* One production tick: each colonist standing at their work site yields,
 * scaled by needs effectiveness, tools, and the season/tide. */
function tickProduction(now) {
  const producers = COLONISTS.filter((c) => {
    const p = colonistPos(c, now);
    return p.working;
  });
  for (const c of producers) {
    const job = JOB_YIELDS[c.job];
    if (!job) continue;
    if (c.job === 'Fisher' && tideBlocksFishing()) continue;
    if (c.job === 'Farmer' && isWinter()) continue; // farms stop in snow
    if (job.needs === 'flour' && state.resources.flour < 1) continue;
    if (job.needs === 'wood' && state.resources.wood < 1) continue;
    const eff = colonistEffectiveness(c.name);
    if (eff <= 0) continue;
    const toolsBonus = state.resources.tools > 0 ? 1 : 0.75;
    const amount = Math.max(1, Math.round(job.amount * eff * toolsBonus));
    if (job.needs === 'flour') state.resources.flour -= 1;
    if (job.needs === 'wood') state.resources.wood -= 1;
    state.resources[job.resource] += amount;
    if (state.tick % 9 === 0) {
      addLog('Day ' + state.day + ' — ' + c.name + ' ' + job.verb + ' (+' + amount + ' ' + job.resource + ')');
    }
  }
  // Wheat mills into flour at the storehouse, 2 wheat -> 1 flour.
  if (state.tick % 4 === 0 && state.resources.food >= 4 && state.resources.flour < 60) {
    state.resources.food -= 2;
    state.resources.flour += 1;
  }
  state.tick += 1;
}
