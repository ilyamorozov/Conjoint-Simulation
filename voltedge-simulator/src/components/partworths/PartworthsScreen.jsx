import { useState, useMemo } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine } from 'recharts';
import { consumersFor } from '../../data/dataset';
import { useSimulation } from '../../context/SimulationContext';
import { SEGMENT_COLORS, SEGMENT_NAMES } from '../../data/constants';

const PARTWORTH_OPTIONS_BASE = [
  { value: 'speed_15_20', label: 'Speed: 15 → 20 mph', attr: 'speed', from: '15', to: '20' },
  { value: 'speed_15_25', label: 'Speed: 15 → 25 mph', attr: 'speed', from: '15', to: '25' },
  { value: 'speed_20_25', label: 'Speed: 20 → 25 mph', attr: 'speed', from: '20', to: '25' },
  { value: 'battery_20_40', label: 'Battery: 20 → 40 miles', attr: 'battery', from: '20', to: '40' },
  { value: 'battery_20_60', label: 'Battery: 20 → 60 miles', attr: 'battery', from: '20', to: '60' },
  { value: 'battery_40_60', label: 'Battery: 40 → 60 miles', attr: 'battery', from: '40', to: '60' },
  { value: 'weight_35_30', label: 'Weight: 35 → 30 lbs', attr: 'weight', from: '35', to: '30' },
  { value: 'weight_35_25', label: 'Weight: 35 → 25 lbs', attr: 'weight', from: '35', to: '25' },
  { value: 'weight_30_25', label: 'Weight: 30 → 25 lbs', attr: 'weight', from: '30', to: '25' },
  { value: 'price', label: 'Price sensitivity (per +$400)', attr: 'price', from: null, to: null },
];

const CHARGING_OPTION = {
  value: 'charging_ultra', label: 'Ultra-fast charging', attr: 'charging_ultra', from: null, to: null,
};

function getConsumerValue(consumer, option) {
  if (option.attr === 'price') return consumer.pw_price_per_400;
  if (option.attr === 'charging_ultra') return consumer.pw_charging_ultra ?? 0;
  const pwFrom = consumer[`pw_${option.attr}_${option.from}`];
  const pwTo = consumer[`pw_${option.attr}_${option.to}`];
  return pwTo - pwFrom;
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-3 text-sm">
      <div className="font-semibold text-gray-800 mb-1">Consumer #{d.id}</div>
      <div className="text-gray-600">{d.segmentName}</div>
      <div className="mt-1 font-mono text-xs">x: {d.x.toFixed(2)}, y: {d.y.toFixed(2)}</div>
    </div>
  );
}

export default function PartworthsScreen() {
  const { datasetVersion } = useSimulation();
  const consumers = consumersFor(datasetVersion);

  const options = useMemo(() => {
    return datasetVersion === 'charging'
      ? [...PARTWORTH_OPTIONS_BASE, CHARGING_OPTION]
      : PARTWORTH_OPTIONS_BASE;
  }, [datasetVersion]);

  const [xChoice, setXChoice] = useState('speed_15_25');
  const [yChoice, setYChoice] = useState('battery_20_60');

  const xOption = options.find((o) => o.value === xChoice) ?? options[0];
  const yOption = options.find((o) => o.value === yChoice) ?? options[1];

  const { coreData, broadData, premiumData, counts, refLine } = useMemo(() => {
    const core = [], broad = [], premium = [];
    let minV = Infinity, maxV = -Infinity;
    for (const c of consumers) {
      const x = getConsumerValue(c, xOption);
      const y = getConsumerValue(c, yOption);
      const point = { id: c.id, x, y, segment: c.segment, segmentName: c.segment_name };
      if (c.segment === 'core') core.push(point);
      else if (c.segment === 'broad') broad.push(point);
      else premium.push(point);
      if (x < minV) minV = x;
      if (x > maxV) maxV = x;
      if (y < minV) minV = y;
      if (y > maxV) maxV = y;
    }
    // Pad a bit so the 45° line extends past the data cloud.
    const pad = Math.max(1, (maxV - minV) * 0.05);
    const lo = minV - pad;
    const hi = maxV + pad;
    return {
      coreData: core, broadData: broad, premiumData: premium,
      counts: { core: core.length, broad: broad.length, premium: premium.length },
      refLine: [{ x: lo, y: lo }, { x: hi, y: hi }],
    };
  }, [consumers, xOption, yOption]);

  return (
    <div className="p-6 h-full overflow-y-auto">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-xl font-bold text-gray-900 mb-1">Individual Partworths</h2>
        <p className="text-gray-500 mb-5">
          Each point represents one consumer's partworth for a specific level change. Select which comparisons
          to plot on each axis. {datasetVersion === 'charging' && (
            <span className="text-amber-700 font-medium">Goal 4 dataset active — preferences reflect the ultra-fast-charging shock.</span>
          )}
        </p>

        <div className="flex gap-6 mb-6">
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-1">X-Axis</label>
            <select
              value={xChoice}
              onChange={(e) => setXChoice(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-voltedge"
            >
              {options.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-1">Y-Axis</label>
            <select
              value={yChoice}
              onChange={(e) => setYChoice(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-voltedge"
            >
              {options.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="max-w-2xl mx-auto">
            <ResponsiveContainer width="100%" height={520}>
              <ScatterChart margin={{ top: 10, right: 20, bottom: 40, left: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis
                  type="number" dataKey="x"
                  tick={{ fontSize: 13, fill: '#64748b' }}
                  label={{ value: xOption.label, position: 'insideBottom', offset: -25, style: { fontSize: 15, fill: '#334155', fontWeight: 500 } }}
                />
                <YAxis
                  type="number" dataKey="y"
                  tick={{ fontSize: 13, fill: '#64748b' }}
                  label={{ value: yOption.label, angle: -90, position: 'insideLeft', dy: 0, style: { fontSize: 15, fill: '#334155', fontWeight: 500, textAnchor: 'middle' } }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 14 }} />
                <ReferenceLine
                  segment={refLine}
                  stroke="#94a3b8"
                  strokeDasharray="5 5"
                  ifOverflow="extendDomain"
                />
                <Scatter name={`${SEGMENT_NAMES.core} (${counts.core})`} data={coreData} fill={SEGMENT_COLORS.core.bg} fillOpacity={0.75} r={5} />
                <Scatter name={`${SEGMENT_NAMES.broad} (${counts.broad})`} data={broadData} fill={SEGMENT_COLORS.broad.bg} fillOpacity={0.75} r={5} />
                <Scatter name={`${SEGMENT_NAMES.premium} (${counts.premium})`} data={premiumData} fill={SEGMENT_COLORS.premium.bg} fillOpacity={0.75} r={5} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
