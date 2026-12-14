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

describe('Fractal Tree Visualization', () => {
  let mockCtx;

  beforeEach(() => {
    mockCtx = {
      clearRect: jest.fn(),
      beginPath: jest.fn(),
      moveTo: jest.fn(),
      lineTo: jest.fn(),
      stroke: jest.fn(),
      translate: jest.fn(),
      rotate: jest.fn(),
      save: jest.fn(),
      restore: jest.fn(),
      lineWidth: 1,
      lineCap: '',
      strokeStyle: '',
    };
  });

  afterEach(() => {
    stopFractalTree();
  });

  it('draws 2^depth - 1 branches with balanced save/restore transforms', () => {
    // Depth 3 => 1 + 2 + 4 = 7 branches, and 2*(1 + 2) = 6 save/restore pairs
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

  it('exports lifecycle and live parameter setters safely', () => {
    expect(typeof drawFractalTree).toBe('function');
    expect(typeof stopFractalTree).toBe('function');
    expect(typeof resumeFractalTree).toBe('function');
    expect(() => {
      setFractalDepth(7);
      setFractalAngle(32);
      setFractalSway(1.2);
      stopFractalTree();
    }).not.toThrow();
  });
});
