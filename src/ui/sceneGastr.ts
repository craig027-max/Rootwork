/* Gastr (stomach) — a ~7s story scene: a soft bean shape glows in the dark, then separate bites
   of food tumble down into it, it churns with little bubbles, and settles happily; then three
   pictograms (gastric, gastronomy, gastropod) snap together. No words unless opts.reveal; reduced
   motion is one calm frame. */

import { TAU, disc, glow, p0, p1, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function bean(x: CanvasRenderingContext2D, px: number, py: number, s: number, wob: number, fill: string): void {
  x.fillStyle = fill;
  x.beginPath();
  x.moveTo(px - s * 0.2, py - s * 0.5);
  x.quadraticCurveTo(px - s * 0.15, py - s * 0.15, px + s * 0.1, py - s * 0.2);
  x.quadraticCurveTo(px + s * (0.55 + wob), py - s * 0.3, px + s * 0.4, py + s * 0.15);
  x.quadraticCurveTo(px + s * 0.25, py + s * 0.5, px - s * 0.15, py + s * 0.35);
  x.quadraticCurveTo(px - s * (0.45 + wob), py + s * 0.2, px - s * 0.35, py - s * 0.1);
  x.quadraticCurveTo(px - s * 0.35, py - s * 0.35, px - s * 0.3, py - s * 0.5);
  x.closePath();
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) bean(x, 0, R * 0.05, R * 1.1, 0, 'rgb(245,150,160)');
  else if (kind === 1) {
    disc(x, 0, R * 0.1, R * 0.5, 'rgb(240,240,250)');
    disc(x, 0, R * 0.1, R * 0.32, 'rgb(250,180,90)');
    x.fillStyle = 'rgb(200,200,215)';
    x.fillRect(-R * 0.72, -R * 0.35, R * 0.08, R * 0.85);
    x.fillRect(R * 0.64, -R * 0.35, R * 0.08, R * 0.85);
  } else {
    x.fillStyle = 'rgb(170,200,120)';
    x.beginPath();
    x.ellipse(0, R * 0.38, R * 0.62, R * 0.14, 0, 0, TAU);
    x.fill();
    disc(x, R * 0.05, R * 0.02, R * 0.36, 'rgb(220,160,100)');
    x.strokeStyle = 'rgb(150,100,60)';
    x.lineWidth = R * 0.07;
    x.beginPath();
    x.arc(R * 0.05, R * 0.02, R * 0.18, 0, TAU * 0.8);
    x.stroke();
    x.strokeStyle = 'rgb(170,200,120)';
    x.beginPath();
    x.moveTo(-R * 0.45, R * 0.3);
    x.lineTo(-R * 0.55, -R * 0.1);
    x.stroke();
  }
}

const LABELS = ['Gastric', 'Gastronomy', 'Gastropod'];
export const gastr: SceneFn = (x, W, H, t, pal, opts) => {
  const tt = opts?.still === true ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const belly = p0(pal);
  const bite = p1(pal);
  x.fillStyle = 'rgba(7,6,15,0.94)';
  x.fillRect(0, 0, W, H);
  const bx = W * 0.5;
  const by = H * 0.68;
  const s = H * 0.6;
  const a = smooth(tt / 0.8);
  const churn = tt > 2.6 && tt < 3.8 ? Math.sin(tt * 12) * 0.06 : 0;
  const happy = smooth((tt - 3.8) / 0.4);
  if (happy > 0.01) glow(x, bx, by, s * 0.8, belly, 0.35 * happy);
  if (tt < 0.8) glow(x, bx, by, s * 0.6, belly, 0.42);
  if (tt > 0.55) {
    x.strokeStyle = `rgba(${bite},0.65)`;
    x.lineWidth = Math.max(2.5, s * 0.07);
    x.beginPath();
    x.moveTo(bx, H * 0.06);
    x.quadraticCurveTo(bx + s * 0.22, by - s * 1.05, bx, by - s * 0.58);
    x.stroke();
    disc(x, bx, H * 0.1, s * 0.055, `rgb(${bite})`);
  }
  bean(x, bx, by, s, churn, `rgba(${belly},${a.toFixed(3)})`);
  // bites of food tumble down: separate dots
  for (let i = 0; i < 14; i++) {
    const st = 0.9 + i * 0.13;
    const u = (tt - st) / 0.8;
    if (u < 0 || u > 1) continue;
    if (happy > 0.55) continue;
    const px = lerp(W * (0.2 + rnd(i, 1) * 0.6), bx + (rnd(i, 2) - 0.5) * s * 0.2, u);
    const py = lerp(-4 + rnd(i, 3) * 8, by - s * 0.3, u * u);
    disc(x, px, py, dot(S) * 1.1, `rgb(${i % 2 ? bite : belly})`);
  }
  // churning bubbles inside
  if (tt > 2.6 && tt < 3.9) {
    for (let i = 0; i < 6; i++) {
      const u = ((tt - 2.6) * 1.5 + rnd(i, 4)) % 1;
      disc(x, bx + (rnd(i, 5) - 0.5) * s * 0.5, by + s * 0.2 - u * s * 0.4, dot(S), `rgba(${bite},${(1 - u).toFixed(3)})`);
    }
  }
  if (happy > 0.45) {
    for (let i = 0; i < 10; i++) {
      const px = bx + (rnd(i, 1) - 0.5) * s * 0.38;
      const py = by + (rnd(i, 2) - 0.5) * s * 0.28;
      disc(x, px, py, dot(S) * 1.05, `rgb(${i % 2 ? bite : belly})`);
    }
  }
  if (happy > 0.01) {
    x.strokeStyle = 'rgba(120,40,60,' + happy.toFixed(3) + ')';
    x.lineWidth = Math.max(2, 2.5 * S);
    x.beginPath();
    x.arc(bx, by, s * 0.12, 0.2, Math.PI - 0.2);
    x.stroke();
    disc(x, bx - s * 0.12, by - s * 0.08, s * 0.03, 'rgba(120,40,60,' + happy.toFixed(3) + ')');
    disc(x, bx + s * 0.12, by - s * 0.08, s * 0.03, 'rgba(120,40,60,' + happy.toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, opts?.still === true);
};
