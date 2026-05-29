import { SEGMENT_COLORS, SEGMENT_NAMES } from '../../data/constants';
import { formatPercent } from '../../utils/formatters';

/**
 * Horizontal bar showing Voltis's share within each of the 3 segments.
 * segmentShares = { core: 0..1, broad: 0..1, premium: 0..1 } (Voltis's share in each segment)
 */
export default function SegmentBars({ segmentShares, title = 'Appeal by segment' }) {
  const entries = [
    { key: 'core',    share: segmentShares.core    ?? 0 },
    { key: 'broad',   share: segmentShares.broad   ?? 0 },
    { key: 'premium', share: segmentShares.premium ?? 0 },
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="text-sm font-semibold text-gray-700 mb-3">{title}</div>
      <div className="space-y-2.5">
        {entries.map(({ key, share }) => {
          const color = SEGMENT_COLORS[key];
          const pct = Math.max(0, Math.min(1, share));
          return (
            <div key={key}>
              <div className="flex justify-between text-xs mb-0.5">
                <span className="text-gray-700 font-medium">{SEGMENT_NAMES[key]}</span>
                <span className="font-mono tabular-nums text-gray-700">{formatPercent(share)}</span>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full transition-all duration-300"
                  style={{ width: `${pct * 100}%`, backgroundColor: color.bg }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
