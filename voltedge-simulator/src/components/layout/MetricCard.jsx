export default function MetricCard({ label, value, subtitle, colorClass }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 flex-1 min-w-0">
      <div className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
        {label}
      </div>
      <div className={`text-2xl font-bold font-mono tabular-nums transition-all duration-300 ${colorClass || 'text-gray-900'}`}>
        {value}
      </div>
      {subtitle && (
        <div className="text-xs text-gray-400 mt-1 font-mono tabular-nums">
          {subtitle}
        </div>
      )}
    </div>
  );
}
