// Import animation functions
import { drawPath } from './visualizations/path.js';
import { drawConnection } from './visualizations/connections.js';
import { drawRand, stopRand } from './visualizations/random-shapes.js';
import { drawStick, stopStick } from './visualizations/random-stick-doll.js';
import { drawBoxes, stopBoxes } from './visualizations/boxes.js';
import { drawLorenz, stopLorenz } from './visualizations/lorenz.js';
import { drawTorus as torusDraw, stopTorus as torusStop } from './visualizations/torus.js';

// Import state management and UI helpers
import { setLastFunction, clearAllIntervals } from './state/appState.js';
import { updateStatusBadge, setActiveNavButton } from './utils/ui.js';

// Animation function map for easier management
const ANIMATION_FUNCTIONS = {
  drawPath: { start: drawPath, stop: null, label: 'Draw Path', mode: 'static' },
  drawConnection: { start: drawConnection, stop: null, label: 'Connections', mode: 'static' },
  drawRand: { start: drawRand, stop: stopRand, label: 'Random Shapes', mode: 'running' },
  drawStick: { start: drawStick, stop: stopStick, label: 'Stick Figures', mode: 'running' },
  drawBoxes: { start: drawBoxes, stop: stopBoxes, label: 'Boxes', mode: 'running' },
  drawLorenz: { start: drawLorenz, stop: stopLorenz, label: 'Lorenz Attractor', mode: 'running' },
  torusDraw: { start: torusDraw, stop: torusStop, label: '3D Torus', mode: 'running' }
};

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

/**
 * Sets up all button listeners for the application
 * @param {Function} clear - Function to clear the canvas
 * @param {Function} setLastFunc - Function to set the last called function
 */
export const setupButtonListeners = (clear, setLastFunc = setLastFunction, options = {}) => {
  const { onAction } = options;

  // Set up animation buttons (1-7)
  for (let i = 1; i <= 7; i++) {
    const buttonId = `button${i}`;
    const button = document.getElementById(buttonId);
    if (!button) continue;
    
    // Map button numbers to their corresponding animation functions
    const buttonMap = {
      1: 'drawPath',
      2: 'drawConnection',
      3: 'drawRand',
      4: 'drawStick',
      5: 'drawBoxes',
      6: 'drawLorenz',
      7: 'torusDraw'
    };
    
    const funcName = buttonMap[i];
    if (!funcName) continue;
    
    button.addEventListener('click', () => {
      const config = ANIMATION_FUNCTIONS[funcName];
      console.log('Starting animation:', funcName);
      
      // Stop any currently running animation before clearing and switching
      stopAllAnimations();
      
      // Clear the canvas and reset state
      clear();
      
      // Track the active function after state reset, update UI, then start it
      setLastFunc(funcName);
      setActiveNavButton(buttonId);
      updateStatusBadge(config.mode, `${config.label} · ${config.mode === 'running' ? 'Running' : 'Static'}`);
      config.start();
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
      setActiveNavButton(null);
      updateStatusBadge('idle', 'Idle');
      onAction?.();
    });
  }
  
  // Stop Animation Button (Button 9)
  const buttonStop = document.getElementById('button9');
  if (buttonStop) {
    buttonStop.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      console.log('Stop button clicked, stopping all animations');
      
      try {
        stopAllAnimations();
        updateStatusBadge('idle', 'Stopped');
        console.log('All animations stopped');
      } catch (error) {
        console.error('Error stopping animations:', error);
        clearAllIntervals();
        updateStatusBadge('idle', 'Stopped');
      }
      onAction?.();
    });
  }
};
