import { jest } from '@jest/globals';
import {
  drawLorenz,
  stopLorenz,
  resumeLorenz,
  setLorenzSpeed,
} from '@/visualizations/lorenz.js';
import { applyTheme } from '@/utils/theme.js';

const mountCanvas = (width = 800, height = 600) => {
  document.body.innerHTML = '<canvas id="main-canvas"></canvas>';
  const canvas = document.getElementById('main-canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
};

describe('Lorenz Attractor Visualization', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    applyTheme('dark', false);
  });

  afterEach(() => {
    stopLorenz();
    jest.useRealTimers();
  });

  it('plots Lorenz trajectory progressively on each tick using theme palette', () => {
    mountCanvas(800, 600);

    drawLorenz({ speed: 25 });
    jest.advanceTimersByTime(180); // 3 ticks at 60ms

    expect(globalThis.mockContext.clearRect).toHaveBeenCalledWith(0, 0, 800, 600);
    expect(globalThis.mockContext.moveTo).toHaveBeenCalledWith(400, 300);
    expect(globalThis.mockContext.lineTo).toHaveBeenCalled();
    expect(globalThis.mockContext.strokeStyle).toBe('#c084fc');
    expect(globalThis.mockContext.stroke).toHaveBeenCalledTimes(3);
  });

  it('stops cleanly, resumes from current progress, and auto-stops once max points are reached', () => {
    mountCanvas(800, 600);

    drawLorenz({ speed: 20 });
    jest.advanceTimersByTime(60);
    expect(globalThis.mockContext.stroke).toHaveBeenCalledTimes(1);

    stopLorenz();
    jest.advanceTimersByTime(300);
    expect(globalThis.mockContext.stroke).toHaveBeenCalledTimes(1);

    // Speed up and resume until completion (max = 10000)
    setLorenzSpeed(5000);
    resumeLorenz();
    jest.advanceTimersByTime(300);
    const strokesAtCompletion = globalThis.mockContext.stroke.mock.calls.length;
    expect(strokesAtCompletion).toBeGreaterThanOrEqual(3);

    // Once completed, advancing timers further does not draw more frames
    jest.advanceTimersByTime(600);
    expect(globalThis.mockContext.stroke).toHaveBeenCalledTimes(strokesAtCompletion);

    // Resuming after completion restarts cleanly from t = 0
    resumeLorenz();
    jest.advanceTimersByTime(60);
    expect(globalThis.mockContext.stroke.mock.calls.length).toBeGreaterThan(strokesAtCompletion);
  });

  it('handles missing canvas and calling stopLorenz before starting safely', () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => stopLorenz()).not.toThrow();
    expect(() => drawLorenz()).not.toThrow();
    expect(() => resumeLorenz()).not.toThrow();
    errorSpy.mockRestore();
  });
});
