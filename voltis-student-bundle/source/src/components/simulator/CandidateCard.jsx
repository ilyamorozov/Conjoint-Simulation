import { LEVEL_LABELS, SEGMENT_COLORS, SEGMENT_SHORT } from '../../data/constants';
import { formatCurrency, formatPercent } from '../../utils/formatters';

/**
 * A saved-candidate summary card. Shows config, price, headline metrics, and
 * segment-appeal mini-bars. Used in Goal 1 saved list and Goal 2 comparison.
 */
export default function CandidateCard({
  candidate,
  selectable = false,
  selected = false,
  onSelect,
  onRemove,
  onLoad,
}) {
  const { label, config, snapshot } = candidate;
  const segments = ['core', 'broad', 'premium'];

  return (
    <div
      className={`bg-white rounded-lg border-2 p-4 transition-all ${
        selected ? 'border-voltedge ring-2 ring-voltedge/30' : 'border-gray-200'
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          {selectable && (
            <input
              type="radio"
              checked={selected}
              onChange={onSelect}
              className="w-4 h-4 accent-teal-600"
            />
          )}
          <h4 className="font-bold text-gray-900">{label}</h4>
        </div>
        {onRemove && (
          <button
            onClick={onRemove}
            className="text-xs text-gray-400 hover:text-red-600"
            title="Remove candidate"
          >
            ✕
          </button>
        )}
      </div>

      <div className="text-sm text-gray-600 mb-3 space-y-0.5">
        <div>{LEVEL_LABELS.speed[config.speed]} · {LEVEL_LABELS.battery[config.battery]} · {LEVEL_LABELS.weight[config.weight]}</div>
        {config.charging === 'ultra' && <div className="text-teal-700 font-medium">⚡ Ultra-fast charging</div>}
        <div className="font-mono font-semibold text-gray-900 text-base">{formatCurrency(config.price)}</div>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center mb-3 text-xs">
        <div>
          <div className="text-gray-400">Share</div>
          <div className="font-mono font-semibold text-gray-900">{formatPercent(snapshot.share)}</div>
        </div>
        <div>
          <div className="text-gray-400">Units</div>
          <div className="font-mono font-semibold text-gray-900">{snapshot.units.toLocaleString()}</div>
        </div>
        <div>
          <div className="text-gray-400">Profit</div>
          <div className={`font-mono font-semibold ${snapshot.profit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
            {formatCurrency(snapshot.profit)}
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        {segments.map((seg) => {
          const share = snapshot.segmentShares?.[seg]?.voltis ?? 0;
          const pct = Math.max(0, Math.min(1, share));
          return (
            <div key={seg}>
              <div className="flex justify-between text-xs mb-0.5">
                <span className="text-gray-600">{SEGMENT_SHORT[seg]}</span>
                <span className="font-mono tabular-nums text-gray-700">{formatPercent(share)}</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full" style={{ width: `${pct * 100}%`, backgroundColor: SEGMENT_COLORS[seg].bg }} />
              </div>
            </div>
          );
        })}
      </div>

      {onLoad && (
        <button
          onClick={onLoad}
          className="mt-3 w-full text-xs text-voltedge-dark hover:text-voltedge underline"
        >
          Load into Simulator
        </button>
      )}
    </div>
  );
}
