#!/usr/bin/env node
// Grid search over all Voltis Two designs and prices (with/without ultra
// charging) on the Goal 4 dataset. Find the design that maximizes incremental
// portfolio profit given the fixed Voltis One incumbent.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(
  readFileSync(join(here, '..', 'voltedge-simulator', 'src', 'data', 'voltedge_conjoint_v2_charging.json'), 'utf8')
);
const BASE_PRICE = data.metadata.base_price;
const PRICE_STEP = data.metadata.price_step_for_pp400;
const MARKET_SIZE = data.metadata.market_size;
const LOGIT_SCALE = 3.0;

function util(c, p) {
  let u = c[`pw_speed_${p.speed}`] + c[`pw_battery_${p.battery}`] + c[`pw_weight_${p.weight}`]
    + c.pw_price_per_400 * (p.price - BASE_PRICE) / PRICE_STEP;
  if (p.charging && c[`pw_charging_${p.charging}`] !== undefined) {
    u += c[`pw_charging_${p.charging}`];
  }
  return u;
}
function cost(cfg) {
  const c = data.manufacturing_costs;
  let x = c.base + c.speed[cfg.speed] + c.battery[cfg.battery] + c.weight[cfg.weight];
  if (cfg.charging && c.charging) x += c.charging[cfg.charging] ?? 0;
  return x;
}

function sim(v2) {
  const inc = { owner: 'voltis', ...data.incumbent_voltis, id: 'v1' };
  const comps = data.competitors.map((c) => ({ ...c, owner: 'competitor' }));
  const products = v2 ? [inc, { owner: 'voltis', ...v2, id: 'v2' }, ...comps] : [inc, ...comps];
  const ss = Object.fromEntries(products.map((p) => [p.id, 0]));
  for (const c of data.consumers) {
    const us = products.map((p) => util(c, p) / LOGIT_SCALE);
    const mx = Math.max(...us);
    const ex = us.map((u) => Math.exp(u - mx));
    const d = ex.reduce((a, b) => a + b, 0);
    for (let i = 0; i < products.length; i++) ss[products[i].id] += ex[i] / d;
  }
  const per = products.map((p) => {
    const share = ss[p.id] / data.consumers.length;
    const units = Math.round(share * MARKET_SIZE);
    const profit = p.owner === 'voltis' ? units * (p.price - cost(p)) : null;
    return { id: p.id, share, units, profit, price: p.price };
  });
  const companyProfit = per.filter((p) => p.profit !== null).reduce((a, p) => a + p.profit, 0);
  return { per, companyProfit };
}

const baseline = sim(null);
console.log(`Baseline (V1 alone, charging dataset): $${baseline.companyProfit.toLocaleString()} profit\n`);

const speeds = ['15', '20', '25'];
const batteries = ['20', '40', '60'];
const weights = ['25', '30', '35'];
const chargings = ['standard', 'ultra'];
const prices = [];
for (let p = 600; p <= 2000; p += 50) prices.push(p);

let best = { incremental: -Infinity };
const allRows = [];
for (const speed of speeds) {
  for (const battery of batteries) {
    for (const weight of weights) {
      for (const charging of chargings) {
        for (const price of prices) {
          const cfg = { speed, battery, weight, charging, price };
          const r = sim(cfg);
          const incremental = r.companyProfit - baseline.companyProfit;
          const v1 = r.per.find((p) => p.id === 'v1');
          const v2 = r.per.find((p) => p.id === 'v2');
          const cannibalized = Math.max(0, baseline.per.find((p) => p.id === 'v1').units - v1.units);
          const cannibRate = v2.units > 0 ? cannibalized / v2.units : 0;
          const row = { ...cfg, incremental, v1Units: v1.units, v2Units: v2.units, v1Profit: v1.profit, v2Profit: v2.profit, cannibalized, cannibRate };
          allRows.push(row);
          if (incremental > best.incremental) best = row;
        }
      }
    }
  }
}

console.log('Best Voltis Two design by incremental portfolio profit:');
const mark = (c) => c === 'ultra' ? 'ULTRA' : 'std';
console.log(`  ${best.speed}/${best.battery}/${best.weight} ${mark(best.charging)} @ $${best.price}`);
console.log(`  incremental = $${best.incremental.toLocaleString()}`);
console.log(`  V1 units after: ${best.v1Units} (lost ${best.cannibalized})`);
console.log(`  V2 units: ${best.v2Units}  V2 profit: $${best.v2Profit.toLocaleString()}`);
console.log(`  cannibalization rate: ${(best.cannibRate * 100).toFixed(0)}%\n`);

console.log('Top 15 designs by incremental portfolio profit:');
allRows.sort((a, b) => b.incremental - a.incremental);
for (let i = 0; i < 15; i++) {
  const r = allRows[i];
  console.log(
    `  ${(i + 1).toString().padStart(2)}. ${r.speed}/${r.battery}/${r.weight} ${mark(r.charging).padEnd(5)} @ $${r.price.toString().padStart(4)}  ` +
    `incremental=$${r.incremental.toLocaleString().padStart(10)}  V2=${r.v2Units.toString().padStart(4)}u  cannib=${(r.cannibRate * 100).toFixed(0)}%`
  );
}
