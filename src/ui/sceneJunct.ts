/* Junct (join) — a ~7s story scene: two railway tracks curve in from the left and right toward a single meeting point; a little toy engine chugs along each, puffing separate steam dots, and they meet at the junction and couple together with a click, then roll off as one; then three pictograms (Junction, Conjunction, Juncture) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function engine(x: CanvasRenderingContext2D, px: number, py: number, s: number, col: string, dir: number): void {
  x.fillStyle = col;
  x.fillRect(px - s * 0.5, py - s * 0.4, s, s * 0.32);
  x.fillRect(px - dir * s * 0.45, py - s * 0.7, s * 0.35 * (dir > 0 ? 1 : 1), s * 0.32);
  x.fillStyle = 'rgb(60,60,70)';
  x.fillRect(px + dir * s * 0.2 - s * 0.06, py - s * 0.6, s * 0.12, s * 0.22);
  disc(x, px - s * 0.28, py - s * 0.05, s * 0.12, 'rgb(40,40,50)');
  disc(x, px + s * 0.28, py - s * 0.05, s * 0.12, 'rgb(40,40,50)');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(200,200,215)';
    x.lineWidth = Math.max(3, R * 0.2);
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-R * 0.4, -R * 0.4);
    x.lineTo(0, 0);
    x.lineTo(R * 0.4, -R * 0.4);
    x.moveTo(0, 0);
    x.lineTo(0, R * 0.45);
    x.stroke();
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(250,200,90)';
    x.lineWidth = Math.max(2, R * 0.12);
    x.beginPath();
    x.ellipse(-R * 0.18, 0, R * 0.28, R * 0.16, 0, 0, Math.PI * 2);
    x.stroke();
    x.strokeStyle = 'rgb(120,190,250)';
    x.beginPath();
    x.ellipse(R * 0.18, 0, R * 0.28, R * 0.16, 0, 0, Math.PI * 2);
    x.stroke();
  } else {
    x.fillStyle = 'rgb(220,220,235)';
    x.fillRect(-R * 0.5, -R * 0.15, R * 0.34, R * 0.3);
    x.fillRect(-R * 0.16, -R * 0.08, R * 0.12, R * 0.05);
    x.fillRect(-R * 0.16, R * 0.03, R * 0.12, R * 0.05);
    x.fillStyle = 'rgb(240,140,90)';
    x.fillRect(R * 0.08, -R * 0.2, R * 0.42, R * 0.4);
    x.fillStyle = 'rgb(60,40,40)';
    x.fillRect(R * 0.08, -R * 0.09, R * 0.06, R * 0.06);
    x.fillRect(R * 0.08, R * 0.03, R * 0.06, R * 0.06);
  }
}

const LABELS = ['Junction', 'Conjunction', 'Juncture'];

export const junct: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,20,28)';
  x.fillRect(0, 0, W, H);

  const ground = H * 0.9;
  x.fillStyle = 'rgb(70,100,70)';
  x.fillRect(0, H * 0.55, W, H * 0.45);
  const mx = W * 0.5;
  const my = ground - H * 0.04;
  // the two curving tracks meeting in the middle, then one track on
  x.strokeStyle = 'rgb(150,120,90)';
  x.lineWidth = Math.max(3, H * 0.04);
  x.beginPath();
  x.moveTo(0, H * 0.62);
  x.quadraticCurveTo(W * 0.3, H * 0.64, mx, my);
  x.moveTo(W, H * 0.62);
  x.quadraticCurveTo(W * 0.7, H * 0.64, mx, my);
  x.stroke();
  const meet = smooth((tt - 0.6) / 2.2);
  const q = (a: number, b: number, c: number, k: number): number => (1 - k) * (1 - k) * a + 2 * (1 - k) * k * b + k * k * c;
  const lxp = q(0, W * 0.3, mx - W * 0.06, meet);
  const lyp = q(H * 0.62, H * 0.64, my, meet);
  const rxp = q(W, W * 0.7, mx + W * 0.06, meet);
  const ryp = q(H * 0.62, H * 0.64, my, meet);
  const couple = smooth((tt - 2.9) / 0.3);
  engine(x, lxp, lyp, H * 0.2, 'rgb(240,100,90)', 1);
  engine(x, rxp, ryp, H * 0.2, 'rgb(90,150,230)', -1);
  if (couple > 0) {
    x.fillStyle = 'rgb(250,220,110)';
    x.fillRect(mx - W * 0.02, my - H * 0.06, W * 0.04, H * 0.03);
  }
  // steam: separate puffs rising from both chimneys while they chug in
  for (let i = 0; i < 60; i++) {
    const left = i % 2 === 0;
    const st = 0.6 + rnd(i, 1) * 2.4;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const g = smooth((st - 0.6) / 2.2);
    const cx = left ? q(0, W * 0.3, mx - W * 0.06, g) + H * 0.04 : q(W, W * 0.7, mx + W * 0.06, g) - H * 0.04;
    const cy = q(H * 0.62, H * 0.64, my, g) - H * 0.14;
    disc(x, cx + (rnd(i, 2) - 0.5) * W * 0.04, cy - u * H * 0.12, dot(S), 'rgba(230,235,245,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
