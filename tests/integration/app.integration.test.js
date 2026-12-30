import fs from 'node:fs';
import path from 'node:path';
import { jest } from '@jest/globals';
import { clear, setupCanvas } from '@/app.js';

const INDEX_HTML = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
const BODY_HTML = INDEX_HTML.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1]
  .replace(/<script[\s\S]*?<\/script>/gi, '') || '';

const bootstrapAppDom = () => {
  document.documentElement.setAttribute('data-theme', 'dark');
  document.body.innerHTML = BODY_HTML;

  const divCanvas = document.getElementById('divCanvas');
  divCanvas.getBoundingClientRect = jest.fn(() => ({ left: 0, top: 0, width: 900, height: 600 }));

  document.dispatchEvent(new Event('DOMContentLoaded'));
  const canvas = document.getElementById('main-canvas');
  if (canvas) {
    canvas.getBoundingClientRect = jest.fn(() => ({ left: 0, top: 0, width: 900, height: 600 }));
  }
  return canvas;
};

describe('App & ButtonHandlers Integration', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    // Stop any running timers/rAF before leaving each test
    document.getElementById('clearCanvasButton')?.click();
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('initializes the full application on DOMContentLoaded with idle UI state', () => {
    const canvas = bootstrapAppDom();

    expect(canvas).not.toBeNull();
    expect(canvas.dataset.logicalWidth).toBe('900');
    expect(canvas.dataset.logicalHeight).toBe('600');
    expect(document.getElementById('hudDimensions').textContent).toBe('900 × 600 px');
    expect(document.getElementById('hudMode').textContent).toBe('Idle');
    expect(document.getElementById('statusText').textContent).toBe('Idle');
    expect(document.getElementById('clearCanvasButton').disabled).toBe(true);
    expect(document.getElementById('stopResumeButton').disabled).toBe(true);
    expect(document.getElementById('buttonSave').disabled).toBe(true);
  });

  it('exercises all 12 visualizations, context-aware sliders, Stop/Resume, Save PNG, and Clear', () => {
    bootstrapAppDom();

    // 1. Draw Path + live vertices slider redraw
    document.getElementById('drawPathButton').click();
    expect(document.getElementById('statusText').textContent).toBe('Draw Path · Static');
    expect(document.getElementById('stopResumeButton').disabled).toBe(true);
    expect(document.getElementById('clearCanvasButton').disabled).toBe(false);

    const verticesSlider = document.getElementById('myRange');
    verticesSlider.value = '15';
    verticesSlider.oninput();
    verticesSlider.dispatchEvent(new Event('input'));
    expect(document.getElementById('sliderValue').textContent).toBe('15');

    // 2. Connections
    document.getElementById('connectionsButton').click();
    expect(document.getElementById('statusText').textContent).toBe('Connections · Static');
    verticesSlider.value = '6';
    verticesSlider.oninput();
    verticesSlider.dispatchEvent(new Event('input'));

    // 3-5. Interval animations (Random Shapes, Stick Figures, Boxes) + interval slider
    const intervalSlider = document.getElementById('intervalRange');
    for (const [btnId, label] of [
      ['randomShapesButton', 'Random Shapes'],
      ['stickFiguresButton', 'Stick Figures'],
      ['boxesButton', 'Boxes'],
    ]) {
      document.getElementById(btnId).click();
      expect(document.getElementById('statusText').textContent).toBe(`${label} · Running`);
      expect(document.getElementById('paramInterval').classList.contains('is-hidden')).toBe(false);
      intervalSlider.value = '120';
      intervalSlider.dispatchEvent(new Event('input'));
      expect(document.getElementById('intervalValue').textContent).toBe('120 ms');
      jest.advanceTimersByTime(150);
    }

    // 6. Lorenz Attractor + speed slider
    document.getElementById('lorenzButton').click();
    expect(document.getElementById('paramLorenz').classList.contains('is-hidden')).toBe(false);
    const lorenzSlider = document.getElementById('lorenzSpeedRange');
    lorenzSlider.value = '30';
    lorenzSlider.dispatchEvent(new Event('input'));
    expect(document.getElementById('lorenzSpeedValue').textContent).toBe('30 pts');
    jest.advanceTimersByTime(80);

    // 7. 3D Torus + detail & speed sliders
    document.getElementById('torusButton').click();
    expect(document.getElementById('paramTorus').classList.contains('is-hidden')).toBe(false);
    const torusDetail = document.getElementById('torusDetailRange');
    torusDetail.value = '12';
    torusDetail.dispatchEvent(new Event('input'));
    expect(document.getElementById('torusDetailValue').textContent).toBe('12');
    const torusSpeed = document.getElementById('torusSpeedRange');
    torusSpeed.value = '2.0';
    torusSpeed.dispatchEvent(new Event('input'));
    expect(document.getElementById('torusSpeedValue').textContent).toBe('2.0x');

    // 8. Fractal Tree + depth, angle, sway sliders
    document.getElementById('fractalTreeButton').click();
    expect(document.getElementById('paramFractal').classList.contains('is-hidden')).toBe(false);
    const fDepth = document.getElementById('fractalDepthRange');
    fDepth.value = '6';
    fDepth.dispatchEvent(new Event('input'));
    const fAngle = document.getElementById('fractalAngleRange');
    fAngle.value = '35';
    fAngle.dispatchEvent(new Event('input'));
    const fSway = document.getElementById('fractalSwayRange');
    fSway.value = '1.2';
    fSway.dispatchEvent(new Event('input'));
    expect(document.getElementById('fractalDepthValue').textContent).toBe('6');
    expect(document.getElementById('fractalAngleValue').textContent).toBe('35°');
    expect(document.getElementById('fractalSwayValue').textContent).toBe('1.2x');

    // 9. Bézier Curves + Cubic/Quadratic toggle, t slider, speed slider, Reset Handles
    document.getElementById('bezierButton').click();
    jest.advanceTimersByTime(40);
    expect(document.getElementById('paramBezier').classList.contains('is-hidden')).toBe(false);
    document.getElementById('bezierQuadBtn').click();
    expect(document.getElementById('bezierQuadBtn').classList.contains('is-selected')).toBe(true);
    document.getElementById('bezierCubicBtn').click();
    const bT = document.getElementById('bezierTRange');
    bT.value = '0.40';
    bT.dispatchEvent(new Event('input'));
    expect(document.getElementById('bezierTValue').textContent).toBe('0.40');
    const bSpeed = document.getElementById('bezierSpeedRange');
    bSpeed.value = '1.4';
    bSpeed.dispatchEvent(new Event('input'));
    expect(document.getElementById('bezierSpeedValue').textContent).toBe('1.4x');
    document.getElementById('bezierResetBtn').click();

    // 10. Spirograph + R, r, d, speed sliders & Randomize Pattern
    document.getElementById('spirographButton').click();
    expect(document.getElementById('paramSpirograph').classList.contains('is-hidden')).toBe(false);
    const sOuter = document.getElementById('spiroOuterRange');
    sOuter.value = '180';
    sOuter.dispatchEvent(new Event('input'));
    const sInner = document.getElementById('spiroInnerRange');
    sInner.value = '60';
    sInner.dispatchEvent(new Event('input'));
    const sOffset = document.getElementById('spiroOffsetRange');
    sOffset.value = '95';
    sOffset.dispatchEvent(new Event('input'));
    const sSpeed = document.getElementById('spiroSpeedRange');
    sSpeed.value = '8';
    sSpeed.dispatchEvent(new Event('input'));
    expect(document.getElementById('spiroSpeedValue').textContent).toBe('8x');
    document.getElementById('spiroRandomBtn').click();
    expect(document.getElementById('statusText').textContent).toBe('Spirograph · Running');

    // 11. Fourier Epicycles + Square/Sawtooth/Triangle toggles, Harmonics & Speed sliders
    document.getElementById('fourierButton').click();
    expect(document.getElementById('paramFourier').classList.contains('is-hidden')).toBe(false);
    document.getElementById('fourierSawBtn').click();
    document.getElementById('fourierTriBtn').click();
    document.getElementById('fourierSquareBtn').click();
    const fourierHarmonics = document.getElementById('fourierHarmonicsRange');
    fourierHarmonics.value = '9';
    fourierHarmonics.dispatchEvent(new Event('input'));
    expect(document.getElementById('fourierHarmonicsValue').textContent).toBe('9');
    const fourierSpeed = document.getElementById('fourierSpeedRange');
    fourierSpeed.value = '1.6';
    fourierSpeed.dispatchEvent(new Event('input'));
    expect(document.getElementById('fourierSpeedValue').textContent).toBe('1.6x');

    // 12. Julia / Mandelbrot Fractals + type toggle, c_re/c_im/maxIter sliders, Preset, Reset View
    document.getElementById('fractalSetButton').click();
    expect(document.getElementById('paramFractalSet').classList.contains('is-hidden')).toBe(false);
    expect(document.getElementById('statusText').textContent).toBe('Julia Set · Running');

    document.getElementById('fractalMandelBtn').click();
    expect(document.getElementById('statusText').textContent).toBe('Mandelbrot · Static');
    expect(document.getElementById('juliaSlidersWrap').classList.contains('is-hidden')).toBe(true);

    document.getElementById('fractalJuliaBtn').click();
    expect(document.getElementById('juliaSlidersWrap').classList.contains('is-hidden')).toBe(false);

    const juliaRe = document.getElementById('juliaReRange');
    juliaRe.value = '-0.50';
    juliaRe.dispatchEvent(new Event('input'));
    expect(document.getElementById('juliaReValue').textContent).toBe('-0.50');

    const juliaIm = document.getElementById('juliaImRange');
    juliaIm.value = '0.45';
    juliaIm.dispatchEvent(new Event('input'));
    expect(document.getElementById('juliaImValue').textContent).toBe('0.45');

    const fractalIter = document.getElementById('fractalIterRange');
    fractalIter.value = '48';
    fractalIter.dispatchEvent(new Event('input'));
    expect(document.getElementById('fractalIterValue').textContent).toBe('48');

    document.getElementById('fractalPresetBtn').click();
    document.getElementById('fractalResetViewBtn').click();

    // Switch back to Fourier to test Stop -> Resume toggle on running animation
    document.getElementById('fourierButton').click();

    // Stop -> Resume toggle
    const stopBtn = document.getElementById('stopResumeButton');
    stopBtn.click();
    expect(document.getElementById('statusText').textContent).toBe('Fourier Epicycles · Paused');
    expect(stopBtn.getAttribute('data-mode')).toBe('resume');

    stopBtn.click();
    expect(document.getElementById('statusText').textContent).toBe('Fourier Epicycles · Running');
    expect(stopBtn.getAttribute('data-mode')).toBe('stop');

    // Save PNG
    const anchorClickSpy = jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    document.getElementById('buttonSave').click();
    expect(anchorClickSpy).toHaveBeenCalledTimes(1);

    // Clear resets back to Idle
    document.getElementById('clearCanvasButton').click();
    expect(document.getElementById('statusText').textContent).toBe('Idle');
    expect(document.getElementById('canvasEmptyState').classList.contains('is-hidden')).toBe(false);
    expect(document.getElementById('learnTitle').textContent).toContain('Getting Started');
  });

  it('handles exported app helpers (clear & setupCanvas) and error paths safely', () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    // Missing canvas -> returns [null, null] and clear catches gracefully
    expect(setupCanvas()).toEqual([null, null]);
    expect(() => clear()).not.toThrow();

    // Present canvas with null context -> returns [null, null]
    bootstrapAppDom();
    clear(false);
    expect(globalThis.mockContext.clearRect).toHaveBeenCalled();

    HTMLCanvasElement.prototype.getContext = jest.fn(() => null);
    expect(setupCanvas()).toEqual([null, null]);
    expect(errorSpy).toHaveBeenCalled();
  });
});
