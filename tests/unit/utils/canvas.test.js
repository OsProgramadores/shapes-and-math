import { jest } from '@jest/globals';
import {
  getCanvasDimensions,
  clearCanvas,
  exportCanvasAsPng,
} from '@/utils/canvas.js';
import { applyTheme } from '@/utils/theme.js';

describe('Canvas Utilities', () => {
  beforeEach(() => {
    applyTheme('dark', false);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('getCanvasDimensions', () => {
    it('returns zeros safely when canvas is null', () => {
      expect(getCanvasDimensions(null)).toEqual({ width: 0, height: 0, dpr: 1 });
    });

    it('reads HiDPI logical dimensions and DPR from dataset when present', () => {
      const hiDpiCanvas = {
        width: 1600,
        height: 1200,
        dataset: { logicalWidth: '800', logicalHeight: '600', dpr: '2' },
      };
      expect(getCanvasDimensions(hiDpiCanvas)).toEqual({ width: 800, height: 600, dpr: 2 });
    });

    it('falls back to raw canvas width and height when dataset is absent', () => {
      const plainCanvas = { width: 640, height: 480 };
      expect(getCanvasDimensions(plainCanvas)).toEqual({ width: 640, height: 480, dpr: 1 });
    });
  });

  describe('clearCanvas', () => {
    it('clears logical dimensions and resets stroke/fill styles to active theme ink', () => {
      const canvas = {
        width: 1600,
        height: 1200,
        dataset: { logicalWidth: '800', logicalHeight: '600', dpr: '2' },
      };
      const ctx = {
        clearRect: jest.fn(),
        strokeStyle: '#ff0000',
        fillStyle: '#00ff00',
      };

      clearCanvas(canvas, ctx);

      expect(ctx.clearRect).toHaveBeenCalledWith(0, 0, 800, 600);
      expect(ctx.strokeStyle).toBe('#e2e8f0');
      expect(ctx.fillStyle).toBe('#e2e8f0');
    });
  });

  describe('exportCanvasAsPng', () => {
    it('returns false when canvas is missing or zero-sized', () => {
      expect(exportCanvasAsPng(null)).toBe(false);
      expect(exportCanvasAsPng({ width: 0, height: 0 })).toBe(false);
    });

    it('composites canvas over background color and triggers PNG download', () => {
      const exportCtx = {
        fillStyle: '',
        fillRect: jest.fn(),
        drawImage: jest.fn(),
      };
      const exportCanvas = {
        width: 0,
        height: 0,
        getContext: jest.fn(() => exportCtx),
        toDataURL: jest.fn(() => 'data:image/png;base64,ABC'),
      };
      const anchor = {
        download: '',
        href: '',
        click: jest.fn(),
      };

      jest.spyOn(document, 'createElement').mockImplementation((tag) => (tag === 'canvas' ? exportCanvas : anchor));

      const sourceCanvas = { width: 800, height: 600 };
      const ok = exportCanvasAsPng(sourceCanvas, 'test-export.png');

      expect(ok).toBe(true);
      expect(exportCtx.fillRect).toHaveBeenCalledWith(0, 0, 800, 600);
      expect(exportCtx.drawImage).toHaveBeenCalledWith(sourceCanvas, 0, 0);
      expect(anchor.download).toBe('test-export.png');
      expect(anchor.href).toBe('data:image/png;base64,ABC');
      expect(anchor.click).toHaveBeenCalled();
    });
  });
});
