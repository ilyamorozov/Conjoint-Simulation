import { LEVEL_LABELS, PRODUCT_NAMES, PRODUCT_COLORS } from '../../data/constants';
import { formatCurrency, formatPercent } from '../../utils/formatters';

/**
 * Goal 3/4 portfolio table. Rows are products (Voltis One, Voltis Two, Altro, Drivon).
 * Columns: Config / Price / Share / Units / Profit. Profit only shown for Voltis products.
 */
export default function PortfolioTable({ portfolio }) {
  if (!portfolio) return null;
  const rows = portfolio.perProduct;

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="px-4 py-2.5 border-b border-gray-200 bg-gray-50">
        <h4 className="font-semibold text-gray-900">Market outcome</h4>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left py-2 px-4 text-gray-500 font-medium">Product</th>
            <th className="text-left py-2 px-4 text-gray-500 font-medium">Configuration</th>
            <th className="text-right py-2 px-4 text-gray-500 font-medium">Price</th>
            <th className="text-right py-2 px-4 text-gray-500 font-medium">Share</th>
            <th className="text-right py-2 px-4 text-gray-500 font-medium">Units</th>
            <th className="text-right py-2 px-4 text-gray-500 font-medium">Profit</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const color = PRODUCT_COLORS[row.id];
            const isVoltis = row.owner === 'voltis';
            return (
              <tr key={row.id} className="border-b border-gray-100 last:border-0">
                <td className="py-2.5 px-4">
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-block w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: color?.bg ?? '#888' }}
                    />
                    <span className={`font-semibold ${isVoltis ? 'text-voltedge-dark' : 'text-gray-800'}`}>
                      {PRODUCT_NAMES[row.id] ?? row.id}
                    </span>
                  </div>
                </td>
                <td className="py-2.5 px-4 text-gray-600 text-xs">
                  {LEVEL_LABELS.speed[row.config.speed]} · {LEVEL_LABELS.battery[row.config.battery]} · {LEVEL_LABELS.weight[row.config.weight]}
                  {row.config.charging === 'ultra' && <span className="ml-1 text-teal-700 font-medium">⚡</span>}
                </td>
                <td className="py-2.5 px-4 text-right font-mono tabular-nums text-gray-900">
                  {formatCurrency(row.config.price)}
                </td>
                <td className="py-2.5 px-4 text-right font-mono tabular-nums text-gray-900">
                  {formatPercent(row.share)}
                </td>
                <td className="py-2.5 px-4 text-right font-mono tabular-nums text-gray-900">
                  {row.units.toLocaleString()}
                </td>
                <td
                  className={`py-2.5 px-4 text-right font-mono tabular-nums font-semibold ${
                    row.profit === null ? 'text-gray-400' : row.profit >= 0 ? 'text-emerald-600' : 'text-red-600'
                  }`}
                >
                  {row.profit === null ? '—' : formatCurrency(row.profit)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
