import { ATTRIBUTE_LABELS, LEVEL_LABELS } from '../../data/constants';

export default function AttributeSelector({ attribute, selected, onChange, disabled = false, levels = null }) {
  const meta = ATTRIBUTE_LABELS[attribute];
  const levelKeys = levels ?? Object.keys(LEVEL_LABELS[attribute]);

  return (
    <div className="mb-4">
      <label className="text-sm font-semibold text-gray-700 mb-2 block">{meta.name}</label>
      <div className={`grid gap-2`} style={{ gridTemplateColumns: `repeat(${levelKeys.length}, minmax(0, 1fr))` }}>
        {levelKeys.map((level) => {
          const isSelected = selected === level;
          return (
            <button
              key={level}
              onClick={() => !disabled && onChange(level)}
              disabled={disabled}
              className={`rounded-lg border-2 px-4 py-3 text-center transition-all ${
                isSelected
                  ? 'border-voltedge bg-voltedge-light ring-1 ring-voltedge'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
            >
              <div className="font-semibold text-gray-900 text-sm">{LEVEL_LABELS[attribute][level]}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
