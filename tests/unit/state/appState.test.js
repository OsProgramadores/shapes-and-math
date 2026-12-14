import { jest } from '@jest/globals';
import {
  setLastFunction,
  getLastFunction,
  registerInterval,
  registerAnimationFrame,
  clearAllIntervals,
  resetState,
} from '@/state/appState.js';

describe('Application State Management (appState)', () => {
  beforeEach(() => {
    resetState();
  });

  it('tracks and resets the last called visualization function', () => {
    expect(getLastFunction()).toBeNull();
    setLastFunction('drawLorenz');
    expect(getLastFunction()).toBe('drawLorenz');

    resetState();
    expect(getLastFunction()).toBeNull();
  });

  it('registers and clears multiple intervals and animation frames', () => {
    const clearIntervalSpy = jest.spyOn(globalThis, 'clearInterval');
    const cancelRafSpy = jest.spyOn(globalThis, 'cancelAnimationFrame');

    const id1 = setInterval(() => {}, 1000);
    const id2 = setInterval(() => {}, 1000);
    expect(registerInterval(id1)).toBe(id1);
    expect(registerInterval(id2)).toBe(id2);

    const rafId = registerAnimationFrame(42);
    expect(rafId).toBe(42);

    clearAllIntervals(false);

    expect(clearIntervalSpy).toHaveBeenCalledWith(id1);
    expect(clearIntervalSpy).toHaveBeenCalledWith(id2);
    expect(cancelRafSpy).toHaveBeenCalledWith(42);

    clearIntervalSpy.mockRestore();
    cancelRafSpy.mockRestore();
  });

  it('clears the canvas when clearAllIntervals(true) is called', () => {
    const canvas = document.createElement('canvas');
    canvas.id = 'main-canvas';
    canvas.width = 640;
    canvas.height = 480;
    document.body.appendChild(canvas);

    clearAllIntervals(true);

    expect(globalThis.mockContext.clearRect).toHaveBeenCalledWith(0, 0, 640, 480);
  });
});
