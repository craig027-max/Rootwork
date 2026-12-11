/* Cumul (heap) — a ~7s story scene: separate droplets of mist rise from the dark ground and
   gather, a little puff appears and stacks up, puff on puff, into a towering white cloud lit by the
   sun; then three pictograms (Cumulus, Accumulate, Cumulative) snap together. No words unless
   opts.reveal; reduced motion is one calm frame. */

import { cloud, disc, glow, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) cloud(x, 0, R * 0.1, R * 0.75, 'rgb(240,245,255)');
  else if (kind === 1) {
    for (let k = 0; k < 4; k++) {
      x.fillStyle = k % 2 === 0 ? 'rgb(250,200,70)' : 'rgb(230,170,50)';
      x.beginPath();
      x.ellipse(0, R * (0.45 - k * 0.24), R * 0.5, R * 0.14, 0, 0, Math.PI * 2);
      x.fill();
    }
  } else {
    const hs = [0.3, 0.55, 0.8, 1.05];
    for (let k = 0; k < 4; k++) {
      x.fillStyle = 'rgb(110,210,140)';
      x.fillRect(-R * 0.6 + k * R * 0.32, R * 0.5 - R * hs[k]!, R * 0.24, R * hs[k]!);
    }
  }
}

const LABELS = ['Cumulus', 'Accumulate', 'Cumulative'];
const PUFFS: [number, number, number][] = [
  [0, 0, 1],
  [-0.9, 0.15, 0.8],
  [0.9, 0.15, 0.85],
  [-0.4, -0.55, 0.85],
  [0.45, -0.6, 0.8],
  [0, -1.1, 0.75],
];

export const cumul: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(8,12,28)';
  x.fillRect(0, 0, W, H);

  const ground = H * 0.92;
  x.fillStyle = 'rgb(30,60,45)';
  x.fillRect(0, ground, W, H - ground);
  const sun = smooth((tt - 3.0) / 1.0);
  if (sun > 0.01) glow(x, W * 0.85, H * 0.45, H * 0.7, '255,190,110', 0.45 * sun);
  // mist droplets rise and gather: separate dots
  const ccx = W * 0.28;
  const ccy = H * 0.66;
  for (let i = 0; i < 30; i++) {
    const st = 0.3 + rnd(i, 1) * 2.0;
    const u = (tt - st) / 1.1;
    if (u < 0 || u > 1) continue;
    const sx = W * (0.04 + rnd(i, 2) * 0.55);
    disc(x, lerp(sx, ccx + (rnd(i, 3) - 0.5) * W * 0.12, u), lerp(ground, ccy, u), dot(S), 'rgba(210,230,255,' + (0.4 + 0.6 * Math.sin(u * Math.PI)).toFixed(3) + ')');
  }
  // puff on puff, the cloud stacks up
  const R = H * 0.15;
  for (let k = 0; k < PUFFS.length; k++) {
    const p = PUFFS[k]!;
    const pop = easeBack((tt - 1.2 - k * 0.32) / 0.45);
    if (pop <= 0.01) continue;
    const shade = sun > 0.01 ? Math.round(lerp(225, 250, sun)) : 225;
    disc(x, ccx + p[0] * R, ccy + p[1] * R, R * p[2] * pop, 'rgb(' + shade + ',' + shade + ',' + (shade + 5 > 255 ? 255 : shade + 5) + ')');
  }
  // flat base of the cloud
  if (tt > 1.4) {
    x.fillStyle = 'rgb(200,205,220)';
    x.fillRect(ccx - R * 1.6, ccy + R * 0.35, R * 3.2, R * 0.25 * smooth((tt - 1.4) / 0.5));
  }
  if (sun > 0.01) disc(x, W * 0.85, lerp(ground, H * 0.5, sun), H * 0.1, 'rgb(255,205,110)');

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
