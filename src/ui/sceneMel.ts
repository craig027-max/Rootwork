/* Mel (honey) — a ~7s story scene: a golden glint in the dark becomes a grooved dipper lifting out
   of a jar; thick separate golden drops fall from it one at a time, each landing with a glow,
   until the jar brims and shines; then three pictograms (mellifluous, Melissa, melliferous) snap
   together. No words unless opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, glow, p0, p1, rr, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function jar(
  x: CanvasRenderingContext2D,
  px: number,
  py: number,
  s: number,
  fill: number,
  glass: string,
  honey: string,
  lid: string,
): void {
  x.fillStyle = `rgba(${glass},0.22)`;
  rr(x, px - s * 0.35, py - s * 0.75, s * 0.7, s * 0.75, s * 0.15);
  x.fill();
  x.fillStyle = `rgb(${honey})`;
  rr(x, px - s * 0.33, py - s * 0.73 * fill, s * 0.66, s * 0.73 * fill, s * 0.13);
  x.fill();
  x.fillStyle = `rgb(${lid})`;
  x.fillRect(px - s * 0.3, py - s * 0.85, s * 0.6, s * 0.1);
}

function honeycomb(
  x: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  cell: number,
  honey: string,
  glass: string,
): void {
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 5; col++) {
      const hx = cx + (col - 2 + (row % 2) * 0.5) * cell * 0.95;
      const hy = cy + (row - 2) * cell * 0.82;
      x.strokeStyle = `rgba(${glass},0.5)`;
      x.lineWidth = 1.1;
      x.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU - Math.PI / 6;
        const px = hx + Math.cos(a) * cell * 0.38;
        const py = hy + Math.sin(a) * cell * 0.38;
        if (k === 0) x.moveTo(px, py);
        else x.lineTo(px, py);
      }
      x.closePath();
      x.stroke();
      if ((row + col) % 2 === 0) disc(x, hx, hy, cell * 0.24, `rgba(${honey},0.32)`);
    }
  }
}

function dipper(x: CanvasRenderingContext2D, px: number, py: number, s: number): void {
  x.strokeStyle = 'rgb(200,150,90)';
  x.lineWidth = Math.max(2, s * 0.06);
  x.beginPath();
  x.moveTo(px, py);
  x.lineTo(px + s * 0.6, py - s * 0.35);
  x.stroke();
  x.fillStyle = 'rgb(220,170,100)';
  for (let k = 0; k < 4; k++) {
    x.beginPath();
    x.ellipse(px - s * 0.02 + k * s * 0.03, py + s * 0.05 - k * s * 0.04, s * 0.12, s * 0.05, -0.85, 0, TAU);
    x.fill();
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(250,200,80)';
    disc(x, -R * 0.2, R * 0.3, R * 0.16, 'rgb(250,200,80)');
    x.fillRect(-R * 0.08, -R * 0.45, R * 0.08, R * 0.75);
    x.beginPath();
    x.moveTo(0, -R * 0.45);
    x.quadraticCurveTo(R * 0.35, -R * 0.3, R * 0.3, R * 0.0);
    x.quadraticCurveTo(R * 0.2, -R * 0.2, 0, -R * 0.25);
    x.fill();
  } else if (kind === 1) {
    x.fillStyle = 'rgba(220,240,255,0.8)';
    x.beginPath();
    x.ellipse(-R * 0.05, -R * 0.3, R * 0.2, R * 0.12, -0.4, 0, TAU);
    x.fill();
    x.fillStyle = 'rgb(255,200,40)';
    x.beginPath();
    x.ellipse(0, R * 0.05, R * 0.38, R * 0.25, 0, 0, TAU);
    x.fill();
    x.fillStyle = 'rgb(40,30,20)';
    x.fillRect(-R * 0.12, -R * 0.18, R * 0.09, R * 0.45);
    x.fillRect(R * 0.1, -R * 0.18, R * 0.09, R * 0.45);
  } else {
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU;
      disc(x, Math.cos(a) * R * 0.28, Math.sin(a) * R * 0.28 - R * 0.05, R * 0.2, 'rgb(250,130,170)');
    }
    disc(x, 0, -R * 0.05, R * 0.16, 'rgb(255,220,90)');
    disc(x, 0, R * 0.45, R * 0.09, 'rgb(240,170,40)');
  }
}

const LABELS = ['Mellifluous', 'Melissa', 'Melliferous'];

export const mel: SceneFn = (x, W, H, t, pal, opts) => {
  const tt = opts?.still === true ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const honey = p1(pal);
  const glass = p0(pal);
  x.fillStyle = 'rgba(7,6,15,0.92)';
  x.fillRect(0, 0, W, H);
  glow(x, W * 0.5, H * 0.72, H * 0.45, honey, 0.14);
  const gy = H * 0.95;
  const jx = W * 0.5;
  const s = H * 0.62;
  const fill = lerp(0.25, 0.85, smooth((tt - 1.2) / 2.4));
  const lift = smooth((tt - 0.4) / 0.6);
  const dx = jx - s * 0.02;
  const dy = lerp(gy - s * 0.5, gy - s * 0.98, lift);
  if (tt < 0.8) glow(x, jx, gy - s * 0.6, s * 0.5, honey, 0.5);
  if (fill > 0.35) honeycomb(x, jx, gy - s * 0.42, s * 0.11, honey, glass);
  jar(x, jx, gy, s, fill, glass, honey, glass);
  dipper(x, dx, dy, s);
  // drops: separate golden drops falling one at a time, each a dot
  for (let i = 0; i < 18; i++) {
    const st = 1.0 + i * 0.15;
    const u = (tt - st) / 0.45;
    if (u < 0 || u > 1.3) continue;
    const top = dy + s * 0.08;
    const bot = gy - s * 0.73 * fill;
    if (u <= 1) disc(x, dx + (rnd(i, 1) - 0.5) * 3, lerp(top, bot, u * u), dot(S) * 1.2, `rgb(${honey})`);
    else glow(x, dx, bot, s * 0.15, honey, 0.6 * (1.3 - u) / 0.3);
  }
  const shine = smooth((tt - 3.6) / 0.4);
  if (shine > 0.01) {
    glow(x, jx, gy - s * 0.4, s * 0.7, honey, 0.38 * shine);
    for (let k = 0; k < 3; k++) {
      const tw = Math.max(0, Math.sin((tt - 3.6 - k * 0.25) * 3));
      disc(x, jx + (k - 1) * s * 0.25, gy - s * (0.3 + (k % 2) * 0.25), (2 + 3 * tw) * S, `rgba(${honey},${(shine * tw).toFixed(3)})`);
    }
    for (let b = 0; b < 2; b++) {
      const ba = tt * 1.8 + b * Math.PI;
      const br = s * 0.55;
      const bx = jx + Math.cos(ba) * br;
      const by = gy - s * 0.5 + Math.sin(ba) * br * 0.35;
      disc(x, bx, by, s * 0.05 * shine, `rgb(${honey})`);
      x.fillStyle = `rgba(255,240,200,${(0.7 * shine).toFixed(3)})`;
      x.beginPath();
      x.ellipse(bx - s * 0.04, by - s * 0.02, s * 0.06, s * 0.03, -0.4, 0, TAU);
      x.ellipse(bx + s * 0.04, by - s * 0.02, s * 0.06, s * 0.03, 0.4, 0, TAU);
      x.fill();
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, opts?.still === true);
};
