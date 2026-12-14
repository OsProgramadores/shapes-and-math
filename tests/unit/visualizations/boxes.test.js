import { jest } from '@jest/globals';
import {
  drawBoxes,
  stopBoxes,
  resumeBoxes,
  setBoxesSpeed,
} from '@/visualizations/boxes.js';
import { applyTheme } from '@/utils/theme.js';

const mountCanvas = (width = 800, height = 600) => {
  document.body.innerHTML = '<canvas id="main-canvas"></canvas>';
  const canvas = document.getElementById('main-canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
};

describe('Boxes Visualization', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    applyTheme('dark', false);
  });

  afterEach(() => {
    stopBoxes();
    jest.useRealTimers();
  });

  it('clears the canvas and draws 4-edge rectangles on each interval tick', () => {
    mountCanvas(800, 600);

    drawBoxes({ intervalMs: 200 });
    expect(globalThis.mockContext.clearRect).toHaveBeenCalledWith(0, 0, 800, 600);
    expect(globalThis.mockContext.stroke).not.toHaveBeenCalled();

    jest.advanceTimersByTime(600);
    // 3 ticks * 4 sides per rectangle = 12 strokes
    expect(globalThis.mockContext.stroke).toHaveBeenCalledTimes(12);
    expect(globalThis.mockContext.strokeStyle).toBe('#e2e8f0');
  });

  it('stops cleanly and resumes without clearing existing artwork', () => {
    mountCanvas(800, 600);

    drawBoxes({ intervalMs: 100 });
    jest.advanceTimersByTime(100);
    expect(globalThis.mockContext.stroke).toHaveBeenCalledTimes(4);

    stopBoxes();
    jest.advanceTimersByTime(500);
    expect(globalThis.mockContext.stroke).toHaveBeenCalledTimes(4);

    globalThis.mockContext.clearRect.mockClear();
    resumeBoxes();
    expect(globalThis.mockContext.clearRect).not.toHaveBeenCalled();

    jest.advanceTimersByTime(200);
    expect(globalThis.mockContext.stroke).toHaveBeenCalledTimes(12);
  });

  it('updates animation interval live via setBoxesSpeed', () => {
    mountCanvas(800, 600);

    drawBoxes({ intervalMs: 500 });
    setBoxesSpeed(100);

    jest.advanceTimersByTime(300);
    expect(globalThis.mockContext.stroke).toHaveBeenCalledTimes(12);
  });

  it('returns safely when canvas is missing', () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => drawBoxes()).not.toThrow();
    errorSpy.mockRestore();
  });
});
