/* Stat (stand) — a ~7s story scene: tall reeds rustle in a windy marsh and something pink is hidden among them; a flamingo unfolds and stands tall on one leg, perfectly still, while gusts blow separate leaf dots past and ripples come and go; then three pictograms (Stable, Stagnant, Stationary) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.lineJoin = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(140,200,250)';
    x.beginPath();
    x.moveTo(-R * 0.34, R * 0.26);
    x.lineTo(R * 0.34, R * 0.26);
    x.lineTo(0, -R * 0.3);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    ell(x, 0, R * 0.14, R * 0.34, R * 0.12, 'rgb(110,150,90)');
    for (let i = 0; i < 3; i++) disc(x, -R * 0.14 + i * R * 0.14, -R * 0.12 - (i % 2) * R * 0.1, R * 0.04, 'rgb(40,40,50)');
  } else {
    disc(x, 0, -R * 0.14, R * 0.16, 'rgb(240,100,100)');
    disc(x, 0, -R * 0.14, R * 0.06, 'rgb(250,240,240)');
    line(x, [0, R * 0.0, 0, R * 0.3], 'rgb(220,220,230)', Math.max(2, R * 0.07));
  }
}

const LABELS = ['Stable', 'Stagnant', 'Stationary'];

export const stat: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(20, 60, smooth((tt - 1) / 2.2))) + ',' + Math.round(lerp(24, 60, smooth((tt - 1) / 2.2))) + ',' + Math.round(lerp(48, 100, smooth((tt - 1) / 2.2))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(60,100,140)';
  x.fillRect(0, H * 0.82, W, H * 0.18);
  const wind = Math.sin(tt * 3);
  const rise = smooth((tt - 1.0) / 1.2);
  const fx = W * 0.5;
  const foot = H * 0.86;
  // flamingo: standing leg, tucked leg, body, s-neck, head
  const bodyY = lerp(H * 0.78, H * 0.56, rise);
  line(x, [fx, foot, fx, bodyY + H * 0.04], 'rgb(240,120,150)', Math.max(2, H * 0.022));
  line(x, [fx, bodyY + H * 0.12, fx - W * 0.03, bodyY + H * 0.16, fx, bodyY + H * 0.2], 'rgb(240,120,150)', Math.max(2, H * 0.02));
  ell(x, fx - W * 0.01, bodyY, W * 0.06, H * 0.07, 'rgb(250,140,170)');
  const nk = rise;
  const hx = fx + W * 0.04;
  const hy = lerp(bodyY, bodyY - H * 0.16, nk);
  x.strokeStyle = 'rgb(250,140,170)';
  x.lineWidth = Math.max(2, H * 0.03);
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(fx + W * 0.04, bodyY - H * 0.02);
  x.quadraticCurveTo(fx + W * 0.07, lerp(bodyY, bodyY - H * 0.08, nk), hx, hy);
  x.stroke();
  disc(x, hx, hy, H * 0.03, 'rgb(250,140,170)');
  line(x, [hx + H * 0.02, hy, hx + H * 0.05, hy + H * 0.03], 'rgb(40,40,50)', Math.max(1.5, H * 0.018));
  disc(x, hx - H * 0.005, hy - H * 0.008, Math.max(1, H * 0.008), 'rgb(20,20,30)');
  // reeds sway in the wind, flamingo does not
  for (let i = 0; i < 9; i++) {
    const rx = W * (0.06 + i * 0.11);
    if (Math.abs(rx - fx) < W * 0.06) continue;
    const sw = wind * W * 0.02 * (0.6 + 0.4 * rnd(i, 1));
    const tall = H * (0.36 + 0.1 * rnd(i, 2));
    line(x, [rx, H * 0.86, rx + sw, H * 0.86 - tall], 'rgb(110,150,80)', Math.max(2, H * 0.02));
    ell(x, rx + sw, H * 0.86 - tall, W * 0.007, H * 0.05, 'rgb(140,100,60)');
  }
  // ripples round the leg
  for (let i = 0; i < 2; i++) {
    const k = (tt * 0.6 + i * 0.5) % 1;
    x.strokeStyle = 'rgba(200,230,255,' + (1 - k).toFixed(3) + ')';
    x.lineWidth = Math.max(1, H * 0.01);
    x.beginPath();
    x.ellipse(fx, foot, W * 0.02 + k * W * 0.06, H * 0.01 + k * H * 0.025, 0, 0, TAU);
    x.stroke();
  }
  // leaf dots blowing past
  if (tt < 4.6) {
    for (let i = 0; i < 16; i++) {
      const k = (tt * 0.5 + rnd(i, 3)) % 1;
      disc(x, k * W * 1.1 - W * 0.05, H * (0.4 + 0.4 * rnd(i, 4)) + Math.sin(k * 9 + i) * H * 0.04, dot(S), 'rgba(170,210,110,' + (0.4 + 0.6 * rnd(i, 5)).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
