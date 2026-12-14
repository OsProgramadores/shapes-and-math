import { setupCanvas } from '../app.js';
import { Point } from '../core/shapes/point.js';
import { registerAnimationFrame } from '../state/appState.js';
import { getCanvasPalette } from '../utils/theme.js';
import { getCanvasDimensions } from '../utils/canvas.js';

let continuaAnime = true;
let toroide = null;
let w = 0;
let h = 0;
let context = null;
let animationFrameId = null;
let currentVertexQuantity = 20;
let rotationSpeedMultiplier = 1.0;
const pi = Math.PI;

class Torus {
    constructor(innerRadius = 10, outterRadius = 20, vertexQuantity = 20) {
        this.point = [];
        this.color = "rgb(100,0,255)";
        this.innerRadius = innerRadius;
        this.outterRadius = outterRadius;
        this.numVertexes = 0;
        this.vertexQuantity = vertexQuantity;
        this.rotation = 0;
        this.distance = 700;
        this.init();
    }
    init() {
        let increment = pi / this.vertexQuantity;
        for (let alpha = increment; alpha <= 2 * pi; alpha += increment) {
            for (let beta = increment; beta <= 2 * pi; beta += increment) {
                let p = (this.point[this.numVertexes] = new Point());
                p.x = (this.outterRadius + this.innerRadius * Math.cos(beta)) * Math.cos(alpha);
                p.y = (this.outterRadius + this.innerRadius * Math.cos(beta)) * Math.sin(alpha);
                p.z = this.innerRadius * Math.sin(beta);
                this.numVertexes++;
            }
        }
    }
    draw() {
        if (!context) {
            console.error("No context available in Torus.draw()");
            return;
        }
        
        let x, y;
        let p = new Point();
        const pointColor = getCanvasPalette().torus;
        for (let i = 0; i < this.numVertexes; i++) {
            p.x = this.point[i].x;
            p.y = this.point[i].y;
            p.z = this.point[i].z;
            p.rotateX(this.rotation); // Rotate around X axis
            p.rotateY(this.rotation); // Rotate around Y axis
            // p.rotateZ(this.rotation); // Uncomment to enable Z rotation
            
            // Project 3D point to 2D
            x = p.getProjection(this.distance, p.x, w / 2.0, 100.0);
            y = p.getProjection(this.distance, p.y, h / 2.0, 100.0);
            
            // Draw the point with the current context
            p.draw(x, y, context, 1.5, pointColor);
        }
    }
    update() {
        this.rotation += (pi / 360.0) * rotationSpeedMultiplier;
        this.distance = 700;
    }
}
// The main function to draw the torus
export const torusDraw = ({ vertexQuantity = currentVertexQuantity, speedMultiplier = rotationSpeedMultiplier } = {}) => {
  // If animation is already running, just keep it running
  if (continuaAnime && animationFrameId) return;
  
  currentVertexQuantity = vertexQuantity;
  rotationSpeedMultiplier = speedMultiplier;

  // Reset animation flag
  continuaAnime = true;
  
  // Setup canvas and get context
  const [canvas, ctx] = setupCanvas();
  if (!canvas || !ctx) return;
  
  // Set global variables using logical CSS dimensions for HiDPI sharpness
  context = ctx;
  const dims = getCanvasDimensions(canvas);
  w = dims.width;
  h = dims.height;
  
  // Initialize torus if not already done or if vertex density changed
  if (!toroide || toroide.vertexQuantity !== currentVertexQuantity) {
    const prevRotation = toroide ? toroide.rotation : 0;
    toroide = new Torus(10, 20, currentVertexQuantity);
    toroide.rotation = prevRotation;
  }
  
  // Only clear the canvas if we're not resuming a paused animation
  if (!animationFrameId) {
    context.clearRect(0, 0, w, h);
  }
  
  // Start or resume the animation loop
  const animate = () => {
    if (!continuaAnime) return;
    
    const currentDims = getCanvasDimensions(canvas);
    w = currentDims.width;
    h = currentDims.height;
    context.save();
    context.clearRect(0, 0, w, h);
    toroide.draw();
    context.restore();
    toroide.update();
    
    animationFrameId = registerAnimationFrame(window.requestAnimationFrame(animate));
  };
  
  animate();
};

export const setTorusDetail = (vertexQuantity) => {
  const nextQty = Math.max(6, Math.min(40, Number(vertexQuantity) || 20));
  currentVertexQuantity = nextQty;
  if (toroide) {
    const prevRotation = toroide.rotation;
    toroide = new Torus(10, 20, nextQty);
    toroide.rotation = prevRotation;
    if (!continuaAnime && context) {
      context.save();
      context.clearRect(0, 0, w, h);
      toroide.draw();
      context.restore();
    }
  }
};

export const setTorusSpeed = (speedMultiplier) => {
  rotationSpeedMultiplier = Math.max(0.1, Number(speedMultiplier) || 1.0);
};

// Function to stop the animation
const stopTorus = () => {
  // Stop the animation loop
  continuaAnime = false;
  
  // Cancel the current animation frame
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
};

// Export with the same names used in buttonHandlers.js
export { torusDraw as drawTorus, stopTorus };
