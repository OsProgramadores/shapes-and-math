import { setupCanvas } from '../app.js';
import { registerAnimationFrame } from '../state/appState.js';
import { getCanvasDimensions } from '../utils/canvas.js';
import { getTheme } from '../utils/theme.js';

const BRANCH_RATIO = 0.72;

let isAnimating = false;
let hasRendered = false;
let animationFrameId = null;
let currentDepth = 9;
let currentAngleDeg = 25;
let currentSway = 0.8;
let swayPhase = 0;

/**
 * Returns a theme-aware branch color transitioning from trunk to leaf tips
 * @param {number} depth - Remaining recursion depth
 * @param {number} maxDepth - Initial recursion depth
 * @param {'dark'|'light'} theme
 * @returns {string}
 */
export const getBranchColor = (depth, maxDepth, theme = 'dark') => {
  const progress = maxDepth > 1 ? 1 - (depth - 1) / (maxDepth - 1) : 1;
  const hue = Math.round(230 - progress * 75); // indigo/slate trunk -> emerald/teal tips
  const saturation = Math.round(35 + progress * 45);
  const lightness = theme === 'dark'
    ? Math.round(48 + progress * 16)
    : Math.round(28 + progress * 14);
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
};

/**
 * Recursively draws a branch and its left/right sub-branches using Canvas transforms
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} length
 * @param {number} depth
 * @param {number} maxDepth
 * @param {number} angleRad
 * @param {number} windRad
 * @param {'dark'|'light'} theme
 */
export const drawBranch = (ctx, length, depth, maxDepth, angleRad, windRad, theme) => {
  if (depth <= 0 || length < 1) return;

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -length);
  ctx.lineWidth = Math.max(1, depth * 0.9);
  ctx.lineCap = 'round';
  ctx.strokeStyle = getBranchColor(depth, maxDepth, theme);
  ctx.stroke();

  if (depth === 1) return;

  // Move origin to the tip of this branch before spawning children
  ctx.translate(0, -length);

  // Right sub-branch
  ctx.save();
  ctx.rotate(angleRad + windRad);
  drawBranch(ctx, length * BRANCH_RATIO, depth - 1, maxDepth, angleRad, windRad, theme);
  ctx.restore();

  // Left sub-branch
  ctx.save();
  ctx.rotate(-angleRad + windRad);
  drawBranch(ctx, length * BRANCH_RATIO, depth - 1, maxDepth, angleRad, windRad, theme);
  ctx.restore();
};

/**
 * Renders a single frame of the fractal tree onto the canvas
 */
const renderFrame = (canvas, ctx) => {
  const { width, height } = getCanvasDimensions(canvas);
  if (!width || !height) return;

  const trunkLength = Math.min(width, height) * 0.24;
  const angleRad = (currentAngleDeg * Math.PI) / 180;
  const windRad = Math.sin(swayPhase) * 0.07 * currentSway;
  const theme = getTheme();

  ctx.save();
  ctx.clearRect(0, 0, width, height);
  ctx.translate(width / 2, height * 0.9);
  drawBranch(ctx, trunkLength, currentDepth, currentDepth, angleRad, windRad, theme);
  ctx.restore();
  hasRendered = true;
};

/**
 * Starts the Fractal Tree visualization
 * @param {{ depth?: number, angleDeg?: number, sway?: number }} options
 */
export const drawFractalTree = ({
  depth = currentDepth,
  angleDeg = currentAngleDeg,
  sway = currentSway,
} = {}) => {
  if (isAnimating && animationFrameId) return;

  currentDepth = Math.max(1, Math.min(11, Number(depth) || 9));
  currentAngleDeg = Math.max(5, Math.min(65, Number(angleDeg) || 25));
  currentSway = Math.max(0, Math.min(2.5, Number(sway)));

  const [canvas, ctx] = setupCanvas();
  if (!canvas || !ctx) return;

  isAnimating = true;

  const animate = () => {
    if (!isAnimating) return;

    renderFrame(canvas, ctx);
    swayPhase += 0.02 * currentSway;

    animationFrameId = registerAnimationFrame(window.requestAnimationFrame(animate));
  };

  animate();
};

/**
 * Stops the Fractal Tree animation loop, leaving the current tree visible
 */
export const stopFractalTree = () => {
  isAnimating = false;
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
};

/**
 * Resumes the Fractal Tree animation from its current sway phase
 */
export const resumeFractalTree = () => {
  drawFractalTree({
    depth: currentDepth,
    angleDeg: currentAngleDeg,
    sway: currentSway,
  });
};

const rerenderIfPaused = () => {
  if (isAnimating || !hasRendered) return;
  const result = setupCanvas();
  if (!Array.isArray(result)) return;
  const [canvas, ctx] = result;
  if (canvas && ctx) {
    renderFrame(canvas, ctx);
  }
};

export const setFractalDepth = (depth) => {
  currentDepth = Math.max(1, Math.min(11, Number(depth) || 9));
  rerenderIfPaused();
};

export const setFractalAngle = (angleDeg) => {
  currentAngleDeg = Math.max(5, Math.min(65, Number(angleDeg) || 25));
  rerenderIfPaused();
};

export const setFractalSway = (sway) => {
  currentSway = Math.max(0, Math.min(2.5, Number(sway)));
  rerenderIfPaused();
};
