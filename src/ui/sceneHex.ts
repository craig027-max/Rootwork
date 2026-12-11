/* Hex (six) — a ~7s story scene: a buzz of separate glowing bees zips through the dark,
   and where they land, six-sided wax cells lock into place one by one into a honeycomb that
   fills with gold, then three pictograms (hexagon, hexapod, hexameter) snap together.
   No numerals or words unless opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

function ngon(x: CanvasRenderingContext2D, px: number, py: number, r: number, n: number, rot: number): void {
  x.beginPath();
  for (let k = 0; k < n; k++) {
    const a = rot + (k / n) * TAU;
    if (k === 0) x.moveTo(px + Math.cos(a) * r, py + Math.sin(a) * r);
    else x.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r);
  }
  x.closePath();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(255,200,60)';
    ngon(x, 0, 0, R * 0.58, 6, 0);
    x.fill();
  } else if (kind === 1) {
    // hexapod: a beetle with three legs a side
    x.strokeStyle = 'rgb(140,220,90)';
    x.lineWidth = R * 0.07;
    x.lineCap = 'round';
    for (let k = -1; k <= 1; k++) {
      x.beginPath();
      x.moveTo(-R * 0.5, k * R * 0.25 - R * 0.1);
      x.lineTo(R * 0.5, k * R * 0.25 + R * 0.1);
      x.stroke();
    }
    x.fillStyle = 'rgb(140,220,90)';
    x.beginPath();
    x.ellipse(0, R * 0.05, R * 0.25, R * 0.38, 0, 0, TAU);
    x.fill();
    disc(x, 0, -R * 0.42, R * 0.13, 'rgb(140,220,90)');
  } else {
    // hexameter: six beats
    for (let k = 0; k < 6; k++) {
      const h = k % 2 ? R * 0.8 : R * 0.4;
      x.fillStyle = 'rgb(255,200,60)';
      x.fillRect(-R * 0.62 + k * R * 0.22, R * 0.4 - h, R * 0.13, h);
    }
  }
}

const LABELS = ['Hexagon', 'Hexapod', 'Hexameter'];
// cell centres in a small honeycomb (axial layout), in build order
const CELLS: [number, number][] = [[0, 0], [1, 0], [0.5, -0.866], [-0.5, -0.866], [-1, 0], [-0.5, 0.866], [0.5, 0.866]];

export const hex: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '255,200,60';
  x.fillStyle = 'rgb(16,12,6)';
  x.fillRect(0, 0, W, H);
  const cr = H * 0.15;
  const cx = W * 0.5;
  const cy = H * 0.62;
  const sp = cr * 1.78;
  CELLS.forEach(([ax, ay], k) => {
    const at = 1.0 + k * 0.32;
    const u = smooth((tt - at) / 0.25);
    if (u <= 0.01) return;
    const px = cx + ax * sp;
    const py = cy + ay * sp;
    const fill = smooth((tt - at - 0.6) / 0.6);
    x.fillStyle = 'rgba(' + col + ',' + (0.15 + 0.75 * fill).toFixed(3) + ')';
    ngon(x, px, py, cr * u, 6, Math.PI / 6);
    x.fill();
    x.strokeStyle = 'rgb(240,200,120)';
    x.lineWidth = Math.max(1.5, 2.2 * S);
    x.stroke();
    if (tt - at < 0.4 && tt > at) glow(x, px, py, cr * 1.3, '255,240,180', 0.5);
  });
  /* bees: separate dots zipping on looping paths */
  for (let i = 0; i < 9; i++) {
    const a = tt * (1.6 + rnd(i, 1)) + i * 1.7;
    const px = W * (0.5 + 0.38 * Math.sin(a * 0.9 + i)) ;
    const py = H * (0.55 + 0.3 * Math.sin(a * 1.7 + i * 2));
    disc(x, px, py, Math.min(3, Math.max(2.4, 2.2 * S)), 'rgb(255,220,80)');
    disc(x, px - 2 * S, py - 1.5 * S, 1.2 * S, 'rgba(230,240,255,0.8)');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.28, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
