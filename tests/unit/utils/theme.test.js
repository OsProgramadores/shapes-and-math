import { jest } from '@jest/globals';
import {
  applyTheme,
  getTheme,
  toggleTheme,
  getCanvasPalette,
  getCanvasInkColor,
  initializeTheme,
} from '@/utils/theme.js';

describe('Theme Utility', () => {
  let toggleBtn;
  let clickHandler;

  beforeEach(() => {
    clickHandler = null;
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');

    toggleBtn = {
      attrs: {},
      setAttribute: jest.fn((k, v) => { toggleBtn.attrs[k] = v; }),
      addEventListener: jest.fn((evt, fn) => {
        if (evt === 'click') clickHandler = fn;
      }),
    };

    jest.spyOn(document, 'getElementById').mockImplementation((id) => (id === 'themeToggle' ? toggleBtn : null));
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('defaults to dark theme and exposes high-contrast dark palette', () => {
    initializeTheme();
    expect(getTheme()).toBe('dark');
    expect(getCanvasInkColor()).toBe('#e2e8f0');
    expect(getCanvasPalette()).toEqual({
      ink: '#e2e8f0',
      lorenz: '#c084fc',
      torus: '#38bdf8',
    });
  });

  it('toggles between dark and light themes and persists to localStorage', () => {
    initializeTheme();

    const first = toggleTheme();
    expect(first).toBe('light');
    expect(getTheme()).toBe('light');
    expect(localStorage.getItem('shapes-and-math-theme')).toBe('light');
    expect(getCanvasInkColor()).toBe('#1e293b');
    expect(toggleBtn.attrs['aria-pressed']).toBe('true');

    const second = toggleTheme();
    expect(second).toBe('dark');
    expect(getTheme()).toBe('dark');
    expect(localStorage.getItem('shapes-and-math-theme')).toBe('dark');
    expect(toggleBtn.attrs['aria-pressed']).toBe('false');
  });

  it('restores a saved light theme on initializeTheme and wires click toggle', () => {
    localStorage.setItem('shapes-and-math-theme', 'light');
    initializeTheme();
    expect(getTheme()).toBe('light');
    expect(typeof clickHandler).toBe('function');

    clickHandler();
    expect(getTheme()).toBe('dark');
  });

  it('falls back to dark when given an invalid theme value', () => {
    applyTheme('neon-invalid', false);
    expect(getTheme()).toBe('dark');
  });
});
