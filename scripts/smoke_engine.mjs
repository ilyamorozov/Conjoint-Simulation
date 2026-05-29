#!/usr/bin/env node
/**
 * Engine smoke test — simulates a few representative scenarios and prints the
 * numbers the teaching note will reference, so the instructor's answer keys
 * stay in sync with the shipped engine.
 *
 * Run:  node scripts/smoke_engine.mjs
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const dataDir = join(here, '..', 'voltedge-simulator', 'src', 'data');
const base = JSON.parse(readFileSync(join(dataDir, 'voltedge_conjoint_v2.json'), 'utf8'));
const charging = JSON.parse(readFileSync(join(dataDir, 'voltedge_conjoint_v2_charging.json'), 'utf8'));

const BASE_PRICE = base.metadata.base_price;
const PRICE_STEP = base.metadata.price_step_for_pp400;
const MARKET_SIZE = base.metadata.market_size;

function calcUtility(c, p) {
  let u =
    c[`pw_speed_${p.speed}`] +
    c[`pw_battery_${p.battery}`] +
    c[`pw_weight_${p.weight}`] +
    c.pw_price_per_400 * (p.price - BASE_PRICE) / PRICE_STEP;
  if (p.charging && c[`pw_charging_${p.charging}`] !== undefined) {
    u += c[`pw_charging_${p.charging}`];
  }
  return u;
}

function calcCost(cfg, costs) {
  let x = costs.base + costs.speed[cfg.speed] + costs.battery[cfg.battery] + costs.weight[cfg.weight];
  if (cfg.charging && costs.charging) x += costs.charging[cfg.charging] ?? 0;
  return x;
}

const LOGIT_SCALE = 3.0;

function simulateOnce(data, voltisCfg, extraVoltis = null) {
  const consumers = data.consumers;
  const costs = data.manufacturing_costs;
  const inc = { id: 'voltis_one', owner: 'voltis', ...data.incumbent_voltis };
  const newV = extraVoltis ? { id: 'voltis_two', owner: 'voltis', ...extraVoltis } : null;
  const comps = data.competitors.map((c) => ({ ...c, owner: 'competitor' }));
  const products = voltisCfg ? [{ id: 'voltis', owner: 'voltis', ...voltisCfg }, ...comps] : [inc, ...(newV ? [newV] : []), ...comps];
  const N = consumers.length;
  const shareSum = Object.fromEntries(products.map((p) => [p.id, 0]));
  const segTot = { core: 0, broad: 0, premium: 0 };
  const segShareSum = Object.fromEntries(products.map((p) => [p.id, { core: 0, broad: 0, premium: 0 }]));
  for (const c of consumers) {
    segTot[c.segment]++;
    const utils = products.map((p) => calcUtility(c, p) / LOGIT_SCALE);
    const maxU = Math.max(...utils);
    const expU = utils.map((u) => Math.exp(u - maxU));
    const denom = expU.reduce((a, b) => a + b, 0);
    for (let i = 0; i < products.length; i++) {
      const prob = expU[i] / denom;
      shareSum[products[i].id] += prob;
      segShareSum[products[i].id][c.segment] += prob;
    }
  }
  const out = products.map((p) => {
    const share = shareSum[p.id] / N;
    const units = Math.round(share * MARKET_SIZE);
    const revenue = units * p.price;
    let profit = null, unitCost = null, margin = null;
    if (p.owner === 'voltis') {
      unitCost = calcCost(p, costs);
      margin = p.price - unitCost;
      profit = units * margin;
    }
    return {
      id: p.id, share, units, revenue, profit, unitCost, margin,
      coreShare: segTot.core ? segShareSum[p.id].core / segTot.core : 0,
      broadShare: segTot.broad ? segShareSum[p.id].broad / segTot.broad : 0,
      premiumShare: segTot.premium ? segShareSum[p.id].premium / segTot.premium : 0,
    };
  });
  return out;
}

function fmtCfg(c) {
  return `${c.speed}mph/${c.battery}mi/${c.weight}lbs${c.charging === 'ultra' ? '/ULTRA' : ''} @ $${c.price}`;
}

function line(r, label) {
  const pct = (x) => (x * 100).toFixed(0) + '%';
  const prof = r.profit === null ? '—' : `$${r.profit.toLocaleString()}`;
  console.log(
    `  ${label.padEnd(14)} share=${pct(r.share).padStart(4)}  units=${r.units.toString().padStart(5)}  profit=${prof.padStart(12)}` +
    `  core=${pct(r.coreShare).padStart(4)}  broad=${pct(r.broadShare).padStart(4)}  premium=${pct(r.premiumShare).padStart(4)}`
  );
}

console.log('\n=== Goal 1 - three candidate strategies (base dataset) ===\n');
// Based on verify_optima grid-search under the new calibration.
const share_max  = { speed: '20', battery: '60', weight: '30', price: 650 };
const profit_max = { speed: '20', battery: '60', weight: '25', price: 1500 };
const core_max   = { speed: '20', battery: '40', weight: '25', price: 900 };

for (const [name, cfg] of [['Share-max', share_max], ['Profit-max', profit_max], ['Core-max', core_max]]) {
  console.log(`${name}: ${fmtCfg(cfg)}`);
  const res = simulateOnce(base, cfg);
  for (const r of res) line(r, r.id);
  console.log();
}

console.log('=== Goal 3 - portfolio: incumbent (Voltis One 20/40/25 @ $1000) + new Voltis Two ===\n');
// Student launches a second product alongside the Core-focused incumbent.
const g3Scenarios = [
  { label: 'Launch 25/60/25 @ $2000 (premium SKU, true incremental max)', cfg: { speed: '25', battery: '60', weight: '25', price: 2000 } },
  { label: 'Launch 20/40/25 @ $1000 (clone of incumbent)',                cfg: { speed: '20', battery: '40', weight: '25', price: 1000 } },
  { label: 'Launch 15/20/35 @ $550  (value SKU, downmarket)',             cfg: { speed: '15', battery: '20', weight: '35', price: 550 } },
];
for (const s of g3Scenarios) {
  console.log(s.label);
  const withNew = simulateOnce(base, null, s.cfg);
  const withoutNew = simulateOnce(base, null, null);
  const incAfter = withNew.find((r) => r.id === 'voltis_one');
  const newProd = withNew.find((r) => r.id === 'voltis_two');
  const incBefore = withoutNew.find((r) => r.id === 'voltis_one');
  const portfolioBefore = withoutNew.filter((r) => r.profit !== null).reduce((a, r) => a + r.profit, 0);
  const portfolioAfter = withNew.filter((r) => r.profit !== null).reduce((a, r) => a + r.profit, 0);
  const cannibalized = incBefore.units - incAfter.units;
  const cannibRate = newProd.units > 0 ? (cannibalized / newProd.units) * 100 : 0;
  console.log(
    `  portfolio_profit_before=$${portfolioBefore.toLocaleString()}  after=$${portfolioAfter.toLocaleString()}  ` +
    `incremental=$${(portfolioAfter - portfolioBefore).toLocaleString()}`
  );
  console.log(
    `  incumbent units: ${incBefore.units} → ${incAfter.units}  cannibalized=${cannibalized} units  rate=${cannibRate.toFixed(0)}%`
  );
  for (const r of withNew) line(r, r.id);
  console.log();
}

console.log('=== Goal 4 - Voltis Two design under the charging-shock dataset ===\n');
// Goal 4: ultra-fast charging becomes salient. Rerun the three Goal-3 style
// designs with and without ultra charging to see the technology tradeoff.
const g4Scenarios = [
  { label: 'Core-aligned ULTRA:       20/60/25 ultra @ $2000 (new optimum)', cfg: { speed: '20', battery: '60', weight: '25', price: 2000, charging: 'ultra' } },
  { label: 'Goal-3 answer with ULTRA: 25/60/25 ultra @ $2000',               cfg: { speed: '25', battery: '60', weight: '25', price: 2000, charging: 'ultra' } },
  { label: 'Goal-3 answer STANDARD:   25/60/25 standard @ $2000',            cfg: { speed: '25', battery: '60', weight: '25', price: 2000, charging: 'standard' } },
  { label: 'Value ULTRA:              15/20/35 ultra @ $700',                cfg: { speed: '15', battery: '20', weight: '35', price: 700, charging: 'ultra' } },
];
for (const s of g4Scenarios) {
  console.log(s.label);
  const withNew = simulateOnce(charging, null, s.cfg);
  const withoutNew = simulateOnce(charging, null, null);
  const portfolioBefore = withoutNew.filter((r) => r.profit !== null).reduce((a, r) => a + r.profit, 0);
  const portfolioAfter = withNew.filter((r) => r.profit !== null).reduce((a, r) => a + r.profit, 0);
  console.log(`  portfolio profit: before=$${portfolioBefore.toLocaleString()}  after=$${portfolioAfter.toLocaleString()}  incremental=$${(portfolioAfter - portfolioBefore).toLocaleString()}`);
  for (const r of withNew) line(r, r.id);
  console.log();
}
