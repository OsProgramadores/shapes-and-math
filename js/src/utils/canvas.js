/**
 * Canvas utility functions
 */

import { getCanvasInkColor } from './theme.js';

/**
 * Sets up and returns a canvas context
 * @returns {[HTMLCanvasElement, CanvasRenderingContext2D]|[null, null]} Canvas and context or nulls if setup fails
 */
export const setupCanvas = () => {
  const canvas = document.getElementById("main-canvas");
  if (!canvas) {
    console.error('Canvas not found');
    return [null, null];
  }
  
  const context = canvas.getContext('2d');
  if (!context) {
    console.error('Could not get 2D context');
    return [null, null];
  }

  return [canvas, context];
};

/**
 * Returns the logical CSS dimensions and devicePixelRatio of a canvas.
 * Falls back safely to raw canvas.width/height for non-HiDPI or mocked canvases.
 * @param {HTMLCanvasElement} canvas
 * @returns {{ width: number, height: number, dpr: number }}
 */
export const getCanvasDimensions = (canvas) => {
  if (!canvas) {
    return { width: 0, height: 0, dpr: 1 };
  }
  const width = Number(canvas.dataset?.logicalWidth) || canvas.width || 0;
  const height = Number(canvas.dataset?.logicalHeight) || canvas.height || 0;
  const dpr = Number(canvas.dataset?.dpr) || 1;
  return { width, height, dpr };
};

/**
 * Clears the canvas
 * @param {HTMLCanvasElement} canvas - The canvas element to clear
 * @param {CanvasRenderingContext2D} context - The 2D rendering context
 */
export const clearCanvas = (canvas, context) => {
  if (!canvas || !context) {
    console.error('Cannot clear canvas: canvas or context not provided');
    return;
  }
  const { width, height } = getCanvasDimensions(canvas);
  const ink = getCanvasInkColor();
  context.clearRect(0, 0, width, height);
  context.strokeStyle = ink;
  context.fillStyle = ink;
};

/**
 * Exports the current canvas as a PNG image with the active theme's background color
 * @param {HTMLCanvasElement} canvas
 * @param {string} filename
 * @returns {boolean} True if export succeeded
 */
export const exportCanvasAsPng = (canvas, filename = 'shapes-and-math.png') => {
  if (!canvas || !canvas.width || !canvas.height) return false;

  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = canvas.width;
  exportCanvas.height = canvas.height;

  const exportCtx = exportCanvas.getContext('2d');
  if (!exportCtx) return false;

  // Fill with the active canvas background color so exported PNG isn't transparent
  const computedBg = typeof getComputedStyle === 'function'
    ? getComputedStyle(document.documentElement).getPropertyValue('--bg-canvas').trim()
    : '';
  exportCtx.fillStyle = computedBg || '#0b1120';
  exportCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
  exportCtx.drawImage(canvas, 0, 0);

  const link = document.createElement('a');
  link.download = filename;
  link.href = exportCanvas.toDataURL('image/png');
  link.click();
  return true;
};
