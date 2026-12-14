import { jest } from '@jest/globals';
import { Line } from '@/core/shapes/line.js';
import { Rectangle } from '@/core/shapes/rectangle.js';
import { Point } from '@/core/shapes/point.js';
import { Stick } from '@/core/shapes/stick.js';
import { applyTheme } from '@/utils/theme.js';

describe('Core Shape Primitives', () => {
  let ctx;

  beforeEach(() => {
    ctx = globalThis.createMockCanvasContext();
    applyTheme('dark', false);
  });

  describe('Line', () => {
    it('draws a line segment from (x1, y1) to (x2, y2)', () => {
      const line = new Line(ctx, 10, 20, 110, 150);
      line.draw();

      expect(ctx.beginPath).toHaveBeenCalledTimes(1);
      expect(ctx.moveTo).toHaveBeenCalledWith(10, 20);
      expect(ctx.lineTo).toHaveBeenCalledWith(110, 150);
      expect(ctx.stroke).toHaveBeenCalledTimes(1);
    });
  });

  describe('Rectangle', () => {
    it('draws four connected edges forming the rectangle perimeter', () => {
      const rect = new Rectangle(ctx, 10, 20, 100, 50);
      rect.draw();

      expect(ctx.stroke).toHaveBeenCalledTimes(4);
      expect(ctx.moveTo.mock.calls).toEqual([
        [10, 20],
        [110, 20],
        [110, 70],
        [10, 70],
      ]);
      expect(ctx.lineTo.mock.calls).toEqual([
        [110, 20],
        [110, 70],
        [10, 70],
        [10, 20],
      ]);
    });
  });

  describe('Point', () => {
    it('rotates accurately around the X, Y, and Z axes', () => {
      const pX = new Point(0, 1, 0);
      pX.rotateX(Math.PI / 2);
      expect(pX.y).toBeCloseTo(0);
      expect(pX.z).toBeCloseTo(1);

      const pY = new Point(1, 0, 0);
      pY.rotateY(Math.PI / 2);
      expect(pY.x).toBeCloseTo(0);
      expect(pY.z).toBeCloseTo(1);

      const pZ = new Point(1, 0, 0);
      pZ.rotateZ(Math.PI / 2);
      expect(pZ.x).toBeCloseTo(0);
      expect(pZ.y).toBeCloseTo(1);
    });

    it('projects 3D coordinates into 2D screen space', () => {
      const p = new Point(10, 20, 0);
      // (distance * xy) / (z - offSetZ) + offSet = (700 * 10) / (0 - 100) + 400 = 330
      expect(p.getProjection(700, p.x, 400, 100)).toBeCloseTo(330);
    });

    it('draws a circular point with save/restore and handles missing context', () => {
      const p = new Point(0, 0, 0);
      p.draw(120, 240, ctx, 2.5, '#38bdf8');

      expect(ctx.save).toHaveBeenCalledTimes(1);
      expect(ctx.beginPath).toHaveBeenCalledTimes(1);
      expect(ctx.fillStyle).toBe('#38bdf8');
      expect(ctx.arc).toHaveBeenCalledWith(120, 240, 2.5, 0, 2 * Math.PI, true);
      expect(ctx.fill).toHaveBeenCalledTimes(1);
      expect(ctx.restore).toHaveBeenCalledTimes(1);

      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      p.draw(10, 10, null);
      expect(errorSpy).toHaveBeenCalled();
      errorSpy.mockRestore();
    });
  });

  describe('Stick', () => {
    it('draws a colored head circle and five body/limb lines using theme ink color', () => {
      const stick = new Stick(ctx, 100, 80, 40);
      expect(stick.radius).toBe(20);

      stick.draw();

      expect(ctx.arc).toHaveBeenCalledWith(100, 80, 20, 0, 2 * Math.PI);
      expect(ctx.fill).toHaveBeenCalledTimes(1);
      expect(ctx.fillStyle).toMatch(/^#[0-9A-F]{6}$/);
      expect(ctx.strokeStyle).toBe('#e2e8f0');
      expect(ctx.stroke).toHaveBeenCalledTimes(5);
    });
  });
});
