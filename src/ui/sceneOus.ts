/* Ous (full of) — a ~7s story scene: an empty bowl sits under a lamp; kernels start popping into the air as separate dots and land in it until the bowl is heaped over the rim; then three pictograms (Joyous, Famous, Dangerous) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, 0, 0, R * 0.5, 'rgb(250,205,70)');
    disc(x, -R * 0.17, -R * 0.1, R * 0.07, 'rgb(60,40,30)');
    disc(x, R * 0.17, -R * 0.1, R * 0.07, 'rgb(60,40,30)');
    x.strokeStyle = 'rgb(60,40,30)';
    x.lineWidth = Math.max(1.5, R * 0.08);
    x.beginPath();
    x.arc(0, R * 0.02, R * 0.26, 0.3, Math.PI - 0.3);
    x.stroke();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(250,215,90)';
    x.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const r = k % 2 === 0 ? R * 0.52 : R * 0.22;
      x.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    x.closePath();
    x.fill();
  } else {
    x.fillStyle = 'rgb(250,170,50)';
    x.beginPath();
    x.moveTo(0, -R * 0.5);
    x.lineTo(R * 0.52, R * 0.4);
    x.lineTo(-R * 0.52, R * 0.4);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(40,30,20)';
    x.fillRect(-R * 0.05, -R * 0.2, R * 0.1, R * 0.36);
    disc(x, 0, R * 0.27, R * 0.06, 'rgb(40,30,20)');
  }
}

const LABELS = ['Joyous', 'Famous', 'Dangerous'];

export const ousPre: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(22,16,24)';
  x.fillRect(0, 0, W, H);

  const bx = W * 0.5;
  const rim = H * 0.66;
  const fill = smooth((tt - 1.0) / 3.0);
  // heap of popcorn rising inside the bowl
  x.fillStyle = 'rgb(250,240,200)';
  x.beginPath();
  x.ellipse(bx, rim + H * 0.02, W * 0.13, H * (0.02 + 0.16 * fill), 0, Math.PI, 0);
  x.fill();
  // the bowl
  x.fillStyle = 'rgb(200,70,70)';
  x.beginPath();
  x.moveTo(bx - W * 0.15, rim);
  x.lineTo(bx + W * 0.15, rim);
  x.lineTo(bx + W * 0.1, H * 0.93);
  x.lineTo(bx - W * 0.1, H * 0.93);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgb(240,240,240)';
  x.fillRect(bx - W * 0.03, rim + H * 0.08, W * 0.06, H * 0.14);
  // kernels popping: separate dots arcing up and dropping into the bowl
  for (let i = 0; i < 70; i++) {
    const st = 0.8 + rnd(i, 1) * 3.4;
    const u = (tt - st) / 0.8;
    if (u < 0 || u > 1) continue;
    const dx = (rnd(i, 2) - 0.5) * W * 0.36;
    const hop = H * (0.12 + rnd(i, 3) * 0.1);
    disc(x, bx + dx * u, rim - 4 * hop * u * (1 - u), dot(S), 'rgb(255,248,220)');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
