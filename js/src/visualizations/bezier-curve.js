import { setupCanvas } from '../app.js';
import { registerAnimationFrame } from '../state/appState.js';
import { getCanvasDimensions } from '../utils/canvas.js';
import { getTheme } from '../utils/theme.js';

let isAnimating = false;
let isActive = false;
let animationFrameId = null;
let curveType = 'cubic'; // 'cubic' | 'quadratic'
let currentT = 0.5;
let tDirection = 1;
let animSpeed = 0.6;
let points = [];
let draggingIndex = -1;
let hoveredIndex = -1;
let attachedCanvas = null;
let onTChangeCallback = null;

/**
 * Linearly interpolates between two 2D points
 * @param {{ x: number, y: number }} a
 * @param {{ x: number, y: number }} b
 * @param {number} t - Interpolation factor in [0, 1]
 * @returns {{ x: number, y: number }}
 */
export const lerpPoint = (a, b, t) => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});

/**
 * Evaluates a quadratic Bézier curve and its De Casteljau intermediate points
 * @param {Array<{x:number,y:number}>} pts - 3 points [P0, P1, P2]
 * @param {number} t
 */
export const evaluateQuadraticBezier = (pts, t) => {
  const [p0, p1, p2] = pts;
  const q0 = lerpPoint(p0, p1, t);
  const q1 = lerpPoint(p1, p2, t);
  const point = lerpPoint(q0, q1, t);
  return { point, level1: [q0, q1], level2: [] };
};

/**
 * Evaluates a cubic Bézier curve and its De Casteljau intermediate points
 * @param {Array<{x:number,y:number}>} pts - 4 points [P0, P1, P2, P3]
 * @param {number} t
 */
export const evaluateCubicBezier = (pts, t) => {
  const [p0, p1, p2, p3] = pts;
  const q0 = lerpPoint(p0, p1, t);
  const q1 = lerpPoint(p1, p2, t);
  const q2 = lerpPoint(p2, p3, t);
  const r0 = lerpPoint(q0, q1, t);
  const r1 = lerpPoint(q1, q2, t);
  const point = lerpPoint(r0, r1, t);
  return { point, level1: [q0, q1, q2], level2: [r0, r1] };
};

/**
 * Finds the index of the closest control point within hitRadius, or -1
 * @param {Array<{x:number,y:number}>} pts
 * @param {number} x
 * @param {number} y
 * @param {number} hitRadius
 * @returns {number}
 */
export const findHitPoint = (pts, x, y, hitRadius = 24) => {
  const maxDistSq = hitRadius * hitRadius;
  let bestIdx = -1;
  let bestDistSq = maxDistSq;

  for (let i = 0; i < pts.length; i++) {
    const dx = pts[i].x - x;
    const dy = pts[i].y - y;
    const distSq = dx * dx + dy * dy;
    if (distSq <= bestDistSq) {
      bestDistSq = distSq;
      bestIdx = i;
    }
  }
  return bestIdx;
};

/**
 * Creates default balanced anchor/control points for the given canvas dimensions
 */
export const createDefaultPoints = (width, height, type = 'cubic') => {
  const padX = Math.max(48, width * 0.14);
  const midY = height * 0.62;
  const highY = height * 0.22;

  if (type === 'quadratic') {
    return [
      { x: padX, y: midY },
      { x: width * 0.5, y: highY },
      { x: width - padX, y: midY },
    ];
  }

  return [
    { x: padX, y: midY },
    { x: width * 0.34, y: highY },
    { x: width * 0.66, y: height * 0.82 },
    { x: width - padX, y: height * 0.35 },
  ];
};

const getPalette = () => {
  const isDark = getTheme() === 'dark';
  return isDark
    ? {
        curve: '#38bdf8',
        curveGlow: 'rgba(56, 189, 248, 0.35)',
        guideLine: 'rgba(148, 163, 184, 0.4)',
        level1: 'rgba(192, 132, 252, 0.55)',
        level2: 'rgba(52, 211, 153, 0.85)',
        anchor: '#6366f1',
        control: '#f59e0b',
        activeRing: 'rgba(255, 255, 255, 0.35)',
        evalPoint: '#34d399',
        label: '#e2e8f0',
        hint: 'rgba(148, 163, 184, 0.72)',
      }
    : {
        curve: '#0284c7',
        curveGlow: 'rgba(2, 132, 199, 0.18)',
        guideLine: 'rgba(71, 85, 105, 0.38)',
        level1: 'rgba(126, 34, 206, 0.45)',
        level2: 'rgba(5, 150, 105, 0.85)',
        anchor: '#4f46e5',
        control: '#d97706',
        activeRing: 'rgba(15, 23, 42, 0.22)',
        evalPoint: '#059669',
        label: '#0f172a',
        hint: 'rgba(71, 85, 105, 0.75)',
      };
};

const drawPolyline = (ctx, pts, color, lineWidth = 1.5, dash = []) => {
  if (pts.length < 2) return;
  ctx.save();
  ctx.beginPath();
  ctx.setLineDash?.(dash);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.stroke();
  ctx.restore();
};

const drawDot = (ctx, x, y, radius, color) => {
  ctx.save();
  ctx.beginPath();
  ctx.fillStyle = color;
  ctx.arc(x, y, radius, 0, 2 * Math.PI);
  ctx.fill();
  ctx.restore();
};

const renderFrame = (canvas, ctx) => {
  const { width, height } = getCanvasDimensions(canvas);
  if (!width || !height) return;

  const expectedCount = curveType === 'quadratic' ? 3 : 4;
  if (points.length !== expectedCount) {
    points = createDefaultPoints(width, height, curveType);
  }

  const palette = getPalette();

  ctx.save();
  ctx.clearRect(0, 0, width, height);

  // 1. Dashed control polygon (P0 -> P1 -> P2 [-> P3])
  drawPolyline(ctx, points, palette.guideLine, 1.5, [6, 6]);

  // 2. De Casteljau construction segments
  const evaluated = curveType === 'quadratic'
    ? evaluateQuadraticBezier(points, currentT)
    : evaluateCubicBezier(points, currentT);

  drawPolyline(ctx, evaluated.level1, palette.level1, 1.5);
  evaluated.level1.forEach((p) => drawDot(ctx, p.x, p.y, 3.5, palette.level1));

  if (evaluated.level2.length === 2) {
    drawPolyline(ctx, evaluated.level2, palette.level2, 1.75);
    evaluated.level2.forEach((p) => drawDot(ctx, p.x, p.y, 4, palette.level2));
  }

  // 3. Main Bézier curve
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  if (curveType === 'quadratic') {
    ctx.quadraticCurveTo(points[1].x, points[1].y, points[2].x, points[2].y);
  } else {
    ctx.bezierCurveTo(
      points[1].x,
      points[1].y,
      points[2].x,
      points[2].y,
      points[3].x,
      points[3].y
    );
  }
  ctx.strokeStyle = palette.curve;
  ctx.lineWidth = 3.25;
  ctx.lineCap = 'round';
  ctx.shadowColor = palette.curveGlow;
  ctx.shadowBlur = 12;
  ctx.stroke();
  ctx.restore();

  // 4. Evaluated point B(t)
  drawDot(ctx, evaluated.point.x, evaluated.point.y, 6, palette.evalPoint);
  ctx.save();
  ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = palette.evalPoint;
  ctx.fillText(`t=${currentT.toFixed(2)}`, evaluated.point.x + 10, evaluated.point.y - 10);
  ctx.restore();

  // 5. Draggable anchor & control handles
  points.forEach((p, idx) => {
    const isAnchor = idx === 0 || idx === points.length - 1;
    const isSelected = idx === draggingIndex || idx === hoveredIndex;
    const color = isAnchor ? palette.anchor : palette.control;
    const radius = isSelected ? 9 : 7.5;

    if (isSelected) {
      drawDot(ctx, p.x, p.y, radius + 5, palette.activeRing);
    }

    drawDot(ctx, p.x, p.y, radius, color);
    ctx.save();
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius, 0, 2 * Math.PI);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = '600 12px Inter, -apple-system, sans-serif';
    ctx.fillStyle = palette.label;
    ctx.fillText(`P${idx}`, p.x + 12, p.y + 4);
    ctx.restore();
  });

  // 6. Subtle interactive hint at top-center (clear of mobile status pill & bottom HUD)
  ctx.save();
  ctx.font = '500 12px Inter, -apple-system, sans-serif';
  ctx.fillStyle = palette.hint;
  ctx.textAlign = 'center';
  const hintY = width < 640 ? height - 42 : 28;
  ctx.fillText('Drag any handle (P0–P' + (points.length - 1) + ') to reshape the curve', width / 2, hintY);
  ctx.restore();

  ctx.restore();
};

const getPointerCoords = (canvas, event) => {
  const rect = canvas.getBoundingClientRect();
  const { width, height } = getCanvasDimensions(canvas);
  const x = Math.max(12, Math.min(width - 12, event.clientX - rect.left));
  const y = Math.max(12, Math.min(height - 12, event.clientY - rect.top));
  return { x, y };
};

const handlePointerDown = (e) => {
  if (!attachedCanvas || !isActive) return;
  const { x, y } = getPointerCoords(attachedCanvas, e);
  const hitRadius = e.pointerType === 'touch' ? 30 : 20;
  const hit = findHitPoint(points, x, y, hitRadius);
  if (hit !== -1) {
    draggingIndex = hit;
    hoveredIndex = hit;
    attachedCanvas.style.cursor = 'grabbing';
    attachedCanvas.setPointerCapture?.(e.pointerId);
    e.preventDefault?.();
    rerenderCurrent();
  }
};

const handlePointerMove = (e) => {
  if (!attachedCanvas || !isActive) return;
  const { x, y } = getPointerCoords(attachedCanvas, e);

  if (draggingIndex !== -1) {
    points[draggingIndex] = { x, y };
    e.preventDefault?.();
    rerenderCurrent();
    return;
  }

  const hit = findHitPoint(points, x, y, 20);
  if (hit !== hoveredIndex) {
    hoveredIndex = hit;
    attachedCanvas.style.cursor = hit !== -1 ? 'grab' : '';
    rerenderCurrent();
  }
};

const handlePointerUp = (e) => {
  if (!attachedCanvas) return;
  if (draggingIndex !== -1) {
    attachedCanvas.releasePointerCapture?.(e.pointerId);
    draggingIndex = -1;
    attachedCanvas.style.cursor = hoveredIndex !== -1 ? 'grab' : '';
    rerenderCurrent();
  }
};

const attachPointerListeners = (canvas) => {
  if (attachedCanvas === canvas) return;
  detachPointerListeners();
  attachedCanvas = canvas;
  canvas.style.touchAction = 'none';
  canvas.addEventListener?.('pointerdown', handlePointerDown);
  canvas.addEventListener?.('pointermove', handlePointerMove);
  canvas.addEventListener?.('pointerup', handlePointerUp);
  canvas.addEventListener?.('pointercancel', handlePointerUp);
};

const detachPointerListeners = () => {
  if (!attachedCanvas) return;
  attachedCanvas.removeEventListener?.('pointerdown', handlePointerDown);
  attachedCanvas.removeEventListener?.('pointermove', handlePointerMove);
  attachedCanvas.removeEventListener?.('pointerup', handlePointerUp);
  attachedCanvas.removeEventListener?.('pointercancel', handlePointerUp);
  attachedCanvas.style.touchAction = '';
  attachedCanvas.style.cursor = '';
  attachedCanvas = null;
  draggingIndex = -1;
  hoveredIndex = -1;
};

const rerenderCurrent = () => {
  if (!isActive || isAnimating) return;
  const result = setupCanvas();
  if (!Array.isArray(result)) return;
  const [canvas, ctx] = result;
  if (canvas && ctx) {
    renderFrame(canvas, ctx);
  }
};

/**
 * Starts the Interactive Bézier Curve Playground
 */
export const drawBezierCurve = ({
  type = curveType,
  speed = animSpeed,
  onTChange = onTChangeCallback,
} = {}) => {
  curveType = type === 'quadratic' ? 'quadratic' : 'cubic';
  animSpeed = Math.max(0, Math.min(2.0, Number(speed)));
  onTChangeCallback = typeof onTChange === 'function' ? onTChange : null;

  const result = setupCanvas();
  if (!Array.isArray(result)) return;
  const [canvas, ctx] = result;
  if (!canvas || !ctx) return;

  const { width, height } = getCanvasDimensions(canvas);
  const expectedCount = curveType === 'quadratic' ? 3 : 4;
  if (!isActive || points.length !== expectedCount) {
    points = createDefaultPoints(width, height, curveType);
  }

  isActive = true;
  attachPointerListeners(canvas);

  if (isAnimating && animationFrameId) return;
  isAnimating = true;

  const animate = () => {
    if (!isAnimating) return;

    renderFrame(canvas, ctx);

    if (animSpeed > 0) {
      currentT += 0.008 * animSpeed * tDirection;
      if (currentT >= 1) {
        currentT = 1;
        tDirection = -1;
      } else if (currentT <= 0) {
        currentT = 0;
        tDirection = 1;
      }
      onTChangeCallback?.(currentT);
    }

    animationFrameId = registerAnimationFrame(window.requestAnimationFrame(animate));
  };

  animate();
};

/**
 * Pauses the t-parameter animation while keeping handle dragging interactive
 */
export const stopBezierCurve = () => {
  isAnimating = false;
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
};

/**
 * Fully tears down pointer listeners when clearing or switching visualizations
 */
export const teardownBezierCurve = () => {
  stopBezierCurve();
  isActive = false;
  detachPointerListeners();
  points = [];
};

export const resumeBezierCurve = () => {
  drawBezierCurve({ type: curveType, speed: animSpeed, onTChange: onTChangeCallback });
};

export const setBezierType = (type) => {
  const nextType = type === 'quadratic' ? 'quadratic' : 'cubic';
  if (nextType === curveType) return;
  curveType = nextType;
  const result = setupCanvas();
  if (Array.isArray(result) && result[0]) {
    const { width, height } = getCanvasDimensions(result[0]);
    points = createDefaultPoints(width, height, curveType);
  } else {
    points = [];
  }
  rerenderCurrent();
};

export const setBezierT = (t) => {
  currentT = Math.max(0, Math.min(1, Number(t) || 0));
  rerenderCurrent();
};

export const setBezierSpeed = (speed) => {
  animSpeed = Math.max(0, Math.min(2.0, Number(speed)));
};

export const resetBezierHandles = () => {
  const result = setupCanvas();
  if (!Array.isArray(result)) return;
  const [canvas, ctx] = result;
  if (!canvas || !ctx) return;
  const { width, height } = getCanvasDimensions(canvas);
  points = createDefaultPoints(width, height, curveType);
  if (!isAnimating && isActive) {
    renderFrame(canvas, ctx);
  }
};
