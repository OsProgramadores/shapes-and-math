import { jest } from '@jest/globals';
import { DEFAULT_DOTS_QUANTITY } from '@/config/constants.js';
import {
  initializeSlider,
  getQuantityOfDotsSelectedByUser,
  updateStatusBadge,
  setActiveNavButton,
  setEmptyStateVisible,
  updateCanvasHudDimensions,
  updateCanvasHudMode,
  showParameterPanel,
  updateActionButtons,
  initializeQuickStartPills,
  initializeMobileDrawer,
} from '@/utils/ui.js';

describe('UI Utilities (ui.js)', () => {
  describe('Slider & Quantity Helpers', () => {
    it('initializes slider output and updates live on input', () => {
      document.body.innerHTML = `
        <input type="range" id="myRange" value="42" />
        <span id="sliderValue">0</span>
      `;
      const api = initializeSlider();
      expect(document.getElementById('sliderValue').textContent).toBe('42');
      expect(api.value()).toBe(42);
      expect(getQuantityOfDotsSelectedByUser()).toBe(42);

      const slider = document.getElementById('myRange');
      slider.value = '77';
      slider.oninput();
      expect(document.getElementById('sliderValue').textContent).toBe('77');
      expect(api.value()).toBe(77);
    });

    it('falls back to DEFAULT_DOTS_QUANTITY when slider elements are missing', () => {
      const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
      expect(initializeSlider()).toEqual({ value: DEFAULT_DOTS_QUANTITY });
      expect(getQuantityOfDotsSelectedByUser()).toBe(DEFAULT_DOTS_QUANTITY);
      expect(warnSpy).toHaveBeenCalled();
      warnSpy.mockRestore();
    });
  });

  describe('Header Status, Navigation, Empty State & HUD', () => {
    it('updates status badge, active nav buttons, empty state, and HUD metrics', () => {
      document.body.innerHTML = `
        <div id="statusBadge" data-status="idle"><span id="statusText">Idle</span></div>
        <button id="drawPathButton"></button>
        <button id="fourierButton"></button>
        <div id="canvasEmptyState"></div>
        <span id="hudDimensions"></span>
        <span id="hudMode"></span>
      `;

      updateStatusBadge('running', 'Fourier Epicycles · Running');
      expect(document.getElementById('statusBadge').getAttribute('data-status')).toBe('running');
      expect(document.getElementById('statusText').textContent).toBe('Fourier Epicycles · Running');

      setActiveNavButton('fourierButton', true);
      expect(document.getElementById('fourierButton').classList.contains('is-active')).toBe(true);
      expect(document.getElementById('fourierButton').classList.contains('is-running')).toBe(true);
      expect(document.getElementById('fourierButton').getAttribute('aria-pressed')).toBe('true');
      expect(document.getElementById('drawPathButton').classList.contains('is-active')).toBe(false);

      setEmptyStateVisible(false);
      expect(document.getElementById('canvasEmptyState').classList.contains('is-hidden')).toBe(true);
      setEmptyStateVisible(true);
      expect(document.getElementById('canvasEmptyState').classList.contains('is-hidden')).toBe(false);

      updateCanvasHudDimensions({ width: 800, height: 600, dpr: 1 });
      expect(document.getElementById('hudDimensions').textContent).toBe('800 × 600 px');
      updateCanvasHudDimensions({ width: 800, height: 600, dpr: 2 });
      expect(document.getElementById('hudDimensions').textContent).toBe('800 × 600 px @2x');

      updateCanvasHudMode('requestAnimationFrame');
      expect(document.getElementById('hudMode').textContent).toBe('requestAnimationFrame');
    });
  });

  describe('Parameter Panels, Action Buttons & Quick-Start Pills', () => {
    it('shows only the matching parameter panel and updates header & hint text', () => {
      document.body.innerHTML = `
        <span id="paramsTitle"></span>
        <div id="paramVertices"></div>
        <div id="paramInterval" class="is-hidden"></div>
        <div id="paramLorenz" class="is-hidden"></div>
        <div id="paramTorus" class="is-hidden"></div>
        <div id="paramFractal" class="is-hidden"></div>
        <div id="paramBezier" class="is-hidden"></div>
        <div id="paramSpirograph" class="is-hidden"></div>
        <div id="paramFourier" class="is-hidden"></div>
        <p id="verticesHint"></p>
      `;

      showParameterPanel('fourier', 'Fourier Epicycles');
      expect(document.getElementById('paramFourier').classList.contains('is-hidden')).toBe(false);
      expect(document.getElementById('paramVertices').classList.contains('is-hidden')).toBe(true);
      expect(document.getElementById('paramsTitle').textContent).toBe('Parameters · Fourier Epicycles');

      showParameterPanel('vertices', null);
      expect(document.getElementById('paramVertices').classList.contains('is-hidden')).toBe(false);
      expect(document.getElementById('paramsTitle').textContent).toBe('Parameters');
      expect(document.getElementById('verticesHint').textContent).toContain('Draw Path');
    });

    it('manages enabled/disabled and stop/resume modes on action buttons', () => {
      document.body.innerHTML = `
        <button id="clearCanvasButton"></button>
        <button id="stopResumeButton"><span id="stopResumeLabel">Stop</span></button>
        <button id="buttonSave"></button>
      `;

      updateActionButtons({ hasContent: false, canStopResume: false, isPaused: false });
      expect(document.getElementById('clearCanvasButton').disabled).toBe(true);
      expect(document.getElementById('stopResumeButton').disabled).toBe(true);
      expect(document.getElementById('buttonSave').disabled).toBe(true);

      updateActionButtons({ hasContent: true, canStopResume: true, isPaused: true });
      expect(document.getElementById('clearCanvasButton').disabled).toBe(false);
      expect(document.getElementById('stopResumeButton').disabled).toBe(false);
      expect(document.getElementById('stopResumeButton').getAttribute('data-mode')).toBe('resume');
      expect(document.getElementById('stopResumeLabel').textContent).toBe('Resume');
      expect(document.getElementById('buttonSave').disabled).toBe(false);
    });

    it('wires quick-start pills to trigger their target visualization buttons', () => {
      document.body.innerHTML = `
        <button id="fractalTreeButton"></button>
        <button class="quick-pill" data-trigger-button="fractalTreeButton">Try Fractal</button>
      `;
      const targetClick = jest.fn();
      document.getElementById('fractalTreeButton').addEventListener('click', targetClick);

      initializeQuickStartPills();
      document.querySelector('.quick-pill').click();
      expect(targetClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('Mobile Sidebar Drawer', () => {
    it('opens, closes via button/backdrop/Escape, and respects open shortcutsModal', () => {
      document.body.innerHTML = `
        <button id="mobileMenuBtn" aria-expanded="false"></button>
        <div id="sidebarBackdrop"></div>
        <aside id="controlSidebar"><button id="mobileCloseBtn"></button></aside>
        <div id="shortcutsModal"></div>
      `;

      const drawer = initializeMobileDrawer();
      const sidebar = document.getElementById('controlSidebar');
      const openBtn = document.getElementById('mobileMenuBtn');
      const focusSpy = jest.spyOn(openBtn, 'focus');

      openBtn.click();
      expect(sidebar.classList.contains('is-open')).toBe(true);
      expect(openBtn.getAttribute('aria-expanded')).toBe('true');

      // Escape is ignored if shortcutsModal is open on top
      document.getElementById('shortcutsModal').classList.add('is-open');
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      expect(sidebar.classList.contains('is-open')).toBe(true);

      // Once modal closes, Escape closes sidebar and restores focus
      document.getElementById('shortcutsModal').classList.remove('is-open');
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      expect(sidebar.classList.contains('is-open')).toBe(false);
      expect(focusSpy).toHaveBeenCalled();

      // Open via API, close via backdrop & closeBtn
      drawer.open();
      expect(sidebar.classList.contains('is-open')).toBe(true);
      document.getElementById('sidebarBackdrop').click();
      expect(sidebar.classList.contains('is-open')).toBe(false);

      drawer.open();
      document.getElementById('mobileCloseBtn').click();
      expect(sidebar.classList.contains('is-open')).toBe(false);
    });
  });
});
