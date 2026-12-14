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
import { applyTheme } from '@/utils/theme.js';

const mountCanvas = (width = 800, height = 600) => {
  document.body.innerHTML = '<canvas id="main-canvas"></canvas>';
  const canvas = document.getElementById('main-canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
};

describe('Spirograph (Hypotrochoid) Visualization', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    applyTheme('dark', false);
  });

  afterEach(() => {
    stopSpirograph();
    jest.useRealTimers();
  });

  describe('gcd & computeSpirographPeriod', () => {
    it('computes greatest common divisor accurately', () => {
      expect(gcd(160, 52)).toBe(4);
      expect(gcd(150, 50)).toBe(50);
      expect(gcd(17, 13)).toBe(1);
    });

    it('computes exact closed period in radians and caps huge prime ratios', () => {
      expect(computeSpirographPeriod(160, 52)).toBeCloseTo(2 * Math.PI * 13);
      expect(computeSpirographPeriod(150, 50)).toBeCloseTo(2 * Math.PI);
      expect(computeSpirographPeriod(199, 97)).toBeCloseTo(2 * Math.PI * 40);
    });
  });

  describe('evaluateHypotrochoid', () => {
    it('evaluates exact starting point at theta = 0 and closes after one full period', () => {
      const pt = evaluateHypotrochoid(160, 60, 50, 0, 400, 300, 1);
      expect(pt.x).toBeCloseTo(550);
      expect(pt.y).toBeCloseTo(300);

      const period = computeSpirographPeriod(160, 52);
      const start = evaluateHypotrochoid(160, 52, 85, 0, 400, 300, 1);
      const end = evaluateHypotrochoid(160, 52, 85, period, 400, 300, 1);
      expect(end.x).toBeCloseTo(start.x, 5);
      expect(end.y).toBeCloseTo(start.y, 5);
    });
  });

  describe('Rendering, Completion & Live Controls', () => {
    it('traces glowing rainbow strokes in dark mode, adapts to light mode, and stops at period completion', () => {
      mountCanvas(800, 600);

      // R=150, r=50 => period = 2π (~180 steps at 0.035 rad/step)
      drawSpirograph({ outerR: 150, innerR: 50, penOffset: 75, speed: 12 });
      expect(globalThis.mockContext.clearRect).toHaveBeenCalledWith(0, 0, 800, 600);
      expect(globalThis.mockContext.stroke).toHaveBeenCalledTimes(12);
      expect(globalThis.mockContext.shadowBlur).toBe(8);

      // Pause & resume mid-curve in light mode (shadowBlur = 0)
      stopSpirograph();
      const pausedStrokes = globalThis.mockContext.stroke.mock.calls.length;
      jest.advanceTimersByTime(80);
      expect(globalThis.mockContext.stroke).toHaveBeenCalledTimes(pausedStrokes);

      applyTheme('light', false);
      setSpirographSpeed(16);
      resumeSpirograph();
      expect(globalThis.mockContext.shadowBlur).toBe(0);

      // Advance until completion (auto-stops when theta >= maxTheta)
      jest.advanceTimersByTime(16 * 30);
      const doneStrokes = globalThis.mockContext.stroke.mock.calls.length;
      jest.advanceTimersByTime(200);
      expect(globalThis.mockContext.stroke).toHaveBeenCalledTimes(doneStrokes);

      // Resuming after completion restarts cleanly from theta = 0
      resumeSpirograph();
      expect(globalThis.mockContext.stroke.mock.calls.length).toBeGreaterThan(doneStrokes);
    });

    it('updates parameters via setSpirographParams and randomizeSpirograph', () => {
      mountCanvas(800, 600);
      setSpirographParams({ outerR: 180, innerR: 60, penOffset: 90 });
      expect(globalThis.mockContext.clearRect).toHaveBeenCalled();

      const next = randomizeSpirograph();
      expect(next.outerR).toBeGreaterThanOrEqual(60);
      expect(next.innerR).toBeGreaterThanOrEqual(15);
      expect(next.penOffset).toBeGreaterThanOrEqual(10);
    });

    it('handles missing canvas safely', () => {
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => drawSpirograph()).not.toThrow();
      errorSpy.mockRestore();
    });
  });
});
