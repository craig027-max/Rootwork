/* Scrib (write) — a ~7s story scene: a blank sheet lies on a desk; a pencil hops onto it and scribbles wavy lines across the page all by itself, shedding graphite crumbs as separate dots, then stands up proudly; then three pictograms (Describe, Manuscript, Scribble) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(240,245,255)';
    x.beginPath();
    x.ellipse(0, -R * 0.08, R * 0.5, R * 0.34, 0, 0, Math.PI * 2);
    x.fill();
    x.beginPath();
    x.moveTo(-R * 0.2, R * 0.18);
    x.lineTo(-R * 0.35, R * 0.48);
    x.lineTo(R * 0.02, R * 0.24);
    x.fill();
    x.fillStyle = 'rgb(150,150,170)';
    x.fillRect(-R * 0.3, -R * 0.18, R * 0.6, R * 0.07);
    x.fillRect(-R * 0.3, -R * 0.02, R * 0.4, R * 0.07);
  } else if (kind === 1) {
    x.fillStyle = 'rgb(240,225,180)';
    x.fillRect(-R * 0.35, -R * 0.42, R * 0.7, R * 0.84);
    x.fillStyle = 'rgb(200,170,110)';
    x.fillRect(-R * 0.45, -R * 0.48, R * 0.9, R * 0.12);
    x.fillRect(-R * 0.45, R * 0.36, R * 0.9, R * 0.12);
    x.fillStyle = 'rgb(140,120,100)';
    for (let k = 0; k < 3; k++) x.fillRect(-R * 0.24, -R * 0.22 + k * R * 0.18, R * 0.48, R * 0.06);
  } else {
    x.strokeStyle = 'rgb(250,200,90)';
    x.lineWidth = Math.max(2, R * 0.12);
    x.lineJoin = 'round';
    x.beginPath();
    x.moveTo(-R * 0.45, R * 0.1);
    for (let k = 0; k < 6; k++) x.lineTo(-R * 0.3 + k * R * 0.15, k % 2 === 0 ? -R * 0.3 : R * 0.25);
    x.stroke();
  }
}

const LABELS = ['Describe', 'Manuscript', 'Scribble'];

export const scrib: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(22,18,26)';
  x.fillRect(0, 0, W, H);

  // desk and paper, low in the frame
  x.fillStyle = 'rgb(120,80,50)';
  x.fillRect(W * 0.1, H * 0.86, W * 0.8, H * 0.08);
  const pl = W * 0.28;
  const pr = W * 0.72;
  const pt = H * 0.5;
  const pb = H * 0.86;
  x.fillStyle = 'rgb(245,245,240)';
  x.fillRect(pl, pt, pr - pl, pb - pt);
  // scribbled lines appear row by row as the pencil moves
  const write = smooth((tt - 0.8) / 2.6);
  const rows = 3;
  let px = pl + W * 0.04;
  let py = pt + H * 0.08;
  x.strokeStyle = 'rgb(70,70,90)';
  x.lineWidth = Math.max(1.6, H * 0.018);
  for (let r = 0; r < rows; r++) {
    const k = Math.min(1, Math.max(0, write * rows - r));
    if (k <= 0) break;
    const y0 = pt + H * (0.08 + r * 0.1);
    x.beginPath();
    const steps = Math.floor(k * 24);
    for (let s = 0; s <= steps; s++) {
      const sx = pl + W * 0.04 + (s / 24) * (pr - pl - W * 0.08);
      const sy = y0 + Math.sin(s * 1.7 + r) * H * 0.02;
      if (s === 0) x.moveTo(sx, sy); else x.lineTo(sx, sy);
      px = sx;
      py = sy;
    }
    x.stroke();
  }
  // the pencil: hops onto the page, writes, then stands up when done
  const done = smooth((tt - 3.5) / 0.4);
  const hop = smooth((tt - 0.3) / 0.5);
  const pencilX = write > 0 ? px : lerp(W * 0.86, pl + W * 0.04, hop);
  const pencilY = write > 0 ? py : lerp(H * 0.84, pt + H * 0.08, hop);
  x.save();
  x.translate(lerp(pencilX, W * 0.8, done), lerp(pencilY, H * 0.84, done));
  x.rotate(lerp(0.6, 0, done));
  x.fillStyle = 'rgb(250,200,70)';
  x.fillRect(-W * 0.012, -H * 0.3, W * 0.024, H * 0.24);
  x.fillStyle = 'rgb(240,140,150)';
  x.fillRect(-W * 0.012, -H * 0.34, W * 0.024, H * 0.04);
  x.fillStyle = 'rgb(240,210,170)';
  x.beginPath();
  x.moveTo(-W * 0.012, -H * 0.06);
  x.lineTo(W * 0.012, -H * 0.06);
  x.lineTo(0, 0);
  x.closePath();
  x.fill();
  x.restore();
  // graphite crumbs: separate dots shed on the paper
  for (let i = 0; i < 50; i++) {
    const st = 0.9 + rnd(i, 1) * 2.6;
    const u = (tt - st) / 1.4;
    if (u < 0 || u > 1) continue;
    disc(x, pl + W * 0.03 + rnd(i, 2) * (pr - pl - W * 0.06), pt + H * 0.05 + rnd(i, 3) * H * 0.3, dot(S), 'rgba(90,90,110,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
