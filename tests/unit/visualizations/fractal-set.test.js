import { jest } from '@jest/globals';
import {
  JULIA_PRESETS,
  computeEscapeValue,
  mapEscapeToRgb,
  getBufferDimensions,
  pixelToComplex,
  drawFractalSet,
  stopFractalSet,
  teardownFractalSet,
  resumeFractalSet,
  setFractalSetType,
  setJuliaConstant,
  setFractalMaxIter,
  resetFractalView,
  cycleJuliaPreset,
} from '@/visualizations/fractal-set.js';
import { applyTheme } from '@/utils/theme.js';

const mountCanvas = (width = 200, height = 150) => {
  document.body.innerHTML = '<canvas id="main-canvas"></canvas>';
  const canvas = document.getElementById('main-canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getBoundingClientRect = jest.fn(() => ({ left: 0, top: 0, width, height }));
  return canvas;
};

describe('Julia / Mandelbrot Fractal Explorer (ImageData)', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    applyTheme('dark', false);
  });

  afterEach(() => {
    teardownFractalSet();
    jest.useRealTimers();
  });

  describe('Pure Math & Color Helpers', () => {
    it('computeEscapeValue distinguishes bounded interior points from escaping points', () => {
      // Origin (0, 0) in Mandelbrot stays bounded forever
      expect(computeEscapeValue(0, 0, 0, 0, 50)).toBe(50);
      // Far exterior point (2, 2) escapes immediately
      expect(computeEscapeValue(0, 0, 2, 2, 50)).toBeLessThan(2);
    });

    it('mapEscapeToRgb produces valid dark and light RGB tuples', () => {
      expect(mapEscapeToRgb(64, 64, 'dark')).toEqual([7, 11, 20]);
      expect(mapEscapeToRgb(64, 64, 'light')).toEqual([15, 23, 42]);

      const darkOut = mapEscapeToRgb(12.4, 64, 'dark');
      const lightOut = mapEscapeToRgb(12.4, 64, 'light');
      [...darkOut, ...lightOut].forEach((channel) => {
        expect(channel).toBeGreaterThanOrEqual(0);
        expect(channel).toBeLessThanOrEqual(255);
      });
    });

    it('getBufferDimensions caps large canvases to keep pixel rendering smooth', () => {
      expect(getBufferDimensions(200, 150)).toEqual({ bufW: 200, bufH: 150 });
      const scaled = getBufferDimensions(1200, 800);
      expect(scaled.bufW).toBe(420);
      expect(scaled.bufH).toBe(280);
    });

    it('pixelToComplex maps canvas center to current complex center', () => {
      const center = pixelToComplex(400, 300, 800, 600);
      expect(center.re).toBeCloseTo(0);
      expect(center.im).toBeCloseTo(0);
    });
  });

  describe('Pixel-Buffer Rendering, Zoom & Controls', () => {
    it('renders Julia set via createImageData/putImageData, animates orbit, and supports click-to-zoom', () => {
      const canvas = mountCanvas(120, 90);
      const onStateChange = jest.fn();

      drawFractalSet({ type: 'julia', re: -0.7, im: 0.27, maxIter: 32, onStateChange });

      expect(canvas.style.cursor).toBe('zoom-in');
      expect(globalThis.mockContext.createImageData).toHaveBeenCalledWith(120, 90);
      expect(globalThis.mockContext.putImageData).toHaveBeenCalled();
      expect(globalThis.mockContext.drawImage).toHaveBeenCalled();
      expect(onStateChange).toHaveBeenCalled();

      // Advance one animation frame -> orbits c_re / c_im
      jest.advanceTimersByTime(20);
      expect(globalThis.mockContext.putImageData.mock.calls.length).toBeGreaterThanOrEqual(2);

      // Pause orbit, manually edit constants, cycle preset, click-to-zoom, and reset view
      stopFractalSet();
      setJuliaConstant({ re: -0.4, im: 0.6 });
      setFractalMaxIter(48);

      const preset = cycleJuliaPreset();
      expect(JULIA_PRESETS).toContainEqual(preset);

      const clickEvt = new MouseEvent('click', { clientX: 70, clientY: 45 });
      canvas.dispatchEvent(clickEvt);
      expect(onStateChange.mock.calls.at(-1)[0].zoom).toBe(2);

      resetFractalView();
      expect(onStateChange.mock.calls.at(-1)[0].zoom).toBe(1);

      resumeFractalSet();
      jest.advanceTimersByTime(20);
    });

    it('switches cleanly between Julia and Mandelbrot modes in both dark and light themes', () => {
      const canvas = mountCanvas(120, 90);
      drawFractalSet({ type: 'julia', maxIter: 28 });

      applyTheme('light', false);
      setFractalSetType('mandelbrot');
      expect(globalThis.mockContext.putImageData).toHaveBeenCalled();

      // Switch back to Julia
      setFractalSetType('julia');
      jest.advanceTimersByTime(20);

      teardownFractalSet();
      expect(canvas.style.cursor).toBe('');
    });

    it('handles missing canvas safely', () => {
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => drawFractalSet()).not.toThrow();
      expect(() => resumeFractalSet()).not.toThrow();
      errorSpy.mockRestore();
    });
  });
});
