// Import animation functions
import { drawPath } from './visualizations/path.js';
import { drawConnection } from './visualizations/connections.js';
import { drawRand, stopRand, resumeRand, setRandSpeed } from './visualizations/random-shapes.js';
import { drawStick, stopStick, resumeStick, setStickSpeed } from './visualizations/random-stick-doll.js';
import { drawBoxes, stopBoxes, resumeBoxes, setBoxesSpeed } from './visualizations/boxes.js';
import { drawLorenz, stopLorenz, resumeLorenz, setLorenzSpeed } from './visualizations/lorenz.js';
import { drawTorus as torusDraw, stopTorus as torusStop, setTorusDetail, setTorusSpeed } from './visualizations/torus.js';
import {
  drawFractalTree,
  stopFractalTree,
  resumeFractalTree,
  setFractalDepth,
  setFractalAngle,
  setFractalSway,
} from './visualizations/fractal-tree.js';
import {
  drawBezierCurve,
  stopBezierCurve,
  teardownBezierCurve,
  resumeBezierCurve,
  setBezierType,
  setBezierT,
  setBezierSpeed,
  resetBezierHandles,
} from './visualizations/bezier-curve.js';
import {
  drawSpirograph,
  stopSpirograph,
  resumeSpirograph,
  setSpirographParams,
  setSpirographSpeed,
  randomizeSpirograph,
} from './visualizations/spirograph.js';
import {
  drawFourier,
  stopFourier,
  resumeFourier,
  setFourierWaveform,
  setFourierHarmonics,
  setFourierSpeed,
} from './visualizations/fourier.js';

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
  drawFractalTree: {
    buttonId: 'button10',
    start: drawFractalTree,
    stop: stopFractalTree,
    resume: resumeFractalTree,
    label: 'Fractal Tree',
    mode: 'running',
    renderMode: 'requestAnimationFrame',
    paramPanel: 'fractal',
  },
  drawBezierCurve: {
    buttonId: 'button11',
    start: drawBezierCurve,
    stop: stopBezierCurve,
    teardown: teardownBezierCurve,
    resume: resumeBezierCurve,
    label: 'Bézier Curves',
    mode: 'running',
    renderMode: 'Interactive · rAF',
    paramPanel: 'bezier',
  },
  drawSpirograph: {
    buttonId: 'button12',
    start: drawSpirograph,
    stop: stopSpirograph,
    resume: resumeSpirograph,
    label: 'Spirograph',
    mode: 'running',
    renderMode: 'requestAnimationFrame',
    paramPanel: 'spirograph',
  },
  drawFourier: {
    buttonId: 'button13',
    start: drawFourier,
    stop: stopFourier,
    resume: resumeFourier,
    label: 'Fourier Epicycles',
    mode: 'running',
    renderMode: 'requestAnimationFrame',
    paramPanel: 'fourier',
  },
};

const BUTTON_MAP = {
  button1: 'drawPath',
  button2: 'drawConnection',
  button3: 'drawRand',
  button4: 'drawStick',
  button5: 'drawBoxes',
  button6: 'drawLorenz',
  button7: 'torusDraw',
  button10: 'drawFractalTree',
  button11: 'drawBezierCurve',
  button12: 'drawSpirograph',
  button13: 'drawFourier',
};

let activeFuncName = null;
let isPaused = false;

const stopAllAnimations = ({ teardown = false } = {}) => {
  Object.values(ANIMATION_FUNCTIONS).forEach(({ stop, teardown: teardownFn }) => {
    const fn = teardown && typeof teardownFn === 'function' ? teardownFn : stop;
    if (typeof fn === 'function') {
      try {
        fn();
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

  // Fractal Tree depth, branch angle & wind sway sliders
  const fractalDepthSlider = document.getElementById('fractalDepthRange');
  const fractalDepthOutput = document.getElementById('fractalDepthValue');
  if (fractalDepthSlider) {
    fractalDepthSlider.addEventListener('input', () => {
      const depth = Number.parseInt(fractalDepthSlider.value, 10);
      if (fractalDepthOutput) fractalDepthOutput.textContent = String(depth);
      setFractalDepth(depth);
    });
  }

  const fractalAngleSlider = document.getElementById('fractalAngleRange');
  const fractalAngleOutput = document.getElementById('fractalAngleValue');
  if (fractalAngleSlider) {
    fractalAngleSlider.addEventListener('input', () => {
      const angle = Number.parseInt(fractalAngleSlider.value, 10);
      if (fractalAngleOutput) fractalAngleOutput.textContent = `${angle}°`;
      setFractalAngle(angle);
    });
  }

  const fractalSwaySlider = document.getElementById('fractalSwayRange');
  const fractalSwayOutput = document.getElementById('fractalSwayValue');
  if (fractalSwaySlider) {
    fractalSwaySlider.addEventListener('input', () => {
      const sway = Number.parseFloat(fractalSwaySlider.value);
      if (fractalSwayOutput) fractalSwayOutput.textContent = `${sway.toFixed(1)}x`;
      setFractalSway(sway);
    });
  }

  // Interactive Bézier Curve controls
  const cubicBtn = document.getElementById('bezierCubicBtn');
  const quadBtn = document.getElementById('bezierQuadBtn');
  const selectBezierType = (type) => {
    const isCubic = type === 'cubic';
    cubicBtn?.classList?.toggle('is-selected', isCubic);
    cubicBtn?.setAttribute?.('aria-pressed', String(isCubic));
    quadBtn?.classList?.toggle('is-selected', !isCubic);
    quadBtn?.setAttribute?.('aria-pressed', String(!isCubic));
    setBezierType(type);
  };
  cubicBtn?.addEventListener('click', () => selectBezierType('cubic'));
  quadBtn?.addEventListener('click', () => selectBezierType('quadratic'));

  const bezierTSlider = document.getElementById('bezierTRange');
  const bezierTOutput = document.getElementById('bezierTValue');
  if (bezierTSlider) {
    bezierTSlider.addEventListener('input', () => {
      const t = Number.parseFloat(bezierTSlider.value);
      if (bezierTOutput) bezierTOutput.textContent = t.toFixed(2);
      setBezierT(t);
    });
  }

  const bezierSpeedSlider = document.getElementById('bezierSpeedRange');
  const bezierSpeedOutput = document.getElementById('bezierSpeedValue');
  if (bezierSpeedSlider) {
    bezierSpeedSlider.addEventListener('input', () => {
      const speed = Number.parseFloat(bezierSpeedSlider.value);
      if (bezierSpeedOutput) bezierSpeedOutput.textContent = `${speed.toFixed(1)}x`;
      setBezierSpeed(speed);
    });
  }

  const bezierResetBtn = document.getElementById('bezierResetBtn');
  bezierResetBtn?.addEventListener('click', () => {
    resetBezierHandles();
  });

  // Spirograph controls
  const spiroOuterSlider = document.getElementById('spiroOuterRange');
  const spiroOuterOutput = document.getElementById('spiroOuterValue');
  const spiroInnerSlider = document.getElementById('spiroInnerRange');
  const spiroInnerOutput = document.getElementById('spiroInnerValue');
  const spiroOffsetSlider = document.getElementById('spiroOffsetRange');
  const spiroOffsetOutput = document.getElementById('spiroOffsetValue');
  const spiroSpeedSlider = document.getElementById('spiroSpeedRange');
  const spiroSpeedOutput = document.getElementById('spiroSpeedValue');
  const spiroRandomBtn = document.getElementById('spiroRandomBtn');

  const syncSpiroParamSliders = ({ outerR, innerR, penOffset }) => {
    if (spiroOuterSlider) spiroOuterSlider.value = String(outerR);
    if (spiroOuterOutput) spiroOuterOutput.textContent = String(outerR);
    if (spiroInnerSlider) spiroInnerSlider.value = String(innerR);
    if (spiroInnerOutput) spiroInnerOutput.textContent = String(innerR);
    if (spiroOffsetSlider) spiroOffsetSlider.value = String(penOffset);
    if (spiroOffsetOutput) spiroOffsetOutput.textContent = String(penOffset);
  };

  spiroOuterSlider?.addEventListener('input', () => {
    const outerR = Number.parseInt(spiroOuterSlider.value, 10);
    if (spiroOuterOutput) spiroOuterOutput.textContent = String(outerR);
    setSpirographParams({ outerR });
  });

  spiroInnerSlider?.addEventListener('input', () => {
    const innerR = Number.parseInt(spiroInnerSlider.value, 10);
    if (spiroInnerOutput) spiroInnerOutput.textContent = String(innerR);
    setSpirographParams({ innerR });
  });

  spiroOffsetSlider?.addEventListener('input', () => {
    const penOffset = Number.parseInt(spiroOffsetSlider.value, 10);
    if (spiroOffsetOutput) spiroOffsetOutput.textContent = String(penOffset);
    setSpirographParams({ penOffset });
  });

  spiroSpeedSlider?.addEventListener('input', () => {
    const speed = Number.parseInt(spiroSpeedSlider.value, 10);
    if (spiroSpeedOutput) spiroSpeedOutput.textContent = `${speed}x`;
    setSpirographSpeed(speed);
  });

  spiroRandomBtn?.addEventListener('click', () => {
    const next = randomizeSpirograph();
    syncSpiroParamSliders(next);
    isPaused = false;
    setActiveNavButton('button12', true);
    updateStatusBadge('running', 'Spirograph · Running');
    updateCanvasHudMode('requestAnimationFrame');
    updateActionButtons({ hasContent: true, canStopResume: true, isPaused: false });
  });

  // Fourier Series Epicycles controls
  const fourierWaveBtns = {
    square: document.getElementById('fourierSquareBtn'),
    sawtooth: document.getElementById('fourierSawBtn'),
    triangle: document.getElementById('fourierTriBtn'),
  };

  const selectFourierWave = (type) => {
    Object.entries(fourierWaveBtns).forEach(([key, btn]) => {
      const selected = key === type;
      btn?.classList?.toggle('is-selected', selected);
      btn?.setAttribute?.('aria-pressed', String(selected));
    });
    setFourierWaveform(type);
  };

  Object.entries(fourierWaveBtns).forEach(([type, btn]) => {
    btn?.addEventListener('click', () => selectFourierWave(type));
  });

  const fourierHarmonicsSlider = document.getElementById('fourierHarmonicsRange');
  const fourierHarmonicsOutput = document.getElementById('fourierHarmonicsValue');
  fourierHarmonicsSlider?.addEventListener('input', () => {
    const harmonics = Number.parseInt(fourierHarmonicsSlider.value, 10);
    if (fourierHarmonicsOutput) fourierHarmonicsOutput.textContent = String(harmonics);
    setFourierHarmonics(harmonics);
  });

  const fourierSpeedSlider = document.getElementById('fourierSpeedRange');
  const fourierSpeedOutput = document.getElementById('fourierSpeedValue');
  fourierSpeedSlider?.addEventListener('input', () => {
    const speed = Number.parseFloat(fourierSpeedSlider.value);
    if (fourierSpeedOutput) fourierSpeedOutput.textContent = `${speed.toFixed(1)}x`;
    setFourierSpeed(speed);
  });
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

  // Set up visualization buttons
  Object.entries(BUTTON_MAP).forEach(([buttonId, funcName]) => {
    const button = document.getElementById(buttonId);
    if (!button) return;

    button.addEventListener('click', () => {
      const config = ANIMATION_FUNCTIONS[funcName];
      const isAnimated = config.mode === 'running';
      console.log('Starting animation:', funcName);

      // Stop & tear down any currently running animation before switching
      stopAllAnimations({ teardown: true });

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
      } else if (config.paramPanel === 'fractal') {
        const depthSlider = document.getElementById('fractalDepthRange');
        const angleSlider = document.getElementById('fractalAngleRange');
        const swaySlider = document.getElementById('fractalSwayRange');
        const depth = depthSlider ? Number.parseInt(depthSlider.value, 10) : 9;
        const angleDeg = angleSlider ? Number.parseInt(angleSlider.value, 10) : 25;
        const sway = swaySlider ? Number.parseFloat(swaySlider.value) : 0.8;
        config.start({ depth, angleDeg, sway });
      } else if (config.paramPanel === 'bezier') {
        const quadBtn = document.getElementById('bezierQuadBtn');
        const speedSlider = document.getElementById('bezierSpeedRange');
        const tSlider = document.getElementById('bezierTRange');
        const tOutput = document.getElementById('bezierTValue');
        const type = quadBtn?.classList?.contains('is-selected') ? 'quadratic' : 'cubic';
        const speed = speedSlider ? Number.parseFloat(speedSlider.value) : 0.6;
        config.start({
          type,
          speed,
          onTChange: (t) => {
            if (tSlider && document.activeElement !== tSlider) {
              tSlider.value = t.toFixed(2);
            }
            if (tOutput) tOutput.textContent = t.toFixed(2);
          },
        });
      } else if (config.paramPanel === 'spirograph') {
        const outerSlider = document.getElementById('spiroOuterRange');
        const innerSlider = document.getElementById('spiroInnerRange');
        const offsetSlider = document.getElementById('spiroOffsetRange');
        const speedSlider = document.getElementById('spiroSpeedRange');
        const outerR = outerSlider ? Number.parseInt(outerSlider.value, 10) : 160;
        const innerR = innerSlider ? Number.parseInt(innerSlider.value, 10) : 52;
        const penOffset = offsetSlider ? Number.parseInt(offsetSlider.value, 10) : 85;
        const speed = speedSlider ? Number.parseInt(speedSlider.value, 10) : 4;
        config.start({ outerR, innerR, penOffset, speed });
      } else if (config.paramPanel === 'fourier') {
        const sawBtn = document.getElementById('fourierSawBtn');
        const triBtn = document.getElementById('fourierTriBtn');
        const harmonicsSlider = document.getElementById('fourierHarmonicsRange');
        const speedSlider = document.getElementById('fourierSpeedRange');
        let type = 'square';
        if (sawBtn?.classList?.contains('is-selected')) type = 'sawtooth';
        else if (triBtn?.classList?.contains('is-selected')) type = 'triangle';
        const harmonics = harmonicsSlider ? Number.parseInt(harmonicsSlider.value, 10) : 5;
        const speed = speedSlider ? Number.parseFloat(speedSlider.value) : 1.0;
        config.start({ type, harmonics, speed });
      } else {
        config.start();
      }

      onAction?.();
    });
  });

  // Clear Canvas Button (Button 8)
  const buttonClear = document.getElementById('button8');
  if (buttonClear) {
    buttonClear.addEventListener('click', () => {
      console.log('Clear canvas button clicked');
      stopAllAnimations({ teardown: true });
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
