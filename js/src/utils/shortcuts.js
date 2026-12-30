/**
 * Keyboard shortcuts & accessible shortcut cheat-sheet modal controller
 */

const TEXT_INPUT_TYPES = new Set([
  'text',
  'search',
  'email',
  'url',
  'password',
  'tel',
  'number',
]);

/**
 * Returns true if the keyboard event target is a text-entry control
 * @param {EventTarget|null} target
 * @returns {boolean}
 */
const isTypingTarget = (target) => {
  if (!target || typeof target !== 'object') return false;
  if (target.isContentEditable) return true;
  const tag = (target.tagName || '').toUpperCase();
  if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (tag === 'INPUT') {
    const type = (target.type || 'text').toLowerCase();
    return TEXT_INPUT_TYPES.has(type);
  }
  return false;
};

/**
 * Returns true if the target natively activates on Space (buttons, links)
 * @param {EventTarget|null} target
 * @returns {boolean}
 */
const isNativeInteractiveTarget = (target) => {
  if (!target || typeof target !== 'object') return false;
  const tag = (target.tagName || '').toUpperCase();
  return tag === 'BUTTON' || tag === 'A';
};

/**
 * Initializes the keyboard shortcuts modal and global shortcut bindings
 * @param {{ toggleTheme?: Function, toggleLearnDrawer?: Function }} callbacks
 * @returns {{ openModal: Function, closeModal: Function, toggleModal: Function, isModalOpen: Function, destroy: Function }}
 */
export const initializeKeyboardShortcuts = ({
  toggleTheme = () => {},
  toggleLearnDrawer = () => {},
} = {}) => {
  const modal = document.getElementById('shortcutsModal');
  const openBtn = document.getElementById('shortcutsBtn');
  const closeBtn = document.getElementById('shortcutsCloseBtn');

  let modalOpen = false;
  let lastFocusedElement = null;

  const setModalOpen = (nextOpen) => {
    const willOpen = Boolean(nextOpen);
    if (willOpen === modalOpen) return;
    modalOpen = willOpen;

    modal?.classList?.toggle('is-open', modalOpen);
    modal?.setAttribute?.('aria-hidden', String(!modalOpen));
    openBtn?.setAttribute?.('aria-expanded', String(modalOpen));

    if (modalOpen) {
      lastFocusedElement = document.activeElement || openBtn;
      closeBtn?.focus?.();
    } else if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
      lastFocusedElement = null;
    }
  };

  const openModal = () => setModalOpen(true);
  const closeModal = () => setModalOpen(false);
  const toggleModal = () => setModalOpen(!modalOpen);
  const isModalOpen = () => modalOpen;

  const clickIfEnabled = (id) => {
    const el = document.getElementById(id);
    if (el && !el.disabled && typeof el.click === 'function') {
      el.click();
    }
  };

  const handleKeyDown = (e) => {
    if (!e || e.ctrlKey || e.metaKey || e.altKey) return;
    if (isTypingTarget(e.target)) return;

    const key = e.key || '';

    if (key === 'Escape' && modalOpen) {
      e.preventDefault?.();
      closeModal();
      return;
    }

    if (key === '?') {
      e.preventDefault?.();
      toggleModal();
      return;
    }

    // Ignore other shortcuts while modal is open
    if (modalOpen) return;

    const SHORTCUT_VIZ_MAP = {
      1: 'drawPathButton',
      2: 'connectionsButton',
      3: 'randomShapesButton',
      4: 'stickFiguresButton',
      5: 'boxesButton',
      6: 'lorenzButton',
      7: 'torusButton',
      8: 'fractalTreeButton',
      9: 'bezierButton',
      0: 'spirographButton',
    };

    if (SHORTCUT_VIZ_MAP[key]) {
      e.preventDefault?.();
      clickIfEnabled(SHORTCUT_VIZ_MAP[key]);
      return;
    }

    if (key === ' ' || e.code === 'Space') {
      if (isNativeInteractiveTarget(e.target)) return;
      const stopBtn = document.getElementById('stopResumeButton');
      if (stopBtn && !stopBtn.disabled) {
        e.preventDefault?.();
        stopBtn.click();
      }
      return;
    }

    const lower = key.toLowerCase();
    if (lower === 'c') {
      e.preventDefault?.();
      clickIfEnabled('clearCanvasButton');
    } else if (lower === 'd') {
      e.preventDefault?.();
      toggleTheme();
    } else if (lower === 'l') {
      e.preventDefault?.();
      toggleLearnDrawer();
    } else if (lower === 's') {
      e.preventDefault?.();
      clickIfEnabled('buttonSave');
    }
  };

  const handleBackdropClick = (e) => {
    if (e.target === modal) {
      closeModal();
    }
  };

  openBtn?.addEventListener?.('click', toggleModal);
  closeBtn?.addEventListener?.('click', closeModal);
  modal?.addEventListener?.('click', handleBackdropClick);
  document.addEventListener?.('keydown', handleKeyDown);

  const destroy = () => {
    openBtn?.removeEventListener?.('click', toggleModal);
    closeBtn?.removeEventListener?.('click', closeModal);
    modal?.removeEventListener?.('click', handleBackdropClick);
    document.removeEventListener?.('keydown', handleKeyDown);
  };

  return { openModal, closeModal, toggleModal, isModalOpen, destroy };
};
