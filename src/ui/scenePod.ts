/* Pod (foot) — a ~7s story scene: prints appear one by one across dark sand, each kicking up
   separate grains, until the walker's sole steps into view; then three pictograms (tripod,
   arthropod, podiatrist) snap together. No words unless opts.reveal; reduced motion is one calm
   frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function sole(x: CanvasRenderingContext2D, px: number, py: number, s: number, rot: number, fill: string): void {
  x.save();
  x.translate(px, py);
  x.rotate(rot);
  x.fillStyle = fill;
  x.beginPath();
  x.ellipse(0, 0, s * 0.18, s * 0.32, 0, 0, TAU);
  x.fill();
  for (let k = 0; k < 5; k++) {
    const r = s * (0.07 - k * 0.008);
    disc(x, -s * 0.13 + k * s * 0.065, -s * 0.38 + Math.abs(k - 1) * s * 0.02, r, fill);
  }
  x.restore();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(200,200,215)';
    x.lineWidth = R * 0.08;
    x.beginPath();
    for (const dx of [-0.45, 0, 0.45]) {
      x.moveTo(0, -R * 0.15);
      x.lineTo(dx * R, R * 0.6);
    }
    x.stroke();
    x.fillStyle = 'rgb(90,170,240)';
    x.fillRect(-R * 0.35, -R * 0.55, R * 0.7, R * 0.4);
    disc(x, 0, -R * 0.35, R * 0.12, 'rgb(20,30,50)');
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(240,120,80)';
    x.lineWidth = R * 0.06;
    x.beginPath();
    for (let k = 0; k < 3; k++) {
      x.moveTo(-R * 0.2 + k * R * 0.2, 0);
      x.lineTo(-R * 0.35 + k * R * 0.3, -R * 0.4);
      x.moveTo(-R * 0.2 + k * R * 0.2, 0);
      x.lineTo(-R * 0.35 + k * R * 0.3, R * 0.4);
    }
    x.stroke();
    for (let k = 0; k < 3; k++) disc(x, -R * 0.38 + k * R * 0.38, 0, R * 0.17, 'rgb(240,120,80)');
  } else sole(x, 0, R * 0.12, R * 1.25, 0.2, 'rgb(250,200,170)');
}

const LABELS = ['Tripod', 'Arthropod', 'Podiatrist'];

export const pod: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(24,18,12)';
  x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgb(60,46,30)';
  x.fillRect(0, H * 0.4, W, H * 0.6);
  const s = H * 0.42;
  const n = 6;
  for (let k = 0; k < n; k++) {
    const st = 0.4 + k * 0.5;
    const a = smooth((tt - st) / 0.2);
    if (a <= 0.01) continue;
    const px = W * (0.1 + k * 0.15);
    const py = H * (k % 2 === 0 ? 0.8 : 0.62);
    sole(x, px, py, s, 1.45, 'rgba(30,22,14,' + (0.85 * a).toFixed(3) + ')');
    // grains kicked up: separate specks
    const u = (tt - st) / 0.8;
    if (u > 0 && u < 1) {
      for (let i = 0; i < 6; i++) {
        const ang = -Math.PI * (0.15 + rnd(i + k * 7, 1) * 0.7);
        const r = s * (0.25 + u * 0.4 * (0.6 + rnd(i + k * 7, 2)));
        disc(x, px + Math.cos(ang) * r, py + Math.sin(ang) * r + u * u * s * 0.4, dot(S), 'rgba(220,190,140,' + (1 - u).toFixed(3) + ')');
      }
    }
  }
  const fk = smooth((tt - 3.3) / 0.5);
  if (fk > 0.01) {
    glow(x, W * 0.95, H * 0.7, s * 0.6, '250,200,170', 0.3 * fk);
    sole(x, W * (1.15 - 0.2 * fk), H * 0.7, s * 1.2, 1.45, 'rgb(250,200,170)');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
