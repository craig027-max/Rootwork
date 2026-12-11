/* Pro (forward) — a ~7s story scene: a little rocket waits on its side on a launch rail; its engine sputters, then roars, and it shoots forward across the sky toward a far planet, leaving separate exhaust specks behind; then three pictograms (Propose, Propel, Prologue) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function rocket(x: CanvasRenderingContext2D, px: number, py: number, s: number, flame: number): void {
  if (flame > 0.01) {
    x.fillStyle = 'rgb(250,170,60)';
    x.beginPath();
    x.moveTo(px - s * 0.5, py - s * 0.12);
    x.lineTo(px - s * (0.5 + 0.5 * flame), py);
    x.lineTo(px - s * 0.5, py + s * 0.12);
    x.fill();
  }
  x.fillStyle = 'rgb(230,235,245)';
  x.beginPath();
  x.moveTo(px - s * 0.5, py - s * 0.16);
  x.lineTo(px + s * 0.25, py - s * 0.16);
  x.quadraticCurveTo(px + s * 0.55, py, px + s * 0.25, py + s * 0.16);
  x.lineTo(px - s * 0.5, py + s * 0.16);
  x.closePath();
  x.fill();
  disc(x, px + s * 0.12, py, s * 0.07, 'rgb(120,190,250)');
  x.fillStyle = 'rgb(230,80,90)';
  x.beginPath();
  x.moveTo(px - s * 0.5, py - s * 0.16);
  x.lineTo(px - s * 0.62, py - s * 0.32);
  x.lineTo(px - s * 0.3, py - s * 0.16);
  x.moveTo(px - s * 0.5, py + s * 0.16);
  x.lineTo(px - s * 0.62, py + s * 0.32);
  x.lineTo(px - s * 0.3, py + s * 0.16);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(200,60,90)';
    x.fillRect(-R * 0.45, R * 0.0, R * 0.9, R * 0.45);
    x.strokeStyle = 'rgb(250,210,90)';
    x.lineWidth = Math.max(1.6, R * 0.1);
    x.beginPath();
    x.arc(0, -R * 0.15, R * 0.2, 0, Math.PI * 2);
    x.stroke();
    disc(x, 0, -R * 0.4, R * 0.09, 'rgb(180,230,255)');
  } else if (kind === 1) {
    disc(x, 0, 0, R * 0.1, 'rgb(220,220,230)');
    x.fillStyle = 'rgb(150,200,250)';
    for (let k = 0; k < 3; k++) {
      x.save();
      x.rotate(k * Math.PI * 2 / 3);
      x.beginPath();
      x.ellipse(0, -R * 0.3, R * 0.12, R * 0.26, 0.3, 0, Math.PI * 2);
      x.fill();
      x.restore();
    }
  } else {
    x.fillStyle = 'rgb(180,40,60)';
    x.beginPath();
    x.moveTo(-R * 0.6, -R * 0.5);
    x.lineTo(-R * 0.1, -R * 0.5);
    x.quadraticCurveTo(-R * 0.25, 0, -R * 0.45, R * 0.5);
    x.lineTo(-R * 0.6, R * 0.5);
    x.fill();
    x.beginPath();
    x.moveTo(R * 0.6, -R * 0.5);
    x.lineTo(R * 0.1, -R * 0.5);
    x.quadraticCurveTo(R * 0.25, 0, R * 0.45, R * 0.5);
    x.lineTo(R * 0.6, R * 0.5);
    x.fill();
    disc(x, 0, R * 0.2, R * 0.12, 'rgb(250,210,90)');
  }
}

const LABELS = ['Propose', 'Propel', 'Prologue'];

export const proPre: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(8,10,26)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  // far planet low on the right
  disc(x, W * 0.9, H * 0.7, H * 0.13, 'rgb(150,120,230)');
  x.strokeStyle = 'rgba(220,200,250,0.7)';
  x.lineWidth = Math.max(1.4, H * 0.015);
  x.beginPath();
  x.ellipse(W * 0.9, H * 0.7, H * 0.22, H * 0.05, -0.3, 0, Math.PI * 2);
  x.stroke();
  // launch rail
  x.fillStyle = 'rgb(90,90,110)';
  x.fillRect(W * 0.04, floor - H * 0.18, W * 0.22, H * 0.03);
  const sput = tt > 0.8 && tt < 1.5 ? (Math.sin(tt * 30) > 0 ? 0.4 : 0.1) : 0;
  const go = smooth((tt - 1.5) / 1.8);
  const px = lerp(W * 0.15, W * 0.76, go);
  const py = lerp(floor - H * 0.3, H * 0.62, go);
  const flame = go > 0 && go < 1 ? 1 : sput;
  rocket(x, px, py, H * 0.55, still ? 0 : flame);
  // exhaust specks behind: separate dots
  for (let i = 0; i < 46; i++) {
    const st = 0.9 + rnd(i, 1) * 2.4;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const g0 = smooth((st - 1.5) / 1.8);
    const ox = lerp(W * 0.15, W * 0.76, g0) - H * 0.4;
    const oy = lerp(floor - H * 0.3, H * 0.62, g0);
    disc(x, ox - u * W * (0.04 + rnd(i, 2) * 0.08), oy + (rnd(i, 3) - 0.5) * H * 0.2 * (0.4 + u), dot(S), 'rgba(255,' + (i % 2 ? '190,90' : '235,190') + ',' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
