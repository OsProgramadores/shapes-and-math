import { jest } from '@jest/globals';
import { loadCanvas, onCanvasResize, cleanup } from '@/utils/createcanvas.js';

describe('Canvas Creation & Responsive HiDPI Sizing (createcanvas)', () => {
  let originalDpr;

  beforeEach(() => {
    originalDpr = window.devicePixelRatio;
    Object.defineProperty(window, 'devicePixelRatio', {
      configurable: true,
      value: 2,
    });
  });

  afterEach(() => {
    cleanup();
    Object.defineProperty(window, 'devicePixelRatio', {
      configurable: true,
      value: originalDpr,
    });
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('creates a HiDPI canvas inside the target container and notifies resize listeners', () => {
    const container = document.createElement('div');
    container.id = 'divCanvas';
    container.getBoundingClientRect = jest.fn(() => ({ width: 600, height: 400 }));
    document.body.appendChild(container);

    const resizeSpy = jest.fn();
    const unsubscribe = onCanvasResize(resizeSpy);

    const canvas = loadCanvas('divCanvas');

    expect(canvas).not.toBeNull();
    expect(canvas.id).toBe('main-canvas');
    expect(container.contains(canvas)).toBe(true);
    expect(canvas.width).toBe(1200);
    expect(canvas.height).toBe(800);
    expect(canvas.dataset.logicalWidth).toBe('600');
    expect(canvas.dataset.logicalHeight).toBe('400');
    expect(canvas.dataset.dpr).toBe('2');
    expect(globalThis.mockContext.setTransform).toHaveBeenCalledWith(2, 0, 0, 2, 0, 0);
    expect(resizeSpy).toHaveBeenCalledWith({ width: 600, height: 400, dpr: 2 });

    // Unsubscribing stops further notifications
    unsubscribe();
    resizeSpy.mockClear();
    loadCanvas('divCanvas');
    expect(resizeSpy).not.toHaveBeenCalled();
  });

  it('returns null and logs an error when container does not exist', () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const result = loadCanvas('nonExistentContainer');
    expect(result).toBeNull();
    expect(errorSpy).toHaveBeenCalled();
  });

  it('handles ResizeObserver callbacks, throttled window resize, and listener errors', () => {
    jest.useFakeTimers();
    let observerCallback = null;
    const disconnectSpy = jest.fn();
    const OriginalRO = globalThis.ResizeObserver;

    globalThis.ResizeObserver = class {
      constructor(cb) { observerCallback = cb; }
      observe() {}
      disconnect() { disconnectSpy(); }
    };

    const container = document.createElement('div');
    container.id = 'divCanvas';
    let currentWidth = 500;
    container.getBoundingClientRect = jest.fn(() => ({ width: currentWidth, height: 350 }));
    document.body.appendChild(container);

    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const badListener = jest.fn(() => { throw new Error('listener boom'); });
    const unsubBad = onCanvasResize(badListener);

    const canvas = loadCanvas('divCanvas');
    expect(errorSpy).toHaveBeenCalled();
    unsubBad();

    // Simulate container resize via ResizeObserver
    currentWidth = 720;
    observerCallback([{ target: container }]);
    expect(canvas.dataset.logicalWidth).toBe('720');

    // Simulate throttled window resize
    currentWidth = 840;
    window.dispatchEvent(new Event('resize'));
    jest.advanceTimersByTime(120);
    expect(canvas.dataset.logicalWidth).toBe('840');

    cleanup();
    expect(disconnectSpy).toHaveBeenCalled();

    globalThis.ResizeObserver = OriginalRO;
  });
});
