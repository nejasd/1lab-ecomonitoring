import React, { useState } from 'react';
import './WaterMixing.css';

const RANGES = {
  Cbg: { min: 0, max: 1, unit: 'mg/L', label: 'Background Concentration (Cbg)', hint: '0-1 mg/L' },
  Cd: { min: 0.1, max: 50, unit: 'mg/L', label: 'Discharge Concentration (Cd)', hint: '0.1-50 mg/L' },
  Qr: { min: 1, max: 1000, unit: 'm³/s', label: 'River Flow Rate (Qr)', hint: '1-1000 m³/s' },
  Qd: { min: 0.01, max: 5, unit: 'm³/s', label: 'Discharge Flow Rate (Qd)', hint: '0.01-5 m³/s' },
  n: { min: 1, max: 5, unit: '', label: 'Mixing Coefficient (n)', hint: '1-5' },
};

export default function WaterMixingForm({ onCalculate, loading }) {
  const [formData, setFormData] = useState({
    river: '',
    Cbg: '',
    Cd: '',
    Qr: '',
    Qd: '',
    n: '',
    pollutant: '',
    save: false,
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (formData.save && !formData.river.trim()) {
      newErrors.river = 'River name required when saving';
    }

    ['Cbg', 'Cd', 'Qr', 'Qd', 'n'].forEach((field) => {
      const val = parseFloat(formData[field]);
      if (isNaN(val)) {
        newErrors[field] = `${field} is required`;
      } else {
        const range = RANGES[field];
        if (val < range.min || val > range.max) {
          newErrors[field] = `Must be ${range.hint}`;
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      river: formData.river.trim() || 'Unknown',
      Cbg: parseFloat(formData.Cbg),
      Cd: parseFloat(formData.Cd),
      Qr: parseFloat(formData.Qr),
      Qd: parseFloat(formData.Qd),
      n: parseFloat(formData.n),
      pollutant: formData.pollutant.trim() || undefined,
      save: formData.save,
    };

    onCalculate(payload);
  };

  const handleGenerate = async () => {
    try {
      const res = await fetch('/api/water-mixing/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ river: formData.river || 'Test River' }),
      });

      if (!res.ok) throw new Error('Failed to generate data');

      const { data } = await res.json();
      setFormData((prev) => ({
        ...prev,
        river: data.river,
        Cbg: data.Cbg.toString(),
        Cd: data.Cd.toString(),
        Qr: data.Qr.toString(),
        Qd: data.Qd.toString(),
        n: data.n.toString(),
      }));
      setErrors({});
    } catch (error) {
      console.error('Generate error:', error);
      alert('Failed to generate synthetic data');
    }
  };

  return (
    <div className="water-mixing-form">
      <h2>Water Mixing Calculator (ГДС Methodology)</h2>
      <p className="form-description">
        Calculate maximum concentration in a water body after discharge mixing using simplified regulatory model.
      </p>

      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="river">
              River Name {formData.save && <span className="required">*</span>}
            </label>
            <input
              type="text"
              id="river"
              name="river"
              value={formData.river}
              onChange={handleChange}
              placeholder="e.g., Dnipro"
              className={errors.river ? 'error' : ''}
            />
            {errors.river && <span className="error-text">{errors.river}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="pollutant">Pollutant (optional)</label>
            <input
              type="text"
              id="pollutant"
              name="pollutant"
              value={formData.pollutant}
              onChange={handleChange}
              placeholder="e.g., Ammonium, Phosphates"
            />
          </div>
        </div>

        <div className="form-grid">
          {Object.keys(RANGES).map((field) => {
            const range = RANGES[field];
            return (
              <div key={field} className="form-group">
                <label htmlFor={field}>
                  {range.label} <span className="required">*</span>
                </label>
                <input
                  type="number"
                  id={field}
                  name={field}
                  value={formData[field]}
                  onChange={handleChange}
                  placeholder={range.hint}
                  step="any"
                  className={errors[field] ? 'error' : ''}
                />
                {errors[field] && <span className="error-text">{errors[field]}</span>}
                <small className="hint">{range.hint}</small>
              </div>
            );
          })}
        </div>

        <div className="form-actions">
          <div className="checkbox-group">
            <label>
              <input
                type="checkbox"
                name="save"
                checked={formData.save}
                onChange={handleChange}
              />
              Save to database
            </label>
          </div>

          <div className="button-group">
            <button type="button" onClick={handleGenerate} className="btn-secondary">
              Generate Test Data
            </button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Calculating...' : 'Calculate'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
