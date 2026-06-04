import { PRICE_MIN, PRICE_MAX, PRICE_SLIDER_STEP } from '../../data/constants';
import { formatCurrency } from '../../utils/formatters';

export default function PriceSlider({ value, onChange, disabled = false, label = 'Price' }) {
  return (
    <div className="mb-4">
      <label className="text-sm font-semibold text-gray-700 mb-2 block">{label}</label>
      <div className="text-3xl font-bold text-gray-900 font-mono tabular-nums mb-2">
        {formatCurrency(value)}
      </div>
      <input
        type="range"
        min={PRICE_MIN}
        max={PRICE_MAX}
        step={PRICE_SLIDER_STEP}
        value={value}
        onChange={(e) => !disabled && onChange(Number(e.target.value))}
        className={`w-full ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
        disabled={disabled}
      />
      <div className="flex justify-between text-xs text-gray-400 mt-1">
        <span>{formatCurrency(PRICE_MIN)}</span>
        <span>{formatCurrency(PRICE_MAX)}</span>
      </div>
    </div>
  );
}
