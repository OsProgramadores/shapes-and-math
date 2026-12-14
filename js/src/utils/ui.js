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
 * @param {'idle'|'running'|'static'} status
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

/**
 * Highlights the active visualization button in the sidebar
 * @param {string|null} activeButtonId
 */
export const setActiveNavButton = (activeButtonId) => {
  for (let i = 1; i <= 7; i++) {
    const id = `button${i}`;
    const btn = document.getElementById(id);
    if (!btn) continue;
    const isActive = id === activeButtonId;
    btn.classList?.toggle('is-active', isActive);
    btn.setAttribute?.('aria-pressed', String(isActive));
  }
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

  const setOpen = (open) => {
    sidebar?.classList?.toggle('is-open', open);
    backdrop?.classList?.toggle('is-open', open);
    openBtn?.setAttribute?.('aria-expanded', String(open));
  };

  const open = () => setOpen(true);
  const close = () => setOpen(false);

  openBtn?.addEventListener?.('click', () => {
    const isCurrentlyOpen = Boolean(sidebar?.classList?.contains('is-open'));
    setOpen(!isCurrentlyOpen);
  });

  closeBtn?.addEventListener?.('click', close);
  backdrop?.addEventListener?.('click', close);

  document.addEventListener?.('keydown', (e) => {
    if (e.key === 'Escape' && sidebar?.classList?.contains('is-open')) {
      close();
    }
  });

  return { open, close };
};
