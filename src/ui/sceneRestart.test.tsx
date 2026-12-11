/** @vitest-environment happy-dom */
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SCENES } from './scenes';
import { Scene } from './Scene';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const pal: [string, string] = ['45,212,191', '20,184,166'];

describe('Scene when a different root opens in the same card', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLElement;
  const seen: Array<{ key: string; t: number; reveal: boolean | undefined; still: boolean | undefined }> = [];
  let reduced = false;

  beforeEach(() => {
    seen.length = 0;
    host = document.createElement('div');
    document.body.appendChild(host);
    const ctx = new Proxy({}, { get: () => () => undefined }) as unknown as CanvasRenderingContext2D;
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx as never);
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} unobserve() {} });
    vi.stubGlobal('matchMedia', () => ({ matches: reduced }));
    let now = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    vi.stubGlobal('requestAnimationFrame', (cb: (n: number) => void) => {
      now += 1000;
      return setTimeout(() => cb(now), 0) as unknown as number;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => clearTimeout(id));
    for (const key of ['dna', 'salt']) {
      vi.spyOn(SCENES, key).mockImplementation((_c, _w, _h, t, _p, opts) => {
        seen.push({ key, t, reveal: opts?.reveal, still: opts?.still });
      });
    }
  });

  afterEach(() => {
    act(() => reactRoot?.unmount());
    host.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    reduced = false;
  });

  it('starts the new scene at t=0 instead of carrying on mid-loop', async () => {
    reactRoot = createRoot(host);
    act(() => reactRoot!.render(<Scene scene="dna" pal={pal} />));
    await act(async () => {
      await new Promise((r) => setTimeout(r, 30));
    });
    const before = seen.filter((s) => s.key === 'dna').pop();
    expect(before?.t).toBeGreaterThan(0);
    act(() => reactRoot!.render(<Scene scene="salt" pal={pal} reveal={false} />));
    await act(async () => {
      await new Promise((r) => setTimeout(r, 5));
    });
    const first = seen.find((s) => s.key === 'salt');
    expect(first?.t).toBeLessThan(1.5);
    expect(first?.reveal).toBe(false);
  });

  it('redraws the calm still frame for the new root under reduced motion', () => {
    reduced = true;
    reactRoot = createRoot(host);
    act(() => reactRoot!.render(<Scene scene="dna" pal={pal} />));
    act(() => reactRoot!.render(<Scene scene="salt" pal={pal} reveal />));
    const last = seen.filter((s) => s.key === 'salt').pop();
    expect(last).toEqual({ key: 'salt', t: 0, reveal: true, still: true });
  });
});
