import { jest } from '@jest/globals';
import {
  drawTorus,
  stopTorus,
  setTorusDetail,
  setTorusSpeed,
} from '@/visualizations/torus.js';
import { applyTheme } from '@/utils/theme.js';

const mountCanvas = (width = 800, height = 600) => {
  document.body.innerHTML = '<canvas id="main-canvas"></canvas>';
  const canvas = document.getElementById('main-canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
};

describe('3D Torus Visualization', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    applyTheme('dark', false);
  });

  afterEach(() => {
    stopTorus();
    jest.useRealTimers();
  });

  it('projects 3D torus vertices onto 2D canvas and animates via requestAnimationFrame', () => {
    mountCanvas(800, 600);
    const rafSpy = jest.spyOn(window, 'requestAnimationFrame');

    drawTorus({ vertexQuantity: 8, speedMultiplier: 1.5 });
    const firstFrameArcs = globalThis.mockContext.arc.mock.calls.length;
    expect(firstFrameArcs).toBeGreaterThan(0);
    expect(globalThis.mockContext.fillStyle).toBe('#38bdf8');
    expect(rafSpy).toHaveBeenCalledTimes(1);

    // Calling drawTorus again while already running is a no-op
    drawTorus({ vertexQuantity: 8, speedMultiplier: 1.5 });
    expect(rafSpy).toHaveBeenCalledTimes(1);

    // Advance one animation frame -> draws another full mesh
    jest.advanceTimersByTime(20);
    expect(globalThis.mockContext.arc.mock.calls.length).toBe(firstFrameArcs * 2);
  });

  it('stops cleanly, rebuilds mesh when detail changes while paused, and restarts', () => {
    mountCanvas(800, 600);

    drawTorus({ vertexQuantity: 8, speedMultiplier: 1.0 });
    stopTorus();

    const arcsBeforePauseWait = globalThis.mockContext.arc.mock.calls.length;
    jest.advanceTimersByTime(100);
    expect(globalThis.mockContext.arc).toHaveBeenCalledTimes(arcsBeforePauseWait);

    // Updating detail while paused immediately redraws the updated mesh
    setTorusDetail(10);
    setTorusSpeed(2.0);
    expect(globalThis.mockContext.arc.mock.calls.length).toBeGreaterThan(arcsBeforePauseWait);

    // Restarting after stopTorus resumes animation
    const arcsBeforeRestart = globalThis.mockContext.arc.mock.calls.length;
    drawTorus();
    expect(globalThis.mockContext.arc.mock.calls.length).toBeGreaterThan(arcsBeforeRestart);
  });

  it('handles missing canvas and calling stopTorus without starting safely', () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => stopTorus()).not.toThrow();
    expect(() => drawTorus()).not.toThrow();
    errorSpy.mockRestore();
  });
});
