/**
 * Educational metadata, MDN Canvas API references, and core code snippets
 * for the "Canvas Explorer" Learn/Code drawer.
 */

const GITHUB_BASE_URL = 'https://github.com/OsProgramadores/shapes-and-math/blob/master/';

const MDN_CTX = 'https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/';

export const LEARN_CONTENT = {
  idle: {
    title: 'Getting Started with <canvas>',
    category: 'Canvas Basics',
    summary:
      'HTML5 <canvas> provides a bitmap drawing surface controlled via JavaScript. Grab a 2D rendering context with canvas.getContext("2d"), then issue path, shape, style, and animation commands.',
    concepts: [
      'Coordinates start at (0, 0) in the top-left corner; x grows right and y grows downward.',
      'Drawing is immediate-mode: once pixels are painted, animations clear and redraw each frame.',
      'Pick any visualization in the sidebar to inspect the exact Canvas APIs and code behind it.',
    ],
    apis: [
      { name: 'canvas.getContext("2d")', url: 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/getContext' },
      { name: 'ctx.beginPath()', url: `${MDN_CTX}beginPath` },
      { name: 'ctx.clearRect()', url: `${MDN_CTX}clearRect` },
      { name: 'requestAnimationFrame()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame' },
    ],
    snippet: `// 1. Get the canvas element and its 2D context
const canvas = document.getElementById('main-canvas');
const ctx = canvas.getContext('2d');

// 2. Clear previous pixels
ctx.clearRect(0, 0, canvas.width, canvas.height);

// 3. Draw a path with strokeStyle
ctx.beginPath();
ctx.moveTo(40, 40);
ctx.lineTo(240, 140);
ctx.strokeStyle = '#6366f1';
ctx.stroke();`,
    sourcePath: 'js/src/utils/canvas.js',
  },

  drawPath: {
    title: 'Draw Path',
    category: 'Static Geometry',
    summary:
      'Generates N random (x, y) vertices within the canvas bounds and connects each consecutive pair in order to form a continuous polyline.',
    concepts: [
      'beginPath() resets the current path so each segment starts cleanly.',
      'moveTo(x, y) lifts the pen to the start point; lineTo(x1, y1) traces a straight segment.',
      'stroke() actually paints the traced path using the active strokeStyle color.',
    ],
    apis: [
      { name: 'ctx.beginPath()', url: `${MDN_CTX}beginPath` },
      { name: 'ctx.moveTo()', url: `${MDN_CTX}moveTo` },
      { name: 'ctx.lineTo()', url: `${MDN_CTX}lineTo` },
      { name: 'ctx.strokeStyle', url: `${MDN_CTX}strokeStyle` },
      { name: 'ctx.stroke()', url: `${MDN_CTX}stroke` },
    ],
    snippet: `// Draw a single segment between two vertices
const buildLine = (ctx, x, y, x1, y1, color) => {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x1, y1);
  ctx.strokeStyle = color;
  ctx.stroke();
};

// Connect each vertex i to vertex i + 1
for (let i = 0; i < dots.length - 1; i++) {
  const [x, y] = dots[i];
  const [x1, y1] = dots[i + 1];
  buildLine(ctx, x, y, x1, y1, color);
}`,
    sourcePath: 'js/src/visualizations/path.js',
  },

  drawConnection: {
    title: 'Connections',
    category: 'Static Geometry',
    summary:
      'Plots N random points and connects every pair of points together, producing a complete graph (mesh) with N × (N - 1) / 2 edges.',
    concepts: [
      'Shows how nested loops over simple moveTo/lineTo calls scale rapidly in visual density.',
      'Drag the Vertices slider to see quadratic edge growth from 3 points up to 100 points.',
      'Canvas draws hundreds of line segments in milliseconds without creating DOM nodes.',
    ],
    apis: [
      { name: 'ctx.beginPath()', url: `${MDN_CTX}beginPath` },
      { name: 'ctx.moveTo()', url: `${MDN_CTX}moveTo` },
      { name: 'ctx.lineTo()', url: `${MDN_CTX}lineTo` },
      { name: 'ctx.stroke()', url: `${MDN_CTX}stroke` },
      { name: 'ctx.clearRect()', url: `${MDN_CTX}clearRect` },
    ],
    snippet: `// Connect every vertex to all remaining vertices
for (let i = 0; i < dots.length - 1; i++) {
  const [x, y] = dots[i];
  const targets = dots.slice(i);

  targets.forEach(([x1, y1]) => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x1, y1);
    ctx.strokeStyle = color;
    ctx.stroke();
  });
}`,
    sourcePath: 'js/src/visualizations/connections.js',
  },

  drawRand: {
    title: 'Random Shapes',
    category: '2D Animations',
    summary:
      'Repeatedly layers filled circles, triangles, and parallelograms at random positions and colors on a timed interval without clearing between frames.',
    concepts: [
      'arc(x, y, r, 0, 2 * Math.PI) defines a full circle using radians (0 to 2π).',
      'Closed polygons connect back to the start vertex, then call both stroke() and fill().',
      'Skipping clearRect() inside the timer creates an accumulating generative collage.',
    ],
    apis: [
      { name: 'ctx.arc()', url: `${MDN_CTX}arc` },
      { name: 'ctx.fillStyle', url: `${MDN_CTX}fillStyle` },
      { name: 'ctx.fill()', url: `${MDN_CTX}fill` },
      { name: 'ctx.stroke()', url: `${MDN_CTX}stroke` },
      { name: 'setInterval()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/setInterval' },
    ],
    snippet: `// Filled circle using radians (0 to 2π)
ctx.fillStyle = color;
ctx.beginPath();
ctx.arc(x, y, radius, 0, 2 * Math.PI);
ctx.fill();

// Filled + outlined triangle
ctx.fillStyle = color2;
ctx.beginPath();
ctx.moveTo(x1, y1);
ctx.lineTo(x2, y2);
ctx.lineTo(x3, y3);
ctx.lineTo(x1, y1);
ctx.stroke();
ctx.fill();`,
    sourcePath: 'js/src/visualizations/random-shapes.js',
  },

  drawStick: {
    title: 'Stick Figures',
    category: '2D Animations',
    summary:
      'Composes a reusable Stick class from primitive shapes: one filled circle for the head and five relative Line segments for torso, arms, and legs.',
    concepts: [
      'Demonstrates object-oriented composition: Stick delegates straight limbs to the Line class.',
      'All body proportions scale cleanly from a single radius parameter around (x, y).',
      'Uses setInterval() to spawn new figures at your chosen draw interval.',
    ],
    apis: [
      { name: 'ctx.arc()', url: `${MDN_CTX}arc` },
      { name: 'ctx.fill()', url: `${MDN_CTX}fill` },
      { name: 'ctx.moveTo()', url: `${MDN_CTX}moveTo` },
      { name: 'ctx.lineTo()', url: `${MDN_CTX}lineTo` },
      { name: 'setInterval()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/setInterval' },
    ],
    snippet: `// Compose a stick figure from one circle + 5 lines
this.drawCircle(ctx, x, y, r, getRandomColor());
ctx.strokeStyle = getCanvasInkColor();

// Torso, left/right arms, left/right legs
new Line(ctx, x, y + r, x, y + 2 * r).draw();
new Line(ctx, x, y + 1.5 * r, x - r / 2.5, y + 1.75 * r).draw();
new Line(ctx, x, y + 1.5 * r, x + r / 2.5, y + 1.75 * r).draw();
new Line(ctx, x, y + 2 * r, x - r / 2.5, y + 3 * r).draw();
new Line(ctx, x, y + 2 * r, x + r / 2.5, y + 3 * r).draw();`,
    sourcePath: 'js/src/core/shapes/stick.js',
  },

  drawBoxes: {
    title: 'Boxes',
    category: '2D Animations',
    summary:
      'Draws wire-frame rectangles at random positions and dimensions by assembling four individual Line edges via the Rectangle helper class.',
    concepts: [
      'Builds rectangles explicitly from 4 edges to illustrate how higher-level shapes decompose into lines.',
      'Compare this approach with the built-in ctx.strokeRect(x, y, width, height) shortcut.',
      'Adjust the Draw Interval slider to control how rapidly rectangles layer onto the canvas.',
    ],
    apis: [
      { name: 'ctx.beginPath()', url: `${MDN_CTX}beginPath` },
      { name: 'ctx.moveTo()', url: `${MDN_CTX}moveTo` },
      { name: 'ctx.lineTo()', url: `${MDN_CTX}lineTo` },
      { name: 'ctx.stroke()', url: `${MDN_CTX}stroke` },
      { name: 'ctx.strokeRect()', url: `${MDN_CTX}strokeRect` },
    ],
    snippet: `// Rectangle decomposed into 4 Line primitives
const x2 = this.x1 + this.length;
const y2 = this.y1 + this.height;

new Line(ctx, this.x1, this.y1, x2, this.y1).draw(); // top
new Line(ctx, x2, this.y1, x2, y2).draw();           // right
new Line(ctx, x2, y2, this.x1, y2).draw();           // bottom
new Line(ctx, this.x1, y2, this.x1, this.y1).draw(); // left`,
    sourcePath: 'js/src/core/shapes/rectangle.js',
  },

  drawLorenz: {
    title: 'Lorenz Attractor',
    category: 'Math & 3D',
    summary:
      'Integrates Edward Lorenz’s famous chaotic differential equations in 3D (σ = 10, ρ = 28, β = 8/3) and projects the trajectory onto the 2D canvas as a single continuous path.',
    concepts: [
      'Precomputes 10,000 Euler-stepped (x, y, z) points, then progressively reveals more points each tick.',
      'Translates mathematical coordinates around (centerX, centerY) and scales them to fit the viewport.',
      'Calls clearRect() before redrawing one continuous beginPath() → lineTo() → stroke() curve.',
    ],
    apis: [
      { name: 'ctx.clearRect()', url: `${MDN_CTX}clearRect` },
      { name: 'ctx.beginPath()', url: `${MDN_CTX}beginPath` },
      { name: 'ctx.moveTo()', url: `${MDN_CTX}moveTo` },
      { name: 'ctx.lineTo()', url: `${MDN_CTX}lineTo` },
      { name: 'ctx.stroke()', url: `${MDN_CTX}stroke` },
    ],
    snippet: `// Lorenz differential equations (dt = 0.01)
const dx = (10 * (y - x)) * dt;
const dy = (x * (28 - z) - y) * dt;
const dz = (x * y - (8 / 3) * z) * dt;

// Plot trajectory centered & scaled on the 2D canvas
ctx.clearRect(0, 0, width, height);
ctx.beginPath();
ctx.moveTo(centerX, centerY);
for (let i = 0; i < time; i++) {
  ctx.lineTo(centerX + points[i].x * scale, centerY + points[i].y * scale);
}
ctx.stroke();`,
    sourcePath: 'js/src/visualizations/lorenz.js',
  },

  torusDraw: {
    title: '3D Torus',
    category: 'Math & 3D',
    summary:
      'Generates a parametric 3D torus point cloud, rotates every vertex around the X and Y axes each frame, and applies perspective projection onto the 2D canvas at 60 FPS.',
    concepts: [
      'Uses requestAnimationFrame() instead of setInterval() for silky, display-synced 60 FPS motion.',
      'Perspective projection divides (distance * coord) by (z - offsetZ) to create 3D depth on a 2D canvas.',
      'Wraps state changes in ctx.save() / ctx.restore() so each frame starts cleanly.',
    ],
    apis: [
      { name: 'requestAnimationFrame()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame' },
      { name: 'ctx.save()', url: `${MDN_CTX}save` },
      { name: 'ctx.restore()', url: `${MDN_CTX}restore` },
      { name: 'ctx.arc()', url: `${MDN_CTX}arc` },
      { name: 'ctx.clearRect()', url: `${MDN_CTX}clearRect` },
    ],
    snippet: `// Rotate each 3D vertex and project to 2D screen space
p.rotateX(this.rotation);
p.rotateY(this.rotation);

const x = p.getProjection(this.distance, p.x, width / 2, 100);
const y = p.getProjection(this.distance, p.y, height / 2, 100);
p.draw(x, y, ctx, 1.5, pointColor);

// Smooth display-synced animation loop
requestAnimationFrame(animate);`,
    sourcePath: 'js/src/visualizations/torus.js',
  },

  drawFractalTree: {
    title: 'Fractal Tree',
    category: 'Math, Fractals & 3D',
    summary:
      'Draws a self-similar recursive tree by moving and rotating the Canvas coordinate system at every branch tip, then restoring the transform stack to branch in the opposite direction.',
    concepts: [
      'ctx.translate(0, -len) shifts the origin to the branch tip so child branches always draw from (0, 0).',
      'ctx.save() and ctx.restore() push/pop the transform matrix so left and right branches do not interfere.',
      'Tapering ctx.lineWidth and shifting HSL hue by recursion depth creates natural depth and leaf highlights.',
    ],
    apis: [
      { name: 'ctx.translate()', url: `${MDN_CTX}translate` },
      { name: 'ctx.rotate()', url: `${MDN_CTX}rotate` },
      { name: 'ctx.save()', url: `${MDN_CTX}save` },
      { name: 'ctx.restore()', url: `${MDN_CTX}restore` },
      { name: 'ctx.lineWidth', url: `${MDN_CTX}lineWidth` },
      { name: 'requestAnimationFrame()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame' },
    ],
    snippet: `// Recursive branch using Canvas transform stack
const drawBranch = (ctx, len, depth, angle, wind) => {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -len);
  ctx.lineWidth = Math.max(1, depth * 0.9);
  ctx.stroke();

  if (depth === 1) return;
  ctx.translate(0, -len); // move origin to tip

  ctx.save();
  ctx.rotate(angle + wind);
  drawBranch(ctx, len * 0.72, depth - 1, angle, wind);
  ctx.restore();

  ctx.save();
  ctx.rotate(-angle + wind);
  drawBranch(ctx, len * 0.72, depth - 1, angle, wind);
  ctx.restore();
};`,
    sourcePath: 'js/src/visualizations/fractal-tree.js',
  },

  drawBezierCurve: {
    title: 'Interactive Bézier Curves',
    category: 'Math, Fractals & 3D',
    summary:
      'Lets you drag anchor and control handles directly on the canvas to reshape Cubic or Quadratic Bézier curves in real time while visualizing De Casteljau’s nested linear interpolation.',
    concepts: [
      'ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x, y) traces a smooth cubic curve pulled toward two control points.',
      'ctx.setLineDash([6, 6]) draws dashed helper guides; Pointer Events + getBoundingClientRect() map touch/mouse coordinates onto the canvas.',
      'De Casteljau’s algorithm repeatedly interpolates (lerp) adjacent segments at parameter t ∈ [0, 1] to find the exact point B(t) on the curve.',
    ],
    apis: [
      { name: 'ctx.bezierCurveTo()', url: `${MDN_CTX}bezierCurveTo` },
      { name: 'ctx.quadraticCurveTo()', url: `${MDN_CTX}quadraticCurveTo` },
      { name: 'ctx.setLineDash()', url: `${MDN_CTX}setLineDash` },
      { name: 'getBoundingClientRect()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect' },
      { name: 'PointerEvent', url: 'https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent' },
      { name: 'requestAnimationFrame()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame' },
    ],
    snippet: `// 1. Dashed control polygon
ctx.setLineDash([6, 6]);
ctx.beginPath();
ctx.moveTo(p0.x, p0.y);
ctx.lineTo(p1.x, p1.y);
ctx.lineTo(p2.x, p2.y);
ctx.lineTo(p3.x, p3.y);
ctx.stroke();

// 2. Smooth Cubic Bézier curve
ctx.setLineDash([]);
ctx.beginPath();
ctx.moveTo(p0.x, p0.y);
ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
ctx.stroke();

// 3. Map pointer event to canvas coordinates
const rect = canvas.getBoundingClientRect();
const x = event.clientX - rect.left;
const y = event.clientY - rect.top;`,
    sourcePath: 'js/src/visualizations/bezier-curve.js',
  },

  drawSpirograph: {
    title: 'Spirograph (Hypotrochoid)',
    category: 'Math, Fractals & 3D',
    summary:
      'Traces a parametric hypotrochoid curve — the path of a pen attached to a small circle rolling inside a larger fixed circle — with luminous glow and smooth HSL color cycling.',
    concepts: [
      'Parametric equations compute (x, y) from angle θ using outer radius R, inner radius r, and pen offset d.',
      'The exact closing period equals 2π × (r / gcd(R, r)), determined via the greatest common divisor.',
      'Combining ctx.lineWidth, ctx.lineCap = "round", and ctx.shadowBlur creates glowing progressive strokes across frames without clearing.',
    ],
    apis: [
      { name: 'ctx.lineWidth', url: `${MDN_CTX}lineWidth` },
      { name: 'ctx.lineCap', url: `${MDN_CTX}lineCap` },
      { name: 'ctx.shadowBlur', url: `${MDN_CTX}shadowBlur` },
      { name: 'ctx.shadowColor', url: `${MDN_CTX}shadowColor` },
      { name: 'requestAnimationFrame()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame' },
    ],
    snippet: `// Hypotrochoid parametric equations
const diff = R - r;
const ratio = diff / r;
const x = cx + (diff * Math.cos(theta) + d * Math.cos(ratio * theta)) * scale;
const y = cy + (diff * Math.sin(theta) - d * Math.sin(ratio * theta)) * scale;

// Glowing rainbow segment traced progressively per frame
const color = \`hsl(\${(theta * 28) % 360}, 88%, 62%)\`;
ctx.beginPath();
ctx.moveTo(prev.x, prev.y);
ctx.lineTo(x, y);
ctx.lineWidth = 2;
ctx.lineCap = 'round';
ctx.strokeStyle = color;
ctx.shadowColor = color;
ctx.shadowBlur = 8;
ctx.stroke();`,
    sourcePath: 'js/src/visualizations/spirograph.js',
  },

  drawFourier: {
    title: 'Fourier Series Epicycles',
    category: 'Math, Fractals & 3D',
    summary:
      'Demonstrates Joseph Fourier’s theorem visually: chaining rotating circles (harmonics) tip-to-tail approximates Square, Sawtooth, and Triangle waves as a live scrolling signal.',
    concepts: [
      'Each harmonic k rotates at frequency n·θ with amplitude determined by its Fourier coefficient (e.g., 4 / (nπ) for a Square wave).',
      'ctx.createLinearGradient() shades the scrolling waveform from bright leading edge to fading tail.',
      'Prepending each new y-offset into a bounded history array creates a smooth oscilloscope-style time plot.',
    ],
    apis: [
      { name: 'ctx.createLinearGradient()', url: `${MDN_CTX}createLinearGradient` },
      { name: 'ctx.arc()', url: `${MDN_CTX}arc` },
      { name: 'ctx.lineTo()', url: `${MDN_CTX}lineTo` },
      { name: 'ctx.setLineDash()', url: `${MDN_CTX}setLineDash` },
      { name: 'requestAnimationFrame()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame' },
    ],
    snippet: `// Chain N rotating epicycles (Square wave: odd harmonics)
let x = originX, y = originY;
for (let k = 0; k < harmonics; k++) {
  const n = 2 * k + 1;
  const r = baseRadius * (4 / (n * Math.PI));
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.stroke();

  x += r * Math.cos(n * time);
  y += r * Math.sin(n * time);
}

// Gradient-stroked scrolling waveform
const grad = ctx.createLinearGradient(waveStartX, 0, waveEndX, 0);
grad.addColorStop(0, '#34d399');
grad.addColorStop(1, 'rgba(129, 140, 248, 0.25)');
ctx.strokeStyle = grad;
ctx.stroke();`,
    sourcePath: 'js/src/visualizations/fourier.js',
  },

  drawFractalSet: {
    title: 'Julia & Mandelbrot Fractals',
    category: 'Math, Fractals & 3D',
    summary:
      'Computes escape-time fractals in the complex plane (z → z² + c) and writes every pixel’s RGBA color directly into a raw ImageData byte buffer before painting the frame in one call.',
    concepts: [
      'ctx.createImageData(w, h) allocates a flat Uint8ClampedArray of 4 bytes per pixel: [R, G, B, A].',
      'For Mandelbrot, z starts at 0 and c is each pixel; for Julia, z starts at each pixel while c is a tunable constant.',
      'ctx.putImageData() flushes all pixel bytes at once — orders of magnitude faster than calling fillRect() per pixel.',
    ],
    apis: [
      { name: 'ctx.createImageData()', url: `${MDN_CTX}createImageData` },
      { name: 'ImageData.data', url: 'https://developer.mozilla.org/en-US/docs/Web/API/ImageData/data' },
      { name: 'ctx.putImageData()', url: `${MDN_CTX}putImageData` },
      { name: 'Uint8ClampedArray', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Uint8ClampedArray' },
      { name: 'requestAnimationFrame()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame' },
    ],
    snippet: `// Allocate an RGBA pixel buffer (4 bytes per pixel)
const imageData = ctx.createImageData(width, height);
const data = imageData.data;

let offset = 0;
for (let py = 0; py < height; py++) {
  for (let px = 0; px < width; px++) {
    const iter = escapeTime(px, py, cRe, cIm, maxIter);
    const [r, g, b] = palette(iter, maxIter);
    data[offset]     = r;   // Red   (0-255)
    data[offset + 1] = g;   // Green (0-255)
    data[offset + 2] = b;   // Blue  (0-255)
    data[offset + 3] = 255; // Alpha (opaque)
    offset += 4;
  }
}

// Paint the entire pixel buffer in one draw call
ctx.putImageData(imageData, 0, 0);`,
    sourcePath: 'js/src/visualizations/fractal-set.js',
  },
};

/**
 * Returns the educational content entry for a visualization key (falls back to idle)
 * @param {string|null} key
 */
export const getLearnContent = (key) => {
  const entry = (key && LEARN_CONTENT[key]) || LEARN_CONTENT.idle;
  return {
    ...entry,
    githubUrl: `${GITHUB_BASE_URL}${entry.sourcePath}`,
  };
};
