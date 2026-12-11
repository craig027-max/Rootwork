/* Pos (place / put) — a ~7s story scene: an empty shape-sorter board sits on the floor with three holes; a circle, a square and a triangle float in one at a time, turn to line up, and drop neatly into their matching holes with a little puff of separate dots each; then three pictograms (Position, Compose, Deposit) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function shape(x: CanvasRenderingContext2D, kind: number, cx: number, cy: number, r: number, col: string): void {
  x.fillStyle = col;
  x.beginPath();
  if (kind === 0) {
    x.arc(cx, cy, r, 0, Math.PI * 2);
  } else if (kind === 1) {
    x.rect(cx - r, cy - r, r * 2, r * 2);
  } else {
    x.moveTo(cx, cy - r * 1.1);
    x.lineTo(cx + r * 1.1, cy + r * 0.8);
    x.lineTo(cx - r * 1.1, cy + r * 0.8);
    x.closePath();
  }
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(240,90,90)';
    x.beginPath();
    x.arc(0, -R * 0.12, R * 0.3, Math.PI * 0.85, Math.PI * 0.15);
    x.lineTo(0, R * 0.48);
    x.closePath();
    x.fill();
    disc(x, 0, -R * 0.12, R * 0.12, 'rgb(250,245,245)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(200,205,220)';
    for (let k = 0; k < 4; k++) x.fillRect(-R * 0.5, -R * 0.3 + k * R * 0.16, R, R * 0.03);
    disc(x, -R * 0.18, R * 0.12, R * 0.1, 'rgb(250,210,90)');
    disc(x, R * 0.2, -R * 0.04, R * 0.1, 'rgb(250,210,90)');
    x.fillStyle = 'rgb(250,210,90)';
    x.fillRect(-R * 0.1, -R * 0.38, R * 0.04, R * 0.5);
    x.fillRect(R * 0.28, -R * 0.5, R * 0.04, R * 0.46);
  } else {
    x.fillStyle = 'rgb(120,150,200)';
    x.fillRect(-R * 0.4, -R * 0.05, R * 0.8, R * 0.48);
    x.fillStyle = 'rgb(40,40,60)';
    x.fillRect(-R * 0.18, -R * 0.05, R * 0.36, R * 0.07);
    disc(x, 0, -R * 0.3, R * 0.18, 'rgb(250,200,70)');
  }
}

const LABELS = ['Position', 'Compose', 'Deposit'];

export const pos: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(20,18,28)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.92;
  x.fillStyle = 'rgb(80,70,80)';
  x.fillRect(0, floor, W, H - floor);
  // the board with three holes
  const by = floor - H * 0.16;
  x.fillStyle = 'rgb(200,150,90)';
  x.fillRect(W * 0.2, by, W * 0.6, H * 0.16);
  const holes = [0.3, 0.5, 0.7];
  const cols = ['rgb(240,100,110)', 'rgb(120,190,250)', 'rgb(250,210,90)'];
  const r = H * 0.055;
  holes.forEach((hx, k) => {
    shape(x, k, W * hx, by + H * 0.08, r * 1.1, 'rgb(70,50,40)');
  });
  holes.forEach((hx, k) => {
    const go = easeBack((tt - 0.8 - k * 0.8) / 0.7);
    const g = Math.min(1, Math.max(0, go));
    const sx = lerp(W * (0.15 + k * 0.35), W * hx, g);
    const sy = lerp(H * 0.42, by + H * 0.08, g);
    x.save();
    x.translate(sx, sy);
    x.rotate((1 - g) * (k + 1) * 0.9);
    shape(x, k, 0, 0, r, cols[k] ?? 'rgb(250,250,250)');
    x.restore();
  });
  // puffs: separate dots popping out round each hole as its shape lands
  for (let i = 0; i < 60; i++) {
    const k = i % 3;
    const st = 1.4 + k * 0.8 + rnd(i, 1) * 0.3;
    const u = (tt - st) / 0.7;
    if (u < 0 || u > 1) continue;
    const a = rnd(i, 2) * Math.PI * 2;
    const rr = H * (0.06 + 0.1 * u) * (0.7 + rnd(i, 3) * 0.5);
    disc(x, W * (holes[k] ?? 0.5) + Math.cos(a) * rr * 1.4, by + H * 0.06 + Math.sin(a) * rr * 0.6 - u * H * 0.05, dot(S), 'rgba(250,240,200,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
