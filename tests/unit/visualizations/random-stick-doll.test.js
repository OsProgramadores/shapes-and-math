import { jest } from '@jest/globals';
import {
  drawStick,
  stopStick,
  resumeStick,
  setStickSpeed,
} from '@/visualizations/random-stick-doll.js';
import { applyTheme } from '@/utils/theme.js';

const mountCanvas = (width = 800, height = 600) => {
  document.body.innerHTML = '<canvas id="main-canvas"></canvas>';
  const canvas = document.getElementById('main-canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
};

describe('Stick Figures Visualization (random-stick-doll)', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    applyTheme('dark', false);
  });

  afterEach(() => {
    stopStick();
    jest.useRealTimers();
  });

  it('clears the canvas and draws stick figures on each interval tick', () => {
    mountCanvas(800, 600);

    drawStick({ intervalMs: 500 });
    expect(globalThis.mockContext.clearRect).toHaveBeenCalledWith(0, 0, 800, 600);

    jest.advanceTimersByTime(1000);
    // 2 ticks * (1 head arc/fill + 5 limb strokes)
    expect(globalThis.mockContext.arc).toHaveBeenCalledTimes(2);
    expect(globalThis.mockContext.fill).toHaveBeenCalledTimes(2);
    expect(globalThis.mockContext.stroke).toHaveBeenCalledTimes(10);
  });

  it('stops cleanly, resumes without clearing, and adjusts speed live', () => {
    mountCanvas(800, 600);

    drawStick({ intervalMs: 500 });
    jest.advanceTimersByTime(500);
    expect(globalThis.mockContext.arc).toHaveBeenCalledTimes(1);

    stopStick();
    jest.advanceTimersByTime(2000);
    expect(globalThis.mockContext.arc).toHaveBeenCalledTimes(1);

    globalThis.mockContext.clearRect.mockClear();
    resumeStick();
    expect(globalThis.mockContext.clearRect).not.toHaveBeenCalled();

    setStickSpeed(100);
    jest.advanceTimersByTime(300);
    expect(globalThis.mockContext.arc).toHaveBeenCalledTimes(4);
  });

  it('handles missing canvas and repeated stopStick calls safely', () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => drawStick()).not.toThrow();
    expect(() => {
      stopStick();
      stopStick();
    }).not.toThrow();
    errorSpy.mockRestore();
  });
});
