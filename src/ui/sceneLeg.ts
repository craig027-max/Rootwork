/* Leg (statute) — a ~7s story scene: a rolled-up scroll lies on a desk; it unrolls to show neat rows of lines, a wooden gavel swings down with a knock that sends out separate dust specks, and a red wax seal stamps the scroll; then three pictograms (Legal, Legislate, Legitimate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { easeBack, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(220,200,140)';
    x.lineWidth = Math.max(1.6, R * 0.09);
    x.beginPath();
    x.moveTo(0, -R * 0.5);
    x.lineTo(0, R * 0.5);
    x.moveTo(-R * 0.55, -R * 0.35);
    x.lineTo(R * 0.55, -R * 0.35);
    x.moveTo(-R * 0.3, R * 0.5);
    x.lineTo(R * 0.3, R * 0.5);
    x.stroke();
    x.fillStyle = 'rgb(220,200,140)';
    x.beginPath();
    x.arc(-R * 0.45, -R * 0.05, R * 0.18, 0, Math.PI);
    x.arc(R * 0.45, -R * 0.05, R * 0.18, 0, Math.PI);
    x.fill();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(240,225,190)';
    x.fillRect(-R * 0.45, -R * 0.5, R * 0.75, R);
    x.fillStyle = 'rgb(150,140,130)';
    for (let k = 0; k < 4; k++) x.fillRect(-R * 0.35, -R * 0.35 + k * R * 0.22, R * 0.5, R * 0.07);
    x.strokeStyle = 'rgb(120,180,240)';
    x.lineWidth = Math.max(1.6, R * 0.1);
    x.beginPath();
    x.moveTo(R * 0.15, R * 0.35);
    x.lineTo(R * 0.6, -R * 0.45);
    x.stroke();
  } else {
    disc(x, 0, -R * 0.1, R * 0.4, 'rgb(220,60,70)');
    disc(x, 0, -R * 0.1, R * 0.22, 'rgb(240,110,110)');
    x.fillStyle = 'rgb(220,60,70)';
    x.beginPath();
    x.moveTo(-R * 0.25, R * 0.2);
    x.lineTo(-R * 0.35, R * 0.6);
    x.lineTo(-R * 0.1, R * 0.45);
    x.lineTo(0, R * 0.25);
    x.lineTo(R * 0.1, R * 0.45);
    x.lineTo(R * 0.35, R * 0.6);
    x.lineTo(R * 0.25, R * 0.2);
    x.fill();
  }
}

const LABELS = ['Legal', 'Legislate', 'Legitimate'];

export const leg: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(20,14,12)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  x.fillStyle = 'rgb(110,70,45)';
  x.fillRect(W * 0.05, floor - H * 0.1, W * 0.9, H * 0.1);
  // the scroll unrolls to the right
  const un = smooth((tt - 0.6) / 1.0);
  const sx = W * 0.12;
  const sw = W * 0.4 * un;
  const sy = floor - H * 0.5;
  const sh = H * 0.4;
  x.fillStyle = 'rgb(240,225,190)';
  x.fillRect(sx, sy, sw, sh);
  x.fillStyle = 'rgb(150,140,130)';
  for (let k = 0; k < 5; k++) {
    const lw = Math.max(0, sw - W * 0.06) * (k === 4 ? 0.5 : 0.9);
    x.fillRect(sx + W * 0.03, sy + sh * (0.15 + k * 0.15), lw, H * 0.025);
  }
  x.fillStyle = 'rgb(200,180,140)';
  x.fillRect(sx - W * 0.012, sy - H * 0.02, W * 0.024, sh + H * 0.04);
  x.fillRect(sx + sw - W * 0.012, sy - H * 0.02, W * 0.024, sh + H * 0.04);
  // the gavel swings down on its block
  const gx = W * 0.75;
  x.fillStyle = 'rgb(90,55,35)';
  x.fillRect(gx - W * 0.06, floor - H * 0.16, W * 0.12, H * 0.06);
  const sw1 = smooth((tt - 1.7) / 0.25);
  x.save();
  x.translate(gx + W * 0.12, floor - H * 0.28);
  x.rotate(0.9 - sw1 * 0.9);
  x.fillStyle = 'rgb(150,95,55)';
  x.fillRect(-W * 0.14, -H * 0.025, W * 0.14, H * 0.05);
  x.fillStyle = 'rgb(130,80,45)';
  x.fillRect(-W * 0.19, -H * 0.12, W * 0.07, H * 0.24);
  x.restore();
  // the wax seal stamps the scroll
  const seal = easeBack((tt - 2.5) / 0.35);
  if (seal > 0.01) {
    disc(x, sx + W * 0.34, sy + sh * 0.75, H * 0.08 * Math.min(1.15, seal), 'rgb(210,50,60)');
    disc(x, sx + W * 0.34, sy + sh * 0.75, H * 0.045 * Math.min(1.15, seal), 'rgb(240,100,100)');
  }
  // knock dust: separate dots around the block
  for (let i = 0; i < 40; i++) {
    const st = 1.9 + rnd(i, 1) * 1.3;
    const u = (tt - st) / 0.7;
    if (u < 0 || u > 1) continue;
    const a = -Math.PI * (0.05 + rnd(i, 2) * 0.9);
    const d = u * H * (0.12 + rnd(i, 3) * 0.2);
    disc(x, gx + Math.cos(a) * d * 1.8, floor - H * 0.16 + Math.sin(a) * d, dot(S), 'rgba(240,220,170,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
