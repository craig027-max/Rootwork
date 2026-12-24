/* Shared pieces for the ~7s story scenes (Sal pattern): easing, seeded noise,
   the four-point sparkle, the three-pictogram payoff that pops in and snaps
   together, and the dark veil that hides the loop seam. Canvas only and
   deterministic from t, so a reduced-motion still frame is just one fixed t. */

import { TAU, disc, glow } from './sceneUtil';

export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
export const smooth = (v: number): number => {
  const k = clamp01(v);
  return k * k * (3 - 2 * k);
};
export const easeOut = (v: number): number => 1 - Math.pow(1 - clamp01(v), 3);
export const easeBack = (v: number): number => {
  const k = clamp01(v);
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2);
};
/** Seeded 0..1 noise: the same (i, k) always gives the same value. */
export const rnd = (i: number, k: number): number => {
  const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return s - Math.floor(s);
};
/** 0..1 sharp twinkle pulse. */
export const twinkle = (v: number, pow = 8): number => Math.pow(Math.max(0, Math.sin(v)), pow);
/** Overall scale for a story scene: the short phone card is ~106px tall. */
export const storyScale = (H: number): number => Math.min(1.8, Math.max(0.65, H / 135));

/** Reduced-motion picks a calm story beat; live loops wrap at `period`. */
export function storyTime(t: number, opts: { still?: boolean } | undefined, stillAt: number, period = 7.2): number {
  return opts?.still === true ? stillAt : t % period;
}

/** Four-point sparkle with a soft glow. */
export function star(x: CanvasRenderingContext2D, px: number, py: number, L: number, a: number): void {
  if (a <= 0.01) return;
  x.fillStyle = 'rgba(255,255,255,' + a.toFixed(3) + ')';
  const w = L * 0.14;
  x.beginPath();
  x.moveTo(px - L, py);
  x.lineTo(px, py - w);
  x.lineTo(px + L, py);
  x.lineTo(px, py + w);
  x.closePath();
  x.fill();
  x.beginPath();
  x.moveTo(px, py - L);
  x.lineTo(px + w, py);
  x.lineTo(px, py + L);
  x.lineTo(px - w, py);
  x.closePath();
  x.fill();
  glow(x, px, py, L * 0.8, '255,255,255', a * 0.35);
}

/** Draws pictogram number kind (0..2) centred at (0,0) with radius R. No letters. */
export type Pictogram = (x: CanvasRenderingContext2D, kind: number, R: number) => void;

export interface PayoffSpec {
  /** Centre of the snapped row, and its height. */
  cx: number;
  cy: number;
  /** Badge radius and the scene scale. */
  R: number;
  S: number;
  /** Gap between badges before they snap together. */
  spread: number;
  /** First badge pops at t0; the row snaps at t0+1.25 and bursts at t0+1.55. */
  t0: number;
  draw: Pictogram;
  /** Derived words, drawn under the badges only when reveal is true. */
  labels: readonly string[];
  reveal: boolean;
}

/** Three derived-word pictograms pop in one by one, then snap together with a sparkle. */
export function payoff(x: CanvasRenderingContext2D, tt: number, p: PayoffSpec): void {
  const { cx, cy, R, S, t0 } = p;
  const tSnap = t0 + 1.25;
  const snap = smooth((tt - tSnap) / 0.3);
  const over = 1 + 0.12 * Math.sin(clamp01((tt - tSnap) / 0.45) * Math.PI) * (tt > tSnap ? 1 : 0);
  for (let i = 0; i < 3; i++) {
    const pop = easeBack((tt - (t0 + i * 0.35)) / 0.45);
    if (pop <= 0.01) continue;
    const spreadX = cx + (i - 1) * p.spread;
    const tightX = cx + (i - 1) * R * 2.15;
    const bx = lerp(spreadX, tightX, snap);
    x.save();
    x.translate(bx, cy);
    x.scale(pop * over, pop * over);
    glow(x, 0, 0, R * 1.9, '255,255,255', 0.22);
    disc(x, 0, 0, R * 1.08, 'rgba(10,28,40,0.78)');
    x.strokeStyle = 'rgba(255,255,255,0.85)';
    x.lineWidth = Math.max(1.2, R * 0.08);
    x.beginPath();
    x.arc(0, 0, R * 1.08, 0, TAU);
    x.stroke();
    p.draw(x, i, R * 0.9);
    x.restore();
    if (p.reveal && pop > 0.6) {
      x.fillStyle = 'rgba(255,255,255,' + Math.min(1, pop).toFixed(2) + ')';
      x.font = '800 ' + Math.max(9, Math.round(11 * S)) + 'px system-ui, sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'top';
      x.fillText(p.labels[i] ?? '', bx, cy + R * 1.2);
    }
  }
  // sparkle burst where the three snap together
  const burst = (tt - (t0 + 1.55)) / 0.7;
  if (burst > 0 && burst < 1.2) {
    for (let k = 0; k < 14; k++) {
      const a = rnd(k, 61) * TAU;
      const dist = (R * 0.6 + rnd(k, 62) * R * 2.4) * easeOut(burst);
      const jx = cx + (k % 2 === 0 ? -1 : 1) * R * 1.07 * (k % 4 < 2 ? 1 : 0);
      star(x, jx + Math.cos(a) * dist, cy + Math.sin(a) * dist, (3 + rnd(k, 63) * 4) * S, (1 - clamp01(burst)) * 0.95);
    }
  }
  if (tt > t0 + 1.75) {
    star(x, cx - R * 1.1, cy - R * 0.9, 8 * S, twinkle((tt - (t0 + 1.75)) * 7, 6));
    star(x, cx + R * 1.1, cy + R * 0.6, 6 * S, twinkle((tt - (t0 + 1.9)) * 7, 6));
  }
}

/** Loop seam: fade in from the dark card at the start and back out at the end. */
export function loopVeil(
  x: CanvasRenderingContext2D,
  W: number,
  H: number,
  tt: number,
  period: number,
  still: boolean,
): void {
  const veil = still ? 0 : Math.max(1 - clamp01(tt / 0.35), clamp01((tt - (period - 0.4)) / 0.4));
  if (veil > 0.01) {
    x.fillStyle = 'rgba(7,6,15,' + veil.toFixed(3) + ')';
    x.fillRect(0, 0, W, H);
  }
}
