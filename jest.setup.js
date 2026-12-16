/**
 * Clean Jest + JSDOM setup:
 * Preserves real JSDOM document/window/events while providing standard shims
 * for Canvas 2D rendering and ResizeObserver that JSDOM does not implement.
 */
import { jest } from '@jest/globals';

/**
 * Creates a fresh, complete CanvasRenderingContext2D mock
 */
export const createMockCanvasContext = () => ({
  clearRect: jest.fn(),
  fillRect: jest.fn(),
  strokeRect: jest.fn(),
  drawImage: jest.fn(),
  createImageData: jest.fn((w, h) => ({
    width: w,
    height: h,
    data: new Uint8ClampedArray(Math.max(1, w) * Math.max(1, h) * 4),
  })),
  putImageData: jest.fn(),
  beginPath: jest.fn(),
  closePath: jest.fn(),
  moveTo: jest.fn(),
  lineTo: jest.fn(),
  arc: jest.fn(),
  quadraticCurveTo: jest.fn(),
  bezierCurveTo: jest.fn(),
  setLineDash: jest.fn(),
  createLinearGradient: jest.fn(() => ({
    addColorStop: jest.fn(),
  })),
  createRadialGradient: jest.fn(() => ({
    addColorStop: jest.fn(),
  })),
  fill: jest.fn(),
  stroke: jest.fn(),
  fillText: jest.fn(),
  translate: jest.fn(),
  rotate: jest.fn(),
  scale: jest.fn(),
  setTransform: jest.fn(),
  save: jest.fn(),
  restore: jest.fn(),
  fillStyle: '#000000',
  strokeStyle: '#000000',
  lineWidth: 1,
  lineCap: 'butt',
  lineJoin: 'miter',
  shadowColor: '',
  shadowBlur: 0,
  font: '10px sans-serif',
  textAlign: 'start',
  globalAlpha: 1,
});

// Provide a lightweight ResizeObserver shim for JSDOM
if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class ResizeObserver {
    constructor(callback) {
      this.callback = callback;
      this.observed = new Set();
    }
    observe(target) {
      this.observed.add(target);
    }
    unobserve(target) {
      this.observed.delete(target);
    }
    disconnect() {
      this.observed.clear();
    }
  };
}

// Expose helper globally for tests that inspect canvas calls
globalThis.createMockCanvasContext = createMockCanvasContext;

beforeEach(() => {
  const ctx = createMockCanvasContext();
  globalThis.mockContext = ctx;

  if (typeof HTMLCanvasElement !== 'undefined') {
    HTMLCanvasElement.prototype.getContext = jest.fn(() => ctx);
    HTMLCanvasElement.prototype.toDataURL = jest.fn(() => 'data:image/png;base64,MOCK');
  }

  if (typeof window !== 'undefined') {
    window.requestAnimationFrame = jest.fn((cb) => setTimeout(() => cb(Date.now()), 16));
    window.cancelAnimationFrame = jest.fn((id) => clearTimeout(id));
    globalThis.requestAnimationFrame = window.requestAnimationFrame;
    globalThis.cancelAnimationFrame = window.cancelAnimationFrame;
  }
});

afterEach(() => {
  if (typeof document !== 'undefined' && document.body) {
    document.body.innerHTML = '';
  }
  if (typeof localStorage !== 'undefined' && typeof localStorage.clear === 'function') {
    localStorage.clear();
  }
});
