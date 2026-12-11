/* Urs (bear) — a ~7s story scene: a dark cave mouth under falling snow, then a big furry shape
   wakes, stretches, and lumbers out on all fours, leaving paw prints, while separate flakes keep
   falling; then three pictograms (ursine, Ursa, Ursus) snap together. No words unless
   opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function constellation(x: CanvasRenderingContext2D, R: number, pts: [number, number][]): void {
  x.strokeStyle = 'rgba(255,230,140,0.6)';
  x.lineWidth = R * 0.04;
  x.beginPath();
  pts.forEach(([a, b], k) => (k === 0 ? x.moveTo(a * R, b * R) : x.lineTo(a * R, b * R)));
  x.stroke();
  for (const [a, b] of pts) disc(x, a * R, b * R, R * 0.08, 'rgb(255,230,140)');
}

function bearFace(x: CanvasRenderingContext2D, px: number, py: number, r: number): void {
  disc(x, px - r * 0.7, py - r * 0.7, r * 0.32, 'rgb(130,85,55)');
  disc(x, px + r * 0.7, py - r * 0.7, r * 0.32, 'rgb(130,85,55)');
  disc(x, px, py, r, 'rgb(130,85,55)');
  disc(x, px, py + r * 0.3, r * 0.42, 'rgb(200,160,120)');
  disc(x, px, py + r * 0.18, r * 0.14, 'rgb(30,20,20)');
  disc(x, px - r * 0.35, py - r * 0.2, r * 0.1, 'rgb(30,20,20)');
  disc(x, px + r * 0.35, py - r * 0.2, r * 0.1, 'rgb(30,20,20)');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) bearFace(x, 0, R * 0.12, R * 0.4);
  else if (kind === 1) constellation(x, R, [[-0.55, -0.25], [-0.3, -0.2], [-0.1, -0.05], [0.1, 0.05], [0.15, 0.35], [0.5, 0.35], [0.5, 0.0], [0.1, 0.05]]);
  else {
    disc(x, 0, R * 0.2, R * 0.3, 'rgb(130,85,55)');
    for (let k = 0; k < 4; k++) {
      const px = -R * 0.36 + k * R * 0.24;
      const py = -R * 0.2 - (k === 1 || k === 2 ? R * 0.08 : 0);
      disc(x, px, py, R * 0.11, 'rgb(130,85,55)');
      x.fillStyle = 'rgb(240,240,245)';
      x.beginPath();
      x.moveTo(px - R * 0.04, py - R * 0.08);
      x.lineTo(px, py - R * 0.22);
      x.lineTo(px + R * 0.04, py - R * 0.08);
      x.fill();
    }
  }
}

const LABELS = ['Ursine', 'Ursa', 'Ursus'];

export const urs: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,12,22)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.92;
  x.fillStyle = 'rgb(220,225,240)';
  x.fillRect(0, gy, W, H - gy);
  // cave mound
  x.fillStyle = 'rgb(60,60,75)';
  x.beginPath();
  x.ellipse(W * 0.2, gy, W * 0.22, H * 0.55, 0, Math.PI, 0);
  x.fill();
  x.fillStyle = 'rgb(15,15,22)';
  x.beginPath();
  x.ellipse(W * 0.22, gy, W * 0.09, H * 0.32, 0, Math.PI, 0);
  x.fill();
  // eyes blink in the cave, then the bear lumbers out
  if (tt > 0.5 && tt < 1.6 && Math.sin(tt * 6) > -0.6) {
    disc(x, W * 0.2, gy - H * 0.18, H * 0.018, 'rgb(250,220,120)');
    disc(x, W * 0.24, gy - H * 0.18, H * 0.018, 'rgb(250,220,120)');
  }
  const wk = smooth((tt - 1.6) / 2.0);
  if (wk > 0.01) {
    const s = H * 0.7;
    const bx = lerp(W * 0.18, W * 0.6, wk);
    const step = wk < 1 ? tt * 6 : 0;
    x.fillStyle = 'rgb(130,85,55)';
    for (const [lx, ph] of [[-0.28, 0], [-0.12, Math.PI], [0.14, Math.PI], [0.28, 0]] as const) {
      x.fillRect(bx + lx * s + Math.sin(step + ph) * s * 0.05 - s * 0.06, gy - s * 0.3, s * 0.12, s * 0.3);
    }
    x.beginPath();
    x.ellipse(bx, gy - s * 0.4, s * 0.42, s * 0.22, 0, 0, TAU);
    x.fill();
    bearFace(x, bx + s * 0.44, gy - s * 0.48, s * 0.16);
    // paw prints behind
    for (let k = 0; k < 5; k++) {
      const pxk = lerp(W * 0.25, W * 0.5, k / 4);
      if (pxk < bx - s * 0.3) disc(x, pxk, gy + H * 0.035, H * 0.022, 'rgb(170,175,195)');
    }
  }
  // snow: separate flakes, always falling
  for (let i = 0; i < 22; i++) {
    const sp = 0.2 + rnd(i, 1) * 0.15;
    const u = ((tt * sp + rnd(i, 2)) % 1);
    disc(x, rnd(i, 3) * W + Math.sin(u * 6 + i) * 6, u * gy, dot(S), 'rgba(240,245,255,0.85)');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
