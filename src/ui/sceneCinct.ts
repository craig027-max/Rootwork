/* Cinct (belt) — a ~7s story scene: a little figure's baggy trousers keep sliding down, then a
   strap swoops around its waist, cinches in and buckles with a click and a burst of separate
   sparks; then three pictograms (cincture, precinct, succinct) snap together. No words unless
   opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, rr, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(150,100,60)';
    x.fillRect(-R * 0.6, -R * 0.1, R * 1.2, R * 0.2);
    x.strokeStyle = 'rgb(255,200,60)';
    x.lineWidth = R * 0.07;
    x.beginPath();
    x.rect(-R * 0.15, -R * 0.18, R * 0.3, R * 0.36);
    x.stroke();
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(140,200,250)';
    x.lineWidth = R * 0.07;
    x.setLineDash([R * 0.12, R * 0.08]);
    x.beginPath();
    x.rect(-R * 0.5, -R * 0.45, R * 1.0, R * 0.9);
    x.stroke();
    x.setLineDash([]);
    x.fillStyle = 'rgb(255,200,60)';
    x.beginPath();
    x.moveTo(0, -R * 0.25);
    x.lineTo(R * 0.2, -R * 0.15);
    x.lineTo(R * 0.15, R * 0.2);
    x.lineTo(0, R * 0.28);
    x.lineTo(-R * 0.15, R * 0.2);
    x.lineTo(-R * 0.2, -R * 0.15);
    x.closePath();
    x.fill();
  } else {
    x.fillStyle = 'rgb(160,160,175)';
    x.fillRect(-R * 0.55, -R * 0.3, R * 1.1, R * 0.12);
    x.fillStyle = 'rgb(120,210,120)';
    x.fillRect(-R * 0.55, R * 0.1, R * 0.4, R * 0.12);
    x.strokeStyle = 'rgb(120,210,120)';
    x.lineWidth = R * 0.08;
    x.beginPath();
    x.moveTo(R * 0.05, R * 0.15);
    x.lineTo(R * 0.2, R * 0.3);
    x.lineTo(R * 0.5, -R * 0.05);
    x.stroke();
  }
}

const LABELS = ['Cincture', 'Precinct', 'Succinct'];

export const cinct: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,12,18)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.97;
  const fx = W * 0.45;
  const s = H * 0.66;
  const cinch = smooth((tt - 2.0) / 0.5);
  const slip = tt < 2.0 ? (Math.sin(tt * 3) * 0.5 + 0.5) * s * 0.08 : lerp(s * 0.04, 0, cinch);
  // body
  disc(x, fx, gy - s * 0.88, s * 0.13, 'rgb(250,200,170)');
  x.fillStyle = 'rgb(250,150,90)';
  rr(x, fx - s * 0.17, gy - s * 0.74, s * 0.34, s * 0.32, s * 0.08);
  x.fill();
  // trousers, wide while loose, then neat
  const ww = lerp(0.28, 0.19, cinch);
  x.fillStyle = 'rgb(90,120,200)';
  x.fillRect(fx - s * ww, gy - s * 0.44 + slip, s * ww * 2, s * 0.14);
  x.fillRect(fx - s * ww, gy - s * 0.44 + slip, s * ww * 0.9, s * 0.44 - slip);
  x.fillRect(fx + s * ww * 0.1, gy - s * 0.44 + slip, s * ww * 0.9, s * 0.44 - slip);
  // the strap swoops in from the right and wraps the waist
  const swoop = smooth((tt - 1.2) / 0.8);
  if (swoop > 0.01) {
    const bx = lerp(W * 1.05, fx - s * ww, swoop);
    x.fillStyle = 'rgb(150,100,60)';
    x.fillRect(Math.min(bx, fx + s * ww), gy - s * 0.46 + slip, Math.abs(fx + s * ww - bx) + 1, s * 0.07);
    if (cinch > 0.01) {
      x.strokeStyle = 'rgb(255,200,60)';
      x.lineWidth = Math.max(2, s * 0.02);
      x.beginPath();
      x.rect(fx - s * 0.05, gy - s * 0.475 + slip, s * 0.1, s * 0.1);
      x.stroke();
    }
  }
  // the click: separate sparks
  const u = (tt - 2.5) / 0.9;
  if (u > 0 && u < 1) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + rnd(i, 1) * 0.3;
      const r = s * (0.08 + u * (0.25 + rnd(i, 2) * 0.1));
      disc(x, fx + Math.cos(a) * r, gy - s * 0.43 + Math.sin(a) * r * 0.7, dot(S), 'rgba(255,220,110,' + (1 - u).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
