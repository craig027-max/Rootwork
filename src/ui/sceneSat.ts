/* Sat (enough) — a ~7s story scene: a kid sits by an empty bowl with a grumbly frown; dumplings drop in one by one until the bowl is heaped, the kid's tummy rounds out and the frown turns to a big smile, with separate crumb specks; then three pictograms (Satisfy, Satiate, Insatiable) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { easeBack, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function face(x: CanvasRenderingContext2D, R: number, col: string, mouth: number, brow: number): void {
  disc(x, 0, 0, R * 0.55, col);
  disc(x, -R * 0.18, -R * 0.1, R * 0.07, 'rgb(30,25,35)');
  disc(x, R * 0.18, -R * 0.1, R * 0.07, 'rgb(30,25,35)');
  x.strokeStyle = 'rgb(30,25,35)';
  x.lineWidth = Math.max(1.4, R * 0.08);
  x.beginPath();
  if (mouth >= 0) x.arc(0, R * 0.08, R * 0.25, 0.3, Math.PI - 0.3);
  else x.arc(0, R * 0.38, R * 0.22, Math.PI + 0.4, -0.4);
  if (brow !== 0) {
    x.moveTo(-R * 0.32, -R * 0.3 - brow * R * 0.08);
    x.lineTo(-R * 0.08, -R * 0.22 + brow * R * 0.06);
    x.moveTo(R * 0.32, -R * 0.3 - brow * R * 0.08);
    x.lineTo(R * 0.08, -R * 0.22 + brow * R * 0.06);
  }
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    face(x, R, 'rgb(250,210,90)', 1, 0);
  } else if (kind === 1) {
    x.fillStyle = 'rgb(240,240,250)';
    x.beginPath();
    x.arc(0, 0, R * 0.55, 0, Math.PI);
    x.fill();
    for (let k = -1; k <= 1; k++) disc(x, k * R * 0.25, -R * 0.06, R * 0.18, 'rgb(240,210,160)');
  } else {
    disc(x, 0, 0, R * 0.55, 'rgb(140,220,140)');
    x.fillStyle = 'rgb(60,20,40)';
    x.beginPath();
    x.ellipse(0, R * 0.15, R * 0.35, R * 0.25, 0, 0, Math.PI * 2);
    x.fill();
    disc(x, -R * 0.2, -R * 0.25, R * 0.08, 'rgb(30,25,35)');
    disc(x, R * 0.2, -R * 0.25, R * 0.08, 'rgb(30,25,35)');
  }
}

const LABELS = ['Satisfy', 'Satiate', 'Insatiable'];

export const sat: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(20,14,16)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  // table
  x.fillStyle = 'rgb(130,90,60)';
  x.fillRect(W * 0.35, floor - H * 0.28, W * 0.5, H * 0.04);
  // the kid on the left, tummy grows
  const fill = smooth((tt - 0.8) / 2.6);
  const kx = W * 0.13;
  const happy = smooth((tt - 3.2) / 0.4);
  x.fillStyle = 'rgb(240,140,90)';
  x.beginPath();
  x.ellipse(kx, floor - H * 0.25, H * (0.12 + 0.06 * fill), H * 0.17, 0, 0, Math.PI * 2);
  x.fill();
  x.save();
  x.translate(kx, floor - H * 0.5);
  face(x, H * 0.26, 'rgb(250,200,150)', happy > 0.5 ? 1 : -1, 0);
  x.restore();
  // the bowl and dumplings dropping in
  const bx = W * 0.6;
  const by = floor - H * 0.28;
  for (let k = 0; k < 6; k++) {
    const d = easeBack((tt - 0.8 - k * 0.4) / 0.4);
    if (d <= 0) continue;
    const tx = bx + ((k % 3) - 1) * H * 0.13;
    const ty = by - H * 0.1 - Math.floor(k / 3) * H * 0.1;
    disc(x, tx, ty - (1 - Math.min(1, d)) * H * 0.5, H * 0.075, 'rgb(240,215,165)');
  }
  x.fillStyle = 'rgb(230,235,250)';
  x.beginPath();
  x.arc(bx, by - H * 0.12, H * 0.26, 0.15, Math.PI - 0.15);
  x.fill();
  // crumbs bounce up as each lands: separate dots
  for (let i = 0; i < 40; i++) {
    const k = i % 6;
    const st = 1.15 + k * 0.4 + rnd(i, 1) * 0.3;
    const u = (tt - st) / 0.7;
    if (u < 0 || u > 1) continue;
    const a = -Math.PI * (0.1 + rnd(i, 2) * 0.8);
    const d = u * H * (0.15 + rnd(i, 3) * 0.2);
    disc(x, bx + Math.cos(a) * d * 1.6, by - H * 0.15 + Math.sin(a) * d + u * u * H * 0.2, dot(S), 'rgba(250,225,170,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
