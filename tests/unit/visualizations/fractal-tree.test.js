import { jest } from '@jest/globals';
import {
  drawBranch,
  getBranchColor,
  drawFractalTree,
  stopFractalTree,
  resumeFractalTree,
  setFractalDepth,
  setFractalAngle,
  setFractalSway,
} from '@/visualizations/fractal-tree.js';
import { applyTheme } from '@/utils/theme.js';

const mountCanvas = (width = 800, height = 600) => {
  document.body.innerHTML = '<canvas id="main-canvas"></canvas>';
  const canvas = document.getElementById('main-canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
};

describe('Fractal Tree Visualization', () => {
  let mockCtx;

  beforeEach(() => {
    jest.useFakeTimers();
    applyTheme('dark', false);
    mockCtx = globalThis.createMockCanvasContext();
  });

  afterEach(() => {
    stopFractalTree();
    jest.useRealTimers();
  });

  it('draws 2^depth - 1 branches with balanced save/restore transforms', () => {
    drawBranch(mockCtx, 100, 3, 3, Math.PI / 6, 0, 'dark');

    expect(mockCtx.stroke).toHaveBeenCalledTimes(7);
    expect(mockCtx.save).toHaveBeenCalledTimes(6);
    expect(mockCtx.restore).toHaveBeenCalledTimes(6);
    expect(mockCtx.translate).toHaveBeenCalledTimes(3);
    expect(mockCtx.rotate).toHaveBeenCalledTimes(6);
  });

  it('returns distinct theme-appropriate HSL colors for dark and light modes', () => {
    const darkTip = getBranchColor(1, 9, 'dark');
    const lightTip = getBranchColor(1, 9, 'light');
    expect(darkTip).toMatch(/^hsl\(\d+, \d+%, \d+%\)$/);
    expect(lightTip).toMatch(/^hsl\(\d+, \d+%, \d+%\)$/);
    expect(darkTip).not.toBe(lightTip);
  });

  it('animates via requestAnimationFrame, re-renders live while paused, and resumes cleanly', () => {
    mountCanvas(800, 600);
    const rafSpy = jest.spyOn(window, 'requestAnimationFrame');

    drawFractalTree({ depth: 4, angleDeg: 25, sway: 0.8 });
    // Depth 4 => 2^4 - 1 = 15 branches
    expect(globalThis.mockContext.stroke).toHaveBeenCalledTimes(15);
    expect(rafSpy).toHaveBeenCalledTimes(1);

    // Duplicate start while animating is ignored
    drawFractalTree({ depth: 4, angleDeg: 25, sway: 0.8 });
    expect(rafSpy).toHaveBeenCalledTimes(1);

    // Advance one frame
    jest.advanceTimersByTime(20);
    expect(globalThis.mockContext.stroke).toHaveBeenCalledTimes(30);

    // Pause and update sliders -> triggers immediate single-frame re-render
    stopFractalTree();
    globalThis.mockContext.stroke.mockClear();

    setFractalDepth(5); // 2^5 - 1 = 31 branches
    expect(globalThis.mockContext.stroke).toHaveBeenCalledTimes(31);

    setFractalAngle(38);
    expect(globalThis.mockContext.stroke).toHaveBeenCalledTimes(62);

    setFractalSway(0);
    expect(globalThis.mockContext.stroke).toHaveBeenCalledTimes(93);

    // Resume continues animating
    resumeFractalTree();
    expect(globalThis.mockContext.stroke).toHaveBeenCalledTimes(124);
  });

  it('handles missing canvas safely', () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => drawFractalTree()).not.toThrow();
    errorSpy.mockRestore();
  });
});
