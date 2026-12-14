import { jest } from '@jest/globals';
import {
  getHarmonicTerm,
  computeEpicycles,
  drawFourier,
  stopFourier,
  resumeFourier,
  setFourierWaveform,
  setFourierHarmonics,
  setFourierSpeed,
} from '@/visualizations/fourier.js';

describe('Fourier Series Epicycles Visualization', () => {
  afterEach(() => {
    stopFourier();
  });

  describe('getHarmonicTerm', () => {
    it('computes odd harmonics and 4/(n*pi) amplitudes for square waves', () => {
      const first = getHarmonicTerm('square', 0);
      const second = getHarmonicTerm('square', 1);
      expect(first.n).toBe(1);
      expect(first.coefficient).toBeCloseTo(4 / Math.PI);
      expect(second.n).toBe(3);
      expect(second.coefficient).toBeCloseTo(4 / (3 * Math.PI));
    });

    it('computes alternating all-integer harmonics for sawtooth waves', () => {
      const first = getHarmonicTerm('sawtooth', 0);
      const second = getHarmonicTerm('sawtooth', 1);
      expect(first.n).toBe(1);
      expect(first.coefficient).toBeCloseTo(2 / Math.PI);
      expect(second.n).toBe(2);
      expect(second.coefficient).toBeCloseTo(-2 / (2 * Math.PI));
    });

    it('computes alternating odd 1/n^2 harmonics for triangle waves', () => {
      const first = getHarmonicTerm('triangle', 0);
      const second = getHarmonicTerm('triangle', 1);
      expect(first.n).toBe(1);
      expect(first.coefficient).toBeCloseTo(8 / (Math.PI * Math.PI));
      expect(second.n).toBe(3);
      expect(second.coefficient).toBeCloseTo(-8 / (9 * Math.PI * Math.PI));
    });
  });

  describe('computeEpicycles', () => {
    it('chains N circles tip-to-tail and matches exact phase sum at theta = pi/2', () => {
      const result = computeEpicycles({
        originX: 200,
        originY: 300,
        baseRadius: 100,
        harmonics: 3,
        type: 'square',
        theta: Math.PI / 2,
      });

      expect(result.circles).toHaveLength(3);
      // Circle 1 center must equal Circle 0 tip, Circle 2 center must equal Circle 1 tip
      expect(result.circles[1].cx).toBeCloseTo(result.circles[0].tipX);
      expect(result.circles[1].cy).toBeCloseTo(result.circles[0].tipY);
      expect(result.circles[2].cx).toBeCloseTo(result.circles[1].tipX);
      expect(result.circles[2].cy).toBeCloseTo(result.circles[1].tipY);
      expect(result.tipX).toBeCloseTo(result.circles[2].tipX);
      expect(result.tipY).toBeCloseTo(result.circles[2].tipY);

      // At theta = pi/2, sin(pi/2)=1, sin(3pi/2)=-1, sin(5pi/2)=1
      const expectedDy = 100 * (4 / Math.PI) * (1 - 1 / 3 + 1 / 5);
      expect(result.tipY).toBeCloseTo(300 + expectedDy);
    });
  });

  describe('Lifecycle & Parameter Setters', () => {
    it('exports all lifecycle and parameter helpers safely', () => {
      expect(typeof drawFourier).toBe('function');
      expect(typeof stopFourier).toBe('function');
      expect(typeof resumeFourier).toBe('function');
      expect(() => {
        setFourierWaveform('sawtooth');
        setFourierWaveform('triangle');
        setFourierWaveform('square');
        setFourierHarmonics(12);
        setFourierSpeed(1.5);
        stopFourier();
      }).not.toThrow();
    });
  });
});
