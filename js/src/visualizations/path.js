import { setupCanvas, getCanvasDimensions } from '../utils/canvas.js';
import { get_random_color } from '../utils/color.js';
import { getQuantityOfDotsSelectedByUser } from '../utils/ui.js';

const buildLine = (context, x, y, x1, y1, color) => {
  //build line from x,y to x1,y1
  context.beginPath();
  context.moveTo(x, y);
  context.lineTo(x1, y1);
  context.strokeStyle = color;
  context.stroke();
}

//Selects a qtyDots of dots based on the current context boundaries - returns an array of dots x,y coordinates
export const selectDots = (qtyDots, canvas) => {
  const { width, height } = getCanvasDimensions(canvas);
  const arr = [];

  //creates an array with random x,y coordinates
  for (let i = 0; i < qtyDots; i++) {
    const x = Math.floor((Math.random() * width) + 1);
    const y = Math.floor((Math.random() * height) + 1);
    arr.push([x, y]);
  }

  return arr;
};

//connects points based on coordinated contained on x,y array
export const connectDots = (context, dots, color) => {
  // dots is array of x,y coordinates
  // color is the color to be used to color inside the polygon formed after connecting the dots

  //connects all dots on array dots
  for (let i = 0; i < (dots.length - 1); i++) {
    const dot = dots[i];
    const dot1 = dots[i + 1];
    const x = dot[0];
    const y = dot[1];
    const x1 = dot1[0];
    const y1 = dot1[1];
    buildLine(context, x, y, x1, y1, color);
  }
}

const draw = () => {
  const [c, context] = setupCanvas();
  let quantity = getQuantityOfDotsSelectedByUser();
  connectDots(context, selectDots(quantity, c), get_random_color());
}

// The main function to draw the path
export const drawPath = () => {
  const [canvas, context] = setupCanvas();
  if (!canvas || !context) return;
  
  const { width, height } = getCanvasDimensions(canvas);
  context.clearRect(0, 0, width, height);
  
  // Draw the path
  draw();
};
