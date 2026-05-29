#!/usr/bin/env node
// Sanity check Goal 3 incremental profit at a sweep of premium prices.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(
  readFileSync(join(here, '..', 'voltedge-simulator', 'src', 'data', 'voltedge_conjoint_v2.json'), 'utf8')
);
const BASE_PRICE = data.metadata.base_price;
const PRICE_STEP = data.metadata.price_step_for_pp400;
const MARKET_SIZE = data.metadata.market_size;
const LOGIT_SCALE = 3.0;

function util(c, p) {
  let u = c[`pw_speed_${p.speed}`] + c[`pw_battery_${p.battery}`] + c[`pw_weight_${p.weight}`];
  u += c.pw_price_per_400 * (p.price - BASE_PRICE) / PRICE_STEP;
  return u;
}

function cost(cfg) {
  const costs = data.manufacturing_costs;
  return costs.base + costs.speed[cfg.speed] + costs.battery[cfg.battery] + costs.weight[cfg.weight];
}

function simulatePortfolio(v2) {
  const inc = { id: 'voltis_one', owner: 'voltis', ...data.incumbent_voltis };
  const newProd = v2 ? { id: 'voltis_two', owner: 'voltis', ...v2 } : null;
  const comps = data.competitors.map((c) => ({ ...c, owner: 'competitor' }));
  const products = newProd ? [inc, newProd, ...comps] : [inc, ...comps];
  const shareSum = Object.fromEntries(products.map((p) => [p.id, 0]));
  for (const c of data.consumers) {
    const us = products.map((p) => util(c, p) / LOGIT_SCALE);
    const mx = Math.max(...us);
    const ex = us.map((u) => Math.exp(u - mx));
    const denom = ex.reduce((a, b) => a + b, 0);
    for (let i = 0; i < products.length; i++) shareSum[products[i].id] += ex[i] / denom;
  }
  const perProd = products.map((p) => {
    const share = shareSum[p.id] / data.consumers.length;
    const units = Math.round(share * MARKET_SIZE);
    let profit = null;
    if (p.owner === 'voltis') profit = units * (p.price - cost(p));
    return { id: p.id, share, units, profit };
  });
  const companyProfit = perProd.filter((p) => p.profit !== null).reduce((a, p) => a + p.profit, 0);
  return { perProd, companyProfit };
}

const baseline = simulatePortfolio(null);
console.log(`Baseline (Voltis One alone): profit = $${baseline.companyProfit.toLocaleString()}`);
console.log();

const prices = [1400, 1500, 1600, 1700, 1800, 1900, 1950, 2000];
console.log('Voltis Two = 25/60/25 at various prices:');
console.log('price  |  V1 units  V1 profit      |  V2 units  V2 profit       |  portfolio profit  |  incremental');
console.log('-'.repeat(110));
for (const price of prices) {
  const r = simulatePortfolio({ speed: '25', battery: '60', weight: '25', price });
  const v1 = r.perProd.find((p) => p.id === 'voltis_one');
  const v2 = r.perProd.find((p) => p.id === 'voltis_two');
  const incremental = r.companyProfit - baseline.companyProfit;
  const pf = `$${r.companyProfit.toLocaleString()}`;
  const inc = `$${incremental.toLocaleString()}`;
  console.log(
    `$${price.toString().padStart(4)} |  ${v1.units.toString().padStart(5)}    $${v1.profit.toLocaleString().padStart(10)}  ` +
    `|  ${v2.units.toString().padStart(5)}    $${v2.profit.toLocaleString().padStart(10)}  ` +
    `|  ${pf.padStart(12)}  |  ${inc.padStart(12)}`
  );
}
