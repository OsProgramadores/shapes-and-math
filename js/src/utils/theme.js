/**
 * Theme management utility (defaults to dark studio theme, with light toggle)
 */

const THEME_STORAGE_KEY = 'shapes-and-math-theme';
const VALID_THEMES = ['dark', 'light'];

const THEME_PALETTES = {
  dark: {
    ink: '#e2e8f0',
    lorenz: '#c084fc',
    torus: '#38bdf8',
  },
  light: {
    ink: '#1e293b',
    lorenz: '#7e22ce',
    torus: '#3730a3',
  },
};

let currentTheme = 'dark';

/**
 * Safely reads a saved theme preference from localStorage
 * @returns {'dark'|'light'|null}
 */
const readStoredTheme = () => {
  try {
    if (typeof localStorage === 'undefined') return null;
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return VALID_THEMES.includes(saved) ? saved : null;
  } catch {
    return null;
  }
};

/**
 * Safely persists the theme preference to localStorage
 * @param {'dark'|'light'} theme
 */
const saveStoredTheme = (theme) => {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    }
  } catch {
    // Ignore storage errors (e.g., private browsing restrictions)
  }
};

/**
 * Returns the currently active theme
 * @returns {'dark'|'light'}
 */
export const getTheme = () => {
  const attr = document?.documentElement?.getAttribute?.('data-theme');
  if (VALID_THEMES.includes(attr)) {
    return attr;
  }
  return currentTheme;
};

/**
 * Returns theme-appropriate canvas colors so drawings remain crisp in dark and light modes
 * @returns {{ ink: string, lorenz: string, torus: string }}
 */
export const getCanvasPalette = () => {
  const theme = getTheme();
  return THEME_PALETTES[theme] || THEME_PALETTES.dark;
};

/**
 * Returns the primary stroke/ink color for the current theme
 * @returns {string}
 */
export const getCanvasInkColor = () => getCanvasPalette().ink;

/**
 * Applies a theme to the document and updates the toggle button state
 * @param {'dark'|'light'} theme
 * @param {boolean} persist - Whether to save to localStorage
 */
export const applyTheme = (theme, persist = true) => {
  const nextTheme = VALID_THEMES.includes(theme) ? theme : 'dark';
  currentTheme = nextTheme;

  if (document?.documentElement?.setAttribute) {
    document.documentElement.setAttribute('data-theme', nextTheme);
  }

  if (persist) {
    saveStoredTheme(nextTheme);
  }

  const toggleBtn = document?.getElementById?.('themeToggle');
  if (toggleBtn) {
    const isDark = nextTheme === 'dark';
    const label = isDark ? 'Switch to light theme' : 'Switch to dark theme';
    toggleBtn.setAttribute?.('aria-label', label);
    toggleBtn.setAttribute?.('title', label);
    toggleBtn.setAttribute?.('aria-pressed', String(!isDark));
  }
};

/**
 * Toggles between dark and light themes
 * @returns {'dark'|'light'} The newly active theme
 */
export const toggleTheme = () => {
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  applyTheme(next, true);
  return next;
};

/**
 * Initializes the theme on page load and wires up the theme toggle button
 */
export const initializeTheme = () => {
  const saved = readStoredTheme();
  applyTheme(saved || 'dark', false);

  const toggleBtn = document?.getElementById?.('themeToggle');
  if (toggleBtn && typeof toggleBtn.addEventListener === 'function') {
    toggleBtn.addEventListener('click', () => {
      toggleTheme();
    });
  }
};
