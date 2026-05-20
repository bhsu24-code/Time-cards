import { useState, useCallback } from 'react';
import ImageCapture from './components/ImageCapture';
import TimeReport from './components/TimeReport';
import { loadEntries } from './utils/dataStore';

export default function App() {
  const [tab, setTab] = useState('capture');
  const [entries, setEntries] = useState(loadEntries);

  const refresh = useCallback(() => setEntries(loadEntries()), []);

  const handleNewEntry = useCallback((entry) => {
    setEntries((prev) => [...prev, entry]);
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1>⏱ Work Hours</h1>
      </header>

      <main className="app-main">
        {tab === 'capture' ? (
          <ImageCapture onNewEntry={handleNewEntry} />
        ) : (
          <TimeReport entries={entries} onEntriesChanged={refresh} />
        )}
      </main>

      <nav className="app-nav">
        <button className={tab === 'capture' ? 'active' : ''} onClick={() => setTab('capture')}>
          📷<span>Add Photos</span>
        </button>
        <button className={tab === 'report' ? 'active' : ''} onClick={() => setTab('report')}>
          📊<span>Report</span>
        </button>
      </nav>
    </div>
  );
}
