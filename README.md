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
- **3D Torus**: Interactive 3D torus visualization with rotation controls

### Controls
- Adjust the number of vertices/points using the slider
- Clear the canvas with a single click
- Stop animations at any time
- Responsive design that works on different screen sizes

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
