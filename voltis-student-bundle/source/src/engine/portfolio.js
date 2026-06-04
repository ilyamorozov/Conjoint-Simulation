import { simulateProducts } from './simulation';
import { competitors as baseCompetitors, incumbentVoltis } from '../data/dataset';

function tagCompetitors() {
  return baseCompetitors.map((c) => ({ ...c, owner: 'competitor' }));
}

function tagIncumbent(cfg = incumbentVoltis) {
  return { ...cfg, id: 'voltis_one', owner: 'voltis' };
}

function tagNew(cfg) {
  return { ...cfg, id: 'voltis_two', owner: 'voltis' };
}

/**
 * Simulate the full Goal-3/4 portfolio: incumbent + new Voltis + both competitors.
 */
export function simulatePortfolio(newProductConfig, datasetVersion = 'base', incumbentOverride = null) {
  const incumbent = tagIncumbent(incumbentOverride ?? incumbentVoltis);
  const newProd = tagNew(newProductConfig);
  const comps = tagCompetitors();
  return simulateProducts([incumbent, newProd, ...comps], datasetVersion);
}

/**
 * Cannibalization: how much does the new Voltis steal from its own incumbent?
 * Runs two simulations — with and without the new product — and reports:
 *   - incumbentUnitsBefore / incumbentUnitsAfter
 *   - incumbentUnitsLost
 *   - cannibalizationRate = incumbentUnitsLost / newProductUnits
 *   - incrementalPortfolioProfit = portfolioProfit_with_new - portfolioProfit_without_new
 */
export function calcCannibalization(newProductConfig, datasetVersion = 'base', incumbentOverride = null) {
  const incumbent = tagIncumbent(incumbentOverride ?? incumbentVoltis);
  const comps = tagCompetitors();

  const withoutNew = simulateProducts([incumbent, ...comps], datasetVersion);
  const withNew = simulateProducts([incumbent, tagNew(newProductConfig), ...comps], datasetVersion);

  const incBefore = withoutNew.perProduct.find((p) => p.id === 'voltis_one');
  const incAfter = withNew.perProduct.find((p) => p.id === 'voltis_one');
  const newProd = withNew.perProduct.find((p) => p.id === 'voltis_two');

  const incumbentUnitsLost = Math.max(0, incBefore.units - incAfter.units);
  const newProductUnits = newProd.units;
  const cannibalizationRate = newProductUnits > 0 ? incumbentUnitsLost / newProductUnits : 0;

  const portfolioProfitWithout = withoutNew.totals.companyProfit;
  const portfolioProfitWith = withNew.totals.companyProfit;
  const incrementalPortfolioProfit = portfolioProfitWith - portfolioProfitWithout;

  return {
    withoutNew,
    withNew,
    incumbentUnitsBefore: incBefore.units,
    incumbentUnitsAfter: incAfter.units,
    incumbentUnitsLost,
    newProductUnits,
    cannibalizationRate,
    portfolioProfitWithout,
    portfolioProfitWith,
    incrementalPortfolioProfit,
  };
}
