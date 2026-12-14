// Import animation functions
import { drawPath } from './visualizations/path.js';
import { drawConnection } from './visualizations/connections.js';
import { drawRand, stopRand, resumeRand, setRandSpeed } from './visualizations/random-shapes.js';
import { drawStick, stopStick, resumeStick, setStickSpeed } from './visualizations/random-stick-doll.js';
import { drawBoxes, stopBoxes, resumeBoxes, setBoxesSpeed } from './visualizations/boxes.js';
import { drawLorenz, stopLorenz, resumeLorenz, setLorenzSpeed } from './visualizations/lorenz.js';
import { drawTorus as torusDraw, stopTorus as torusStop, setTorusDetail, setTorusSpeed } from './visualizations/torus.js';

// Import state management and UI helpers
import { setLastFunction, clearAllIntervals } from './state/appState.js';
import { exportCanvasAsPng } from './utils/canvas.js';
import {
  updateStatusBadge,
  setActiveNavButton,
  setEmptyStateVisible,
  updateCanvasHudMode,
  showParameterPanel,
  updateActionButtons,
} from './utils/ui.js';
import { updateLearnDrawerContent } from './utils/learnDrawer.js';

// Animation function registry with metadata for context-aware UI controls
const ANIMATION_FUNCTIONS = {
  drawPath: {
    buttonId: 'button1',
    start: drawPath,
    stop: null,
    resume: null,
    label: 'Draw Path',
    mode: 'static',
    renderMode: 'Static 2D',
    paramPanel: 'vertices',
  },
  drawConnection: {
    buttonId: 'button2',
    start: drawConnection,
    stop: null,
    resume: null,
    label: 'Connections',
    mode: 'static',
    renderMode: 'Static 2D',
    paramPanel: 'vertices',
  },
  drawRand: {
    buttonId: 'button3',
    start: drawRand,
    stop: stopRand,
    resume: resumeRand,
    setSpeed: setRandSpeed,
    defaultInterval: 240,
    label: 'Random Shapes',
    mode: 'running',
    renderMode: 'setInterval',
    paramPanel: 'interval',
  },
  drawStick: {
    buttonId: 'button4',
    start: drawStick,
    stop: stopStick,
    resume: resumeStick,
    setSpeed: setStickSpeed,
    defaultInterval: 1000,
    label: 'Stick Figures',
    mode: 'running',
    renderMode: 'setInterval',
    paramPanel: 'interval',
  },
  drawBoxes: {
    buttonId: 'button5',
    start: drawBoxes,
    stop: stopBoxes,
    resume: resumeBoxes,
    setSpeed: setBoxesSpeed,
    defaultInterval: 240,
    label: 'Boxes',
    mode: 'running',
    renderMode: 'setInterval',
    paramPanel: 'interval',
  },
  drawLorenz: {
    buttonId: 'button6',
    start: drawLorenz,
    stop: stopLorenz,
    resume: resumeLorenz,
    label: 'Lorenz Attractor',
    mode: 'running',
    renderMode: 'setInterval',
    paramPanel: 'lorenz',
  },
  torusDraw: {
    buttonId: 'button7',
    start: torusDraw,
    stop: torusStop,
    resume: torusDraw,
    label: '3D Torus',
    mode: 'running',
    renderMode: 'requestAnimationFrame',
    paramPanel: 'torus',
  },
};

const BUTTON_MAP = {
  1: 'drawPath',
  2: 'drawConnection',
  3: 'drawRand',
  4: 'drawStick',
  5: 'drawBoxes',
  6: 'drawLorenz',
  7: 'torusDraw',
};

let activeFuncName = null;
let isPaused = false;

const stopAllAnimations = () => {
  Object.values(ANIMATION_FUNCTIONS).forEach(({ stop }) => {
    if (typeof stop === 'function') {
      try {
        stop();
      } catch (err) {
        console.error('Error in stop function:', err);
      }
    }
  });
  clearAllIntervals();
};

const syncIntervalSlider = (intervalMs) => {
  const slider = document.getElementById('intervalRange');
  const output = document.getElementById('intervalValue');
  if (slider) slider.value = String(intervalMs);
  if (output) output.textContent = `${intervalMs} ms`;
};

const setupParameterControls = () => {
  // Vertices slider: live redraw when Draw Path or Connections is active
  const verticesSlider = document.getElementById('myRange');
  if (verticesSlider) {
    verticesSlider.addEventListener('input', () => {
      if (activeFuncName === 'drawPath' || activeFuncName === 'drawConnection') {
        ANIMATION_FUNCTIONS[activeFuncName].start();
      }
    });
  }

  // Interval slider (Random Shapes, Stick Figures, Boxes)
  const intervalSlider = document.getElementById('intervalRange');
  const intervalOutput = document.getElementById('intervalValue');
  if (intervalSlider) {
    intervalSlider.addEventListener('input', () => {
      const ms = Number.parseInt(intervalSlider.value, 10);
      if (intervalOutput) intervalOutput.textContent = `${ms} ms`;
      const config = activeFuncName ? ANIMATION_FUNCTIONS[activeFuncName] : null;
      if (config?.setSpeed) {
        config.setSpeed(ms);
      }
    });
  }

  // Lorenz step speed slider
  const lorenzSlider = document.getElementById('lorenzSpeedRange');
  const lorenzOutput = document.getElementById('lorenzSpeedValue');
  if (lorenzSlider) {
    lorenzSlider.addEventListener('input', () => {
      const speed = Number.parseInt(lorenzSlider.value, 10);
      if (lorenzOutput) lorenzOutput.textContent = `${speed} pts`;
      setLorenzSpeed(speed);
    });
  }

  // 3D Torus detail & rotation speed sliders
  const torusDetailSlider = document.getElementById('torusDetailRange');
  const torusDetailOutput = document.getElementById('torusDetailValue');
  if (torusDetailSlider) {
    torusDetailSlider.addEventListener('input', () => {
      const detail = Number.parseInt(torusDetailSlider.value, 10);
      if (torusDetailOutput) torusDetailOutput.textContent = String(detail);
      setTorusDetail(detail);
    });
  }

  const torusSpeedSlider = document.getElementById('torusSpeedRange');
  const torusSpeedOutput = document.getElementById('torusSpeedValue');
  if (torusSpeedSlider) {
    torusSpeedSlider.addEventListener('input', () => {
      const multiplier = Number.parseFloat(torusSpeedSlider.value);
      if (torusSpeedOutput) torusSpeedOutput.textContent = `${multiplier.toFixed(1)}x`;
      setTorusSpeed(multiplier);
    });
  }
};

/**
 * Sets up all button and parameter listeners for the application
 * @param {Function} clear - Function to clear the canvas
 * @param {Function} setLastFunc - Function to set the last called function
 * @param {Object} options - Optional UI callbacks
 */
export const setupButtonListeners = (clear, setLastFunc = setLastFunction, options = {}) => {
  const { onAction } = options;

  // Set up context-aware parameter sliders
  setupParameterControls();

  // Initialize action button & parameter states for idle view
  updateActionButtons({ hasContent: false, canStopResume: false, isPaused: false });
  showParameterPanel('vertices', null);

  // Set up visualization buttons (1-7)
  for (let i = 1; i <= 7; i++) {
    const buttonId = `button${i}`;
    const button = document.getElementById(buttonId);
    if (!button) continue;

    const funcName = BUTTON_MAP[i];
    if (!funcName) continue;

    button.addEventListener('click', () => {
      const config = ANIMATION_FUNCTIONS[funcName];
      const isAnimated = config.mode === 'running';
      console.log('Starting animation:', funcName);

      // Stop any currently running animation before clearing and switching
      stopAllAnimations();

      // Clear the canvas and reset state
      clear();

      // Track the active function after state reset, update UI, then start it
      activeFuncName = funcName;
      isPaused = false;
      setLastFunc(funcName);
      setEmptyStateVisible(false);
      setActiveNavButton(buttonId, isAnimated);
      updateStatusBadge(config.mode, `${config.label} · ${isAnimated ? 'Running' : 'Static'}`);
      updateCanvasHudMode(config.renderMode);
      showParameterPanel(config.paramPanel, config.label);
      updateActionButtons({ hasContent: true, canStopResume: isAnimated, isPaused: false });
      updateLearnDrawerContent(funcName);

      if (config.paramPanel === 'interval') {
        syncIntervalSlider(config.defaultInterval);
        config.start({ intervalMs: config.defaultInterval });
      } else if (config.paramPanel === 'lorenz') {
        const lorenzSlider = document.getElementById('lorenzSpeedRange');
        const speed = lorenzSlider ? Number.parseInt(lorenzSlider.value, 10) : 10;
        config.start({ speed });
      } else if (config.paramPanel === 'torus') {
        const detailSlider = document.getElementById('torusDetailRange');
        const speedSlider = document.getElementById('torusSpeedRange');
        const vertexQuantity = detailSlider ? Number.parseInt(detailSlider.value, 10) : 20;
        const speedMultiplier = speedSlider ? Number.parseFloat(speedSlider.value) : 1.0;
        config.start({ vertexQuantity, speedMultiplier });
      } else {
        config.start();
      }

      onAction?.();
    });
  }

  // Clear Canvas Button (Button 8)
  const buttonClear = document.getElementById('button8');
  if (buttonClear) {
    buttonClear.addEventListener('click', () => {
      console.log('Clear canvas button clicked');
      stopAllAnimations();
      clear();
      activeFuncName = null;
      isPaused = false;
      setActiveNavButton(null, false);
      setEmptyStateVisible(true);
      updateStatusBadge('idle', 'Idle');
      updateCanvasHudMode('Idle');
      showParameterPanel('vertices', null);
      updateActionButtons({ hasContent: false, canStopResume: false, isPaused: false });
      updateLearnDrawerContent(null);
      onAction?.();
    });
  }

  // Stop / Resume Animation Button (Button 9)
  const buttonStop = document.getElementById('button9');
  if (buttonStop) {
    buttonStop.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();

      const config = activeFuncName ? ANIMATION_FUNCTIONS[activeFuncName] : null;
      if (!config || config.mode !== 'running') {
        stopAllAnimations();
        updateStatusBadge('idle', 'Stopped');
        updateCanvasHudMode('Stopped');
        return;
      }

      if (isPaused && typeof config.resume === 'function') {
        console.log('Resuming animation:', activeFuncName);
        isPaused = false;
        setActiveNavButton(config.buttonId, true);
        updateStatusBadge('running', `${config.label} · Running`);
        updateCanvasHudMode(config.renderMode);
        updateActionButtons({ hasContent: true, canStopResume: true, isPaused: false });
        config.resume();
      } else {
        console.log('Stop button clicked, stopping all animations');
        try {
          stopAllAnimations();
        } catch (error) {
          console.error('Error stopping animations:', error);
          clearAllIntervals();
        }
        isPaused = true;
        setActiveNavButton(config.buttonId, false);
        updateStatusBadge('paused', `${config.label} · Paused`);
        updateCanvasHudMode('Paused');
        updateActionButtons({ hasContent: true, canStopResume: true, isPaused: true });
      }

      onAction?.();
    });
  }

  // Save PNG Button
  const buttonSave = document.getElementById('buttonSave');
  if (buttonSave) {
    buttonSave.addEventListener('click', () => {
      const canvas = document.getElementById('main-canvas');
      if (!canvas) return;
      const slug = activeFuncName ? activeFuncName.toLowerCase() : 'canvas';
      exportCanvasAsPng(canvas, `shapes-and-math-${slug}.png`);
    });
  }
};
