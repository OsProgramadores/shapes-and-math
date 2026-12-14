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

describe('Interactive Bézier Curve Playground', () => {
  afterEach(() => {
    teardownBezierCurve();
  });

  describe('lerpPoint', () => {
    it('interpolates accurately at t=0, t=0.5, and t=1', () => {
      const a = { x: 0, y: 100 };
      const b = { x: 200, y: 300 };
      expect(lerpPoint(a, b, 0)).toEqual({ x: 0, y: 100 });
      expect(lerpPoint(a, b, 0.5)).toEqual({ x: 100, y: 200 });
      expect(lerpPoint(a, b, 1)).toEqual({ x: 200, y: 300 });
    });
  });

  describe('evaluateQuadraticBezier', () => {
    const pts = [
      { x: 0, y: 0 },
      { x: 100, y: 200 },
      { x: 200, y: 0 },
    ];

    it('matches endpoints at t=0 and t=1 and apex at t=0.5', () => {
      expect(evaluateQuadraticBezier(pts, 0).point).toEqual({ x: 0, y: 0 });
      expect(evaluateQuadraticBezier(pts, 1).point).toEqual({ x: 200, y: 0 });
      const mid = evaluateQuadraticBezier(pts, 0.5);
      expect(mid.point).toEqual({ x: 100, y: 100 });
      expect(mid.level1).toHaveLength(2);
      expect(mid.level2).toHaveLength(0);
    });
  });

  describe('evaluateCubicBezier', () => {
    const pts = [
      { x: 0, y: 0 },
      { x: 0, y: 100 },
      { x: 100, y: 100 },
      { x: 100, y: 0 },
    ];

    it('matches endpoints and produces 2 levels of De Casteljau guides', () => {
      expect(evaluateCubicBezier(pts, 0).point).toEqual({ x: 0, y: 0 });
      expect(evaluateCubicBezier(pts, 1).point).toEqual({ x: 100, y: 0 });
      const mid = evaluateCubicBezier(pts, 0.5);
      expect(mid.point).toEqual({ x: 50, y: 75 });
      expect(mid.level1).toHaveLength(3);
      expect(mid.level2).toHaveLength(2);
    });
  });

  describe('findHitPoint & createDefaultPoints', () => {
    it('finds the closest control handle within hitRadius or returns -1', () => {
      const pts = [
        { x: 50, y: 50 },
        { x: 150, y: 150 },
        { x: 250, y: 50 },
      ];
      expect(findHitPoint(pts, 55, 48, 20)).toBe(0);
      expect(findHitPoint(pts, 145, 160, 20)).toBe(1);
      expect(findHitPoint(pts, 400, 400, 20)).toBe(-1);
    });

    it('creates 4 default points for cubic and 3 for quadratic inside canvas bounds', () => {
      const cubic = createDefaultPoints(800, 600, 'cubic');
      const quad = createDefaultPoints(800, 600, 'quadratic');
      expect(cubic).toHaveLength(4);
      expect(quad).toHaveLength(3);
      [...cubic, ...quad].forEach((p) => {
        expect(p.x).toBeGreaterThan(0);
        expect(p.x).toBeLessThan(800);
        expect(p.y).toBeGreaterThan(0);
        expect(p.y).toBeLessThan(600);
      });
    });
  });

  describe('Lifecycle & Parameter Controls', () => {
    it('exports all lifecycle and live control functions safely', () => {
      expect(typeof drawBezierCurve).toBe('function');
      expect(typeof stopBezierCurve).toBe('function');
      expect(typeof teardownBezierCurve).toBe('function');
      expect(typeof resumeBezierCurve).toBe('function');
      expect(() => {
        setBezierType('quadratic');
        setBezierType('cubic');
        setBezierT(0.35);
        setBezierSpeed(1.2);
        resetBezierHandles();
        stopBezierCurve();
        teardownBezierCurve();
      }).not.toThrow();
    });
  });
});
