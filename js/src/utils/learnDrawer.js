/**
 * Educational "Canvas Explorer" Learn/Code drawer controller
 */

import { getLearnContent } from '../config/learnContent.js';

let currentSnippet = '';
let copyFeedbackTimeout = null;

const escapeHtml = (str) =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/**
 * Single-pass, XSS-safe JavaScript syntax highlighter
 * @param {string} code
 * @returns {string} HTML string with token spans
 */
export const highlightJavaScript = (code) => {
  const tokenRegex =
    /(\/\/[^\n]*)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")|\b(const|let|var|for|if|else|return|new|this|true|false|null)\b|(\.[A-Za-z_]\w*(?=\s*\()|\b(?:requestAnimationFrame|setInterval|Math)\b)|\b(\d+(?:\.\d+)?)\b/g;

  let result = '';
  let lastIndex = 0;
  let match;

  while ((match = tokenRegex.exec(code)) !== null) {
    if (match.index > lastIndex) {
      result += escapeHtml(code.slice(lastIndex, match.index));
    }

    const [full, comment, str, keyword, method, num] = match;
    const safe = escapeHtml(full);

    if (comment) {
      result += `<span class="tok-comment">${safe}</span>`;
    } else if (str) {
      result += `<span class="tok-string">${safe}</span>`;
    } else if (keyword) {
      result += `<span class="tok-keyword">${safe}</span>`;
    } else if (method) {
      result += `<span class="tok-method">${safe}</span>`;
    } else if (num) {
      result += `<span class="tok-number">${safe}</span>`;
    } else {
      result += safe;
    }

    lastIndex = match.index + full.length;
  }

  if (lastIndex < code.length) {
    result += escapeHtml(code.slice(lastIndex));
  }

  return result;
};

/**
 * Copies text to clipboard with fallback for non-secure contexts
 * @param {string} text
 * @returns {Promise<boolean>}
 */
const copyToClipboard = async (text) => {
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand?.('copy') ?? false;
    textarea.remove?.();
    return ok;
  } catch {
    return false;
  }
};

/**
 * Populates the Learn drawer with educational content for a visualization key
 * @param {string|null} vizKey
 */
export const updateLearnDrawerContent = (vizKey) => {
  const content = getLearnContent(vizKey);
  currentSnippet = content.snippet;

  const categoryEl = document.getElementById('learnCategory');
  const titleEl = document.getElementById('learnTitle');
  const summaryEl = document.getElementById('learnSummary');
  const conceptsEl = document.getElementById('learnConcepts');
  const apisEl = document.getElementById('learnApis');
  const codeEl = document.getElementById('learnCode');
  const sourceLinkEl = document.getElementById('learnSourceLink');
  const sourcePathEl = document.getElementById('learnSourcePath');

  if (categoryEl) categoryEl.textContent = content.category;
  if (titleEl) titleEl.textContent = content.title;
  if (summaryEl) summaryEl.textContent = content.summary;

  if (conceptsEl && typeof document.createElement === 'function') {
    conceptsEl.innerHTML = '';
    content.concepts.forEach((point) => {
      const li = document.createElement('li');
      li.textContent = point;
      conceptsEl.appendChild(li);
    });
  }

  if (apisEl && typeof document.createElement === 'function') {
    apisEl.innerHTML = '';
    content.apis.forEach((api) => {
      const link = document.createElement('a');
      link.className = 'api-badge';
      link.href = api.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = api.name;
      link.setAttribute?.('title', `Open MDN documentation for ${api.name}`);
      apisEl.appendChild(link);
    });
  }

  if (codeEl) {
    codeEl.innerHTML = highlightJavaScript(content.snippet);
  }

  if (sourceLinkEl) {
    sourceLinkEl.href = content.githubUrl;
  }
  if (sourcePathEl) {
    sourcePathEl.textContent = content.sourcePath;
  }
};

/**
 * Initializes the collapsible Learn / Code drawer and copy interactions
 * @returns {{ open: Function, close: Function, toggle: Function, isOpen: Function }}
 */
export const initializeLearnDrawer = () => {
  const drawer = document.getElementById('learnDrawer');
  const backdrop = document.getElementById('learnBackdrop');
  const toggleBtn = document.getElementById('learnToggleBtn');
  const closeBtn = document.getElementById('learnCloseBtn');
  const copyBtn = document.getElementById('learnCopyBtn');
  const copyLabel = document.getElementById('learnCopyLabel');

  let openState = false;

  const setOpen = (nextOpen, restoreFocus = false) => {
    const prevOpen = openState;
    openState = Boolean(nextOpen);
    drawer?.classList?.toggle('is-open', openState);
    backdrop?.classList?.toggle('is-open', openState);
    drawer?.setAttribute?.('aria-hidden', String(!openState));
    toggleBtn?.classList?.toggle('is-active', openState);
    toggleBtn?.setAttribute?.('aria-expanded', String(openState));

    if (prevOpen && !openState && restoreFocus) {
      toggleBtn?.focus?.();
    }
  };

  const open = () => setOpen(true);
  const close = (restoreFocus = false) => setOpen(false, restoreFocus);
  const toggle = () => setOpen(!openState);
  const isOpen = () => openState;

  // Populate initial idle Canvas 101 content
  updateLearnDrawerContent(null);

  toggleBtn?.addEventListener?.('click', toggle);
  closeBtn?.addEventListener?.('click', () => close(true));
  backdrop?.addEventListener?.('click', () => close(false));

  document.addEventListener?.('keydown', (e) => {
    if (document.getElementById('shortcutsModal')?.classList?.contains('is-open')) {
      return;
    }
    if (e.key === 'Escape' && openState) {
      close(true);
    }
  });

  copyBtn?.addEventListener?.('click', async () => {
    if (!currentSnippet) return;
    const copied = await copyToClipboard(currentSnippet);
    if (copied && copyLabel) {
      copyLabel.textContent = 'Copied!';
      copyBtn.classList?.add('is-copied');
      clearTimeout(copyFeedbackTimeout);
      copyFeedbackTimeout = setTimeout(() => {
        copyLabel.textContent = 'Copy';
        copyBtn.classList?.remove('is-copied');
      }, 1800);
    }
  });

  return { open, close, toggle, isOpen };
};
