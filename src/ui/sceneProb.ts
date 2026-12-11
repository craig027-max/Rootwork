/* Prob (proof) — a ~7s story scene: muddy footprints lead off into the dark; a magnifying glass slides along them, checks each print, and at the bush they reach a puppy pops out whose paw matches, then a big green check pops up with separate sparkles; then three pictograms (Prove, Probable, Approve) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function check(x: CanvasRenderingContext2D, px: number, py: number, r: number, col: string, w: number): void {
  x.strokeStyle = col;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(px - r * 0.5, py);
  x.lineTo(px - r * 0.12, py + r * 0.38);
  x.lineTo(px + r * 0.55, py - r * 0.4);
  x.stroke();
  x.lineCap = 'butt';
}

function paw(x: CanvasRenderingContext2D, px: number, py: number, s: number, col: string): void {
  disc(x, px, py, s * 0.35, col);
  disc(x, px - s * 0.35, py - s * 0.35, s * 0.14, col);
  disc(x, px - s * 0.12, py - s * 0.5, s * 0.14, col);
  disc(x, px + s * 0.12, py - s * 0.5, s * 0.14, col);
  disc(x, px + s * 0.35, py - s * 0.35, s * 0.14, col);
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, 0, 0, R * 0.55, 'rgb(60,170,100)');
    check(x, 0, 0, R * 0.6, 'rgb(250,250,250)', Math.max(2, R * 0.14));
  } else if (kind === 1) {
    disc(x, -R * 0.15, -R * 0.12, R * 0.3, 'rgb(250,210,80)');
    disc(x, R * 0.12, R * 0.1, R * 0.28, 'rgb(220,225,240)');
    disc(x, -R * 0.2, R * 0.15, R * 0.22, 'rgb(220,225,240)');
    disc(x, R * 0.38, R * 0.15, R * 0.18, 'rgb(220,225,240)');
  } else {
    x.fillStyle = 'rgb(250,200,150)';
    x.fillRect(-R * 0.4, -R * 0.05, R * 0.55, R * 0.5);
    x.fillRect(-R * 0.1, -R * 0.6, R * 0.22, R * 0.6);
    x.fillStyle = 'rgb(120,180,240)';
    x.fillRect(-R * 0.6, -R * 0.05, R * 0.2, R * 0.55);
  }
}

const LABELS = ['Prove', 'Probable', 'Approve'];

export const prob: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,18,14)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  x.fillStyle = 'rgb(40,50,35)';
  x.fillRect(0, floor - H * 0.08, W, H * 0.08);
  const prints = 6;
  const fy = floor - H * 0.14;
  for (let k = 0; k < prints; k++) {
    const px = W * (0.08 + k * 0.1);
    paw(x, px, fy - (k % 2) * H * 0.06, H * 0.12, 'rgb(120,85,55)');
  }
  // the bush at the end, and the puppy that pops out
  const bx = W * 0.82;
  const pop = easeBack((tt - 2.4) / 0.5);
  if (pop > 0.01) {
    const py = floor - H * 0.2 - Math.min(1.1, pop) * H * 0.25;
    disc(x, bx, py, H * 0.13, 'rgb(220,180,130)');
    disc(x, bx - H * 0.11, py - H * 0.02, H * 0.06, 'rgb(170,120,80)');
    disc(x, bx + H * 0.11, py - H * 0.02, H * 0.06, 'rgb(170,120,80)');
    disc(x, bx - H * 0.04, py - H * 0.02, H * 0.02, 'rgb(30,25,25)');
    disc(x, bx + H * 0.04, py - H * 0.02, H * 0.02, 'rgb(30,25,25)');
    disc(x, bx, py + H * 0.04, H * 0.025, 'rgb(30,25,25)');
  }
  disc(x, bx - W * 0.05, floor - H * 0.2, H * 0.17, 'rgb(50,120,60)');
  disc(x, bx + W * 0.05, floor - H * 0.2, H * 0.17, 'rgb(50,120,60)');
  disc(x, bx, floor - H * 0.28, H * 0.18, 'rgb(60,140,70)');
  // the magnifier glides along the prints
  const mv = smooth((tt - 0.6) / 1.8);
  const mx = lerp(W * 0.08, W * 0.58, mv);
  const my = fy - H * 0.05;
  x.strokeStyle = 'rgb(200,200,210)';
  x.lineWidth = Math.max(2.4, H * 0.03);
  x.beginPath();
  x.arc(mx, my, H * 0.11, 0, Math.PI * 2);
  x.moveTo(mx + H * 0.08, my - H * 0.08);
  x.lineTo(mx + H * 0.18, my - H * 0.2);
  x.stroke();
  x.fillStyle = 'rgba(200,230,255,0.15)';
  x.beginPath();
  x.arc(mx, my, H * 0.11, 0, Math.PI * 2);
  x.fill();
  // the check pops up beside the puppy
  const ck = easeBack((tt - 3.0) / 0.4);
  if (ck > 0.01) check(x, W * 0.68, floor - H * 0.45, H * 0.2 * Math.min(1.1, ck), 'rgb(90,220,120)', Math.max(3, H * 0.05));
  // sparkles: separate dots
  for (let i = 0; i < 40; i++) {
    const st = 2.6 + rnd(i, 1) * 1.4;
    const u = (tt - st) / 0.8;
    if (u < 0 || u > 1) continue;
    const a = rnd(i, 2) * Math.PI * 2;
    const d = H * (0.12 + rnd(i, 3) * 0.2) * (0.4 + u);
    disc(x, W * 0.74 + Math.cos(a) * d * 1.4, floor - H * 0.45 + Math.sin(a) * d * 0.8, dot(S), 'rgba(' + (i % 2 ? '160,250,170' : '250,240,160') + ',' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
