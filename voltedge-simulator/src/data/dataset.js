import baseData from './voltedge_conjoint_v2.json';
import chargingData from './voltedge_conjoint_v2_charging.json';

const DATASETS = {
  base: baseData,
  charging: chargingData,
};

export function datasetFor(version = 'base') {
  return DATASETS[version] ?? DATASETS.base;
}

export function consumersFor(version = 'base') {
  return datasetFor(version).consumers;
}

// Back-compat exports for existing imports. These point at the base dataset
// (Goals 1–3); Goal 4 code should use datasetFor('charging') explicitly.
const base = DATASETS.base;

export const consumers = base.consumers;
export const segments = base.segments;
export const segmentMeans = base.segment_means;
export const competitors = base.competitors;
export const incumbentVoltis = base.incumbent_voltis;
export const manufacturingCosts = base.manufacturing_costs;
export const attributes = base.attributes;
export const metadata = base.metadata;

export default base;
