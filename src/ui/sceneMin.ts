/* Min (small) — a ~7s story scene: a huge glowing ball fills the dark, then it shrinks in
   steps, each step shedding a puff of separate sparks, down to a speck; a magnifying glass
   slides over the speck and shows it is a tiny house with tiny windows lit, then three
   pictograms (minimum, miniature, minor) snap together. No words unless opts.reveal. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

function house(x: CanvasRenderingContext2D, px: number, py: number, s: number): void {
  x.fillStyle = 'rgb(240,200,150)';
  x.fillRect(px - s * 0.5, py - s * 0.5, s, s * 0.6);
  x.fillStyle = 'rgb(230,90,80)';
  x.beginPath();
  x.moveTo(px - s * 0.65, py - s * 0.45);
  x.lineTo(px, py - s);
  x.lineTo(px + s * 0.65, py - s * 0.45);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgb(255,230,120)';
  x.fillRect(px - s * 0.35, py - s * 0.35, s * 0.22, s * 0.2);
  x.fillRect(px + s * 0.13, py - s * 0.35, s * 0.22, s * 0.2);
  x.fillStyle = 'rgb(120,80,60)';
  x.fillRect(px - s * 0.1, py - s * 0.22, s * 0.2, s * 0.32);
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    // minimum: a gauge with the needle all the way down
    x.strokeStyle = 'rgb(120,220,255)';
    x.lineWidth = R * 0.14;
    x.beginPath();
    x.arc(0, R * 0.2, R * 0.55, Math.PI, 0);
    x.stroke();
    x.strokeStyle = 'rgb(255,120,90)';
    x.lineWidth = R * 0.1;
    x.beginPath();
    x.moveTo(0, R * 0.2);
    x.lineTo(-R * 0.48, R * 0.12);
    x.stroke();
    disc(x, 0, R * 0.2, R * 0.1, 'rgb(230,240,255)');
  } else if (kind === 1) {
    // miniature: a tiny house on a fingertip-sized base
    house(x, 0, R * 0.35, R * 0.75);
    x.fillStyle = 'rgb(160,170,190)';
    x.fillRect(-R * 0.55, R * 0.4, R * 1.1, R * 0.1);
  } else {
    // minor: a small fish beside a big one
    x.fillStyle = 'rgba(120,180,255,0.55)';
    x.beginPath();
    x.ellipse(-R * 0.15, -R * 0.15, R * 0.45, R * 0.28, 0, 0, TAU);
    x.fill();
    x.fillStyle = 'rgb(255,200,90)';
    x.beginPath();
    x.ellipse(R * 0.35, R * 0.35, R * 0.18, R * 0.11, 0, 0, TAU);
    x.fill();
    x.beginPath();
    x.moveTo(R * 0.17, R * 0.35);
    x.lineTo(R * 0.05, R * 0.25);
    x.lineTo(R * 0.05, R * 0.45);
    x.fill();
  }
}

const LABELS = ['Minimum', 'Miniature', 'Minor'];
const STEPS = [0.6, 1.1, 1.6, 2.1];

export const min: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '6,182,212';
  x.fillStyle = 'rgb(8,14,22)';
  x.fillRect(0, 0, W, H);
  const cx = W * 0.5;
  const cy = H * 0.62;

  /* the ball shrinks in snappy steps: 1, 1/2, 1/4, 1/8, then a speck */
  let k = 0;
  for (const s of STEPS) k += smooth((tt - s) / 0.18);
  const big = H * 0.4;
  const r = big * Math.pow(0.5, k) * (k >= 4 ? 0.6 : 1);
  const fade = 1 - smooth((tt - 2.6) / 0.4);
  if (fade > 0.01) {
    glow(x, cx, cy, r * 1.5, col, 0.5 * fade);
    disc(x, cx, cy, Math.max(1.5, r), 'rgba(' + col + ',' + (0.9 * fade).toFixed(3) + ')');
  }
  STEPS.forEach((s, j) => {
    const u = tt - s;
    if (u < 0 || u > 1.2) return;
    const rr0 = big * Math.pow(0.5, j);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + rnd(j * 9 + i, 1) * 0.6;
      const d = rr0 + u * H * 0.35;
      disc(x, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 2.2 * S, 'rgba(' + col + ',' + (1 - u / 1.2).toFixed(3) + ')');
    }
  });

  /* the magnifier slides in; inside it the speck is a tiny lit house */
  const mg = easeBack(clampT((tt - 2.4) / 0.7));
  if (mg > 0.01) {
    x.globalAlpha = 1 - 0.75 * smooth((tt - 3.9) / 0.5);
    const lr = H * 0.28;
    const lx = lerp(W + lr, cx, mg);
    x.save();
    x.beginPath();
    x.arc(lx, cy, lr, 0, TAU);
    x.clip();
    x.fillStyle = 'rgb(24,40,56)';
    x.fillRect(lx - lr, cy - lr, lr * 2, lr * 2);
    house(x, cx, cy + lr * 0.45, lr * 1.05);
    x.restore();
    x.strokeStyle = 'rgb(220,230,245)';
    x.lineWidth = Math.max(2.5, 4 * S);
    x.beginPath();
    x.arc(lx, cy, lr, 0, TAU);
    x.stroke();
    x.lineWidth = Math.max(4, 7 * S);
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(lx + lr * 0.72, cy + lr * 0.72);
    x.lineTo(lx + lr * 1.25, cy + lr * 1.25);
    x.stroke();
    x.globalAlpha = 1;
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.2, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.24, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};

function clampT(v: number): number {
  return Math.min(1, Math.max(0, v));
}
