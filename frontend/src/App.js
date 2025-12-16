import React from 'react';
import './App.css';
import StationsTable from './components/StationsTable';
import MeasurementsTable from './components/MeasurementsTable';
import WaterMixingForm from './components/WaterMixingForm';
import WaterMixingResult from './components/WaterMixingResult';
import './components/DataTable.css';

function App() {
  const [view, setView] = React.useState('stations');
  const [calculationResult, setCalculationResult] = React.useState(null);
  const [calculationError, setCalculationError] = React.useState(null);
  const [loading, setLoading] = React.useState(false);

  const handleCalculate = async (payload) => {
    setLoading(true);
    setCalculationError(null);
    setCalculationResult(null);

    try {
      const API_BASE = process.env.REACT_APP_API_BASE || '';
      const res = await fetch(`${API_BASE}/api/water-mixing/calc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Calculation failed');
      }

      setCalculationResult(data.data);
    } catch (error) {
      setCalculationError(error.message || 'Failed to calculate');
    } finally {
      setLoading(false);
    }
  };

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
          <button className={view === 'water-mixing' ? 'active' : ''} onClick={() => setView('water-mixing')}>Water Mixing</button>
        </div>

        {view === 'stations' && <StationsTable />}
        {view === 'measurements' && <MeasurementsTable />}
        {view === 'water-mixing' && (
          <>
            <WaterMixingForm onCalculate={handleCalculate} loading={loading} />
            <WaterMixingResult result={calculationResult} error={calculationError} />
          </>
        )}
      </main>
    </div>
  );
}

export default App;
