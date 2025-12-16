import { compute, generateSyntheticData } from '../waterMixingCalculator.js';

describe('Water Mixing Calculator', () => {
  describe('compute()', () => {
    test('calculates Cmax correctly for basic scenario', () => {
      const input = {
        Cbg: 0.15,
        Cd: 12.5,
        Qr: 150.5,
        Qd: 0.85,
        n: 2.3,
      };

      const result = compute(input);

      // Manual calculation:
      // Qtotal = 150.5 + 0.85 = 151.35
      // massBg = 0.15 * 150.5 = 22.575
      // massDischarge = 12.5 * 0.85 = 10.625
      // massTotal = 33.2
      // Cmix = 33.2 / 151.35 = 0.219356...
      // Cmax = 0.219356 * 2.3 = 0.504519...

      expect(result.result.Cmax).toBeCloseTo(0.504519, 4);
      expect(result.intermediate.Qtotal).toBe(151.35);
      expect(result.intermediate.Cmix).toBeCloseTo(0.219356, 4);
      expect(result.inputs.Cbg).toBe(0.15);
      expect(result.inputs.n).toBe(2.3);
    });

    test('calculates zero background correctly', () => {
      const input = {
        Cbg: 0,
        Cd: 10,
        Qr: 100,
        Qd: 1,
        n: 1.5,
      };

      const result = compute(input);

      // Qtotal = 101
      // massTotal = 0 + 10*1 = 10
      // Cmix = 10/101 = 0.0990099...
      // Cmax = 0.0990099 * 1.5 = 0.148515...

      expect(result.result.Cmax).toBeCloseTo(0.148515, 4);
      expect(result.intermediate.massBg).toBe(0);
    });

    test('handles n=1 (perfect mixing)', () => {
      const input = {
        Cbg: 0.2,
        Cd: 20,
        Qr: 50,
        Qd: 0.5,
        n: 1,
      };

      const result = compute(input);

      // With n=1, Cmax should equal Cmix
      expect(result.result.Cmax).toBeCloseTo(result.intermediate.Cmix, 6);
    });

    test('calculates reduction percentage correctly', () => {
      const input = {
        Cbg: 0.1,
        Cd: 100,
        Qr: 1000,
        Qd: 1,
        n: 1,
      };

      const result = compute(input);

      // Cd = 100, so significant reduction expected
      expect(result.result.reductionPercent).toBeGreaterThan(90);
      expect(result.result.reductionPercent).toBeLessThanOrEqual(100);
    });

    test('calculates increase over background', () => {
      const input = {
        Cbg: 0.5,
        Cd: 50,
        Qr: 100,
        Qd: 2,
        n: 2,
      };

      const result = compute(input);

      // Should show increase since discharge introduces pollutant
      expect(result.result.increaseOverBackground).toBeGreaterThan(0);
    });

    test('validates Cbg must be non-negative', () => {
      const input = {
        Cbg: -0.5,
        Cd: 10,
        Qr: 100,
        Qd: 1,
        n: 1.5,
      };

      expect(() => compute(input)).toThrow(/Cbg must be a non-negative number/);
    });

    test('validates Cd must be non-negative', () => {
      const input = {
        Cbg: 0.5,
        Cd: -10,
        Qr: 100,
        Qd: 1,
        n: 1.5,
      };

      expect(() => compute(input)).toThrow(/Cd must be a non-negative number/);
    });

    test('validates Qr must be positive', () => {
      const input = {
        Cbg: 0.5,
        Cd: 10,
        Qr: 0,
        Qd: 1,
        n: 1.5,
      };

      expect(() => compute(input)).toThrow(/Qr must be a positive number/);
    });

    test('validates Qd must be positive', () => {
      const input = {
        Cbg: 0.5,
        Cd: 10,
        Qr: 100,
        Qd: -1,
        n: 1.5,
      };

      expect(() => compute(input)).toThrow(/Qd must be a positive number/);
    });

    test('validates n must be >= 1', () => {
      const input = {
        Cbg: 0.5,
        Cd: 10,
        Qr: 100,
        Qd: 1,
        n: 0.5,
      };

      expect(() => compute(input)).toThrow(/n must be a number >= 1/);
    });

    test('handles large flow rate differences', () => {
      const input = {
        Cbg: 0.1,
        Cd: 100,
        Qr: 10000,
        Qd: 0.01,
        n: 3,
      };

      const result = compute(input);

      // With very small Qd relative to Qr, dilution should be very high
      expect(result.result.Cmax).toBeLessThan(1);
      expect(result.intermediate.dilutionRatio).toBeGreaterThan(0.999);
    });

    test('handles edge case with equal flows', () => {
      const input = {
        Cbg: 1,
        Cd: 10,
        Qr: 50,
        Qd: 50,
        n: 1,
      };

      const result = compute(input);

      // With equal flows, Cmix = (1*50 + 10*50)/100 = 5.5
      expect(result.intermediate.Cmix).toBeCloseTo(5.5, 6);
      expect(result.intermediate.dilutionRatio).toBeCloseTo(0.5, 6);
      expect(result.intermediate.dischargeRatio).toBeCloseTo(0.5, 6);
    });

    test('returns all required fields in result structure', () => {
      const input = {
        Cbg: 0.2,
        Cd: 15,
        Qr: 200,
        Qd: 1.5,
        n: 2,
      };

      const result = compute(input);

      expect(result).toHaveProperty('inputs');
      expect(result).toHaveProperty('intermediate');
      expect(result).toHaveProperty('result');
      expect(result).toHaveProperty('metadata');

      expect(result.inputs).toHaveProperty('Cbg');
      expect(result.inputs).toHaveProperty('Cd');
      expect(result.inputs).toHaveProperty('Qr');
      expect(result.inputs).toHaveProperty('Qd');
      expect(result.inputs).toHaveProperty('n');

      expect(result.intermediate).toHaveProperty('Qtotal');
      expect(result.intermediate).toHaveProperty('Cmix');
      expect(result.intermediate).toHaveProperty('dilutionRatio');

      expect(result.result).toHaveProperty('Cmax');
      expect(result.result).toHaveProperty('reductionPercent');
      expect(result.result).toHaveProperty('increaseOverBackground');

      expect(result.metadata).toHaveProperty('formula');
      expect(result.metadata).toHaveProperty('methodology');
    });
  });

  describe('generateSyntheticData()', () => {
    test('generates data within expected ranges', () => {
      const data = generateSyntheticData();

      expect(data.Qr).toBeGreaterThanOrEqual(1);
      expect(data.Qr).toBeLessThanOrEqual(1000);

      expect(data.Qd).toBeGreaterThanOrEqual(0.01);
      expect(data.Qd).toBeLessThanOrEqual(10); // allowing for peaks

      expect(data.Cbg).toBeGreaterThanOrEqual(0);
      expect(data.Cbg).toBeLessThanOrEqual(1);

      expect(data.Cd).toBeGreaterThanOrEqual(0.1);
      expect(data.Cd).toBeLessThanOrEqual(50);

      expect(data.n).toBeGreaterThanOrEqual(1);
      expect(data.n).toBeLessThanOrEqual(5);
    });

    test('uses custom river name when provided', () => {
      const data = generateSyntheticData({ river: 'Dnipro' });
      expect(data.river).toBe('Dnipro');
    });

    test('generates different data on multiple calls', () => {
      const data1 = generateSyntheticData();
      const data2 = generateSyntheticData();

      // Very unlikely to generate identical values
      const identical = 
        data1.Qr === data2.Qr &&
        data1.Qd === data2.Qd &&
        data1.Cbg === data2.Cbg &&
        data1.Cd === data2.Cd &&
        data1.n === data2.n;

      expect(identical).toBe(false);
    });

    test('applies seasonal phase to Qr', () => {
      const data1 = generateSyntheticData({ seasonalPhase: 0 });
      const data2 = generateSyntheticData({ seasonalPhase: Math.PI });

      // With opposite phases, Qr should be different
      // (though random noise may obscure this in some cases)
      expect(Math.abs(data1.Qr - data2.Qr)).toBeGreaterThan(0);
    });
  });
});
