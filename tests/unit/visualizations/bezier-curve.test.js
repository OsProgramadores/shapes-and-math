import { jest } from '@jest/globals';
import {
  lerpPoint,
  evaluateQuadraticBezier,
  evaluateCubicBezier,
  findHitPoint,
  createDefaultPoints,
  drawBezierCurve,
  stopBezierCurve,
  teardownBezierCurve,
  resumeBezierCurve,
  setBezierType,
  setBezierT,
  setBezierSpeed,
  resetBezierHandles,
} from '@/visualizations/bezier-curve.js';
import { applyTheme } from '@/utils/theme.js';

const mountCanvas = (width = 800, height = 600) => {
  document.body.innerHTML = '<canvas id="main-canvas"></canvas>';
  const canvas = document.getElementById('main-canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getBoundingClientRect = jest.fn(() => ({ left: 0, top: 0, width, height }));
  canvas.setPointerCapture = jest.fn();
  canvas.releasePointerCapture = jest.fn();
  return canvas;
};

describe('Interactive Bézier Curve Playground', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    applyTheme('dark', false);
  });

  afterEach(() => {
    teardownBezierCurve();
    jest.useRealTimers();
  });

  describe('Pure Geometry Helpers', () => {
    it('lerpPoint interpolates accurately at t=0, t=0.5, and t=1', () => {
      const a = { x: 0, y: 100 };
      const b = { x: 200, y: 300 };
      expect(lerpPoint(a, b, 0)).toEqual({ x: 0, y: 100 });
      expect(lerpPoint(a, b, 0.5)).toEqual({ x: 100, y: 200 });
      expect(lerpPoint(a, b, 1)).toEqual({ x: 200, y: 300 });
    });

    it('evaluateQuadraticBezier matches endpoints and apex', () => {
      const pts = [
        { x: 0, y: 0 },
        { x: 100, y: 200 },
        { x: 200, y: 0 },
      ];
      expect(evaluateQuadraticBezier(pts, 0).point).toEqual({ x: 0, y: 0 });
      expect(evaluateQuadraticBezier(pts, 1).point).toEqual({ x: 200, y: 0 });
      const mid = evaluateQuadraticBezier(pts, 0.5);
      expect(mid.point).toEqual({ x: 100, y: 100 });
      expect(mid.level1).toHaveLength(2);
      expect(mid.level2).toHaveLength(0);
    });

    it('evaluateCubicBezier produces 2 De Casteljau levels and accurate midpoint', () => {
      const pts = [
        { x: 0, y: 0 },
        { x: 0, y: 100 },
        { x: 100, y: 100 },
        { x: 100, y: 0 },
      ];
      expect(evaluateCubicBezier(pts, 0).point).toEqual({ x: 0, y: 0 });
      expect(evaluateCubicBezier(pts, 1).point).toEqual({ x: 100, y: 0 });
      const mid = evaluateCubicBezier(pts, 0.5);
      expect(mid.point).toEqual({ x: 50, y: 75 });
      expect(mid.level1).toHaveLength(3);
      expect(mid.level2).toHaveLength(2);
    });

    it('findHitPoint locates closest handle within radius and createDefaultPoints fits bounds', () => {
      const pts = [
        { x: 50, y: 50 },
        { x: 150, y: 150 },
        { x: 250, y: 50 },
      ];
      expect(findHitPoint(pts, 55, 48, 20)).toBe(0);
      expect(findHitPoint(pts, 145, 160, 20)).toBe(1);
      expect(findHitPoint(pts, 400, 400, 20)).toBe(-1);

      const cubic = createDefaultPoints(800, 600, 'cubic');
      const quad = createDefaultPoints(800, 600, 'quadratic');
      expect(cubic).toHaveLength(4);
      expect(quad).toHaveLength(3);
    });
  });

  describe('Interactive Canvas Rendering, Pointer Dragging & Lifecycle', () => {
    it('renders cubic Bézier with dashed guides, bounces t via rAF, and supports light theme', () => {
      const canvas = mountCanvas(800, 600);
      const onTChange = jest.fn();

      drawBezierCurve({ type: 'cubic', speed: 2.0, onTChange });
      expect(canvas.style.touchAction).toBe('none');
      expect(globalThis.mockContext.bezierCurveTo).toHaveBeenCalled();
      expect(globalThis.mockContext.setLineDash).toHaveBeenCalledWith([6, 6]);
      expect(onTChange).toHaveBeenCalled();

      // Advance many frames so t bounces at 1 and returns toward 0
      applyTheme('light', false);
      jest.advanceTimersByTime(16 * 120);
      const tValues = onTChange.mock.calls.map(([t]) => t);
      expect(Math.max(...tValues)).toBe(1);
      expect(Math.min(...tValues)).toBeLessThan(0.5);
    });

    it('keeps handle hovering & dragging interactive while paused and cleans up on teardown', () => {
      const canvas = mountCanvas(800, 600);
      drawBezierCurve({ type: 'cubic', speed: 0.6 });
      stopBezierCurve();

      // Default P1 is at (800 * 0.34, 600 * 0.22) = (272, 132)
      const hoverMove = new Event('pointermove');
      Object.assign(hoverMove, { clientX: 272, clientY: 132, pointerId: 1, pointerType: 'mouse' });
      canvas.dispatchEvent(hoverMove);
      expect(canvas.style.cursor).toBe('grab');

      const down = new Event('pointerdown');
      Object.assign(down, { clientX: 272, clientY: 132, pointerId: 1, pointerType: 'touch' });
      canvas.dispatchEvent(down);
      expect(canvas.style.cursor).toBe('grabbing');
      expect(canvas.setPointerCapture).toHaveBeenCalledWith(1);

      const drag = new Event('pointermove');
      Object.assign(drag, { clientX: 350, clientY: 210, pointerId: 1, pointerType: 'touch' });
      canvas.dispatchEvent(drag);

      const lastCall = globalThis.mockContext.bezierCurveTo.mock.calls.at(-1);
      expect(lastCall[0]).toBe(350);
      expect(lastCall[1]).toBe(210);

      const up = new Event('pointerup');
      Object.assign(up, { clientX: 350, clientY: 210, pointerId: 1, pointerType: 'touch' });
      canvas.dispatchEvent(up);
      expect(canvas.releasePointerCapture).toHaveBeenCalledWith(1);

      // Scrub t, reset handles, switch to quadratic, and resume
      setBezierT(0.25);
      setBezierSpeed(1.2);
      resetBezierHandles();
      setBezierType('quadratic');
      expect(globalThis.mockContext.quadraticCurveTo).toHaveBeenCalled();

      resumeBezierCurve();
      jest.advanceTimersByTime(20);

      // Teardown resets touchAction & cursor
      teardownBezierCurve();
      expect(canvas.style.touchAction).toBe('');
      expect(canvas.style.cursor).toBe('');
    });

    it('handles missing canvas safely', () => {
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => drawBezierCurve()).not.toThrow();
      expect(() => resetBezierHandles()).not.toThrow();
      errorSpy.mockRestore();
    });
  });
});
