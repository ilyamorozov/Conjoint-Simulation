import { useMemo } from 'react';
import { consumersFor } from '../../data/dataset';
import { useSimulation } from '../../context/SimulationContext';
import { SEGMENT_NAMES, SEGMENT_COLORS, LEVEL_LABELS } from '../../data/constants';

const ATTRIBUTE_ROWS = [
  { attr: 'speed',   levels: ['15', '20', '25'] },
  { attr: 'battery', levels: ['20', '40', '60'] },
  { attr: 'weight',  levels: ['25', '30', '35'] },
];

const PRICE_ROW = { attr: 'price', key: 'pw_price_per_400', label: 'Price (per +$400)' };

const CHARGING_ROW = { attr: 'charging', levels: ['standard', 'ultra'] };

function avg(values) {
  if (!values.length) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function Cell({ value }) {
  const tone = value < 0 ? 'text-red-600' : 'text-gray-900';
  return (
    <td className={`py-2 px-4 text-right font-mono tabular-nums ${tone}`}>
      {value.toFixed(2)}
    </td>
  );
}

function HeaderCell({ segKey, label }) {
  const color = segKey ? SEGMENT_COLORS[segKey]?.bg : undefined;
  return (
    <th
      className="py-2 px-4 text-right font-semibold text-sm"
      style={color ? { color } : undefined}
    >
      {label}
    </th>
  );
}

export default function AvgPartworthsScreen() {
  const { datasetVersion } = useSimulation();
  const consumers = consumersFor(datasetVersion);
  const hasCharging = datasetVersion === 'charging';

  const rows = useMemo(() => {
    const bySegment = {
      core:    consumers.filter((c) => c.segment === 'core'),
      broad:   consumers.filter((c) => c.segment === 'broad'),
      premium: consumers.filter((c) => c.segment === 'premium'),
      all:     consumers,
    };
    const segments = ['core', 'broad', 'premium', 'all'];

    const out = [];
    for (const { attr, levels } of ATTRIBUTE_ROWS) {
      for (const level of levels) {
        const key = `pw_${attr}_${level}`;
        const row = { attr, level, label: LEVEL_LABELS[attr][level], values: {} };
        for (const seg of segments) {
          row.values[seg] = avg(bySegment[seg].map((c) => c[key] ?? 0));
        }
        out.push(row);
      }
    }

    // Price row (continuous partworth, per +$400)
    {
      const row = { attr: 'price', label: PRICE_ROW.label, values: {}, isPrice: true };
      for (const seg of segments) {
        row.values[seg] = avg(bySegment[seg].map((c) => c[PRICE_ROW.key] ?? 0));
      }
      out.push(row);
    }

    // Charging rows — only present in Goal 4 dataset
    if (hasCharging) {
      for (const level of CHARGING_ROW.levels) {
        const key = `pw_charging_${level}`;
        const row = { attr: 'charging', level, label: LEVEL_LABELS.charging[level], values: {} };
        for (const seg of segments) {
          row.values[seg] = avg(bySegment[seg].map((c) => c[key] ?? 0));
        }
        out.push(row);
      }
    }

    return out;
  }, [consumers, hasCharging]);

  // Group rows by attribute for the table structure.
  const grouped = useMemo(() => {
    const byAttr = {};
    for (const r of rows) {
      if (!byAttr[r.attr]) byAttr[r.attr] = [];
      byAttr[r.attr].push(r);
    }
    return byAttr;
  }, [rows]);

  const attrLabels = {
    speed: 'Max Speed',
    battery: 'Battery Range',
    weight: 'Weight',
    price: 'Price',
    charging: 'Charging',
  };

  const attrOrder = hasCharging
    ? ['speed', 'battery', 'weight', 'charging', 'price']
    : ['speed', 'battery', 'weight', 'price'];

  return (
    <div className="p-6 h-full overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Average Partworths</h2>
        {hasCharging && (
          <p className="text-sm text-amber-700 font-medium mb-4">
            Goal 4 dataset active: charging partworths visible.
          </p>
        )}

        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left py-3 px-4 text-gray-500 font-medium">Attribute</th>
                <th className="text-left py-3 px-4 text-gray-500 font-medium">Level</th>
                <HeaderCell
                  segKey="core"
                  label={(
                    <>
                      Urban Young<br />Professionals (Core)
                    </>
                  )}
                />
                <HeaderCell segKey="broad"   label={SEGMENT_NAMES.broad} />
                <HeaderCell segKey="premium" label={SEGMENT_NAMES.premium} />
                <HeaderCell label="All consumers" />
              </tr>
            </thead>
            <tbody>
              {attrOrder.map((attr) => {
                const attrRows = grouped[attr] ?? [];
                return attrRows.map((r, i) => (
                  <tr key={`${attr}-${r.level ?? 'single'}-${i}`} className="border-b border-gray-100 last:border-0">
                    {i === 0 && (
                      <td
                        className="py-2 px-4 font-semibold text-gray-800 align-top"
                        rowSpan={attrRows.length}
                      >
                        {attrLabels[attr]}
                      </td>
                    )}
                    <td className="py-2 px-4 text-gray-700">
                      {r.isPrice ? <span className="text-xs text-gray-500">per +$400</span> : r.label}
                    </td>
                    <Cell value={r.values.core} />
                    <Cell value={r.values.broad} />
                    <Cell value={r.values.premium} />
                    <Cell value={r.values.all} />
                  </tr>
                ));
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
