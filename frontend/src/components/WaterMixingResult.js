import React from 'react';
import './WaterMixing.css';

export default function WaterMixingResult({ result, error }) {
  if (error) {
    return (
      <div className="result-card error-card">
        <h3>❌ Calculation Error</h3>
        <p className="error-message">{error}</p>
      </div>
    );
  }

  if (!result) return null;

  const { inputs, intermediate, result: calc, metadata, saved } = result;

  return (
    <div className="water-mixing-result">
      <div className="result-header">
        <h3>✅ Calculation Results</h3>
        {saved && (
          <div className="saved-badge">
            Saved to DB (ID: {saved.id.slice(-6)})
          </div>
        )}
      </div>

      {/* Main Result */}
      <div className="result-card main-result">
        <h4>Maximum Concentration (Cmax)</h4>
        <div className="result-value-large">
          {calc.Cmax.toFixed(4)} <span className="unit">mg/L</span>
        </div>
        <div className="result-metrics">
          <div className="metric">
            <span className="metric-label">Reduction from discharge:</span>
            <span className="metric-value">{calc.reductionPercent.toFixed(1)}%</span>
          </div>
          <div className="metric">
            <span className="metric-label">Increase over background:</span>
            <span className="metric-value">
              {calc.increaseOverBackground > 0 ? '+' : ''}
              {calc.increaseOverBackground.toFixed(1)}%
            </span>
          </div>
        </div>
      </div>

      {/* Input Parameters */}
      <div className="result-card">
        <h4>Input Parameters</h4>
        <div className="params-grid">
          <div className="param-item">
            <span className="param-label">Cbg (Background):</span>
            <span className="param-value">{inputs.Cbg} mg/L</span>
          </div>
          <div className="param-item">
            <span className="param-label">Cd (Discharge):</span>
            <span className="param-value">{inputs.Cd} mg/L</span>
          </div>
          <div className="param-item">
            <span className="param-label">Qr (River flow):</span>
            <span className="param-value">{inputs.Qr} m³/s</span>
          </div>
          <div className="param-item">
            <span className="param-label">Qd (Discharge flow):</span>
            <span className="param-value">{inputs.Qd} m³/s</span>
          </div>
          <div className="param-item">
            <span className="param-label">n (Mixing coeff.):</span>
            <span className="param-value">{inputs.n}</span>
          </div>
        </div>
      </div>

      {/* Intermediate Calculations */}
      <div className="result-card">
        <h4>Intermediate Calculations</h4>
        <div className="params-grid">
          <div className="param-item">
            <span className="param-label">Total Flow (Qtotal):</span>
            <span className="param-value">{intermediate.Qtotal} m³/s</span>
          </div>
          <div className="param-item">
            <span className="param-label">Background Mass:</span>
            <span className="param-value">{intermediate.massBg.toFixed(4)} mg/s</span>
          </div>
          <div className="param-item">
            <span className="param-label">Discharge Mass:</span>
            <span className="param-value">{intermediate.massDischarge.toFixed(4)} mg/s</span>
          </div>
          <div className="param-item">
            <span className="param-label">Total Mass:</span>
            <span className="param-value">{intermediate.massTotal.toFixed(4)} mg/s</span>
          </div>
          <div className="param-item">
            <span className="param-label">Cmix (Complete mixing):</span>
            <span className="param-value">{intermediate.Cmix.toFixed(4)} mg/L</span>
          </div>
          <div className="param-item">
            <span className="param-label">Dilution Ratio:</span>
            <span className="param-value">{(intermediate.dilutionRatio * 100).toFixed(2)}%</span>
          </div>
        </div>
      </div>

      {/* Visual Representation */}
      <div className="result-card">
        <h4>Concentration Comparison</h4>
        <div className="concentration-bars">
          <div className="bar-item">
            <div className="bar-label">Background (Cbg)</div>
            <div className="bar-wrapper">
              <div
                className="bar bar-bg"
                style={{ width: `${(inputs.Cbg / inputs.Cd) * 100}%` }}
              >
                {inputs.Cbg > 0.01 && <span>{inputs.Cbg}</span>}
              </div>
            </div>
          </div>
          <div className="bar-item">
            <div className="bar-label">Discharge (Cd)</div>
            <div className="bar-wrapper">
              <div className="bar bar-discharge" style={{ width: '100%' }}>
                <span>{inputs.Cd}</span>
              </div>
            </div>
          </div>
          <div className="bar-item">
            <div className="bar-label">Maximum (Cmax)</div>
            <div className="bar-wrapper">
              <div
                className="bar bar-max"
                style={{ width: `${(calc.Cmax / inputs.Cd) * 100}%` }}
              >
                <span>{calc.Cmax.toFixed(3)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Metadata */}
      <div className="result-card metadata">
        <h4>Methodology</h4>
        <p>
          <strong>Formula:</strong> <code>{metadata.formula}</code>
        </p>
        <p>
          <strong>Method:</strong> {metadata.methodology}
        </p>
        <p className="muted">{metadata.notes}</p>
      </div>
    </div>
  );
}
