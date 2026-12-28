import { jest } from '@jest/globals';
import { initializeKeyboardShortcuts } from '@/utils/shortcuts.js';

describe('Keyboard Shortcuts Controller', () => {
  let elements;
  let keydownHandler;
  let toggleTheme;
  let toggleLearnDrawer;

  const createMockElement = ({ disabled = false } = {}) => {
    const classes = new Set();
    const listeners = {};
    return {
      disabled,
      attrs: {},
      classList: {
        toggle: jest.fn((cls, force) => (force ? classes.add(cls) : classes.delete(cls))),
        contains: jest.fn((cls) => classes.has(cls)),
      },
      setAttribute: jest.fn(function (k, v) { this.attrs[k] = v; }),
      addEventListener: jest.fn((evt, fn) => { listeners[evt] = fn; }),
      removeEventListener: jest.fn(),
      click: jest.fn(),
      focus: jest.fn(),
      trigger: (evt, payload = {}) => listeners[evt]?.(payload),
    };
  };

  beforeEach(() => {
    keydownHandler = null;
    toggleTheme = jest.fn();
    toggleLearnDrawer = jest.fn();

    elements = {
      shortcutsModal: createMockElement(),
      shortcutsBtn: createMockElement(),
      shortcutsCloseBtn: createMockElement(),
      drawPathButton: createMockElement(),
      lorenzButton: createMockElement(),
      torusButton: createMockElement(),
      fractalTreeButton: createMockElement(),
      bezierButton: createMockElement(),
      spirographButton: createMockElement(),
      clearCanvasButton: createMockElement(),
      stopResumeButton: createMockElement(),
      buttonSave: createMockElement(),
    };

    jest.spyOn(document, 'getElementById').mockImplementation((id) => elements[id] || null);
    jest.spyOn(document, 'addEventListener').mockImplementation((evt, fn) => {
      if (evt === 'keydown') keydownHandler = fn;
    });
    jest.spyOn(document, 'removeEventListener').mockImplementation(() => {});
    Object.defineProperty(document, 'activeElement', {
      configurable: true,
      get: () => elements.shortcutsBtn,
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const press = (key, extra = {}) => {
    const event = {
      key,
      code: key === ' ' ? 'Space' : '',
      ctrlKey: false,
      metaKey: false,
      altKey: false,
      target: { tagName: 'BODY' },
      preventDefault: jest.fn(),
      ...extra,
    };
    keydownHandler(event);
    return event;
  };

  it('triggers visualization buttons 1-7 and global action shortcuts', () => {
    initializeKeyboardShortcuts({ toggleTheme, toggleLearnDrawer });

    press('1');
    expect(elements.drawPathButton.click).toHaveBeenCalledTimes(1);

    press('7');
    expect(elements.torusButton.click).toHaveBeenCalledTimes(1);

    press('8');
    expect(elements.fractalTreeButton.click).toHaveBeenCalledTimes(1);

    press('9');
    expect(elements.bezierButton.click).toHaveBeenCalledTimes(1);

    press('0');
    expect(elements.spirographButton.click).toHaveBeenCalledTimes(1);

    press(' ');
    expect(elements.stopResumeButton.click).toHaveBeenCalledTimes(1);

    press('c');
    expect(elements.clearCanvasButton.click).toHaveBeenCalledTimes(1);

    press('s');
    expect(elements.buttonSave.click).toHaveBeenCalledTimes(1);

    press('d');
    expect(toggleTheme).toHaveBeenCalledTimes(1);

    press('l');
    expect(toggleLearnDrawer).toHaveBeenCalledTimes(1);
  });

  it('opens and closes shortcuts modal via ? and Escape while managing focus', () => {
    const controller = initializeKeyboardShortcuts({ toggleTheme, toggleLearnDrawer });
    expect(controller.isModalOpen()).toBe(false);

    press('?');
    expect(controller.isModalOpen()).toBe(true);
    expect(elements.shortcutsModal.classList.contains('is-open')).toBe(true);
    expect(elements.shortcutsCloseBtn.focus).toHaveBeenCalled();

    // Shortcuts other than ? / Escape are ignored while modal is open
    press('1');
    expect(elements.drawPathButton.click).not.toHaveBeenCalled();

    press('Escape');
    expect(controller.isModalOpen()).toBe(false);
    expect(elements.shortcutsBtn.focus).toHaveBeenCalled();
  });

  it('ignores shortcuts when modifier keys are held, typing in text inputs, or buttons are disabled', () => {
    elements.clearCanvasButton.disabled = true;
    elements.stopResumeButton.disabled = true;
    initializeKeyboardShortcuts({ toggleTheme, toggleLearnDrawer });

    press('c', { ctrlKey: true });
    press('s', { metaKey: true });
    press('d', { target: { tagName: 'INPUT', type: 'text' } });
    press('c');
    press(' ');
    press(' ', { target: { tagName: 'BUTTON' } });

    expect(elements.clearCanvasButton.click).not.toHaveBeenCalled();
    expect(elements.stopResumeButton.click).not.toHaveBeenCalled();
    expect(elements.buttonSave.click).not.toHaveBeenCalled();
    expect(toggleTheme).not.toHaveBeenCalled();
  });
});
