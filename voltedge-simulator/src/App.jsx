import { useState } from 'react';
import { SimulationProvider } from './context/SimulationContext';
import TabNav from './components/layout/TabNav';
import ErrorBoundary from './components/layout/ErrorBoundary';
import TaskGuideScreen from './components/task-guide/TaskGuideScreen';
import AvgPartworthsScreen from './components/avg-partworths/AvgPartworthsScreen';
import PartworthsScreen from './components/partworths/PartworthsScreen';
import WTPScreen from './components/wtp/WTPScreen';
import CompetitorsScreen from './components/competitors/CompetitorsScreen';
import SimulatorScreen from './components/simulator/SimulatorScreen';

export default function App() {
  const [activeTab, setActiveTab] = useState('task-guide');

  return (
    <SimulationProvider>
      <div className="h-screen flex flex-col bg-slate-50">
        <TabNav activeTab={activeTab} onTabChange={setActiveTab} />
        <main className="flex-1 overflow-hidden">
          <ErrorBoundary key={activeTab}>
            {activeTab === 'task-guide' && <TaskGuideScreen />}
            {activeTab === 'avg-partworths' && <AvgPartworthsScreen />}
            {activeTab === 'partworths' && <PartworthsScreen />}
            {activeTab === 'wtp' && <WTPScreen />}
            {activeTab === 'competitors' && <CompetitorsScreen />}
            {activeTab === 'simulator' && <SimulatorScreen />}
          </ErrorBoundary>
        </main>
      </div>
    </SimulationProvider>
  );
}
