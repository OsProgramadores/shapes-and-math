import { jest } from '@jest/globals';
import { LEARN_CONTENT, getLearnContent } from '@/config/learnContent.js';
import {
  highlightJavaScript,
  updateLearnDrawerContent,
  initializeLearnDrawer,
} from '@/utils/learnDrawer.js';

describe('Learn Content & Canvas Explorer Drawer', () => {
  describe('getLearnContent', () => {
    const vizKeys = [
      'drawPath',
      'drawConnection',
      'drawRand',
      'drawStick',
      'drawBoxes',
      'drawLorenz',
      'torusDraw',
      'drawFractalTree',
      'drawBezierCurve',
      'drawSpirograph',
      'drawFourier',
      'drawFractalSet',
    ];

    it('provides complete educational metadata for all 12 visualizations', () => {
      vizKeys.forEach((key) => {
        const entry = getLearnContent(key);
        expect(entry.title).toBeTruthy();
        expect(entry.category).toBeTruthy();
        expect(entry.summary.length).toBeGreaterThan(20);
        expect(entry.concepts.length).toBeGreaterThanOrEqual(3);
        expect(entry.apis.length).toBeGreaterThanOrEqual(4);
        entry.apis.forEach((api) => {
          expect(api.url).toMatch(/^https:\/\/developer\.mozilla\.org\//);
        });
        expect(entry.snippet.length).toBeGreaterThan(20);
        expect(entry.githubUrl).toMatch(/^https:\/\/github\.com\/OsProgramadores\/shapes-and-math\/blob\/master\/js\/src\//);
      });
    });

    it('falls back to idle Canvas 101 content when key is null or unknown', () => {
      expect(getLearnContent(null).title).toBe(LEARN_CONTENT.idle.title);
      expect(getLearnContent('unknownViz').title).toBe(LEARN_CONTENT.idle.title);
    });
  });

  describe('highlightJavaScript', () => {
    it('wraps comments, strings, keywords, methods, and numbers in token spans', () => {
      const html = highlightJavaScript(`// draw line\nconst x = 42;\nctx.strokeStyle = '#fff';\nctx.stroke();`);
      expect(html).toContain('<span class="tok-comment">// draw line</span>');
      expect(html).toContain('<span class="tok-keyword">const</span>');
      expect(html).toContain('<span class="tok-number">42</span>');
      expect(html).toContain('<span class="tok-string">&#39;#fff&#39;</span>');
      expect(html).toContain('<span class="tok-method">.stroke</span>');
    });

    it('safely escapes HTML tags to prevent XSS', () => {
      const html = highlightJavaScript('const s = "<img src=x onerror=alert(1)>";');
      expect(html).not.toContain('<img');
      expect(html).toContain('&lt;img');
    });
  });

  describe('initializeLearnDrawer & updateLearnDrawerContent', () => {
    let elements;
    let docKeydownHandler;

    const createMockEl = () => {
      const classes = new Set();
      const listeners = {};
      const children = [];
      return {
        textContent: '',
        innerHTML: '',
        href: '',
        attrs: {},
        children,
        classList: {
          toggle: jest.fn((cls, force) => {
            if (force === undefined) {
              classes.has(cls) ? classes.delete(cls) : classes.add(cls);
            } else if (force) {
              classes.add(cls);
            } else {
              classes.delete(cls);
            }
          }),
          add: jest.fn((cls) => classes.add(cls)),
          remove: jest.fn((cls) => classes.delete(cls)),
          contains: jest.fn((cls) => classes.has(cls)),
        },
        setAttribute: jest.fn(function (k, v) { this.attrs[k] = v; }),
        addEventListener: jest.fn((evt, fn) => { listeners[evt] = fn; }),
        appendChild: jest.fn((child) => children.push(child)),
        focus: jest.fn(),
        trigger: (evt, payload = {}) => listeners[evt]?.(payload),
      };
    };

    beforeEach(() => {
      docKeydownHandler = null;
      elements = {
        learnDrawer: createMockEl(),
        learnBackdrop: createMockEl(),
        learnToggleBtn: createMockEl(),
        learnCloseBtn: createMockEl(),
        learnCopyBtn: createMockEl(),
        learnCopyLabel: createMockEl(),
        learnCategory: createMockEl(),
        learnTitle: createMockEl(),
        learnSummary: createMockEl(),
        learnConcepts: createMockEl(),
        learnApis: createMockEl(),
        learnCode: createMockEl(),
        learnSourceLink: createMockEl(),
        learnSourcePath: createMockEl(),
      };

      global.document.getElementById = jest.fn((id) => elements[id] || null);
      global.document.createElement = jest.fn(() => createMockEl());
      global.document.addEventListener = jest.fn((evt, fn) => {
        if (evt === 'keydown') docKeydownHandler = fn;
      });
    });

    it('initializes with idle content, toggles open/closed, and closes on Escape', () => {
      const drawer = initializeLearnDrawer();
      expect(elements.learnTitle.textContent).toBe(LEARN_CONTENT.idle.title);
      expect(drawer.isOpen()).toBe(false);

      elements.learnToggleBtn.trigger('click');
      expect(drawer.isOpen()).toBe(true);
      expect(elements.learnDrawer.classList.contains('is-open')).toBe(true);
      expect(elements.learnToggleBtn.attrs['aria-expanded']).toBe('true');

      updateLearnDrawerContent('torusDraw');
      expect(elements.learnTitle.textContent).toBe('3D Torus');
      expect(elements.learnApis.children.length).toBeGreaterThanOrEqual(4);
      expect(elements.learnSourcePath.textContent).toBe('js/src/visualizations/torus.js');

      docKeydownHandler({ key: 'Escape' });
      expect(drawer.isOpen()).toBe(false);
      expect(elements.learnToggleBtn.focus).toHaveBeenCalled();
    });
  });
});
