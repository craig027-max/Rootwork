/* Oct (eight) — a ~7s story scene: in dark water two eyes blink open; an octopus rises,
   waving its arms out one after another, puffs a cloud of separate ink drops and jets away,
   then three pictograms (octagon, octopus, October) snap together.
   No numerals or words unless opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { easeOut, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

function ngon(x: CanvasRenderingContext2D, px: number, py: number, r: number, n: number, rot: number): void {
  x.beginPath();
  for (let k = 0; k < n; k++) {
    const a = rot + (k / n) * TAU;
    if (k === 0) x.moveTo(px + Math.cos(a) * r, py + Math.sin(a) * r);
    else x.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r);
  }
  x.closePath();
}

function octo(x: CanvasRenderingContext2D, px: number, py: number, s: number, tt: number, out: number[], fill: string): void {
  x.strokeStyle = fill;
  x.lineCap = 'round';
  x.lineWidth = s * 0.1;
  out.forEach((k, i) => {
    const base = Math.PI * (0.15 + 0.7 * (i / 7));
    const a = lerp(Math.PI / 2, base, k);
    const L = s * (0.35 + 0.45 * k);
    const wv = Math.sin(tt * 4 + i) * 0.3 * k;
    x.beginPath();
    x.moveTo(px, py);
    x.quadraticCurveTo(px + Math.cos(a + wv) * L * 0.6, py + Math.sin(a + wv) * L * 0.6, px + Math.cos(a - wv) * L, py + Math.sin(a - wv) * L);
    x.stroke();
  });
  x.fillStyle = fill;
  x.beginPath();
  x.ellipse(px, py - s * 0.22, s * 0.32, s * 0.38, 0, 0, TAU);
  x.fill();
  disc(x, px - s * 0.12, py - s * 0.18, s * 0.07, 'rgb(255,255,255)');
  disc(x, px + s * 0.12, py - s * 0.18, s * 0.07, 'rgb(255,255,255)');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(240,80,70)';
    ngon(x, 0, 0, R * 0.58, 8, Math.PI / 8);
    x.fill();
  } else if (kind === 1) {
    octo(x, 0, R * 0.05, R * 0.9, 0.8, [1, 1, 1, 1, 1, 1, 1, 1], 'rgb(200,120,255)');
  } else {
    // October: a pumpkin
    x.fillStyle = 'rgb(255,140,30)';
    for (const dx of [-0.25, 0.25, 0]) {
      x.beginPath();
      x.ellipse(dx * R, R * 0.1, R * 0.3, R * 0.38, 0, 0, TAU);
      x.fill();
    }
    x.fillStyle = 'rgb(90,160,60)';
    x.fillRect(-R * 0.05, -R * 0.45, R * 0.1, R * 0.2);
  }
}

const LABELS = ['Octagon', 'Octopus', 'October'];

export const oct: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '200,120,255';
  x.fillStyle = 'rgb(6,12,26)';
  x.fillRect(0, 0, W, H);
  const s = H * 0.5;
  const rise = easeOut((tt - 0.9) / 1.0);
  const jet = easeOut((tt - 3.0) / 0.9);
  const px = lerp(W * 0.42, W * 0.82, jet);
  const py = lerp(H * 1.1, H * 0.55, rise) - jet * H * 0.05;
  // eyes blink open in the dark first
  if (tt < 1.0) {
    const op = smooth((tt - 0.3) / 0.3) * (Math.sin(tt * 6) > -0.8 ? 1 : 0.1);
    disc(x, W * 0.42 - s * 0.12, H * 0.6, s * 0.06, 'rgba(255,255,255,' + op.toFixed(3) + ')');
    disc(x, W * 0.42 + s * 0.12, H * 0.6, s * 0.06, 'rgba(255,255,255,' + op.toFixed(3) + ')');
  } else {
    const out = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => easeOut((tt - (1.6 + k * 0.12)) / 0.4));
    octo(x, px, py, s, tt, out, 'rgb(' + col + ')');
  }
  /* ink puff: separate drops spreading and fading where it jetted from */
  const u = tt - 3.0;
  if (u > 0 && u < 2.2) {
    for (let i = 0; i < 18; i++) {
      const a = rnd(i, 1) * TAU;
      const d = Math.sqrt(u) * H * (0.12 + 0.2 * rnd(i, 2));
      disc(x, W * 0.42 + Math.cos(a) * d, H * 0.5 + Math.sin(a) * d * 0.7, Math.min(3, Math.max(2.4, 2.2 * S)), 'rgba(130,110,210,' + Math.max(0, 1 - u / 2.2).toFixed(3) + ')');
    }
    glow(x, W * 0.42, H * 0.5, H * 0.3, '60,40,100', 0.5 * Math.max(0, 1 - u / 2.2));
  }

  payoff(x, tt, { cx: W * 0.42, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.24, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
