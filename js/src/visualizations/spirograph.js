import { setupCanvas } from '../app.js';
import { registerAnimationFrame } from '../state/appState.js';
import { getCanvasDimensions } from '../utils/canvas.js';
import { getTheme } from '../utils/theme.js';

const MAX_REVOLUTIONS = 40;
const STEP_RAD = 0.035;

let isAnimating = false;
let animationFrameId = null;
let outerR = 160;
let innerR = 52;
let penOffset = 85;
let drawSpeed = 4;
let theta = 0;
let maxTheta = 2 * Math.PI * 13;
let prevPoint = null;

/**
 * Greatest common divisor (Euclidean algorithm) for exact closed spirograph periods
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
export const gcd = (a, b) => {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
};

/**
 * Computes the total angular period needed for a hypotrochoid to close
 * @param {number} R - Outer fixed circle radius
 * @param {number} r - Inner rolling circle radius
 * @returns {number} Period in radians
 */
export const computeSpirographPeriod = (R, r) => {
  const safeR = Math.max(1, Math.round(R));
  const safeInner = Math.max(1, Math.round(r));
  const revolutions = Math.min(MAX_REVOLUTIONS, safeInner / gcd(safeR, safeInner));
  return 2 * Math.PI * revolutions;
};

/**
 * Evaluates a hypotrochoid (spirograph) point at angle theta
 * @param {number} R - Outer radius
 * @param {number} r - Inner radius
 * @param {number} d - Pen offset from inner circle center
 * @param {number} angle - Parameter theta in radians
 * @param {number} centerX
 * @param {number} centerY
 * @param {number} scale
 * @returns {{ x: number, y: number }}
 */
export const evaluateHypotrochoid = (R, r, d, angle, centerX = 0, centerY = 0, scale = 1) => {
  const diff = R - r;
  const ratio = diff / r;
  const x = centerX + (diff * Math.cos(angle) + d * Math.cos(ratio * angle)) * scale;
  const y = centerY + (diff * Math.sin(angle) - d * Math.sin(ratio * angle)) * scale;
  return { x, y };
};

const getStrokeColor = (angle) => {
  const hue = Math.round((angle * 28) % 360);
  const isDark = getTheme() === 'dark';
  return isDark ? `hsl(${hue}, 88%, 62%)` : `hsl(${hue}, 78%, 42%)`;
};

const startLoop = (canvas, ctx) => {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
  isAnimating = true;

  const animate = () => {
    if (!isAnimating) return;

    const { width, height } = getCanvasDimensions(canvas);
    if (!width || !height) return;

    const centerX = width / 2;
    const centerY = height / 2;
    const maxExtent = Math.max(1, Math.abs(outerR - innerR) + penOffset);
    const scale = (Math.min(width, height) * 0.43) / maxExtent;
    const isDark = getTheme() === 'dark';

    ctx.save();
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let s = 0; s < drawSpeed; s++) {
      if (theta >= maxTheta) {
        isAnimating = false;
        animationFrameId = null;
        ctx.restore();
        return;
      }

      const nextTheta = Math.min(maxTheta, theta + STEP_RAD);
      const startPt = prevPoint || evaluateHypotrochoid(outerR, innerR, penOffset, theta, centerX, centerY, scale);
      const endPt = evaluateHypotrochoid(outerR, innerR, penOffset, nextTheta, centerX, centerY, scale);

      const color = getStrokeColor(nextTheta);
      ctx.beginPath();
      ctx.moveTo(startPt.x, startPt.y);
      ctx.lineTo(endPt.x, endPt.y);
      ctx.strokeStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = isDark ? 8 : 0;
      ctx.stroke();

      prevPoint = endPt;
      theta = nextTheta;
    }

    ctx.restore();
    animationFrameId = registerAnimationFrame(window.requestAnimationFrame(animate));
  };

  animate();
};

/**
 * Starts drawing a fresh Spirograph pattern from theta = 0
 */
export const drawSpirograph = ({
  outerR: nextR = outerR,
  innerR: nextInner = innerR,
  penOffset: nextD = penOffset,
  speed = drawSpeed,
} = {}) => {
  outerR = Math.max(40, Math.min(240, Number(nextR) || 160));
  innerR = Math.max(10, Math.min(180, Number(nextInner) || 52));
  penOffset = Math.max(5, Math.min(200, Number(nextD) || 85));
  drawSpeed = Math.max(1, Math.min(16, Number(speed) || 4));

  const result = setupCanvas();
  if (!Array.isArray(result)) return;
  const [canvas, ctx] = result;
  if (!canvas || !ctx) return;

  const { width, height } = getCanvasDimensions(canvas);
  ctx.clearRect(0, 0, width, height);

  theta = 0;
  prevPoint = null;
  maxTheta = computeSpirographPeriod(outerR, innerR);

  startLoop(canvas, ctx);
};

/**
 * Pauses the Spirograph animation loop in place
 */
export const stopSpirograph = () => {
  isAnimating = false;
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
};

/**
 * Resumes tracing from the current theta, or restarts if already complete
 */
export const resumeSpirograph = () => {
  if (theta >= maxTheta || theta === 0) {
    drawSpirograph({ outerR, innerR, penOffset, speed: drawSpeed });
    return;
  }
  const result = setupCanvas();
  if (!Array.isArray(result)) return;
  const [canvas, ctx] = result;
  if (!canvas || !ctx) return;
  startLoop(canvas, ctx);
};

export const setSpirographParams = ({ outerR: nextR, innerR: nextInner, penOffset: nextD } = {}) => {
  drawSpirograph({
    outerR: nextR ?? outerR,
    innerR: nextInner ?? innerR,
    penOffset: nextD ?? penOffset,
    speed: drawSpeed,
  });
};

export const setSpirographSpeed = (speed) => {
  drawSpeed = Math.max(1, Math.min(16, Number(speed) || 4));
};

/**
 * Picks a visually distinct random spirograph parameter tuple and starts drawing it
 * @returns {{ outerR: number, innerR: number, penOffset: number }}
 */
export const randomizeSpirograph = () => {
  const presets = [
    { outerR: 160, innerR: 52, penOffset: 85 },
    { outerR: 180, innerR: 65, penOffset: 110 },
    { outerR: 150, innerR: 42, penOffset: 70 },
    { outerR: 200, innerR: 84, penOffset: 120 },
    { outerR: 170, innerR: 35, penOffset: 95 },
    { outerR: 190, innerR: 115, penOffset: 90 },
    { outerR: 140, innerR: 28, penOffset: 64 },
  ];

  // Mix curated clean ratios with random variations so every click feels fresh
  const usePreset = Math.random() < 0.5;
  const next = usePreset
    ? presets[Math.floor(Math.random() * presets.length)]
    : {
        outerR: 100 + Math.floor(Math.random() * 11) * 10,
        innerR: 20 + Math.floor(Math.random() * 95),
        penOffset: 30 + Math.floor(Math.random() * 115),
      };

  drawSpirograph({ ...next, speed: drawSpeed });
  return next;
};
