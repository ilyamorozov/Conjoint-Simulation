import { competitors, incumbentVoltis, manufacturingCosts } from '../../data/dataset';
import { LEVEL_LABELS, ATTRIBUTE_LABELS, PRODUCT_COLORS } from '../../data/constants';
import { formatCurrency } from '../../utils/formatters';
import { useSimulation } from '../../context/SimulationContext';

function ProductCard({ product, colorKey, badge }) {
  const color = PRODUCT_COLORS[colorKey];
  return (
    <div
      className="bg-white rounded-lg border border-gray-200 overflow-hidden"
      style={{ borderTopColor: color.bg, borderTopWidth: 4 }}
    >
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">{product.name}</h3>
          {badge && (
            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-100 text-teal-800">
              {badge}
            </span>
          )}
        </div>
        <table className="w-full text-sm">
          <tbody>
            <tr className="border-b border-gray-100">
              <td className="py-2 text-gray-500 font-medium">Max Speed</td>
              <td className="py-2 text-right font-semibold text-gray-900">{LEVEL_LABELS.speed[product.speed]}</td>
            </tr>
            <tr className="border-b border-gray-100">
              <td className="py-2 text-gray-500 font-medium">Battery Range</td>
              <td className="py-2 text-right font-semibold text-gray-900">{LEVEL_LABELS.battery[product.battery]}</td>
            </tr>
            <tr className="border-b border-gray-100">
              <td className="py-2 text-gray-500 font-medium">Weight</td>
              <td className="py-2 text-right font-semibold text-gray-900">{LEVEL_LABELS.weight[product.weight]}</td>
            </tr>
            <tr>
              <td className="py-2 text-gray-500 font-medium">Price</td>
              <td className="py-2 text-right font-bold text-gray-900 text-lg font-mono">{formatCurrency(product.price)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function CompetitorsScreen() {
  const { goal } = useSimulation();
  // Voltis One only exists in Goals 3 and 4 (after the launch).
  const showIncumbent = goal >= 3;
  const showCharging = goal >= 4;

  const cards = showIncumbent
    ? [
        { data: incumbentVoltis, colorKey: 'voltis_one', badge: 'Your product' },
        { data: competitors[0], colorKey: 'altro', badge: 'Competitor' },
        { data: competitors[1], colorKey: 'drivon', badge: 'Competitor' },
      ]
    : [
        { data: competitors[0], colorKey: 'altro', badge: 'Competitor' },
        { data: competitors[1], colorKey: 'drivon', badge: 'Competitor' },
      ];

  return (
    <div className="p-6 h-full overflow-y-auto">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Competitor products</h2>

        <div className={`grid ${showIncumbent ? 'grid-cols-3' : 'grid-cols-2'} gap-6 mb-8`}>
          {cards.map(({ data, colorKey, badge }) => (
            <ProductCard key={data.id} product={data} colorKey={colorKey} badge={badge} />
          ))}
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Your manufacturing costs</h3>
          <p className="text-base text-gray-800 mb-3">
            <span className="font-semibold">Base cost:</span>{' '}
            <span className="font-mono font-semibold">{formatCurrency(manufacturingCosts.base)}</span>
            . Add component costs below.
          </p>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-1 text-gray-500 font-medium">Component</th>
                <th className="text-left py-1 text-gray-500 font-medium">Level</th>
                <th className="text-right py-1 text-gray-500 font-medium">Added cost</th>
              </tr>
            </thead>
            <tbody>
              {['speed', 'battery', 'weight', ...(showCharging ? ['charging'] : [])].map((attr) =>
                Object.entries(manufacturingCosts[attr]).map(([level, cost], i) => (
                  <tr key={`${attr}-${level}`} className={i === 0 ? 'border-t border-gray-100' : ''}>
                    {i === 0 && (
                      <td className="py-1 font-medium text-gray-700" rowSpan={Object.keys(manufacturingCosts[attr]).length}>
                        {ATTRIBUTE_LABELS[attr].name}
                      </td>
                    )}
                    <td className="py-1 text-gray-600">{LEVEL_LABELS[attr][level]}</td>
                    <td className="py-1 text-right font-mono tabular-nums text-gray-800">
                      +{formatCurrency(cost)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
