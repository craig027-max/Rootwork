/* Mid (middle) — a ~7s story scene: two teams tug a rope back and forth across a field with a ribbon tied in the middle; it lurches left, then right, then settles exactly over the centre line as a little flag pops up there, with separate dust specks kicked up; then three pictograms (Midpoint, Midway, Midnight) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(200,210,230)';
    x.lineWidth = Math.max(1.8, R * 0.1);
    x.beginPath();
    x.moveTo(-R * 0.55, 0);
    x.lineTo(R * 0.55, 0);
    x.moveTo(-R * 0.55, -R * 0.15);
    x.lineTo(-R * 0.55, R * 0.15);
    x.moveTo(R * 0.55, -R * 0.15);
    x.lineTo(R * 0.55, R * 0.15);
    x.stroke();
    disc(x, 0, 0, R * 0.14, 'rgb(250,120,90)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(90,95,115)';
    x.beginPath();
    x.moveTo(-R * 0.2, -R * 0.5);
    x.lineTo(R * 0.2, -R * 0.5);
    x.lineTo(R * 0.55, R * 0.5);
    x.lineTo(-R * 0.55, R * 0.5);
    x.fill();
    x.fillStyle = 'rgb(250,250,250)';
    x.fillRect(-R * 0.04, -R * 0.1, R * 0.08, R * 0.2);
    x.fillStyle = 'rgb(250,90,90)';
    x.fillRect(R * 0.04, -R * 0.3, R * 0.22, R * 0.14);
    x.fillStyle = 'rgb(220,220,230)';
    x.fillRect(R * 0.02, -R * 0.3, R * 0.03, R * 0.25);
  } else {
    disc(x, 0, 0, R * 0.5, 'rgb(240,230,170)');
    disc(x, R * 0.22, -R * 0.12, R * 0.42, 'rgb(20,22,40)');
    disc(x, R * 0.35, R * 0.35, R * 0.06, 'rgb(240,230,170)');
  }
}

const LABELS = ['Midpoint', 'Midway', 'Midnight'];

export const midPre: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(12,18,16)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  x.fillStyle = 'rgb(40,80,50)';
  x.fillRect(0, floor - H * 0.12, W, H * 0.12);
  x.fillStyle = 'rgb(240,240,240)';
  x.fillRect(W * 0.5 - W * 0.004, floor - H * 0.14, W * 0.008, H * 0.14);
  // the ribbon lurches left, right, then settles in the middle
  const sway = tt < 3.0 ? Math.sin(tt * 2.6) * W * 0.12 * (1 - tt / 3.4) : 0;
  const rx = W * 0.5 + sway;
  const ry = floor - H * 0.3;
  x.strokeStyle = 'rgb(210,180,120)';
  x.lineWidth = Math.max(2, H * 0.025);
  x.beginPath();
  x.moveTo(W * 0.08 + sway, ry);
  x.lineTo(W * 0.92 + sway, ry);
  x.stroke();
  x.fillStyle = 'rgb(240,80,90)';
  x.fillRect(rx - W * 0.01, ry - H * 0.02, W * 0.02, H * 0.1);
  // the teams: three stick kids each side, leaning back
  for (const side of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const px = W * 0.5 + side * W * (0.22 + k * 0.1) + sway;
      disc(x, px - side * W * 0.01, ry - H * 0.1, H * 0.06, 'rgb(250,200,150)');
      x.fillStyle = side < 0 ? 'rgb(240,140,90)' : 'rgb(120,180,240)';
      x.fillRect(px - H * 0.05, ry - H * 0.05, H * 0.1, H * 0.13);
      x.fillStyle = 'rgb(60,60,90)';
      x.fillRect(px - H * 0.045, ry + H * 0.08, H * 0.035, floor - H * 0.12 - ry - H * 0.08);
      x.fillRect(px + H * 0.01, ry + H * 0.08, H * 0.035, floor - H * 0.12 - ry - H * 0.08);
    }
  }
  // a little flag pops up at the centre line
  const flag = easeBack((tt - 3.2) / 0.4);
  if (flag > 0.01) {
    const fh = H * 0.18 * Math.min(1.1, flag);
    x.fillStyle = 'rgb(230,230,240)';
    x.fillRect(W * 0.5 - W * 0.003, floor - H * 0.12 - fh, W * 0.006, fh);
    x.fillStyle = 'rgb(250,210,80)';
    x.beginPath();
    x.moveTo(W * 0.5, floor - H * 0.12 - fh);
    x.lineTo(W * 0.5 + W * 0.04, floor - H * 0.12 - fh + H * 0.04);
    x.lineTo(W * 0.5, floor - H * 0.12 - fh + H * 0.08);
    x.fill();
  }
  // dust kicked up under the feet: separate dots
  for (let i = 0; i < 80; i++) {
    const st = 0.4 + rnd(i, 1) * 3.2;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const side = i % 2 ? 1 : -1;
    const sw0 = st < 3.0 ? Math.sin(st * 2.6) * W * 0.12 * (1 - st / 3.4) : 0;
    const px = W * 0.5 + side * W * (0.22 + (i % 3) * 0.1) + sw0 + (rnd(i, 2) - 0.5) * W * 0.04;
    disc(x, px + lerp(0, side * W * 0.03, u), floor - H * 0.12 - u * H * (0.05 + rnd(i, 3) * 0.1), dot(S), 'rgba(200,180,140,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
