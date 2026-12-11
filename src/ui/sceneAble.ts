/* Able (can be) — a ~7s story scene: a flat sheet of paper lies on a desk; it folds itself in two, then into a dart, then lifts off and glides across the room leaving a trail of separate sparkle dots; then three pictograms (Readable, Breakable, Flexible) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(240,235,215)';
    x.fillRect(-R * 0.52, -R * 0.36, R * 0.5, R * 0.72);
    x.fillRect(R * 0.02, -R * 0.36, R * 0.5, R * 0.72);
    x.fillStyle = 'rgb(150,140,130)';
    for (let k = 0; k < 3; k++) {
      x.fillRect(-R * 0.44, -R * 0.22 + k * R * 0.18, R * 0.34, R * 0.06);
      x.fillRect(R * 0.1, -R * 0.22 + k * R * 0.18, R * 0.34, R * 0.06);
    }
  } else if (kind === 1) {
    disc(x, 0, 0, R * 0.5, 'rgb(235,240,250)');
    disc(x, 0, 0, R * 0.3, 'rgb(205,215,235)');
    x.strokeStyle = 'rgb(60,60,90)';
    x.lineWidth = Math.max(1.5, R * 0.09);
    x.beginPath();
    x.moveTo(-R * 0.05, -R * 0.5);
    x.lineTo(R * 0.08, -R * 0.15);
    x.lineTo(-R * 0.08, R * 0.1);
    x.lineTo(R * 0.06, R * 0.5);
    x.stroke();
  } else {
    x.strokeStyle = 'rgb(120,210,140)';
    x.lineWidth = Math.max(2, R * 0.18);
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-R * 0.45, R * 0.3);
    x.quadraticCurveTo(0, -R * 0.7, R * 0.45, R * 0.3);
    x.stroke();
  }
}

const LABELS = ['Readable', 'Breakable', 'Flexible'];

export const ablePre: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(20,18,30)';
  x.fillRect(0, 0, W, H);

  const desk = H * 0.8;
  x.fillStyle = 'rgb(120,80,50)';
  x.fillRect(W * 0.04, desk, W * 0.34, H * 0.05);
  x.fillRect(W * 0.07, desk + H * 0.05, W * 0.03, H * 0.15);
  x.fillRect(W * 0.32, desk + H * 0.05, W * 0.03, H * 0.15);
  const fold1 = smooth((tt - 0.6) / 0.5);
  const fold2 = smooth((tt - 1.4) / 0.5);
  const fly = smooth((tt - 2.2) / 1.8);
  const px = lerp(W * 0.21, W * 0.86, fly);
  const py = desk - H * 0.04 - Math.sin(fly * Math.PI) * H * 0.3 + fly * H * 0.1;
  x.save();
  x.translate(px, py);
  x.rotate(fly > 0 ? -0.1 + fly * 0.2 : 0);
  x.fillStyle = 'rgb(240,240,250)';
  const w = lerp(lerp(W * 0.14, W * 0.07, fold1), W * 0.07, fold2);
  const h = lerp(H * 0.05, H * 0.08, fold1);
  x.beginPath();
  if (fold2 < 0.5) {
    x.rect(-w / 2, -h / 2, w, h);
  } else {
    x.moveTo(w * 0.7, 0);
    x.lineTo(-w * 0.6, -h * 0.7);
    x.lineTo(-w * 0.35, 0);
    x.lineTo(-w * 0.6, h * 0.7);
    x.closePath();
  }
  x.fill();
  x.restore();
  // sparkle trail: separate dots left behind along the glide
  for (let i = 0; i < 60; i++) {
    const st = 2.3 + rnd(i, 1) * 2.4;
    const u = (tt - st) / 1.0;
    if (u < 0 || u > 1) continue;
    const g = smooth((st - 2.2) / 1.8);
    const sx = lerp(W * 0.21, W * 0.86, g) + (rnd(i, 2) - 0.5) * W * 0.05;
    const sy = desk - H * 0.04 - Math.sin(g * Math.PI) * H * 0.3 + g * H * 0.1 + (rnd(i, 3) - 0.5) * H * 0.08 + u * H * 0.1;
    disc(x, sx, sy, dot(S), 'rgba(250,220,120,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
