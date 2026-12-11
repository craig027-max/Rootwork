/* Astro (star) — a ~7s story scene: a kid lies on a dark hill under an empty sky; stars blink on one at a time as separate dots, then a shooting star streaks low across and the kid sits up and points; then three pictograms (Astronaut, Astronomy, Asteroid) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function kid(x: CanvasRenderingContext2D, px: number, foot: number, s: number, col: string, smile: number): void {
  disc(x, px, foot - s * 0.85, s * 0.17, 'rgb(250,200,150)');
  x.fillStyle = col;
  x.fillRect(px - s * 0.15, foot - s * 0.66, s * 0.3, s * 0.42);
  x.fillStyle = 'rgb(60,60,90)';
  x.fillRect(px - s * 0.13, foot - s * 0.26, s * 0.1, s * 0.26);
  x.fillRect(px + s * 0.03, foot - s * 0.26, s * 0.1, s * 0.26);
  x.strokeStyle = 'rgb(80,50,40)';
  x.lineWidth = 1.4;
  x.beginPath();
  x.arc(px, foot - s * 0.84, s * 0.08, 0.3 - smile * 0.2, Math.PI - 0.3 + smile * 0.2);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, 0, 0, R * 0.5, 'rgb(235,240,250)');
    x.fillStyle = 'rgb(60,90,150)';
    x.beginPath();
    x.ellipse(0, -R * 0.02, R * 0.34, R * 0.24, 0, 0, Math.PI * 2);
    x.fill();
    disc(x, -R * 0.12, -R * 0.1, R * 0.07, 'rgb(200,220,255)');
  } else if (kind === 1) {
    x.save();
    x.rotate(-0.5);
    x.fillStyle = 'rgb(200,170,90)';
    x.fillRect(-R * 0.5, -R * 0.12, R * 0.9, R * 0.24);
    x.fillRect(R * 0.3, -R * 0.17, R * 0.18, R * 0.34);
    x.restore();
    x.fillStyle = 'rgb(150,150,170)';
    x.fillRect(-R * 0.05, 0, R * 0.1, R * 0.5);
  } else {
    x.fillStyle = 'rgb(150,130,110)';
    x.beginPath();
    x.moveTo(-R * 0.45, -R * 0.1);
    x.lineTo(-R * 0.2, -R * 0.42);
    x.lineTo(R * 0.25, -R * 0.38);
    x.lineTo(R * 0.48, 0);
    x.lineTo(R * 0.25, R * 0.4);
    x.lineTo(-R * 0.3, R * 0.35);
    x.closePath();
    x.fill();
    disc(x, -R * 0.1, -R * 0.05, R * 0.1, 'rgb(110,95,80)');
    disc(x, R * 0.18, R * 0.15, R * 0.08, 'rgb(110,95,80)');
  }
}

const LABELS = ['Astronaut', 'Astronomy', 'Asteroid'];

export const astro: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(8,10,24)';
  x.fillRect(0, 0, W, H);

  // stars blink on one by one: separate dots, kept below the badge row
  for (let i = 0; i < 40; i++) {
    const on = smooth((tt - 0.4 - rnd(i, 1) * 2.6) / 0.25);
    if (on <= 0) continue;
    const sx = rnd(i, 2) * W;
    const sy = H * (0.38 + rnd(i, 3) * 0.3);
    const tw = still ? 1 : 0.7 + 0.3 * Math.sin(tt * 4 + i);
    disc(x, sx, sy, dot(S), 'rgba(255,250,220,' + (on * tw).toFixed(3) + ')');
  }
  // shooting star streaking low across the sky
  const shoot = (tt - 3.0) / 0.7;
  if (shoot > 0 && shoot < 1) {
    const hx = lerp(W * 0.95, W * 0.35, shoot);
    const hy = lerp(H * 0.4, H * 0.6, shoot);
    x.strokeStyle = 'rgba(255,240,180,' + (1 - shoot * 0.5).toFixed(3) + ')';
    x.lineWidth = Math.max(2, H * 0.02);
    x.beginPath();
    x.moveTo(hx, hy);
    x.lineTo(hx + W * 0.1, hy - H * 0.035);
    x.stroke();
    disc(x, hx, hy, H * 0.03, 'rgb(255,250,220)');
  }
  const floor = H * 0.95;
  x.fillStyle = 'rgb(30,55,40)';
  x.beginPath();
  x.ellipse(W * 0.2, floor + H * 0.12, W * 0.3, H * 0.24, 0, Math.PI, 0);
  x.fill();
  // the kid lies down, then sits up and points at the streak
  const up = smooth((tt - 3.3) / 0.4);
  const kx = W * 0.18;
  if (up < 0.5) {
    disc(x, kx - W * 0.06, floor - H * 0.13, H * 0.07, 'rgb(250,200,150)');
    x.fillStyle = 'rgb(120,170,240)';
    x.fillRect(kx - W * 0.03, floor - H * 0.17, W * 0.1, H * 0.08);
  } else {
    kid(x, kx, floor - H * 0.05, H * 0.42, 'rgb(120,170,240)', 1);
    x.strokeStyle = 'rgb(250,200,150)';
    x.lineWidth = Math.max(2, H * 0.03);
    x.beginPath();
    x.moveTo(kx + H * 0.06, floor - H * 0.3);
    x.lineTo(kx + H * 0.06 + W * 0.05 * up, floor - H * 0.4);
    x.stroke();
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
