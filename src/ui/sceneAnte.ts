/* Ante (before) — a ~7s story scene: a kid waits in a small entry hall beside a ticking clock, swinging their feet; the clock strikes, the tall inner doors swing open, and a bright party hall glows beyond with separate confetti specks; then three pictograms (Anteroom, Antedate, Antecedent) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function kid(x: CanvasRenderingContext2D, px: number, foot: number, s: number, col: string, smile: number): void {
  disc(x, px, foot - s * 0.85, s * 0.17, 'rgb(250,200,150)');
  x.fillStyle = col;
  x.fillRect(px - s * 0.15, foot - s * 0.66, s * 0.3, s * 0.42);
  x.fillStyle = 'rgb(60,60,90)';
  x.fillRect(px - s * 0.13, foot - s * 0.26, s * 0.1, s * 0.26);
  x.fillRect(px + s * 0.03, foot - s * 0.26, s * 0.1, s * 0.26);
  x.strokeStyle = 'rgb(80,50,40)';
  x.lineWidth = 1.4;
  x.beginPath();
  x.arc(px, foot - s * 0.84, s * 0.08, 0.3 - smile * 0.2, Math.PI - 0.3 + smile * 0.2);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(120,130,160)';
    x.fillRect(-R * 0.6, -R * 0.2, R * 0.45, R * 0.7);
    x.fillStyle = 'rgb(250,210,120)';
    x.fillRect(-R * 0.1, -R * 0.55, R * 0.7, R * 1.05);
    x.fillStyle = 'rgb(160,110,70)';
    x.fillRect(-R * 0.48, R * 0.05, R * 0.2, R * 0.45);
  } else if (kind === 1) {
    x.fillStyle = 'rgb(240,240,250)';
    x.fillRect(-R * 0.45, -R * 0.4, R * 0.9, R * 0.85);
    x.fillStyle = 'rgb(230,80,90)';
    x.fillRect(-R * 0.45, -R * 0.4, R * 0.9, R * 0.2);
    x.strokeStyle = 'rgb(60,130,220)';
    x.lineWidth = Math.max(1.8, R * 0.1);
    x.beginPath();
    x.moveTo(R * 0.25, R * 0.15);
    x.lineTo(-R * 0.25, R * 0.15);
    x.moveTo(-R * 0.08, 0);
    x.lineTo(-R * 0.25, R * 0.15);
    x.lineTo(-R * 0.08, R * 0.3);
    x.stroke();
  } else {
    for (let k = 0; k < 3; k++) {
      x.save();
      x.translate(-R * 0.4 + k * R * 0.35, R * 0.4);
      x.rotate(k === 0 ? 0.5 : 0);
      x.fillStyle = k === 0 ? 'rgb(250,200,80)' : 'rgb(200,205,225)';
      x.fillRect(-R * 0.08, -R * 0.7, R * 0.16, R * 0.7);
      x.restore();
    }
  }
}

const LABELS = ['Anteroom', 'Antedate', 'Antecedent'];

export const antePre: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,14,22)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  // the small entry hall on the left
  x.fillStyle = 'rgb(50,48,66)';
  x.fillRect(0, H * 0.4, W * 0.42, floor - H * 0.4);
  // the clock
  const cx = W * 0.08;
  const cy = H * 0.55;
  disc(x, cx, cy, H * 0.09, 'rgb(240,235,220)');
  const hand = still ? 0 : tt * 2.4;
  x.strokeStyle = 'rgb(40,40,50)';
  x.lineWidth = Math.max(1.4, H * 0.015);
  x.beginPath();
  x.moveTo(cx, cy);
  x.lineTo(cx + Math.sin(hand) * H * 0.07, cy - Math.cos(hand) * H * 0.07);
  x.moveTo(cx, cy);
  x.lineTo(cx, cy - H * 0.05);
  x.stroke();
  // the kid on a bench, swinging their feet
  x.fillStyle = 'rgb(120,85,55)';
  x.fillRect(W * 0.16, floor - H * 0.2, W * 0.14, H * 0.04);
  const swing = still ? 0 : Math.sin(tt * 6) * H * 0.02;
  const open = smooth((tt - 2.0) / 0.7);
  const walk = smooth((tt - 2.8) / 1.0);
  // the big inner doors to the hall
  const dx = W * 0.42;
  const dh = floor - H * 0.4;
  x.fillStyle = 'rgb(255,215,130)';
  x.fillRect(dx, H * 0.4, W * 0.58, dh);
  disc(x, W * 0.7, H * 0.55, H * 0.05, 'rgb(240,90,120)');
  disc(x, W * 0.78, H * 0.5, H * 0.05, 'rgb(120,190,250)');
  disc(x, W * 0.86, H * 0.56, H * 0.05, 'rgb(140,220,140)');
  const dw = W * 0.29 * (1 - open * 0.85);
  x.fillStyle = 'rgb(130,80,50)';
  x.fillRect(dx, H * 0.4, dw, dh);
  x.fillRect(W - dw, H * 0.4, dw, dh);
  kid(x, lerp(W * 0.23, W * 0.55, walk), floor - (walk > 0 ? 0 : H * 0.12) + (walk > 0 ? 0 : swing), H * 0.42, 'rgb(240,140,90)', open);
  // confetti in the hall: separate dots
  const cols = ['250,90,110', '250,210,80', '120,200,250', '140,230,150'];
  for (let i = 0; i < 46; i++) {
    const st = 2.4 + rnd(i, 1) * 1.8;
    const u = (tt - st) / 1.2;
    if (u < 0 || u > 1) continue;
    disc(x, W * (0.48 + rnd(i, 2) * 0.48), H * (0.42 + rnd(i, 3) * 0.1) + u * H * 0.42, dot(S), 'rgba(' + (cols[i % 4] ?? '250,250,250') + ',' + (1 - u * 0.6).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
