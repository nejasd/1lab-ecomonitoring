import React, { useEffect, useState } from 'react';
import './DataTable.css';

export default function DataTable() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
+
+  const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:3000';
+
+  useEffect(() => {
+    fetchData();
+  }, []);
+
+  async function fetchData() {
+    setLoading(true);
+    setError(null);
+    try {
+      const res = await fetch(`${API_BASE}/api/stations`);
+      if (!res.ok) throw new Error(`API ${res.status}`);
+      const json = await res.json();
+      setData(json.data || []);
+    } catch (e) {
+      setError(e.message || 'Fetch error');
+    } finally {
import React, { useEffect, useState } from 'react';
import './DataTable.css';

export default function DataTable() {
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
      const res = await fetch(`${API_BASE}/api/stations`);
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
      {loading && <div className="loader">Loading...</div>}
      {error && <div className="error">Error: {error}</div>}
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Location</th>
            <th>Source</th>
            <th>Last Measurement</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.length === 0 && !loading && (
            <tr>
              <td colSpan="5">No stations</td>
            </tr>
          )}
          {data.map((row) => (
            <tr key={row._id}>
              <td>{row.name}</td>
              <td>{row.location}</td>
              <td>{row.source}</td>
              <td>{row.last_measurement ? new Date(row.last_measurement).toLocaleString() : '-'}</td>
              <td>
                <button onClick={() => alert(JSON.stringify(row, null, 2))}>View</button>
                <button onClick={() => navigator.clipboard.writeText(row._id)}>Copy ID</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
