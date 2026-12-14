import { jest } from '@jest/globals';
import {
  drawCircle,
  drawParallelogram,
  drawTriangle,
  drawShapes,
  drawRand,
  stopRand,
  resumeRand,
  setRandSpeed,
} from '@/visualizations/random-shapes.js';
import { applyTheme } from '@/utils/theme.js';

const mountCanvas = (width = 800, height = 600) => {
  document.body.innerHTML = '<canvas id="main-canvas"></canvas>';
  const canvas = document.getElementById('main-canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
};

describe('Random Shapes Visualization', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    applyTheme('dark', false);
  });

  afterEach(() => {
    stopRand();
    jest.useRealTimers();
  });

  describe('Primitive Drawing Helpers', () => {
    it('drawCircle fills a full 2π arc', () => {
      const ctx = globalThis.createMockCanvasContext();
      drawCircle(ctx, 100, 120, 45, '#ff0000');

      expect(ctx.fillStyle).toBe('#ff0000');
      expect(ctx.beginPath).toHaveBeenCalledTimes(1);
      expect(ctx.arc).toHaveBeenCalledWith(100, 120, 45, 0, 2 * Math.PI);
      expect(ctx.fill).toHaveBeenCalledTimes(1);
    });

    it('drawTriangle traces 3 vertices back to start and strokes + fills', () => {
      const ctx = globalThis.createMockCanvasContext();
      drawTriangle(ctx, 10, 20, 40, 60, 80, 25, '#00ff00');

      expect(ctx.fillStyle).toBe('#00ff00');
      expect(ctx.moveTo).toHaveBeenCalledWith(10, 20);
      expect(ctx.lineTo.mock.calls).toEqual([[40, 60], [80, 25], [10, 20]]);
      expect(ctx.stroke).toHaveBeenCalledTimes(1);
      expect(ctx.fill).toHaveBeenCalledTimes(1);
    });

    it('drawParallelogram nudges identical x/y coordinates so the shape stays non-degenerate', () => {
      const ctx = globalThis.createMockCanvasContext();
      drawParallelogram(ctx, 10, 20, 10, 20, 50, '#0000ff');

      expect(ctx.fillStyle).toBe('#0000ff');
      expect(ctx.moveTo).toHaveBeenCalledWith(10, 20);
      expect(ctx.lineTo.mock.calls).toEqual([
        [60, 20],
        [61, 21],
        [11, 21],
        [10, 20],
      ]);
      expect(ctx.stroke).toHaveBeenCalledTimes(1);
      expect(ctx.fill).toHaveBeenCalledTimes(1);
    });
  });

  describe('Animation Lifecycle', () => {
    it('draws circle + triangle + parallelogram on each tick and stops/resumes cleanly', () => {
      mountCanvas(800, 600);

      drawRand({ intervalMs: 200 });
      jest.advanceTimersByTime(400);
      // 2 ticks * (1 circle + 1 triangle + 1 parallelogram = 3 fills, 2 strokes, 1 arc)
      expect(globalThis.mockContext.fill).toHaveBeenCalledTimes(6);
      expect(globalThis.mockContext.stroke).toHaveBeenCalledTimes(4);
      expect(globalThis.mockContext.arc).toHaveBeenCalledTimes(2);

      stopRand();
      // Calling drawShapes while stopped is a no-op
      drawShapes({ width: 800, height: 600 }, globalThis.mockContext);
      jest.advanceTimersByTime(600);
      expect(globalThis.mockContext.fill).toHaveBeenCalledTimes(6);

      resumeRand();
      setRandSpeed(100);
      jest.advanceTimersByTime(200);
      expect(globalThis.mockContext.fill).toHaveBeenCalledTimes(12);
    });

    it('returns safely when canvas is missing', () => {
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => drawRand()).not.toThrow();
      errorSpy.mockRestore();
    });
  });
});
