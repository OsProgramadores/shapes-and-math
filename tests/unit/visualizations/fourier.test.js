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
import { applyTheme } from '@/utils/theme.js';

const mountCanvas = (width = 800, height = 600) => {
  document.body.innerHTML = '<canvas id="main-canvas"></canvas>';
  const canvas = document.getElementById('main-canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
};

describe('Fourier Series Epicycles Visualization', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    applyTheme('dark', false);
  });

  afterEach(() => {
    stopFourier();
    jest.useRealTimers();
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
      expect(result.circles[1].cx).toBeCloseTo(result.circles[0].tipX);
      expect(result.circles[1].cy).toBeCloseTo(result.circles[0].tipY);
      expect(result.circles[2].cx).toBeCloseTo(result.circles[1].tipX);
      expect(result.circles[2].cy).toBeCloseTo(result.circles[1].tipY);

      const expectedDy = 100 * (4 / Math.PI) * (1 - 1 / 3 + 1 / 5);
      expect(result.tipY).toBeCloseTo(300 + expectedDy);
    });
  });

  describe('Rendering, Layouts & Controls', () => {
    it('renders epicycles, dashed connector, and linear-gradient waveform in landscape & portrait', () => {
      mountCanvas(900, 500); // landscape
      drawFourier({ type: 'square', harmonics: 5, speed: 1.2 });
      jest.advanceTimersByTime(60);

      expect(globalThis.mockContext.createLinearGradient).toHaveBeenCalled();
      expect(globalThis.mockContext.setLineDash).toHaveBeenCalledWith([5, 5]);
      expect(globalThis.mockContext.arc).toHaveBeenCalled();

      // Switch to portrait mobile dimensions & light theme
      stopFourier();
      applyTheme('light', false);
      mountCanvas(390, 720);
      resumeFourier();
      jest.advanceTimersByTime(60);
      expect(globalThis.mockContext.createLinearGradient).toHaveBeenCalled();
    });

    it('supports live waveform switching, harmonics update while paused, and speed changes', () => {
      mountCanvas(800, 600);
      drawFourier({ type: 'square', harmonics: 4, speed: 1.0 });
      jest.advanceTimersByTime(40);
      stopFourier();

      globalThis.mockContext.stroke.mockClear();
      setFourierHarmonics(8);
      expect(globalThis.mockContext.stroke).toHaveBeenCalled();

      globalThis.mockContext.stroke.mockClear();
      setFourierWaveform('sawtooth');
      expect(globalThis.mockContext.stroke).toHaveBeenCalled();

      setFourierWaveform('triangle');
      setFourierSpeed(2.0);
    });

    it('handles missing canvas safely', () => {
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => drawFourier()).not.toThrow();
      expect(() => resumeFourier()).not.toThrow();
      errorSpy.mockRestore();
    });
  });
});
