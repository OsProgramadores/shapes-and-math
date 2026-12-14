import { setupCanvas } from '../app.js';
import { registerAnimationFrame } from '../state/appState.js';
import { getCanvasDimensions } from '../utils/canvas.js';
import { getTheme } from '../utils/theme.js';

const MAX_WAVE_POINTS = 520;

let isAnimating = false;
let animationFrameId = null;
let waveform = 'square'; // 'square' | 'sawtooth' | 'triangle'
let harmonicCount = 5;
let animSpeed = 1.0;
let time = 0;
let waveOffsets = [];

/**
 * Returns the harmonic frequency multiplier and normalized Fourier coefficient
 * for the k-th term (0-indexed) of the selected waveform.
 * @param {'square'|'sawtooth'|'triangle'} type
 * @param {number} k - 0-based harmonic index
 * @returns {{ n: number, coefficient: number }}
 */
export const getHarmonicTerm = (type, k) => {
  if (type === 'sawtooth') {
    const n = k + 1;
    const sign = n % 2 === 0 ? -1 : 1;
    return { n, coefficient: (2 * sign) / (n * Math.PI) };
  }

  if (type === 'triangle') {
    const n = 2 * k + 1;
    const sign = k % 2 === 0 ? 1 : -1;
    return { n, coefficient: (8 * sign) / (n * n * Math.PI * Math.PI) };
  }

  // Default: square wave (odd harmonics 1, 3, 5, ...)
  const n = 2 * k + 1;
  return { n, coefficient: 4 / (n * Math.PI) };
};

/**
 * Computes the chained epicycle circles and final tip position at phase angle theta
 * @param {{ originX: number, originY: number, baseRadius: number, harmonics: number, type: string, theta: number }} params
 * @returns {{ circles: Array<{ cx: number, cy: number, radius: number, tipX: number, tipY: number }>, tipX: number, tipY: number }}
 */
export const computeEpicycles = ({
  originX,
  originY,
  baseRadius,
  harmonics,
  type = 'square',
  theta = 0,
}) => {
  let x = originX;
  let y = originY;
  const circles = [];

  for (let k = 0; k < harmonics; k++) {
    const { n, coefficient } = getHarmonicTerm(type, k);
    const signedRadius = baseRadius * coefficient;
    const cx = x;
    const cy = y;
    const angle = n * theta;

    x += signedRadius * Math.cos(angle);
    y += signedRadius * Math.sin(angle);

    circles.push({
      cx,
      cy,
      radius: Math.abs(signedRadius),
      tipX: x,
      tipY: y,
    });
  }

  return { circles, tipX: x, tipY: y };
};

const getPalette = () => {
  const isDark = getTheme() === 'dark';
  return isDark
    ? {
        circle: 'rgba(148, 163, 184, 0.28)',
        arm: 'rgba(226, 232, 240, 0.72)',
        joint: '#818cf8',
        connector: 'rgba(56, 189, 248, 0.55)',
        axis: 'rgba(148, 163, 184, 0.16)',
        tip: '#34d399',
        gradStart: '#34d399',
        gradMid: '#38bdf8',
        gradEnd: 'rgba(129, 140, 248, 0.25)',
      }
    : {
        circle: 'rgba(71, 85, 105, 0.26)',
        arm: 'rgba(30, 41, 59, 0.72)',
        joint: '#4f46e5',
        connector: 'rgba(2, 132, 199, 0.55)',
        axis: 'rgba(15, 23, 42, 0.12)',
        tip: '#059669',
        gradStart: '#059669',
        gradMid: '#0284c7',
        gradEnd: 'rgba(79, 70, 229, 0.25)',
      };
};

const renderFrame = (canvas, ctx, advanceWave = true) => {
  const { width, height } = getCanvasDimensions(canvas);
  if (!width || !height) return;

  const isPortrait = width < height * 0.92;
  const originX = isPortrait ? width * 0.5 : width * 0.27;
  const originY = isPortrait ? height * 0.3 : height * 0.5;
  const baseRadius = isPortrait
    ? Math.min(width * 0.24, height * 0.14)
    : Math.min(width * 0.14, height * 0.26);

  const waveStartX = isPortrait ? width * 0.12 : width * 0.52;
  const waveEndX = width - (isPortrait ? width * 0.08 : width * 0.05);
  const waveCenterY = isPortrait ? height * 0.73 : originY;

  const { circles, tipX, tipY } = computeEpicycles({
    originX,
    originY,
    baseRadius,
    harmonics: harmonicCount,
    type: waveform,
    theta: time,
  });

  const dy = tipY - originY;
  if (advanceWave) {
    waveOffsets.unshift(dy);
    const maxVisiblePoints = Math.min(
      MAX_WAVE_POINTS,
      Math.max(60, Math.floor((waveEndX - waveStartX) / 1.5))
    );
    if (waveOffsets.length > maxVisiblePoints) {
      waveOffsets.length = maxVisiblePoints;
    }
  }

  const palette = getPalette();

  ctx.save();
  ctx.clearRect(0, 0, width, height);

  // 1. Subtle horizontal reference axis for the wave plot
  ctx.save();
  ctx.beginPath();
  ctx.strokeStyle = palette.axis;
  ctx.lineWidth = 1;
  ctx.moveTo(waveStartX, waveCenterY);
  ctx.lineTo(waveEndX, waveCenterY);
  ctx.stroke();
  ctx.restore();

  // 2. Draw epicycle circles and rotating radius vectors
  circles.forEach((c) => {
    // Circle orbit
    ctx.beginPath();
    ctx.strokeStyle = palette.circle;
    ctx.lineWidth = 1.25;
    ctx.arc(c.cx, c.cy, c.radius, 0, 2 * Math.PI);
    ctx.stroke();

    // Radius arm
    ctx.beginPath();
    ctx.strokeStyle = palette.arm;
    ctx.lineWidth = 1.5;
    ctx.moveTo(c.cx, c.cy);
    ctx.lineTo(c.tipX, c.tipY);
    ctx.stroke();

    // Center joint dot
    ctx.beginPath();
    ctx.fillStyle = palette.joint;
    ctx.arc(c.cx, c.cy, 2.5, 0, 2 * Math.PI);
    ctx.fill();
  });

  // 3. Dashed connector line from epicycle tip to wave leading point
  const waveLeadY = waveCenterY + dy;
  ctx.save();
  ctx.beginPath();
  ctx.setLineDash?.([5, 5]);
  ctx.strokeStyle = palette.connector;
  ctx.lineWidth = 1.4;
  ctx.moveTo(tipX, tipY);
  ctx.lineTo(waveStartX, waveLeadY);
  ctx.stroke();
  ctx.restore();

  // 4. Scrolling synthesized waveform with linear gradient stroke
  if (waveOffsets.length > 1) {
    const stepX = 1.5;
    let strokeStyle = palette.gradMid;
    if (typeof ctx.createLinearGradient === 'function') {
      const grad = ctx.createLinearGradient(waveStartX, 0, waveEndX, 0);
      grad.addColorStop(0, palette.gradStart);
      grad.addColorStop(0.45, palette.gradMid);
      grad.addColorStop(1, palette.gradEnd);
      strokeStyle = grad;
    }

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(waveStartX, waveCenterY + waveOffsets[0]);
    for (let i = 1; i < waveOffsets.length; i++) {
      const x = waveStartX + i * stepX;
      if (x > waveEndX) break;
      ctx.lineTo(x, waveCenterY + waveOffsets[i]);
    }
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }

  // 5. Glowing tip markers on epicycle tip and wave pen
  [
    [tipX, tipY],
    [waveStartX, waveLeadY],
  ].forEach(([px, py]) => {
    ctx.beginPath();
    ctx.fillStyle = palette.tip;
    ctx.arc(px, py, 4.5, 0, 2 * Math.PI);
    ctx.fill();
  });

  ctx.restore();
};

const startLoop = (canvas, ctx) => {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
  isAnimating = true;

  const animate = () => {
    if (!isAnimating) return;

    renderFrame(canvas, ctx, true);
    time += 0.03 * animSpeed;

    animationFrameId = registerAnimationFrame(window.requestAnimationFrame(animate));
  };

  animate();
};

/**
 * Starts a fresh Fourier Series Epicycles visualization
 */
export const drawFourier = ({
  type = waveform,
  harmonics = harmonicCount,
  speed = animSpeed,
} = {}) => {
  waveform = ['square', 'sawtooth', 'triangle'].includes(type) ? type : 'square';
  harmonicCount = Math.max(1, Math.min(20, Number(harmonics) || 5));
  animSpeed = Math.max(0.2, Math.min(2.5, Number(speed) || 1.0));

  const result = setupCanvas();
  if (!Array.isArray(result)) return;
  const [canvas, ctx] = result;
  if (!canvas || !ctx) return;

  time = 0;
  waveOffsets = [];
  startLoop(canvas, ctx);
};

/**
 * Pauses the Fourier epicycles animation in place
 */
export const stopFourier = () => {
  isAnimating = false;
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
};

/**
 * Resumes Fourier epicycles from the current phase and waveform history
 */
export const resumeFourier = () => {
  const result = setupCanvas();
  if (!Array.isArray(result)) return;
  const [canvas, ctx] = result;
  if (!canvas || !ctx) return;
  startLoop(canvas, ctx);
};

export const setFourierWaveform = (type) => {
  const next = ['square', 'sawtooth', 'triangle'].includes(type) ? type : 'square';
  if (next === waveform) return;
  waveform = next;
  waveOffsets = [];
  if (!isAnimating) {
    const result = setupCanvas();
    if (Array.isArray(result) && result[0] && result[1]) {
      renderFrame(result[0], result[1], false);
    }
  }
};

export const setFourierHarmonics = (harmonics) => {
  harmonicCount = Math.max(1, Math.min(20, Number(harmonics) || 5));
  if (!isAnimating && waveOffsets.length > 0) {
    const result = setupCanvas();
    if (Array.isArray(result) && result[0] && result[1]) {
      renderFrame(result[0], result[1], false);
    }
  }
};

export const setFourierSpeed = (speed) => {
  animSpeed = Math.max(0.2, Math.min(2.5, Number(speed) || 1.0));
};
