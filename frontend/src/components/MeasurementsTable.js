import React, { useEffect, useState } from 'react';
import './DataTable.css';

export default function MeasurementsTable() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const API_BASE = process.env.REACT_APP_API_BASE || '';

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function fetchData() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/measurements`);
      if (!res.ok) throw new Error(`API ${res.status}`);
      const json = await res.json();
      setData(json.data || []);
    } catch (e) {
      setError(e.message || 'Fetch error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="data-table">
      <div className="table-header">
        <button onClick={fetchData}>Refresh</button>
      </div>
      {loading && <div className="loader">Loading...</div>}
      {error && <div className="error">Error: {error}</div>}
      <table>
        <thead>
          <tr>
            <th>Station</th>
            <th>Type</th>
            <th>Value</th>
            <th>Unit</th>
            <th>Measured At</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.length === 0 && !loading && (
            <tr>
              <td colSpan="6">No measurements</td>
            </tr>
          )}
          {data.map((row) => (
            <tr key={row._id}>
              <td>{row.station_id || (row.stationId && row.stationId.name) || '-'}</td>
              <td>{row.type || '-'}</td>
              <td>{row.value ?? (row.pollutants && row.pollutants.length ? row.pollutants[0].value : '-')}</td>
              <td>{row.unit || (row.pollutants && row.pollutants[0] && row.pollutants[0].unit) || '-'}</td>
              <td>{row.measuredAt ? new Date(row.measuredAt).toLocaleString() : (row.measurement_time ? new Date(row.measurement_time).toLocaleString() : '-')}</td>
              <td className="actions">
                <button className="view" onClick={() => alert(JSON.stringify(row, null, 2))}>View</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
