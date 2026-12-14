import { jest } from '@jest/globals';
import { selectDots, connectDots, drawPath } from '@/visualizations/path.js';

describe('Path Visualization', () => {
  describe('selectDots', () => {
    it('generates qtyDots random [x, y] pairs within logical canvas bounds', () => {
      const canvas = {
        width: 1600,
        height: 1200,
        dataset: { logicalWidth: '800', logicalHeight: '600', dpr: '2' },
      };

      const dots = selectDots(20, canvas);
      expect(dots).toHaveLength(20);
      dots.forEach(([x, y]) => {
        expect(x).toBeGreaterThanOrEqual(1);
        expect(x).toBeLessThanOrEqual(800);
        expect(y).toBeGreaterThanOrEqual(1);
        expect(y).toBeLessThanOrEqual(600);
      });
    });
  });

  describe('connectDots', () => {
    it('connects consecutive dots in order with the requested stroke color', () => {
      const ctx = globalThis.createMockCanvasContext();
      const dots = [
        [10, 20],
        [50, 80],
        [120, 40],
      ];

      connectDots(ctx, dots, '#38bdf8');

      expect(ctx.beginPath).toHaveBeenCalledTimes(2);
      expect(ctx.moveTo.mock.calls).toEqual([[10, 20], [50, 80]]);
      expect(ctx.lineTo.mock.calls).toEqual([[50, 80], [120, 40]]);
      expect(ctx.stroke).toHaveBeenCalledTimes(2);
      expect(ctx.strokeStyle).toBe('#38bdf8');
    });
  });

  describe('drawPath', () => {
    it('clears the canvas and draws N - 1 segments for the selected slider count', () => {
      document.body.innerHTML = `
        <span id="sliderValue">8</span>
        <canvas id="main-canvas"></canvas>
      `;
      const canvas = document.getElementById('main-canvas');
      canvas.width = 640;
      canvas.height = 480;

      drawPath();

      expect(globalThis.mockContext.clearRect).toHaveBeenCalledWith(0, 0, 640, 480);
      expect(globalThis.mockContext.stroke).toHaveBeenCalledTimes(7);
    });

    it('returns safely when canvas is missing', () => {
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => drawPath()).not.toThrow();
      errorSpy.mockRestore();
    });
  });
});
