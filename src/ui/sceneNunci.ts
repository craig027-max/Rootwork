/* Nunci (message) — a ~7s story scene: a little window glows on a dark tower; a pigeon flies out with an envelope in its beak, crosses to a far window, and the envelope opens with a heart, while separate feather specks drift down; then three pictograms (Enunciate, Pronunciation, Nuncio) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function envelope(x: CanvasRenderingContext2D, px: number, py: number, s: number, open: number): void {
  x.fillStyle = 'rgb(245,240,225)';
  x.fillRect(px - s / 2, py - s * 0.33, s, s * 0.66);
  x.strokeStyle = 'rgb(190,170,140)';
  x.lineWidth = Math.max(1, s * 0.06);
  x.beginPath();
  x.moveTo(px - s / 2, py - s * 0.33);
  x.lineTo(px, py + s * 0.05 - open * s * 0.6);
  x.lineTo(px + s / 2, py - s * 0.33);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(230,90,110)';
    x.beginPath();
    x.ellipse(0, 0, R * 0.55, R * 0.3, 0, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = 'rgb(60,20,30)';
    x.beginPath();
    x.ellipse(0, 0, R * 0.35, R * 0.12, 0, 0, Math.PI * 2);
    x.fill();
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(150,210,250)';
    x.lineWidth = Math.max(1.6, R * 0.1);
    for (let k = 0; k < 5; k++) {
      const h = R * ([0.2, 0.5, 0.8, 0.5, 0.3][k] ?? 0.4);
      x.beginPath();
      x.moveTo(-R * 0.48 + k * R * 0.24, -h / 2);
      x.lineTo(-R * 0.48 + k * R * 0.24, h / 2);
      x.stroke();
    }
  } else {
    envelope(x, 0, 0, R * 1.1, 0);
    disc(x, 0, R * 0.05, R * 0.12, 'rgb(220,60,70)');
  }
}

const LABELS = ['Enunciate', 'Pronunciation', 'Nuncio'];

export const nunci: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(12,12,28)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  // two towers
  for (const [tx, th] of [[0.1, 0.62], [0.88, 0.56]] as const) {
    x.fillStyle = 'rgb(70,70,95)';
    x.fillRect(W * tx - W * 0.06, floor - H * th, W * 0.12, H * th);
  }
  const lit1 = 1;
  const lit2 = smooth((tt - 2.8) / 0.3);
  x.fillStyle = 'rgba(255,220,120,' + lit1 + ')';
  x.fillRect(W * 0.1 - W * 0.025, floor - H * 0.5, W * 0.05, H * 0.1);
  x.fillStyle = 'rgba(255,220,120,' + (0.2 + 0.8 * lit2).toFixed(3) + ')';
  x.fillRect(W * 0.88 - W * 0.025, floor - H * 0.44, W * 0.05, H * 0.1);
  // the pigeon flies across with the envelope
  const fly = smooth((tt - 0.6) / 2.2);
  const px = lerp(W * 0.14, W * 0.82, fly);
  const py = lerp(floor - H * 0.45, floor - H * 0.4, fly) - Math.sin(fly * Math.PI) * H * 0.08;
  const flap = still ? 0.4 : Math.sin(tt * 14) * (fly < 1 ? 1 : 0.2);
  if (fly < 0.999) {
    x.fillStyle = 'rgb(170,175,195)';
    x.beginPath();
    x.ellipse(px, py, W * 0.035, H * 0.05, 0, 0, Math.PI * 2);
    x.fill();
    disc(x, px + W * 0.035, py - H * 0.03, H * 0.035, 'rgb(150,155,180)');
    x.beginPath();
    x.moveTo(px - W * 0.015, py - H * 0.02);
    x.lineTo(px - W * 0.03, py - H * 0.02 - H * 0.13 * flap);
    x.lineTo(px + W * 0.02, py - H * 0.02);
    x.fill();
  }
  const open = smooth((tt - 3.0) / 0.4);
  const ex = fly < 0.999 ? px + W * 0.06 : W * 0.75;
  const ey = fly < 0.999 ? py : floor - H * 0.4;
  envelope(x, ex, ey, H * 0.2, open);
  const hp = easeBack((tt - 3.2) / 0.5);
  if (hp > 0.01) {
    const hy = ey - H * 0.08 - Math.min(1, hp) * H * 0.08;
    x.fillStyle = 'rgb(240,90,120)';
    x.beginPath();
    x.moveTo(ex, hy + H * 0.04);
    x.bezierCurveTo(ex - H * 0.06, hy, ex - H * 0.03, hy - H * 0.05, ex, hy - H * 0.02);
    x.bezierCurveTo(ex + H * 0.03, hy - H * 0.05, ex + H * 0.06, hy, ex, hy + H * 0.04);
    x.fill();
  }
  // feather specks drift down along the path: separate dots
  for (let i = 0; i < 42; i++) {
    const st = 0.8 + rnd(i, 1) * 2.2;
    const u = (tt - st) / 1.4;
    if (u < 0 || u > 1) continue;
    const ff = smooth((st - 0.6) / 2.2);
    const sx = lerp(W * 0.14, W * 0.82, ff) + Math.sin(u * 6 + i) * W * 0.02 + (rnd(i, 2) - 0.5) * W * 0.05;
    const sy = floor - H * 0.45 - Math.sin(ff * Math.PI) * H * 0.08 + u * H * 0.4 + (rnd(i, 3) - 0.5) * H * 0.06;
    disc(x, sx, sy, dot(S), 'rgba(220,225,240,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
