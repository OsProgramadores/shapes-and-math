/**
 * Main application entry point
 */

// Core dependencies
import { loadCanvas, onCanvasResize } from './utils/createcanvas.js';
import { setupButtonListeners } from './buttonHandlers.js';

// State management
import { resetState, setLastFunction } from './state/appState.js';

// Utilities
import { clearCanvas, getCanvasDimensions } from './utils/canvas.js';
import {
  initializeSlider,
  initializeMobileDrawer,
  initializeQuickStartPills,
  updateCanvasHudDimensions,
} from './utils/ui.js';
import { initializeTheme, toggleTheme } from './utils/theme.js';
import { initializeLearnDrawer } from './utils/learnDrawer.js';
import { initializeKeyboardShortcuts } from './utils/shortcuts.js';

// Re-export commonly used utilities for backward compatibility
export { getRandomColor, get_random_color } from './utils/color.js';
export { getQuantityOfDotsSelectedByUser } from './utils/ui.js';

// Initialize the application when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
  try {
    // Load the canvas
    const canvas = loadCanvas("divCanvas");
    if (!canvas) {
      throw new Error('Failed to initialize canvas');
    }

    // Initialize theme and UI components
    initializeTheme();
    initializeSlider();
    const drawer = initializeMobileDrawer();
    const learnDrawer = initializeLearnDrawer();
    initializeKeyboardShortcuts({
      toggleTheme,
      toggleLearnDrawer: learnDrawer.toggle,
    });

    // Sync canvas HUD dimensions initially and on resize
    updateCanvasHudDimensions(getCanvasDimensions(canvas));
    onCanvasResize(updateCanvasHudDimensions);
    
    // Set up button listeners and empty-state quick-start pills
    setupButtonListeners(clear, setLastFunction, { onAction: drawer.close });
    initializeQuickStartPills();
    
    console.log('Application initialized successfully');
  } catch (error) {
    console.error('Failed to initialize application:', error);
  }
});

/**
 * Clears the canvas and resets the application state
 * @param {boolean} resetStateFlag - Whether to reset the application state (default: true)
 */
export const clear = (resetStateFlag = true) => {
  try {
    const [canvas, context] = setupCanvas();
    if (!canvas || !context) {
      throw new Error('Canvas or context not available');
    }
    
    // Clear the canvas
    clearCanvas(canvas, context);
    
    // Reset application state if requested
    if (resetStateFlag) {
      resetState();
    }
    
  } catch (error) {
    console.error('Error in clear function:', error);
  }
};

/**
 * Sets up and returns a canvas context
 * @returns {[HTMLCanvasElement, CanvasRenderingContext2D]|[null, null]} Canvas and context or nulls if setup fails
 */
export const setupCanvas = () => {
  const canvas = document.getElementById("main-canvas");
  if (!canvas) {
    console.error('Canvas not found');
    return [null, null];
  }
  
  const context = canvas.getContext('2d');
  if (!context) {
    console.error('Could not get 2D context');
    return [null, null];
  }

  return [canvas, context];
};


