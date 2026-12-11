/* Umbra (shade) — a ~7s story scene: a blazing sun beats down on a kid on the sand, heat specks shimmer; a striped beach umbrella pops open and drops a cool blue shadow, and the kid relaxes into a smile; then three pictograms (Umbrella, Adumbrate, Penumbra) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { easeBack, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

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
  if (smile >= 0) x.arc(px, foot - s * 0.84, s * 0.08, 0.3 - smile * 0.2, Math.PI - 0.3 + smile * 0.2);
  else x.arc(px, foot - s * 0.74, s * 0.07, Math.PI + 0.4, -0.4);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(240,90,110)';
    x.beginPath();
    x.arc(0, 0, R * 0.55, Math.PI, 0);
    x.fill();
    x.strokeStyle = 'rgb(220,220,230)';
    x.lineWidth = Math.max(1.6, R * 0.08);
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(0, R * 0.5);
    x.arc(-R * 0.1, R * 0.5, R * 0.1, 0, Math.PI);
    x.stroke();
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(200,205,220)';
    x.lineWidth = Math.max(1.2, R * 0.06);
    x.setLineDash([R * 0.12, R * 0.1]);
    x.beginPath();
    x.arc(-R * 0.1, R * 0.05, R * 0.38, 0, Math.PI * 2);
    x.stroke();
    x.setLineDash([]);
    x.fillStyle = 'rgb(250,200,80)';
    x.save();
    x.rotate(0.7);
    x.fillRect(R * 0.05, -R * 0.08, R * 0.55, R * 0.16);
    x.restore();
  } else {
    disc(x, 0, 0, R * 0.5, 'rgb(250,210,90)');
    disc(x, R * 0.2, 0, R * 0.46, 'rgba(30,30,60,0.7)');
    disc(x, R * 0.3, 0, R * 0.4, 'rgb(20,20,40)');
  }
}

const LABELS = ['Umbrella', 'Adumbrate', 'Penumbra'];

export const umbra: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(30,22,16)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  x.fillStyle = 'rgb(220,190,120)';
  x.fillRect(0, floor - H * 0.12, W, H * 0.12);
  const open = easeBack((tt - 1.8) / 0.5);
  const cool = smooth((tt - 2.0) / 0.4);
  // blazing sun, low on the right so it stays clear of the badges
  disc(x, W * 0.86, H * 0.55, H * 0.14, 'rgb(255,190,60)');
  disc(x, W * 0.86, H * 0.55, H * 0.2, 'rgba(255,190,60,0.2)');
  // the cool shadow on the sand
  if (cool > 0.01) {
    x.fillStyle = 'rgba(40,70,140,' + (0.45 * cool).toFixed(3) + ')';
    x.beginPath();
    x.ellipse(W * 0.38, floor - H * 0.06, W * 0.15, H * 0.06, 0, 0, Math.PI * 2);
    x.fill();
  }
  kid(x, W * 0.38, floor - H * 0.04, H * 0.42, 'rgb(240,140,90)', cool > 0.5 ? 1 : -1);
  // the umbrella pole and the canopy popping open
  const ux = W * 0.46;
  const top = floor - H * 0.5;
  x.strokeStyle = 'rgb(220,220,230)';
  x.lineWidth = Math.max(2, H * 0.025);
  x.beginPath();
  x.moveTo(ux, floor - H * 0.05);
  x.lineTo(ux, top);
  x.stroke();
  const span = W * 0.04 + W * 0.14 * Math.min(1.1, Math.max(0, open));
  for (let k = 0; k < 4; k++) {
    x.fillStyle = k % 2 ? 'rgb(250,250,250)' : 'rgb(240,90,110)';
    x.beginPath();
    x.moveTo(ux, top - H * 0.04);
    x.lineTo(ux - span + (k * span) / 2, top + H * 0.04);
    x.lineTo(ux - span + ((k + 1) * span) / 2, top + H * 0.04);
    x.closePath();
    x.fill();
  }
  // heat shimmer specks before the shade comes: separate dots
  for (let i = 0; i < 44; i++) {
    const st = 0.2 + rnd(i, 1) * 2.0;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const sx = W * (0.05 + rnd(i, 2) * 0.7) + Math.sin(u * 8 + i) * W * 0.01;
    const sy = floor - H * (0.12 + rnd(i, 3) * 0.3) - u * H * 0.12;
    disc(x, sx, sy, dot(S), 'rgba(255,' + (i % 2 ? '200,120' : '230,170') + ',' + ((1 - u) * (1 - cool * 0.8)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
