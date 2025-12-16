/**
 * Water Mixing Calculator (ГДС methodology)
 * Simplified regulatory model for maximally polluted stream
 * 
 * Formula: Cmax = (Cbg * Qr + Cd * Qd) / (Qr + Qd) * n
 * 
 * Where:
 * - Cbg: Background concentration before discharge (mg/L)
 * - Cd: Pollutant concentration in wastewater (mg/L)
 * - Qr: River flow rate (m³/s)
 * - Qd: Wastewater discharge flow rate (m³/s)
 * - n: Coefficient of non-uniformity or incomplete mixing (1-5+)
 */

/**
 * Validates input parameters
 * @param {Object} params - Input parameters
 * @throws {Error} If validation fails
 */
function validateInputs({ Cbg, Cd, Qr, Qd, n }) {
  const errors = [];

  if (typeof Cbg !== 'number' || Cbg < 0) {
    errors.push('Cbg must be a non-negative number');
  }
  if (typeof Cd !== 'number' || Cd < 0) {
    errors.push('Cd must be a non-negative number');
  }
  if (typeof Qr !== 'number' || Qr <= 0) {
    errors.push('Qr must be a positive number');
  }
  if (typeof Qd !== 'number' || Qd <= 0) {
    errors.push('Qd must be a positive number');
  }
  if (typeof n !== 'number' || n < 1) {
    errors.push('n must be a number >= 1');
  }

  if (errors.length > 0) {
    throw new Error(`Validation failed: ${errors.join('; ')}`);
  }
}

/**
 * Calculates maximum concentration in the mixing zone
 * @param {Object} payload - Input parameters
 * @param {number} payload.Cbg - Background concentration (mg/L)
 * @param {number} payload.Cd - Discharge concentration (mg/L)
 * @param {number} payload.Qr - River flow rate (m³/s)
 * @param {number} payload.Qd - Discharge flow rate (m³/s)
 * @param {number} payload.n - Mixing coefficient (dimensionless, 1-5+)
 * @returns {Object} Calculation results with intermediate values
 */
export function compute({ Cbg, Cd, Qr, Qd, n }) {
  // Validate inputs
  validateInputs({ Cbg, Cd, Qr, Qd, n });

  // Total flow rate
  const Qtotal = Qr + Qd;

  // Mass balance: total pollutant mass
  const massBg = Cbg * Qr;
  const massDischarge = Cd * Qd;
  const massTotal = massBg + massDischarge;

  // Concentration after complete mixing (theoretical)
  const Cmix = massTotal / Qtotal;

  // Maximum concentration in the most polluted stream
  // (accounting for incomplete mixing)
  const Cmax = Cmix * n;

  // Dilution ratio (fraction of river water in mixture)
  const dilutionRatio = Qr / Qtotal;

  // Discharge ratio (fraction of wastewater in mixture)
  const dischargeRatio = Qd / Qtotal;

  // Concentration reduction from discharge to mixed
  const reductionPercent = Cd > 0 ? ((Cd - Cmax) / Cd) * 100 : 0;

  // Increase over background
  const increaseOverBackground = Cbg > 0 ? ((Cmax - Cbg) / Cbg) * 100 : 0;

  return {
    // Input parameters (normalized)
    inputs: {
      Cbg: Number(Cbg.toFixed(6)),
      Cd: Number(Cd.toFixed(6)),
      Qr: Number(Qr.toFixed(6)),
      Qd: Number(Qd.toFixed(6)),
      n: Number(n.toFixed(3)),
    },
    // Intermediate calculations
    intermediate: {
      Qtotal: Number(Qtotal.toFixed(6)),
      massBg: Number(massBg.toFixed(6)),
      massDischarge: Number(massDischarge.toFixed(6)),
      massTotal: Number(massTotal.toFixed(6)),
      Cmix: Number(Cmix.toFixed(6)),
      dilutionRatio: Number(dilutionRatio.toFixed(6)),
      dischargeRatio: Number(dischargeRatio.toFixed(6)),
    },
    // Results
    result: {
      Cmax: Number(Cmax.toFixed(6)),
      reductionPercent: Number(reductionPercent.toFixed(2)),
      increaseOverBackground: Number(increaseOverBackground.toFixed(2)),
    },
    // Metadata
    metadata: {
      formula: 'Cmax = (Cbg * Qr + Cd * Qd) / (Qr + Qd) * n',
      methodology: 'ГДС (Maximum Permissible Discharge)',
      notes: 'Simplified regulatory model for maximally polluted stream',
    },
  };
}

/**
 * Generates synthetic data for testing
 * @param {Object} options - Generation options
 * @param {string} options.river - River name
 * @param {number} options.seasonalPhase - Phase for seasonal variation (0-2π)
 * @returns {Object} Generated parameters
 */
export function generateSyntheticData({ river = 'Test River', seasonalPhase = 0 } = {}) {
  // Qr: seasonal sinusoid + noise (1-1000 m³/s)
  const baseQr = 100 + 80 * Math.sin(seasonalPhase);
  const Qr = Math.max(1, baseQr + (Math.random() - 0.5) * 20);

  // Qd: constant + random peaks (0.01-5 m³/s)
  const baseQd = 0.5;
  const peakMultiplier = Math.random() < 0.1 ? 2 + Math.random() * 3 : 1;
  const Qd = Math.max(0.01, baseQd * peakMultiplier + (Math.random() - 0.5) * 0.2);

  // Cbg: 0-1 mg/L (for nutrients like ammonium/phosphates)
  const Cbg = Math.random() * 1;

  // Cd: 0.1-50 mg/L
  const Cd = 0.1 + Math.random() * 49.9;

  // n: 1-5
  const n = 1 + Math.random() * 4;

  return {
    river,
    Qr: Number(Qr.toFixed(3)),
    Qd: Number(Qd.toFixed(3)),
    Cbg: Number(Cbg.toFixed(3)),
    Cd: Number(Cd.toFixed(3)),
    n: Number(n.toFixed(2)),
  };
}

export default { compute, generateSyntheticData };
