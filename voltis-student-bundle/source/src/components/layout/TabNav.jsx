const TABS = [
  { id: 'task-guide', label: 'Task Guide' },
  { id: 'avg-partworths', label: 'Average Partworths' },
  { id: 'partworths', label: 'Individual Partworths' },
  { id: 'wtp', label: 'Willingness to Pay' },
  { id: 'competitors', label: 'Competitors' },
  { id: 'simulator', label: 'Simulator' },
];

export default function TabNav({ activeTab, onTabChange }) {
  return (
    <nav className="bg-white border-b border-gray-200 px-6">
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-1.5 py-3 text-xl tracking-tight">
          <span className="font-bold text-voltedge-dark">Voltis</span>
          <span className="text-gray-500">Conjoint Simulation</span>
        </div>
        <div className="flex gap-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-voltedge text-voltedge-dark'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}
