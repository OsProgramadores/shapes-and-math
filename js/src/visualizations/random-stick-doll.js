import { 
  setupCanvas, 
  get_random_color
} from '../app.js';
import { Stick } from '../core/shapes/stick.js';
import { registerInterval } from '../state/appState.js';
import { getCanvasDimensions } from '../utils/canvas.js';

let myVarInterval = 0;
let continueAnime = true;
let currentIntervalMs = 1000;

const drawRandomStick = (c, context) => {
  const { width: windowWidth, height: windowHeight } = getCanvasDimensions(c);
  let x1 = Math.floor((Math.random() * windowWidth) + 1);
  let y1 = Math.floor((Math.random() * windowHeight) + 1);

  let radius = Math.floor((Math.random() * windowHeight) / 2);

  let myStick = new Stick(context, x1, y1, radius);
  if (!continueAnime){ return; }
  myStick.draw();
}

const stick = () => {
  const [c, context] = setupCanvas();
  myVarInterval = setInterval(() => { drawRandomStick(c, context); }, 1000);
}

const stop = () => { continueAnime = false; };

// The main function to draw stick dolls
export const drawStick = ({ intervalMs = currentIntervalMs, clearFirst = true } = {}) => {
  // Clear any existing interval
  clearInterval(myVarInterval);
  currentIntervalMs = intervalMs;
  
  // Reset animation flag
  continueAnime = true;
  
  // Start the animation
  const [c, context] = setupCanvas();
  if (!c || !context) return;
  
  if (clearFirst) {
    const { width, height } = getCanvasDimensions(c);
    context.clearRect(0, 0, width, height);
  }
  
  // Start the animation loop and register it
  myVarInterval = registerInterval(setInterval(() => { 
    drawRandomStick(c, context); 
  }, currentIntervalMs));
};

export const resumeStick = () => {
  drawStick({ intervalMs: currentIntervalMs, clearFirst: false });
};

export const setStickSpeed = (intervalMs) => {
  currentIntervalMs = intervalMs;
  if (continueAnime && myVarInterval) {
    drawStick({ intervalMs, clearFirst: false });
  }
};

// Function to stop the animation
export const stopStick = () => {
  continueAnime = false;
  if (myVarInterval) {
    clearInterval(myVarInterval);
    myVarInterval = 0;
  }
};

