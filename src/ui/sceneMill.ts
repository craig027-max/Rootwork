/* Mill (thousand) — a ~7s story scene: one star shines in a dark sky, then ten, then a
   hundred, then a whole field of tiny separate specks too many to count; a long many-legged
   bug ripples along the ground beneath, then three pictograms (millennium, millipede,
   millimeter) snap together. No numerals or words unless opts.reveal. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    // millennium: a clock face with a sparkle ring
    disc(x, 0, 0, R * 0.5, 'rgb(230,232,250)');
    x.strokeStyle = 'rgb(80,70,160)';
    x.lineWidth = R * 0.08;
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(0, -R * 0.35);
    x.moveTo(0, 0);
    x.lineTo(R * 0.25, R * 0.1);
    x.stroke();
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      disc(x, Math.cos(a) * R * 0.66, Math.sin(a) * R * 0.66, R * 0.05, 'rgb(255,214,90)');
    }
  } else if (kind === 1) {
    for (let k = 0; k < 8; k++) {
      const px = -R * 0.6 + k * R * 0.17;
      const py = Math.sin(k * 0.9) * R * 0.1;
      x.strokeStyle = 'rgb(170,140,255)';
      x.lineWidth = R * 0.04;
      x.beginPath();
      x.moveTo(px, py - R * 0.18);
      x.lineTo(px, py + R * 0.18);
      x.stroke();
      disc(x, px, py, R * 0.1, k === 7 ? 'rgb(140,110,240)' : 'rgb(180,160,255)');
    }
  } else {
    // millimeter: a ruler with very fine ticks
    x.fillStyle = 'rgb(255,214,90)';
    x.fillRect(-R * 0.65, -R * 0.2, R * 1.3, R * 0.4);
    x.strokeStyle = 'rgb(60,50,30)';
    x.lineWidth = Math.max(1, R * 0.025);
    for (let k = 0; k <= 20; k++) {
      const px = -R * 0.6 + k * R * 0.06;
      x.beginPath();
      x.moveTo(px, -R * 0.2);
      x.lineTo(px, -R * 0.2 + (k % 5 === 0 ? R * 0.22 : R * 0.1));
      x.stroke();
    }
  }
}

const LABELS = ['Millennium', 'Millipede', 'Millimeter'];
const MAX = 700;

export const mill: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '129,140,248';
  x.fillStyle = 'rgb(6,6,20)';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.9;

  /* the sky fills: one, then ten, a hundred, then a field */
  const steps = [0.3, 1.0, 1.7, 2.4];
  const counts = [1, 10, 100, MAX];
  let n = 0;
  steps.forEach((s, k) => {
    const prev = k === 0 ? 0 : counts[k - 1] ?? 0;
    const cur = counts[k] ?? 0;
    n = Math.max(n, Math.round(prev + (cur - prev) * smooth((tt - s) / 0.5)));
  });
  for (let i = 0; i < n; i++) {
    const px = i === 0 ? W * 0.5 : W * rnd(i, 1);
    const py = i === 0 ? H * 0.4 : gY * 0.95 * rnd(i, 2);
    const tw = 0.55 + 0.45 * Math.sin(tt * 3 + i);
    const r = i < 11 ? 2.2 * S : i < 111 ? 1.4 * S : 0.9 * S;
    disc(x, px, py, Math.min(3, r), 'rgba(230,230,255,' + tw.toFixed(3) + ')');
  }
  if (tt < 1.0) glow(x, W * 0.5, H * 0.4, 14 * S, col, 0.7);

  x.fillStyle = 'rgb(30,24,40)';
  x.fillRect(0, gY, W, H - gY);
  /* the millipede ripples along the ground */
  const mk = (tt - 2.6) / 2.6;
  if (mk > 0) {
    const seg = 5 * S;
    const head = -W * 0.05 + mk * W * 0.6;
    for (let i = 0; i < 26; i++) {
      const sx = head - i * seg;
      const sy = gY - 4 * S + Math.sin(i * 0.7 - tt * 7) * 1.5 * S;
      x.strokeStyle = 'rgba(200,180,255,0.8)';
      x.lineWidth = 1;
      const ph = Math.sin(tt * 16 + i) * 2 * S;
      x.beginPath();
      x.moveTo(sx, sy);
      x.lineTo(sx + ph, sy + 5 * S);
      x.stroke();
      disc(x, sx, sy, (i === 0 ? 3 : 2.4) * S, i === 0 ? 'rgb(150,120,240)' : 'rgb(' + col + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.2, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.26, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
