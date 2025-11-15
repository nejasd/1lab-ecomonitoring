import React from 'react';
import './App.css';
import StationsTable from './components/StationsTable';
import MeasurementsTable from './components/MeasurementsTable';
import './components/DataTable.css';

function App() {
  const [view, setView] = React.useState('stations');

  return (
    <div className="App">
      <header className="App-header">
        <div className="app-title">
          <h1>Eco Monitoring</h1>
          <div className="muted">Live stations & measurements</div>
        </div>
      </header>

      <main className="container">
        <div className="view-toggle">
          <button className={view === 'stations' ? 'active' : ''} onClick={() => setView('stations')}>Stations</button>
          <button className={view === 'measurements' ? 'active' : ''} onClick={() => setView('measurements')}>Measurements</button>
        </div>

        {view === 'stations' ? <StationsTable /> : <MeasurementsTable />}
      </main>
    </div>
  );
}

export default App;
