import { jest } from '@jest/globals';
import { drawConnection } from '@/visualizations/connections.js';

const mountCanvasAndSlider = (vertices = 5, width = 800, height = 600) => {
  document.body.innerHTML = `
    <span id="sliderValue">${vertices}</span>
    <canvas id="main-canvas"></canvas>
  `;
  const canvas = document.getElementById('main-canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.dataset.logicalWidth = String(width);
  canvas.dataset.logicalHeight = String(height);
  canvas.dataset.dpr = '1';
  return canvas;
};

describe('Connections Visualization', () => {
  it('clears the canvas and connects every pair of vertices', () => {
    mountCanvasAndSlider(5, 800, 600);
    drawConnection();

    expect(globalThis.mockContext.clearRect).toHaveBeenCalledWith(0, 0, 800, 600);
    // For 5 dots: inner loops draw 5+4+3+2 = 14 segments + 1 final closing stroke = 15 strokes
    expect(globalThis.mockContext.stroke).toHaveBeenCalledTimes(15);
    expect(globalThis.mockContext.strokeStyle).toMatch(/^#[0-9A-F]{6}$/);
  });

  it('does not draw lines when selected vertex count is 1 or fewer', () => {
    mountCanvasAndSlider(1, 800, 600);
    drawConnection();

    expect(globalThis.mockContext.clearRect).toHaveBeenCalledWith(0, 0, 800, 600);
    expect(globalThis.mockContext.stroke).not.toHaveBeenCalled();
  });

  it('returns safely when #main-canvas is not in the DOM', () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => drawConnection()).not.toThrow();
    expect(globalThis.mockContext.stroke).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});
