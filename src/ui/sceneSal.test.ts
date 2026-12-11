import { describe, expect, it } from 'vitest';
import { SCENES } from './scenes';

type Call = { fn: string; args: unknown[] };

/** A recording canvas stub: every method call is kept so a test can read what was drawn. */
function recorder(): { ctx: CanvasRenderingContext2D; calls: Call[] } {
  const calls: Call[] = [];
  const grad = { addColorStop: () => undefined };
  const state: Record<string, unknown> = {};
  const ctx = new Proxy(state, {
    get(target, prop: string) {
      if (prop in target) return target[prop];
      if (prop === 'createLinearGradient' || prop === 'createRadialGradient') return () => grad;
      return (...args: unknown[]) => {
        calls.push({ fn: prop, args });
      };
    },
    set(target, prop: string, value) {
      target[prop] = value;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, calls };
}

const pal = ['45,212,191', '20,184,166'];
const salt = SCENES.salt!;

describe('Sal scene', () => {
  it('paints every moment of the loop at card and quiz sizes without throwing', () => {
    for (const [w, h] of [
      [520, 292],
      [320, 180],
      [280, 120],
    ] as const) {
      for (let t = 0; t <= 14.4; t += 0.2) {
        const { ctx } = recorder();
        expect(() => salt(ctx, w, h, t, pal, { reveal: true }), `${w}x${h} t=${t}`).not.toThrow();
      }
    }
  });

  it('never draws a word unless the lesson was played', () => {
    for (let t = 0; t <= 7.2; t += 0.3) {
      const hidden = recorder();
      salt(hidden.ctx, 320, 180, t, pal);
      salt(hidden.ctx, 320, 180, t, pal, { reveal: false });
      expect(hidden.calls.filter((c) => c.fn === 'fillText')).toEqual([]);
    }
    const shown = recorder();
    salt(shown.ctx, 320, 180, 6.4, pal, { reveal: true });
    const words = shown.calls.filter((c) => c.fn === 'fillText').map((c) => c.args[0]);
    expect(words).toEqual(['Salad', 'Salsa', 'Salary']);
  });

  it('never spells salt itself, even for a played lesson', () => {
    for (let t = 0; t <= 7.2; t += 0.3) {
      const r = recorder();
      salt(r.ctx, 320, 180, t, pal, { reveal: true });
      const text = r.calls.filter((c) => c.fn === 'fillText').map((c) => String(c.args[0]).toLowerCase());
      expect(text.filter((w) => /\bsalt\b|brine/.test(w))).toEqual([]);
    }
  });

  it('sprinkles separate round grains (many small dots), not a continuous stream line', () => {
    const r = recorder();
    salt(r.ctx, 320, 180, 4.9, pal);
    const dots = r.calls.filter((c) => c.fn === 'arc' && (c.args[2] as number) < 3.2);
    expect(dots.length).toBeGreaterThan(25);
    // positions differ: the grains are scattered, not stacked on one line
    const xs = new Set(dots.map((c) => Math.round(c.args[0] as number)));
    const ys = new Set(dots.map((c) => Math.round(c.args[1] as number)));
    expect(xs.size).toBeGreaterThan(15);
    expect(ys.size).toBeGreaterThan(15);
  });

  it('reads as a loop: the first and last frames fade to the same dark card', () => {
    const first = recorder();
    salt(first.ctx, 320, 180, 0, pal);
    const last = recorder();
    salt(last.ctx, 320, 180, 7.19, pal);
    const veil = (calls: Call[]) => calls.filter((c) => c.fn === 'fillRect').pop();
    expect(veil(first.calls)?.args).toEqual([0, 0, 320, 180]);
    expect(veil(last.calls)?.args).toEqual([0, 0, 320, 180]);
  });

  it('draws one calm, finished frame for reduced motion', () => {
    const still = recorder();
    salt(still.ctx, 320, 180, 0, pal, { still: true });
    const later = recorder();
    salt(later.ctx, 320, 180, 3.3, pal, { still: true });
    expect(still.calls).toEqual(later.calls);
    // payoff frame: no dark loop veil, and nothing is mid-air
    expect(still.calls.filter((c) => c.fn === 'fillText')).toEqual([]);
  });
});
