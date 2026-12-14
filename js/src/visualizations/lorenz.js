import { setupCanvas } from '../app.js';
import { registerInterval } from '../state/appState.js';
import { getCanvasPalette } from '../utils/theme.js';
import { getCanvasDimensions } from '../utils/canvas.js';

// Store animation state in an object to ensure proper scoping
const lorenzState = {
  animationInterval: null,
  isAnimating: false,
  points: [],
  t: 0,
  max: 10000,
  speed: 10,
};
// `points` is array of x, y, z coordinates, but z is
// used only in calculations, since the canvas context
// is 2D. `time` is used to animate the attractor
const drawLorenzAttractor = (c, context, points, time) => {
  const { width, height } = getCanvasDimensions(c);
  const centerX = width / 2;
  const centerY = height / 2;
  const scale = Math.min(width, height) / 60;
  
  if (!lorenzState.isAnimating) { return; }

  // clear canvas for redrawing
  context.clearRect(0, 0, width, height);

  context.beginPath();
  context.moveTo(centerX, centerY);

  for (let i = 0; i < time; i++) {
    let x = points[i].x;
    let y = points[i].y;

    context.lineTo(centerX + (x * scale), centerY + (y * scale));
  }

  context.strokeStyle = getCanvasPalette().lorenz;
  context.stroke();
};

const startLorenzLoop = (c, context) => {
  if (lorenzState.animationInterval) {
    clearInterval(lorenzState.animationInterval);
  }
  lorenzState.isAnimating = true;

  lorenzState.animationInterval = registerInterval(setInterval(() => {
    if (!lorenzState.isAnimating) {
      clearInterval(lorenzState.animationInterval);
      return;
    }
    drawLorenzAttractor(c, context, lorenzState.points, Math.min(lorenzState.t, lorenzState.max));
    lorenzState.t += lorenzState.speed;
    if (lorenzState.t > lorenzState.max) {
      lorenzState.t = lorenzState.max;
      drawLorenzAttractor(c, context, lorenzState.points, lorenzState.max);
      clearInterval(lorenzState.animationInterval);
      lorenzState.animationInterval = null;
      lorenzState.isAnimating = false;
    }
  }, 60));
};

export const drawLorenz = ({ speed = lorenzState.speed } = {}) => {
  let [c, context] = setupCanvas();
  if (!c || !context) return;

  // initial position can't be (0,0,0), since it is a fixed point
  const initialPosition = { x: 0.1, y: 0.1, z: 0.1 };
  const points = [initialPosition];

  for (let i = 0; i < lorenzState.max; i++) {
    const point = points[i];
    points.push(calcLorenz(point.x, point.y, point.z));
  }

  lorenzState.points = points;
  lorenzState.t = 0;
  lorenzState.speed = speed;

  startLorenzLoop(c, context);
};

export const resumeLorenz = () => {
  const [c, context] = setupCanvas();
  if (!c || !context) return;
  if (!lorenzState.points.length || lorenzState.t >= lorenzState.max) {
    drawLorenz({ speed: lorenzState.speed });
    return;
  }
  startLorenzLoop(c, context);
};

export const setLorenzSpeed = (speed) => {
  lorenzState.speed = Math.max(1, Number(speed) || 10);
};

const calcLorenz = (x, y, z) => {
  let dt = 0.01;

  // params used by Lorenz
  let a = 10;
  let b = 8/3;
  let c = 28;

  // Lorenz's equations
  let dx = (a * (y - x)) * dt;
  let dy = (x * (c - z) - y) * dt;
  let dz = ((x * y) - (b * z)) * dt;

  return {
    x: x + dx,
    y: y + dy,
    z: z + dz,
  };
}
export const stopLorenz = () => { 
  lorenzState.isAnimating = false;
  if (lorenzState.animationInterval) {
    clearInterval(lorenzState.animationInterval);
    lorenzState.animationInterval = null;
  }
}
