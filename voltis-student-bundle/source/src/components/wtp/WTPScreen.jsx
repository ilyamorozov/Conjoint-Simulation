import { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { consumersFor } from '../../data/dataset';
import { useSimulation } from '../../context/SimulationContext';
import { SEGMENT_COLORS } from '../../data/constants';
import { formatCurrency } from '../../utils/formatters';

const SEGMENT_OPTIONS = [
  { value: 'all', label: 'All Consumers' },
  { value: 'core', label: 'Urban Young Professionals (Core)' },
  { value: 'broad', label: 'Value Shoppers' },
  { value: 'premium', label: 'Performance Enthusiasts' },
];

const UPGRADE_OPTIONS_BASE = [
  { value: 'speed_15_20',   label: 'Speed: 15 → 20 mph',       attr: 'speed',   from: '15', to: '20' },
  { value: 'speed_15_25',   label: 'Speed: 15 → 25 mph',       attr: 'speed',   from: '15', to: '25' },
  { value: 'speed_20_25',   label: 'Speed: 20 → 25 mph',       attr: 'speed',   from: '20', to: '25' },
  { value: 'battery_20_40', label: 'Battery: 20 → 40 miles',   attr: 'battery', from: '20', to: '40' },
  { value: 'battery_20_60', label: 'Battery: 20 → 60 miles',   attr: 'battery', from: '20', to: '60' },
  { value: 'battery_40_60', label: 'Battery: 40 → 60 miles',   attr: 'battery', from: '40', to: '60' },
  { value: 'weight_35_30',  label: 'Weight: 35 → 30 lbs',      attr: 'weight',  from: '35', to: '30' },
  { value: 'weight_35_25',  label: 'Weight: 35 → 25 lbs',      attr: 'weight',  from: '35', to: '25' },
  { value: 'weight_30_25',  label: 'Weight: 30 → 25 lbs',      attr: 'weight',  from: '30', to: '25' },
];

const CHARGING_UPGRADE = {
  value: 'charging_standard_ultra',
  label: 'Charging: Standard → Ultra-fast',
  attr: 'charging',
  from: 'standard',
  to: 'ultra',
};

function computeIndividualWTP(consumer, upgrade) {
  const pwFrom = consumer[`pw_${upgrade.attr}_${upgrade.from}`] ?? 0;
  const pwTo   = consumer[`pw_${upgrade.attr}_${upgrade.to}`] ?? 0;
  const pwChange = pwTo - pwFrom;
  const pricePerDollar = Math.abs(consumer.pw_price_per_400) / 400;
  if (pricePerDollar === 0) return 0;
  return pwChange / pricePerDollar;
}

// Fixed bins for cross-selection comparability. Width is $100 (narrow enough
// that small-WTP segments still show a visible distribution) and the range
// extends to a small negative band so consumers with mildly negative WTP for
// an upgrade are not clamped onto the zero bar.
const BIN_MIN = -200;
const BIN_MAX = 3000;
const BIN_WIDTH = 100;
const FIXED_BINS = [];
for (let edge = BIN_MIN; edge < BIN_MAX; edge += BIN_WIDTH) {
  const lo = edge;
  const hi = edge + BIN_WIDTH;
  const fmt = (n) => (n < 0 ? `-$${Math.abs(n)}` : `$${n}`);
  FIXED_BINS.push({ range: `${fmt(lo)} to ${fmt(hi)}`, rangeStart: edge });
}

function buildHistogram(values) {
  const bins = FIXED_BINS.map((b) => ({ ...b, count: 0 }));
  for (const v of values) {
    const clamped = Math.max(BIN_MIN, Math.min(BIN_MAX - 1, v));
    const idx = Math.floor((clamped - BIN_MIN) / BIN_WIDTH);
    if (idx >= 0 && idx < bins.length) bins[idx].count++;
  }
  return bins;
}

export default function WTPScreen() {
  const { datasetVersion } = useSimulation();
  const consumers = consumersFor(datasetVersion);

  const upgradeOptions = useMemo(
    () => (datasetVersion === 'charging' ? [...UPGRADE_OPTIONS_BASE, CHARGING_UPGRADE] : UPGRADE_OPTIONS_BASE),
    [datasetVersion]
  );

  const [segment, setSegment] = useState('all');
  const [upgradeValue, setUpgradeValue] = useState(UPGRADE_OPTIONS_BASE[0].value);

  const upgrade = upgradeOptions.find((u) => u.value === upgradeValue) ?? upgradeOptions[0];

  const { avgWTP, histogram, nConsumers } = useMemo(() => {
    const filtered = segment === 'all' ? consumers : consumers.filter((c) => c.segment === segment);
    const values = filtered.map((c) => computeIndividualWTP(c, upgrade));
    const avg = values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
    return { avgWTP: avg, histogram: buildHistogram(values), nConsumers: values.length };
  }, [segment, upgrade, consumers]);

  const barColor = segment === 'all'
    ? '#0d9488'
    : SEGMENT_COLORS[segment].bg;

  return (
    <div className="p-6 h-full overflow-y-auto">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-xl font-bold text-gray-900 mb-2">Willingness to Pay</h2>
        <p className="text-gray-600 mb-5 leading-relaxed">
          Each consumer's willingness to pay is computed similarly to how we discussed this in
          class. In particular, we define willingness to pay as the increase in price that would
          exactly offset the benefit of a selected feature. What you see in the graph below is
          the distribution of those willingness-to-pay numbers across all 500 consumers in the
          data.
          {datasetVersion === 'charging' && (
            <span className="ml-1 text-amber-700 font-medium">
              Goal 4 dataset active: charging WTP available.
            </span>
          )}
        </p>

        <div className="flex items-end gap-6 mb-5 flex-wrap">
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-1">Consumer Group</label>
            <select
              value={segment}
              onChange={(e) => setSegment(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-voltedge"
            >
              {SEGMENT_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-1">Upgrade</label>
            <select
              value={upgradeValue}
              onChange={(e) => setUpgradeValue(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-voltedge"
            >
              {upgradeOptions.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4 mb-5 flex flex-col items-center">
          <div className="text-sm text-gray-500">Average willingness to pay</div>
          <div className={`text-3xl font-bold font-mono tabular-nums ${avgWTP >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
            {avgWTP >= 0 ? '' : '−'}{formatCurrency(Math.abs(Math.round(avgWTP)))}
          </div>
          <div className="text-xs text-gray-400 mt-0.5">({nConsumers} consumers)</div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">
            Distribution of individual WTP — {upgrade.label}
          </h3>
          <ResponsiveContainer width="100%" height={360}>
            <BarChart data={histogram} margin={{ top: 10, right: 30, bottom: 40, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="range"
                tick={{ fontSize: 11, fill: '#64748b' }}
                angle={-30}
                textAnchor="end"
                height={60}
                label={{ value: 'Willingness to Pay ($)', position: 'insideBottom', offset: -45, style: { fontSize: 13, fill: '#475569' } }}
              />
              <YAxis
                tick={{ fontSize: 12, fill: '#64748b' }}
                label={{ value: 'Number of Consumers', angle: -90, position: 'insideLeft', offset: -5, style: { fontSize: 13, fill: '#475569' } }}
              />
              <Tooltip contentStyle={{ fontSize: 13, borderRadius: 8, border: '1px solid #e2e8f0' }} />
              <Bar dataKey="count" fill={barColor} radius={[4, 4, 0, 0]} name="Consumers" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
