/* Dendr (tree) — a ~7s story scene: a single glowing line rises from the ground in the
   dark, then splits, and splits again, branch on branch, until a whole tree stands; leaves pop
   on as separate dots and a few drift down, then three pictograms (philodendron,
   rhododendron, dendrite) snap together. No words unless opts.reveal. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const DEPTH = 5;

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    // philodendron: a heart-shaped leaf in a pot
    x.fillStyle = 'rgb(200,120,80)';
    x.fillRect(-R * 0.25, R * 0.2, R * 0.5, R * 0.4);
    x.fillStyle = 'rgb(80,190,90)';
    x.beginPath();
    x.moveTo(0, R * 0.15);
    x.bezierCurveTo(-R * 0.6, -R * 0.2, -R * 0.3, -R * 0.65, 0, -R * 0.35);
    x.bezierCurveTo(R * 0.3, -R * 0.65, R * 0.6, -R * 0.2, 0, R * 0.15);
    x.fill();
  } else if (kind === 1) {
    // rhododendron: a cluster of pink blossoms over leaves
    x.fillStyle = 'rgb(80,170,90)';
    x.beginPath();
    x.ellipse(-R * 0.3, R * 0.3, R * 0.25, R * 0.1, 0.4, 0, TAU);
    x.fill();
    x.beginPath();
    x.ellipse(R * 0.3, R * 0.3, R * 0.25, R * 0.1, -0.4, 0, TAU);
    x.fill();
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * TAU;
      disc(x, Math.cos(a) * R * 0.25, -R * 0.1 + Math.sin(a) * R * 0.22, R * 0.15, k % 2 ? 'rgb(255,120,180)' : 'rgb(255,160,210)');
    }
  } else {
    // dendrite: a nerve cell with branching arms
    disc(x, 0, 0, R * 0.18, 'rgb(255,200,120)');
    x.strokeStyle = 'rgb(255,200,120)';
    x.lineWidth = R * 0.06;
    x.lineCap = 'round';
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      const ex = Math.cos(a) * R * 0.5;
      const ey = Math.sin(a) * R * 0.5;
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(ex, ey);
      x.lineTo(ex + Math.cos(a + 0.6) * R * 0.15, ey + Math.sin(a + 0.6) * R * 0.15);
      x.moveTo(ex, ey);
      x.lineTo(ex + Math.cos(a - 0.6) * R * 0.15, ey + Math.sin(a - 0.6) * R * 0.15);
      x.stroke();
    }
  }
}

const LABELS = ['Philodendron', 'Rhododendron', 'Dendrite'];

export const dendr: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  // leaves read as leaves whatever the card palette is
  const col = '110,200,100';
  void pal;
  x.fillStyle = 'rgb(10,12,10)';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.92;
  x.fillStyle = 'rgb(46,36,28)';
  x.fillRect(0, gY, W, H - gY);
  const tips: [number, number][] = [];
  // grow branches level by level
  const grow = (px: number, py: number, ang: number, len: number, d: number, id: number): void => {
    const start = 0.4 + d * 0.45;
    const p = smooth((tt - start) / 0.45);
    if (p <= 0) return;
    const ex = px + Math.cos(ang) * len * p;
    const ey = py + Math.sin(ang) * len * p;
    x.strokeStyle = d === 0 && tt < 1.0 ? 'rgb(255,240,200)' : 'rgb(150,110,80)';
    x.lineWidth = Math.max(1, (DEPTH - d + 0.5) * 1.2 * S);
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(ex, ey);
    x.stroke();
    if (d === DEPTH - 1) {
      if (p > 0.99) tips.push([ex, ey]);
      return;
    }
    if (p < 0.99) return;
    const spread = 0.45 + 0.1 * rnd(id, 1);
    grow(ex, ey, ang - spread, len * 0.72, d + 1, id * 2 + 1);
    grow(ex, ey, ang + spread, len * 0.72, d + 1, id * 2 + 2);
  };
  if (tt < 1.0) glow(x, W * 0.5, gY - H * 0.1, H * 0.2, '255,240,200', 0.5);
  grow(W * 0.5, gY, -Math.PI / 2, H * 0.26, 0, 1);
  // leaves pop on at the tips as separate dots, a few drift down
  const lv = smooth((tt - 2.9) / 0.4);
  tips.forEach(([lx, ly], i) => {
    if (lv <= 0.01) return;
    for (let j = 0; j < 2; j++) {
      const ox = (rnd(i * 2 + j, 2) - 0.5) * 8 * S;
      const oy = (rnd(i * 2 + j, 3) - 0.5) * 8 * S;
      disc(x, lx + ox, ly + oy, Math.min(3, Math.max(2.4, 2.4 * S)) * lv, 'rgb(' + col + ')');
    }
    const u = tt - 3.4 - rnd(i, 4) * 1.5;
    if (i % 4 === 0 && u > 0 && u < 2) disc(x, lx + Math.sin(u * 4 + i) * 6 * S, ly + u * H * 0.3, 1.8 * S, 'rgba(' + col + ',' + (1 - u / 2).toFixed(3) + ')');
  });

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
