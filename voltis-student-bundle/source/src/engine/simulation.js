import { consumersFor, competitors as baseCompetitors, manufacturingCosts } from '../data/dataset';
import { BASE_PRICE, PRICE_STEP, MARKET_SIZE, SEGMENT_MARKET_SIZE } from '../data/constants';

/**
 * Utility for one consumer evaluating one product.
 * Product shape: { speed, battery, weight, price, charging? }
 * Base version ignores charging. Goal-4 ('charging') dataset has
 * pw_charging_standard / pw_charging_ultra fields on every consumer.
 */
export function calcUtility(consumer, product) {
  let u =
    consumer[`pw_speed_${product.speed}`] +
    consumer[`pw_battery_${product.battery}`] +
    consumer[`pw_weight_${product.weight}`] +
    consumer.pw_price_per_400 * (product.price - BASE_PRICE) / PRICE_STEP;

  if (product.charging && consumer[`pw_charging_${product.charging}`] !== undefined) {
    u += consumer[`pw_charging_${product.charging}`];
  }
  return u;
}

/** Manufacturing cost for a Voltis product. Charging is optional (+$0 std, +$160 ultra). */
export function calcCost(config) {
  let cost =
    manufacturingCosts.base +
    manufacturingCosts.speed[config.speed] +
    manufacturingCosts.battery[config.battery] +
    manufacturingCosts.weight[config.weight];
  if (config.charging && manufacturingCosts.charging) {
    cost += manufacturingCosts.charging[config.charging] ?? 0;
  }
  return cost;
}

/**
 * Logit scale (a.k.a. β in random-utility choice models). Each consumer's
 * choice probability is softmax(u_j / LOGIT_SCALE). Larger scale → smoother
 * shares; smaller → closer to winner-take-all. β=3 keeps market shares
 * realistically bounded (~80% ceiling for dominant products) while still
 * producing clear separation between designs.
 */
const LOGIT_SCALE = 3.0;

/**
 * Array-based simulation using a logit (softmax) choice model at the
 * consumer level. Each consumer contributes fractional mass to every product
 * according to softmax(u_j / LOGIT_SCALE), which is the standard
 * random-utility model in conjoint analysis. Aggregating across N consumers
 * gives smooth, realistic market shares — no product dominates at ~100%.
 *
 * products: [{ id, speed, battery, weight, price, charging?, owner? }]
 * datasetVersion: 'base' | 'charging'
 */
export function simulateProducts(products, datasetVersion = 'base') {
  const consumers = consumersFor(datasetVersion);
  const N = consumers.length;

  const perProduct = products.map((p) => ({
    id: p.id,
    owner: p.owner ?? 'competitor',
    config: p,
    shareSum: 0,
    shareSumBySegment: { core: 0, broad: 0, premium: 0 },
  }));

  const segTotals = { core: 0, broad: 0, premium: 0 };

  for (const c of consumers) {
    segTotals[c.segment] = (segTotals[c.segment] ?? 0) + 1;
    // Softmax over utilities (numerically stable: subtract max before exp).
    const utils = products.map((p) => calcUtility(c, p) / LOGIT_SCALE);
    const maxU = Math.max(...utils);
    const expU = utils.map((u) => Math.exp(u - maxU));
    const denom = expU.reduce((a, b) => a + b, 0);
    for (let i = 0; i < products.length; i++) {
      const prob = expU[i] / denom;
      perProduct[i].shareSum += prob;
      perProduct[i].shareSumBySegment[c.segment] += prob;
    }
  }

  // Convert softmax-aggregated probabilities to shares, units, revenue,
  // margin, profit (profit only for Voltis owners).
  const out = perProduct.map((p) => {
    const share = p.shareSum / N;
    const units = Math.round(share * MARKET_SIZE);
    const revenue = units * p.config.price;
    const segmentShares = {
      core:    segTotals.core    ? p.shareSumBySegment.core    / segTotals.core    : 0,
      broad:   segTotals.broad   ? p.shareSumBySegment.broad   / segTotals.broad   : 0,
      premium: segTotals.premium ? p.shareSumBySegment.premium / segTotals.premium : 0,
    };
    const segmentUnits = {
      core:    Math.round(segmentShares.core    * SEGMENT_MARKET_SIZE.core),
      broad:   Math.round(segmentShares.broad   * SEGMENT_MARKET_SIZE.broad),
      premium: Math.round(segmentShares.premium * SEGMENT_MARKET_SIZE.premium),
    };
    let unitCost = null;
    let margin = null;
    let profit = null;
    if (p.owner === 'voltis') {
      unitCost = calcCost(p.config);
      margin = p.config.price - unitCost;
      profit = units * margin;
    }
    return {
      id: p.id,
      owner: p.owner,
      config: p.config,
      share,
      units,
      revenue,
      segmentShares,
      segmentUnits,
      unitCost,
      margin,
      profit,
    };
  });

  const companyShare = out
    .filter((p) => p.owner === 'voltis')
    .reduce((sum, p) => sum + p.share, 0);
  const companyUnits = out
    .filter((p) => p.owner === 'voltis')
    .reduce((sum, p) => sum + p.units, 0);
  const companyProfit = out
    .filter((p) => p.owner === 'voltis')
    .reduce((sum, p) => sum + (p.profit ?? 0), 0);

  return {
    perProduct: out,
    totals: { companyShare, companyUnits, companyProfit, segmentTotals: segTotals },
    datasetVersion,
  };
}

/**
 * Legacy single-focal adapter. Keeps Partworths/WTP/Competitors tabs working
 * while UI migrates. Returns the v1-shaped results object.
 */
export function simulate(config, datasetVersion = 'base') {
  const focal = { id: 'voltis', owner: 'voltis', ...config };
  const comps = baseCompetitors.map((c) => ({ ...c, owner: 'competitor' }));
  const res = simulateProducts([focal, ...comps], datasetVersion);
  const voltis = res.perProduct.find((p) => p.id === 'voltis');
  const altro = res.perProduct.find((p) => p.id === 'altro') ?? { share: 0, segmentShares: {} };
  const drivon = res.perProduct.find((p) => p.id === 'drivon') ?? { share: 0, segmentShares: {} };
  return {
    shares: {
      voltis: voltis.share,
      altro: altro.share,
      drivon: drivon.share,
    },
    segmentShares: {
      core:    { voltis: voltis.segmentShares.core,    altro: altro.segmentShares.core ?? 0,    drivon: drivon.segmentShares.core ?? 0 },
      broad:   { voltis: voltis.segmentShares.broad,   altro: altro.segmentShares.broad ?? 0,   drivon: drivon.segmentShares.broad ?? 0 },
      premium: { voltis: voltis.segmentShares.premium, altro: altro.segmentShares.premium ?? 0, drivon: drivon.segmentShares.premium ?? 0 },
    },
    segmentTotals: res.totals.segmentTotals,
    units: voltis.units,
    revenue: voltis.revenue,
    unitCost: voltis.unitCost,
    margin: voltis.margin,
    profit: voltis.profit,
    share: voltis.share,
  };
}

export function profitSweep(config, priceMin = 600, priceMax = 2000, step = 50, datasetVersion = 'base') {
  const points = [];
  for (let price = priceMin; price <= priceMax; price += step) {
    const res = simulate({ ...config, price }, datasetVersion);
    points.push({ price, profit: res.profit, share: res.share, units: res.units, revenue: res.revenue });
  }
  let maxProfit = -Infinity;
  let optimalPrice = priceMin;
  for (const p of points) {
    if (p.profit > maxProfit) {
      maxProfit = p.profit;
      optimalPrice = p.price;
    }
  }
  return { points, optimalPrice, maxProfit };
}
