#!/usr/bin/env node
// One-off check: compare student's 20/60/25 @ $600 against the reported
// share-max (20/60/30 @ $650). Prints share and profit for each.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const base = JSON.parse(
  readFileSync(join(here, '..', 'voltedge-simulator', 'src', 'data', 'voltedge_conjoint_v2.json'), 'utf8')
);
const BASE_PRICE = base.metadata.base_price;
const PRICE_STEP = base.metadata.price_step_for_pp400;
const MARKET_SIZE = base.metadata.market_size;
const LOGIT_SCALE = 3.0;
const costs = base.manufacturing_costs;

function utility(c, p) {
  return c[`pw_speed_${p.speed}`] + c[`pw_battery_${p.battery}`] + c[`pw_weight_${p.weight}`] +
    c.pw_price_per_400 * (p.price - BASE_PRICE) / PRICE_STEP;
}
function cost(cfg) {
  return costs.base + costs.speed[cfg.speed] + costs.battery[cfg.battery] + costs.weight[cfg.weight];
}

function simulate(cfg) {
  const products = [
    { id: 'voltis', ...cfg },
    ...base.competitors,
  ];
  let voltisShare = 0;
  const segTot = { core: 0, broad: 0, premium: 0 };
  const segShare = { core: 0, broad: 0, premium: 0 };
  for (const c of base.consumers) {
    segTot[c.segment]++;
    const us = products.map((p) => utility(c, p) / LOGIT_SCALE);
    const mx = Math.max(...us);
    const ex = us.map((u) => Math.exp(u - mx));
    const sum = ex.reduce((a, b) => a + b, 0);
    const prob = ex[0] / sum;
    voltisShare += prob;
    segShare[c.segment] += prob;
  }
  const share = voltisShare / base.consumers.length;
  const units = Math.round(share * MARKET_SIZE);
  const unitCost = cost(cfg);
  const margin = cfg.price - unitCost;
  const profit = units * margin;
  return {
    share, units, unitCost, margin, profit,
    core: segShare.core / segTot.core,
    broad: segShare.broad / segTot.broad,
    premium: segShare.premium / segTot.premium,
  };
}

const scenarios = [
  { label: '20/40/25 @ $650  (core-max)', cfg: { speed: '20', battery: '40', weight: '25', price: 650 } },
];

for (const s of scenarios) {
  const r = simulate(s.cfg);
  const pct = (x) => (x * 100).toFixed(1) + '%';
  console.log(s.label);
  console.log(`  share=${pct(r.share)}  units=${r.units}  unitCost=$${r.unitCost}  margin=$${r.margin}  profit=$${r.profit.toLocaleString()}`);
  console.log(`  core=${pct(r.core)}  broad=${pct(r.broad)}  premium=${pct(r.premium)}`);
  console.log();
}
