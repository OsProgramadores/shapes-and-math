import { setupCanvas } from '../app.js';
import { Rectangle } from '../core/shapes/rectangle.js';
import { registerInterval } from '../state/appState.js';
import { getCanvasInkColor } from '../utils/theme.js';
import { getCanvasDimensions } from '../utils/canvas.js';

let continueAnime = true;
let myVarInterval = null;
let currentIntervalMs = 240;

const drawRandonRectangle = (c, context) => {
  const { width: windowWidth, height: windowHeight } = getCanvasDimensions(c);

  let x1 = Math.floor((Math.random() * windowWidth) + 1);
  let y1 = Math.floor((Math.random() * windowHeight) + 1);
  let width = Math.floor((Math.random() * windowWidth) + 1);
  let height = Math.floor((Math.random() * windowHeight) + 1);

  let myRectangle = new Rectangle(context, x1, y1, width, height);
  if (!continueAnime){ return; }
  context.strokeStyle = getCanvasInkColor();
  myRectangle.draw();
}

// The main function to draw boxes
export const drawBoxes = ({ intervalMs = currentIntervalMs, clearFirst = true } = {}) => {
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
    if (continueAnime) {
      drawRandonRectangle(c, context);
    }
  }, currentIntervalMs));
};

export const resumeBoxes = () => {
  drawBoxes({ intervalMs: currentIntervalMs, clearFirst: false });
};

export const setBoxesSpeed = (intervalMs) => {
  currentIntervalMs = intervalMs;
  if (continueAnime && myVarInterval) {
    drawBoxes({ intervalMs, clearFirst: false });
  }
};

// Function to stop the animation
export const stopBoxes = () => {
  continueAnime = false;
  if (myVarInterval) {
    clearInterval(myVarInterval);
    myVarInterval = null;
  }
};