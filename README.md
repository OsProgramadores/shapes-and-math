# Shapes and Math

Shapes and Math is an interactive web application that demonstrates various mathematical visualizations and shape generators using HTML5 Canvas.

**Developed by Marcelo Pinheiro**  
[@mpinheir](http://twitter.com/mpinheir "Twitter")  
Email: [mpinheir@gmail.com](mailto:mpinheir@gmail.com "Email")

[Try Shapes and Math](https://osprogramadores.github.io/shapes-and-math/)

## Features

### Interactive Visualizations
- **Path Drawing**: Create and visualize connected paths with customizable vertices
- **Connections**: Generate and explore network-like connections between points
- **Random Shapes**: Generate and animate various geometric shapes
- **Stick Figures**: Interactive stick figure animations
- **Boxes**: Dynamic box generation and manipulation
- **Lorenz Attractor**: Visual representation of the Lorenz system of differential equations
- **3D Torus**: Interactive 3D torus visualization with rotation and mesh detail controls
- **Fractal Tree**: Recursive Canvas transform tree (`translate`/`rotate`/`save`/`restore`) with live depth, branch angle, and wind sway controls
- **Interactive Bézier Curves**: Draggable Cubic and Quadratic Bézier curve playground with De Casteljau tangent construction (`bezierCurveTo`, `quadraticCurveTo`, `setLineDash`, Pointer Events)
- **Spirograph (Hypotrochoid)**: Glowing parametric geometric curves with live radius/offset/speed sliders, pattern randomizer, and GCD-computed closed periods (`lineWidth`, `lineCap`, `shadowBlur`, `requestAnimationFrame`)
- **Fourier Series Epicycles**: Chained rotating circles synthesizing Square, Sawtooth, and Triangle waves live with gradient-stroked waveforms (`createLinearGradient`, `arc`, `setLineDash`, `requestAnimationFrame`)
- **Julia & Mandelbrot Fractals**: Direct RGBA pixel-buffer fractal explorer with orbital Julia animation, classic presets, complex-constant sliders, and click/tap-to-zoom (`createImageData`, `Uint8ClampedArray`, `putImageData`)

### Controls & Studio Features
- **Dark / Light Theme**: Studio dark theme by default with a light theme toggle (saved in `localStorage`)
- **Context-Aware Parameters**: Live sliders tailored to each visualization (vertex count, draw interval, Lorenz step speed, 3D Torus mesh detail & rotation speed)
- **Stop / Resume, Clear & Save PNG**: Pause animations in place, clear the stage, or download your canvas artwork as a PNG
- **Learn / Code Explorer Drawer**: Inspect how each visualization works, browse linked MDN Canvas API docs, and copy syntax-highlighted code snippets
- **HiDPI Canvas & Responsive Layout**: Crisp Retina scaling with a slide-over control drawer on mobile
- **Keyboard Shortcuts**: Press `1`–`9`, `0` to switch visualizations, `Space` to stop/resume, `C` to clear, `S` to save PNG, `L` to toggle Learn/Code, `D` to toggle theme, and `?` to view all shortcuts

## Development

### Prerequisites
- Node.js 22 or newer
- npm (comes with Node.js)

### Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/OsProgramadores/shapes-and-math.git
   cd shapes-and-math
   ```

2. **Install dependencies**
   ```bash
   npm ci
   ```

3. **Run tests**
   ```bash
   npm test
   ```

4. **Run locally in your browser**
   Because the app uses native JavaScript ES modules (`<script type="module">`), it must be served over HTTP rather than opened via `file://`:
   ```bash
   npm start
   ```
   Then open `http://localhost:8080` in your browser (or set `PORT=3000 npm start` to use a different port).

## Contributing

Contributions are welcome! Please ensure that all tests pass before submitting a pull request.

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

---

*Note: This project is part of the OsProgramadores community.*
