/* Plor (weep) — a ~7s story scene: a kid holds a tall ice cream cone; the scoop wobbles and plops onto the ground, big tears fall as separate drops, and then a friend arrives with a fresh cone and the tears stop; then three pictograms (Implore, Deplore, Explore) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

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
    x.fillStyle = 'rgb(250,200,150)';
    x.beginPath();
    x.moveTo(0, R * 0.55);
    x.lineTo(-R * 0.3, -R * 0.1);
    x.quadraticCurveTo(-R * 0.15, -R * 0.6, 0, -R * 0.55);
    x.quadraticCurveTo(R * 0.15, -R * 0.6, R * 0.3, -R * 0.1);
    x.closePath();
    x.fill();
    x.strokeStyle = 'rgb(200,140,100)';
    x.lineWidth = Math.max(1.2, R * 0.05);
    x.beginPath();
    x.moveTo(0, -R * 0.5);
    x.lineTo(0, R * 0.5);
    x.stroke();
  } else if (kind === 1) {
    face(x, R, 'rgb(170,200,250)', -1, 0);
    disc(x, R * 0.22, R * 0.12, R * 0.08, 'rgb(90,170,250)');
  } else {
    disc(x, 0, 0, R * 0.55, 'rgb(230,220,190)');
    x.fillStyle = 'rgb(230,80,80)';
    x.beginPath();
    x.moveTo(0, -R * 0.45);
    x.lineTo(R * 0.12, 0);
    x.lineTo(-R * 0.12, 0);
    x.fill();
    x.fillStyle = 'rgb(90,100,130)';
    x.beginPath();
    x.moveTo(0, R * 0.45);
    x.lineTo(R * 0.12, 0);
    x.lineTo(-R * 0.12, 0);
    x.fill();
  }
}

const LABELS = ['Implore', 'Deplore', 'Explore'];

export const plor: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,16,26)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  x.fillStyle = 'rgb(50,55,65)';
  x.fillRect(0, floor - H * 0.04, W, H * 0.04);
  const kx = W * 0.3;
  const comfort = smooth((tt - 3.2) / 0.4);
  // body
  x.fillStyle = 'rgb(240,140,90)';
  x.fillRect(kx - H * 0.08, floor - H * 0.4, H * 0.16, H * 0.24);
  x.fillStyle = 'rgb(60,60,90)';
  x.fillRect(kx - H * 0.07, floor - H * 0.16, H * 0.05, H * 0.16);
  x.fillRect(kx + H * 0.02, floor - H * 0.16, H * 0.05, H * 0.16);
  x.save();
  x.translate(kx, floor - H * 0.46);
  face(x, H * 0.2, 'rgb(250,200,150)', tt > 1.4 && comfort < 0.5 ? -1 : 1, 0);
  x.restore();
  // the cone, the scoop wobbles and falls
  const cnx = kx + H * 0.16;
  const cny = floor - H * 0.4;
  x.fillStyle = 'rgb(220,170,100)';
  x.beginPath();
  x.moveTo(cnx - H * 0.05, cny);
  x.lineTo(cnx + H * 0.05, cny);
  x.lineTo(cnx, cny + H * 0.14);
  x.fill();
  const fall = smooth((tt - 1.0) / 0.4);
  const wob = tt < 1.0 && tt > 0.4 && !still ? Math.sin(tt * 25) * H * 0.015 : 0;
  disc(x, lerp(cnx + wob, cnx + H * 0.12, fall), lerp(cny - H * 0.05, floor - H * 0.05, fall), H * 0.06 * (fall > 0.99 ? 1.2 : 1), 'rgb(250,170,200)');
  // a friend walks in with a fresh cone
  const fw = smooth((tt - 2.4) / 0.9);
  if (fw > 0.01) {
    const fx = lerp(W * 1.05, W * 0.62, fw);
    x.fillStyle = 'rgb(120,200,140)';
    x.fillRect(fx - H * 0.08, floor - H * 0.4, H * 0.16, H * 0.24);
    x.fillStyle = 'rgb(60,60,90)';
    x.fillRect(fx - H * 0.07, floor - H * 0.16, H * 0.05, H * 0.16);
    x.fillRect(fx + H * 0.02, floor - H * 0.16, H * 0.05, H * 0.16);
    x.save();
    x.translate(fx, floor - H * 0.46);
    face(x, H * 0.2, 'rgb(200,150,110)', 1, 0);
    x.restore();
    const gx = lerp(fx - H * 0.16, kx + H * 0.3, comfort);
    x.fillStyle = 'rgb(220,170,100)';
    x.beginPath();
    x.moveTo(gx - H * 0.05, cny);
    x.lineTo(gx + H * 0.05, cny);
    x.lineTo(gx, cny + H * 0.14);
    x.fill();
    disc(x, gx, cny - H * 0.05, H * 0.06, 'rgb(140,220,170)');
  }
  // tears: separate drops
  for (let i = 0; i < 40; i++) {
    const st = 1.4 + rnd(i, 1) * 1.8;
    const u = (tt - st) / 0.6;
    if (u < 0 || u > 1) continue;
    const side = i % 2 ? 1 : -1;
    const tx = kx + side * H * (0.06 + u * 0.08 + rnd(i, 2) * 0.04);
    const ty = floor - H * 0.48 + u * H * 0.28 + rnd(i, 3) * H * 0.04;
    disc(x, tx, ty, dot(S), 'rgba(120,190,250,' + (1 - u * 0.6).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
