import { setupCanvas, getCanvasDimensions } from '../utils/canvas.js';
import { registerAnimationFrame } from '../state/appState.js';
import { getTheme } from '../utils/theme.js';

export const JULIA_PRESETS = [
  { name: 'Spiral', re: -0.7, im: 0.27 },
  { name: 'Douady Rabbit', re: -0.123, im: 0.745 },
  { name: 'Dragon', re: -0.8, im: 0.156 },
  { name: 'Seahorse', re: -0.745, im: 0.113 },
  { name: 'Dendrite', re: 0.0, im: 1.0 },
  { name: 'San Marco', re: -0.75, im: 0.0 },
];

const MAX_RENDER_DIM = 420;
const ORBIT_RADIUS = 0.7885;

let isAnimating = false;
let isActive = false;
let animationFrameId = null;
let fractalType = 'julia'; // 'julia' | 'mandelbrot'
let juliaRe = -0.7;
let juliaIm = 0.27;
let maxIterations = 64;
let zoom = 1.0;
let centerRe = 0;
let centerIm = 0;
let orbitAngle = 0;
let presetIndex = 0;
let attachedCanvas = null;
let offscreenCanvas = null;
let onStateChangeCallback = null;

/**
 * Computes smooth escape-time iteration count for z_{n+1} = z_n^2 + c
 * Returns maxIter if the point remains bounded (inside the set).
 * @param {number} zr0 - Initial real part of z
 * @param {number} zi0 - Initial imaginary part of z
 * @param {number} cr - Real part of c
 * @param {number} ci - Imaginary part of c
 * @param {number} maxIter
 * @returns {number}
 */
export const computeEscapeValue = (zr0, zi0, cr, ci, maxIter) => {
  let zr = zr0;
  let zi = zi0;
  let iter = 0;

  while (iter < maxIter) {
    const zr2 = zr * zr;
    const zi2 = zi * zi;
    if (zr2 + zi2 > 4) {
      // Smooth coloring avoids discrete banding
      const logZn = Math.log(zr2 + zi2) / 2;
      const nu = Math.log(logZn / Math.LN2) / Math.LN2;
      return Math.max(0, iter + 1 - nu);
    }
    zi = 2 * zr * zi + ci;
    zr = zr2 - zi2 + cr;
    iter++;
  }

  return maxIter;
};

/**
 * Maps a smooth escape count to an [r, g, b] color tuple
 * @param {number} value - Smooth iteration count in [0, maxIter]
 * @param {number} maxIter
 * @param {'dark'|'light'} theme
 * @returns {[number, number, number]}
 */
export const mapEscapeToRgb = (value, maxIter, theme = 'dark') => {
  if (value >= maxIter) {
    return theme === 'dark' ? [7, 11, 20] : [15, 23, 42];
  }

  const t = Math.min(1, value / maxIter);
  // Smooth cosine palette (deep indigo -> cyan -> emerald/gold)
  const r = Math.round(255 * (0.5 + 0.5 * Math.cos(6.28318 * (t * 1.15 + 0.65))));
  const g = Math.round(255 * (0.5 + 0.5 * Math.cos(6.28318 * (t * 1.15 + 0.45))));
  const b = Math.round(255 * (0.5 + 0.5 * Math.cos(6.28318 * (t * 1.15 + 0.15))));

  if (theme === 'light') {
    // Slightly higher saturation/contrast on light studio surfaces
    return [
      Math.max(15, Math.min(245, Math.round(r * 0.92))),
      Math.max(15, Math.min(245, Math.round(g * 0.9))),
      Math.max(30, Math.min(250, Math.round(b * 0.96))),
    ];
  }
  return [r, g, b];
};

/**
 * Computes pixel buffer dimensions scaled down cleanly to keep 60fps interaction
 */
export const getBufferDimensions = (logicalWidth, logicalHeight) => {
  const safeW = Math.max(1, Math.round(logicalWidth));
  const safeH = Math.max(1, Math.round(logicalHeight));
  const longest = Math.max(safeW, safeH);
  const ratio = longest > MAX_RENDER_DIM ? MAX_RENDER_DIM / longest : 1;
  return {
    bufW: Math.max(1, Math.round(safeW * ratio)),
    bufH: Math.max(1, Math.round(safeH * ratio)),
  };
};

/**
 * Maps a canvas pixel (px, py) to complex-plane coordinates (re, im)
 */
export const pixelToComplex = (px, py, width, height) => {
  const aspect = width / Math.max(1, height);
  const spanY = (fractalType === 'mandelbrot' ? 2.6 : 2.8) / zoom;
  const spanX = spanY * aspect;
  return {
    re: centerRe + ((px / Math.max(1, width)) - 0.5) * spanX,
    im: centerIm + ((py / Math.max(1, height)) - 0.5) * spanY,
  };
};

/**
 * Renders the Julia or Mandelbrot set directly into an ImageData RGBA buffer
 * and draws it onto the main canvas.
 */
export const renderFractalFrame = (canvas, ctx) => {
  const { width, height } = getCanvasDimensions(canvas);
  if (!width || !height) return;

  const { bufW, bufH } = getBufferDimensions(width, height);
  if (!offscreenCanvas) {
    offscreenCanvas = document.createElement('canvas');
  }
  offscreenCanvas.width = bufW;
  offscreenCanvas.height = bufH;

  const offCtx = offscreenCanvas.getContext('2d');
  if (!offCtx || typeof offCtx.createImageData !== 'function') return;

  const imageData = offCtx.createImageData(bufW, bufH);
  const data = imageData.data;
  const theme = getTheme();

  const aspect = bufW / Math.max(1, bufH);
  const spanY = (fractalType === 'mandelbrot' ? 2.6 : 2.8) / zoom;
  const spanX = spanY * aspect;
  const minRe = centerRe - spanX / 2;
  const minIm = centerIm - spanY / 2;
  const stepRe = spanX / bufW;
  const stepIm = spanY / bufH;

  let offset = 0;
  for (let py = 0; py < bufH; py++) {
    const im = minIm + py * stepIm;
    for (let px = 0; px < bufW; px++) {
      const re = minRe + px * stepRe;
      const escapeVal = fractalType === 'mandelbrot'
        ? computeEscapeValue(0, 0, re, im, maxIterations)
        : computeEscapeValue(re, im, juliaRe, juliaIm, maxIterations);

      const [r, g, b] = mapEscapeToRgb(escapeVal, maxIterations, theme);
      data[offset] = r;
      data[offset + 1] = g;
      data[offset + 2] = b;
      data[offset + 3] = 255;
      offset += 4;
    }
  }

  offCtx.putImageData(imageData, 0, 0);

  ctx.save();
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(offscreenCanvas, 0, 0, width, height);

  // Subtle interactive caption at top-center (or bottom on narrow mobile)
  ctx.font = '500 12px Inter, -apple-system, sans-serif';
  ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
  ctx.textAlign = 'center';
  const caption = fractalType === 'mandelbrot'
    ? `Mandelbrot Set · Zoom ${zoom.toFixed(1)}x (Click or tap to zoom in)`
    : `Julia Set c = ${juliaRe.toFixed(2)} ${juliaIm >= 0 ? '+' : '-'} ${Math.abs(juliaIm).toFixed(2)}i · Click to zoom`;
  const captionY = width < 640 ? height - 42 : 26;
  ctx.fillText(caption, width / 2, captionY);
  ctx.restore();
};

const notifyState = () => {
  onStateChangeCallback?.({
    type: fractalType,
    re: juliaRe,
    im: juliaIm,
    maxIter: maxIterations,
    zoom,
  });
};

const rerenderCurrent = () => {
  if (!isActive) return;
  const result = setupCanvas();
  if (!Array.isArray(result)) return;
  const [canvas, ctx] = result;
  if (canvas && ctx) {
    renderFractalFrame(canvas, ctx);
  }
};

const handleCanvasClick = (e) => {
  if (!attachedCanvas || !isActive) return;
  const rect = attachedCanvas.getBoundingClientRect();
  const { width, height } = getCanvasDimensions(attachedCanvas);
  const px = e.clientX - rect.left;
  const py = e.clientY - rect.top;
  const target = pixelToComplex(px, py, width, height);

  centerRe = target.re;
  centerIm = target.im;
  zoom = Math.min(512, zoom * 2);
  notifyState();
  rerenderCurrent();
};

const attachClickListener = (canvas) => {
  if (attachedCanvas === canvas) return;
  detachClickListener();
  attachedCanvas = canvas;
  canvas.style.cursor = 'zoom-in';
  canvas.addEventListener?.('click', handleCanvasClick);
};

const detachClickListener = () => {
  if (!attachedCanvas) return;
  attachedCanvas.removeEventListener?.('click', handleCanvasClick);
  attachedCanvas.style.cursor = '';
  attachedCanvas = null;
};

const startOrbitLoop = (canvas, ctx) => {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
  isAnimating = true;

  const animate = () => {
    if (!isAnimating) return;

    if (fractalType === 'julia') {
      orbitAngle += 0.014;
      juliaRe = Number((ORBIT_RADIUS * Math.cos(orbitAngle)).toFixed(3));
      juliaIm = Number((ORBIT_RADIUS * Math.sin(orbitAngle)).toFixed(3));
      notifyState();
    }

    renderFractalFrame(canvas, ctx);

    // Mandelbrot is static once rendered unless user zooms/changes iterations
    if (fractalType === 'mandelbrot') {
      isAnimating = false;
      animationFrameId = null;
      return;
    }

    animationFrameId = registerAnimationFrame(window.requestAnimationFrame(animate));
  };

  animate();
};

/**
 * Starts the Julia / Mandelbrot Set Fractal visualization
 */
export const drawFractalSet = ({
  type = fractalType,
  re = juliaRe,
  im = juliaIm,
  maxIter = maxIterations,
  onStateChange = onStateChangeCallback,
} = {}) => {
  fractalType = type === 'mandelbrot' ? 'mandelbrot' : 'julia';
  juliaRe = Math.max(-1.5, Math.min(1.5, Number(re)));
  juliaIm = Math.max(-1.5, Math.min(1.5, Number(im)));
  maxIterations = Math.max(16, Math.min(200, Number(maxIter) || 64));
  onStateChangeCallback = typeof onStateChange === 'function' ? onStateChange : null;

  const result = setupCanvas();
  if (!Array.isArray(result)) return;
  const [canvas, ctx] = result;
  if (!canvas || !ctx) return;

  zoom = 1.0;
  centerRe = fractalType === 'mandelbrot' ? -0.5 : 0;
  centerIm = 0;
  orbitAngle = Math.atan2(juliaIm, juliaRe);
  isActive = true;

  attachClickListener(canvas);
  notifyState();
  startOrbitLoop(canvas, ctx);
};

/**
 * Pauses the Julia orbital animation while keeping click-to-zoom and sliders active
 */
export const stopFractalSet = () => {
  isAnimating = false;
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
};

/**
 * Fully tears down click listener and cursor when switching visualizations or clearing
 */
export const teardownFractalSet = () => {
  stopFractalSet();
  isActive = false;
  detachClickListener();
};

/**
 * Resumes the Julia orbit animation (or re-renders Mandelbrot)
 */
export const resumeFractalSet = () => {
  const result = setupCanvas();
  if (!Array.isArray(result)) return;
  const [canvas, ctx] = result;
  if (!canvas || !ctx) return;
  isActive = true;
  attachClickListener(canvas);
  startOrbitLoop(canvas, ctx);
};

export const setFractalSetType = (type) => {
  const next = type === 'mandelbrot' ? 'mandelbrot' : 'julia';
  if (next === fractalType) return;
  fractalType = next;
  zoom = 1.0;
  centerRe = fractalType === 'mandelbrot' ? -0.5 : 0;
  centerIm = 0;
  notifyState();

  const result = setupCanvas();
  if (!Array.isArray(result) || !result[0] || !result[1]) return;
  if (fractalType === 'mandelbrot') {
    stopFractalSet();
    renderFractalFrame(result[0], result[1]);
  } else {
    startOrbitLoop(result[0], result[1]);
  }
};

export const setJuliaConstant = ({ re, im } = {}) => {
  if (re !== undefined) juliaRe = Math.max(-1.5, Math.min(1.5, Number(re)));
  if (im !== undefined) juliaIm = Math.max(-1.5, Math.min(1.5, Number(im)));
  // Pause auto-orbit when the user manually sculpts c_re / c_im
  stopFractalSet();
  orbitAngle = Math.atan2(juliaIm, juliaRe);
  notifyState();
  rerenderCurrent();
};

export const setFractalMaxIter = (maxIter) => {
  maxIterations = Math.max(16, Math.min(200, Number(maxIter) || 64));
  notifyState();
  rerenderCurrent();
};

export const resetFractalView = () => {
  zoom = 1.0;
  centerRe = fractalType === 'mandelbrot' ? -0.5 : 0;
  centerIm = 0;
  notifyState();
  rerenderCurrent();
};

export const cycleJuliaPreset = () => {
  presetIndex = (presetIndex + 1) % JULIA_PRESETS.length;
  const preset = JULIA_PRESETS[presetIndex];
  fractalType = 'julia';
  juliaRe = preset.re;
  juliaIm = preset.im;
  zoom = 1.0;
  centerRe = 0;
  centerIm = 0;
  stopFractalSet();
  orbitAngle = Math.atan2(juliaIm, juliaRe);
  notifyState();
  rerenderCurrent();
  return preset;
};
