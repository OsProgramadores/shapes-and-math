import { jest } from '@jest/globals';
import {
  gcd,
  computeSpirographPeriod,
  evaluateHypotrochoid,
  drawSpirograph,
  stopSpirograph,
  resumeSpirograph,
  setSpirographParams,
  setSpirographSpeed,
  randomizeSpirograph,
} from '@/visualizations/spirograph.js';

describe('Spirograph (Hypotrochoid) Visualization', () => {
  afterEach(() => {
    stopSpirograph();
  });

  describe('gcd & computeSpirographPeriod', () => {
    it('computes greatest common divisor accurately', () => {
      expect(gcd(160, 52)).toBe(4);
      expect(gcd(150, 50)).toBe(50);
      expect(gcd(17, 13)).toBe(1);
    });

    it('computes exact closed period in radians and caps huge prime ratios', () => {
      // r / gcd(160, 52) = 52 / 4 = 13 revolutions
      expect(computeSpirographPeriod(160, 52)).toBeCloseTo(2 * Math.PI * 13);
      // r / gcd(150, 50) = 50 / 50 = 1 revolution
      expect(computeSpirographPeriod(150, 50)).toBeCloseTo(2 * Math.PI);
      // Coprime large inner radius is capped at 40 revolutions
      expect(computeSpirographPeriod(199, 97)).toBeCloseTo(2 * Math.PI * 40);
    });
  });

  describe('evaluateHypotrochoid', () => {
    it('evaluates exact starting point at theta = 0', () => {
      // At theta=0: x = cx + ((R - r) + d) * scale, y = cy
      const pt = evaluateHypotrochoid(160, 60, 50, 0, 400, 300, 1);
      expect(pt.x).toBeCloseTo(550);
      expect(pt.y).toBeCloseTo(300);
    });

    it('returns to the starting point after one full period', () => {
      const period = computeSpirographPeriod(160, 52);
      const start = evaluateHypotrochoid(160, 52, 85, 0, 400, 300, 1);
      const end = evaluateHypotrochoid(160, 52, 85, period, 400, 300, 1);
      expect(end.x).toBeCloseTo(start.x, 5);
      expect(end.y).toBeCloseTo(start.y, 5);
    });
  });

  describe('Lifecycle & Parameter Setters', () => {
    it('exports all lifecycle, setter, and randomize helpers safely', () => {
      expect(typeof drawSpirograph).toBe('function');
      expect(typeof stopSpirograph).toBe('function');
      expect(typeof resumeSpirograph).toBe('function');
      expect(() => {
        setSpirographSpeed(6);
        setSpirographParams({ outerR: 180, innerR: 60, penOffset: 90 });
        const randomParams = randomizeSpirograph();
        expect(randomParams.outerR).toBeGreaterThanOrEqual(60);
        expect(randomParams.innerR).toBeGreaterThanOrEqual(15);
        expect(randomParams.penOffset).toBeGreaterThanOrEqual(10);
        stopSpirograph();
      }).not.toThrow();
    });
  });
});
