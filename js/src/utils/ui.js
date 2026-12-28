import { DEFAULT_DOTS_QUANTITY } from '../config/constants.js';

/**
 * Initializes the slider UI component
 * @returns {Object} Slider configuration with value and element references
 */
export const initializeSlider = () => {
  const slider = document.getElementById("myRange");
  const output = document.getElementById("sliderValue");
  
  if (!slider || !output) {
    console.warn('Slider elements not found');
    return { value: DEFAULT_DOTS_QUANTITY };
  }
  
  output.textContent = slider.value;
  
  slider.oninput = function() {
    output.textContent = this.value;
  };
  
  return {
    value: () => Number.parseInt(output.textContent || DEFAULT_DOTS_QUANTITY, 10),
    element: slider,
    outputElement: output
  };
};

/**
 * Gets the current quantity of dots from the slider
 * @returns {number} The number of dots selected by the user
 */
export const getQuantityOfDotsSelectedByUser = () => {
  const output = document.getElementById('sliderValue');
  if (!output) {
    console.warn('Slider value element not found');
    return DEFAULT_DOTS_QUANTITY;
  }
  return Number.parseInt(output.textContent || DEFAULT_DOTS_QUANTITY, 10);
};

/**
 * Updates the header status badge to reflect active visualization state
 * @param {'idle'|'running'|'static'|'paused'} status
 * @param {string} label
 */
export const updateStatusBadge = (status, label) => {
  const badge = document.getElementById('statusBadge');
  const text = document.getElementById('statusText');
  if (badge?.setAttribute) {
    badge.setAttribute('data-status', status);
  }
  if (text) {
    text.textContent = label;
  }
};

const VIZ_BUTTON_IDS = [
  'drawPathButton',
  'connectionsButton',
  'randomShapesButton',
  'stickFiguresButton',
  'boxesButton',
  'lorenzButton',
  'torusButton',
  'fractalTreeButton',
  'bezierButton',
  'spirographButton',
  'fourierButton',
  'fractalSetButton',
];

/**
 * Highlights the active visualization button in the sidebar
 * @param {string|null} activeButtonId
 * @param {boolean} isRunning - Whether an animation loop is actively running
 */
export const setActiveNavButton = (activeButtonId, isRunning = false) => {
  VIZ_BUTTON_IDS.forEach((id) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    const isActive = id === activeButtonId;
    btn.classList?.toggle('is-active', isActive);
    btn.classList?.toggle('is-running', isActive && isRunning);
    btn.setAttribute?.('aria-pressed', String(isActive));
  });
};

/**
 * Shows or hides the canvas empty-state overlay
 * @param {boolean} visible
 */
export const setEmptyStateVisible = (visible) => {
  const overlay = document.getElementById('canvasEmptyState');
  overlay?.classList?.toggle('is-hidden', !visible);
};

/**
 * Updates the floating canvas HUD dimensions display
 * @param {{ width: number, height: number, dpr?: number }} dims
 */
export const updateCanvasHudDimensions = ({ width, height, dpr = 1 }) => {
  const dimsEl = document.getElementById('hudDimensions');
  if (!dimsEl) return;
  const dprSuffix = dpr > 1 ? ` @${dpr}x` : '';
  dimsEl.textContent = `${Math.round(width)} × ${Math.round(height)} px${dprSuffix}`;
};

/**
 * Updates the floating canvas HUD render mode label
 * @param {string} modeLabel
 */
export const updateCanvasHudMode = (modeLabel) => {
  const modeEl = document.getElementById('hudMode');
  if (modeEl) {
    modeEl.textContent = modeLabel;
  }
};

/**
 * Displays the parameter group relevant to the active visualization
 * @param {'vertices'|'interval'|'lorenz'|'torus'|'fractal'|'bezier'|'spirograph'|'fourier'|'fractalSet'} panelType
 * @param {string|null} titleSuffix - Optional active visualization name
 */
export const showParameterPanel = (panelType, titleSuffix = null) => {
  const panels = {
    vertices: document.getElementById('paramVertices'),
    interval: document.getElementById('paramInterval'),
    lorenz: document.getElementById('paramLorenz'),
    torus: document.getElementById('paramTorus'),
    fractal: document.getElementById('paramFractal'),
    bezier: document.getElementById('paramBezier'),
    spirograph: document.getElementById('paramSpirograph'),
    fourier: document.getElementById('paramFourier'),
    fractalSet: document.getElementById('paramFractalSet'),
  };

  Object.entries(panels).forEach(([key, el]) => {
    el?.classList?.toggle('is-hidden', key !== panelType);
  });

  const titleEl = document.getElementById('paramsTitle');
  if (titleEl) {
    titleEl.textContent = titleSuffix ? `Parameters · ${titleSuffix}` : 'Parameters';
  }

  const hintEl = document.getElementById('verticesHint');
  if (hintEl) {
    hintEl.textContent = titleSuffix
      ? 'Drag to redraw with a new vertex count'
      : 'Used by Draw Path & Connections';
  }
};

/**
 * Updates enabled/disabled state and Stop/Resume mode of the action buttons
 * @param {{ hasContent: boolean, canStopResume: boolean, isPaused?: boolean }} state
 */
export const updateActionButtons = ({ hasContent, canStopResume, isPaused = false }) => {
  const clearBtn = document.getElementById('clearCanvasButton');
  const stopBtn = document.getElementById('stopResumeButton');
  const stopLabel = document.getElementById('stopResumeLabel');
  const saveBtn = document.getElementById('buttonSave');

  if (clearBtn) clearBtn.disabled = !hasContent;
  if (saveBtn) saveBtn.disabled = !hasContent;

  if (stopBtn) {
    stopBtn.disabled = !canStopResume;
    const mode = isPaused ? 'resume' : 'stop';
    stopBtn.setAttribute?.('data-mode', mode);
    stopBtn.setAttribute?.('aria-label', isPaused ? 'Resume Animation' : 'Stop Animation');
  }
  if (stopLabel) {
    stopLabel.textContent = isPaused ? 'Resume' : 'Stop';
  }
};

/**
 * Wires up quick-start pills on the empty-state overlay
 */
export const initializeQuickStartPills = () => {
  const pills = document.querySelectorAll?.('[data-trigger-button]');
  if (!pills) return;
  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const targetId = pill.getAttribute('data-trigger-button');
      const targetBtn = targetId ? document.getElementById(targetId) : null;
      targetBtn?.click();
    });
  });
};

/**
 * Sets up the responsive mobile sidebar slide-over drawer
 * @returns {{ close: Function, open: Function }}
 */
export const initializeMobileDrawer = () => {
  const sidebar = document.getElementById('controlSidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  const openBtn = document.getElementById('mobileMenuBtn');
  const closeBtn = document.getElementById('mobileCloseBtn');

  const setOpen = (open, restoreFocus = false) => {
    const wasOpen = Boolean(sidebar?.classList?.contains('is-open'));
    sidebar?.classList?.toggle('is-open', open);
    backdrop?.classList?.toggle('is-open', open);
    openBtn?.setAttribute?.('aria-expanded', String(open));
    if (wasOpen && !open && restoreFocus) {
      openBtn?.focus?.();
    }
  };

  const open = () => setOpen(true);
  const close = (restoreFocus = false) => setOpen(false, restoreFocus);

  openBtn?.addEventListener?.('click', () => {
    const isCurrentlyOpen = Boolean(sidebar?.classList?.contains('is-open'));
    setOpen(!isCurrentlyOpen);
  });

  closeBtn?.addEventListener?.('click', () => close(true));
  backdrop?.addEventListener?.('click', () => close(false));

  document.addEventListener?.('keydown', (e) => {
    if (document.getElementById('shortcutsModal')?.classList?.contains('is-open')) {
      return;
    }
    if (e.key === 'Escape' && sidebar?.classList?.contains('is-open')) {
      close(true);
    }
  });

  return { open, close };
};
