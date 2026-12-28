import fs from 'node:fs';
import path from 'node:path';
import { jest } from '@jest/globals';
import '@/app.js';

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

// Regression test for issue #13:
// "Ao apertar botão de STOP e clicar novamente em cima do botão escolhido,
//  as formas não começam a aparecer"
// Exact reported sequence: Boxes -> STOP -> Draw Path -> Boxes again.
// After the last click the boxes must be drawn again.
describe('Issue #13 regression — STOP, switch away, switch back', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    document.getElementById('button8')?.click();
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('Boxes draws again after STOP -> Draw Path -> Boxes', () => {
    bootstrapAppDom();
    const ctx = globalThis.mockContext;

    // 1. Click Boxes and let the animation run
    document.getElementById('button5').click();
    expect(document.getElementById('statusText').textContent).toBe('Boxes · Running');
    jest.advanceTimersByTime(1000);
    const strokesWhileRunning = ctx.stroke.mock.calls.length;
    expect(strokesWhileRunning).toBeGreaterThan(0);

    // 2. Click STOP and confirm nothing else is drawn
    document.getElementById('button9').click();
    expect(document.getElementById('statusText').textContent).toBe('Boxes · Paused');
    jest.advanceTimersByTime(1000);
    const strokesAfterStop = ctx.stroke.mock.calls.length;
    expect(strokesAfterStop).toBe(strokesWhileRunning);

    // 3. Switch to Draw Path (static drawing, as in the report)
    document.getElementById('button1').click();
    expect(document.getElementById('statusText').textContent).toBe('Draw Path · Static');

    // 4. Click Boxes again — the shapes must reappear (this is the bug)
    document.getElementById('button5').click();
    expect(document.getElementById('statusText').textContent).toBe('Boxes · Running');
    jest.advanceTimersByTime(1000);
    expect(ctx.stroke.mock.calls.length).toBeGreaterThan(strokesAfterStop);
  });

  it('Random Shapes draws again after STOP -> Draw Path -> Random Shapes', () => {
    bootstrapAppDom();
    const ctx = globalThis.mockContext;
    const drawCalls = () =>
      ctx.stroke.mock.calls.length + ctx.fill.mock.calls.length + ctx.arc.mock.calls.length;

    document.getElementById('button3').click();
    expect(document.getElementById('statusText').textContent).toBe('Random Shapes · Running');
    jest.advanceTimersByTime(1000);
    const whileRunning = drawCalls();
    expect(whileRunning).toBeGreaterThan(0);

    document.getElementById('button9').click();
    jest.advanceTimersByTime(1000);
    const afterStop = drawCalls();
    expect(afterStop).toBe(whileRunning);

    document.getElementById('button1').click();
    document.getElementById('button3').click();
    expect(document.getElementById('statusText').textContent).toBe('Random Shapes · Running');
    jest.advanceTimersByTime(1000);
    expect(drawCalls()).toBeGreaterThan(afterStop);
  });
});
