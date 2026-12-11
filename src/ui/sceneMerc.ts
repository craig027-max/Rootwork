/* Merc (trade) — a ~7s story scene: two little market stalls sit in the dark; a lamp lights each, a coin hops from one stall to the other and an apple hops back, with separate glints; then three pictograms (Merchant, Commerce, Commercial) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function stall(x: CanvasRenderingContext2D, px: number, floor: number, s: number, col: string): void {
  x.fillStyle = 'rgb(120,80,50)';
  x.fillRect(px - s * 0.5, floor - s * 0.45, s, s * 0.45);
  x.fillRect(px - s * 0.48, floor - s, s * 0.06, s * 0.6);
  x.fillRect(px + s * 0.42, floor - s, s * 0.06, s * 0.6);
  for (let i = 0; i < 4; i++) {
    x.fillStyle = i % 2 ? 'rgb(250,245,235)' : col;
    x.fillRect(px - s * 0.55 + i * s * 0.275, floor - s * 1.08, s * 0.275, s * 0.2);
  }
}

function coin(x: CanvasRenderingContext2D, px: number, py: number, r: number): void {
  disc(x, px, py, r, 'rgb(250,200,70)');
  disc(x, px, py, r * 0.6, 'rgb(230,170,40)');
}

function apple(x: CanvasRenderingContext2D, px: number, py: number, r: number): void {
  disc(x, px, py, r, 'rgb(230,70,70)');
  x.fillStyle = 'rgb(110,200,110)';
  x.fillRect(px, py - r * 1.5, r * 0.5, r * 0.5);
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(200,220,240)';
    x.lineWidth = Math.max(1.6, R * 0.1);
    x.beginPath();
    x.moveTo(-R * 0.6, -R * 0.4);
    x.lineTo(-R * 0.4, -R * 0.4);
    x.lineTo(-R * 0.25, R * 0.2);
    x.lineTo(R * 0.5, R * 0.2);
    x.lineTo(R * 0.6, -R * 0.25);
    x.lineTo(-R * 0.33, -R * 0.25);
    x.stroke();
    disc(x, -R * 0.15, R * 0.45, R * 0.12, 'rgb(200,220,240)');
    disc(x, R * 0.4, R * 0.45, R * 0.12, 'rgb(200,220,240)');
  } else if (kind === 1) {
    disc(x, 0, 0, R * 0.55, 'rgb(90,160,240)');
    x.strokeStyle = 'rgb(160,230,170)';
    x.lineWidth = Math.max(1.4, R * 0.08);
    x.beginPath();
    x.ellipse(0, 0, R * 0.22, R * 0.55, 0, 0, Math.PI * 2);
    x.moveTo(-R * 0.55, 0);
    x.lineTo(R * 0.55, 0);
    x.stroke();
  } else {
    x.fillStyle = 'rgb(80,90,120)';
    x.fillRect(-R * 0.6, -R * 0.4, R * 1.2, R * 0.8);
    x.fillStyle = 'rgb(140,210,250)';
    x.fillRect(-R * 0.5, -R * 0.3, R * 1.0, R * 0.6);
    x.fillStyle = 'rgb(80,90,120)';
    x.fillRect(-R * 0.2, R * 0.4, R * 0.4, R * 0.12);
  }
}

const LABELS = ['Merchant', 'Commerce', 'Commercial'];

export const merc: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,16,22)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  const s = H * 0.5;
  const lx = W * 0.15;
  const rx = W * 0.85;
  x.fillStyle = 'rgb(40,46,52)';
  x.fillRect(0, floor, W, H - floor);
  const lit = smooth((tt - 0.3) / 0.6);
  if (lit > 0.01) {
    x.fillStyle = 'rgba(250,220,140,' + (0.12 * lit).toFixed(3) + ')';
    x.beginPath();
    x.ellipse(lx, floor - s * 0.5, s * 0.8, s * 0.6, 0, 0, Math.PI * 2);
    x.ellipse(rx, floor - s * 0.5, s * 0.8, s * 0.6, 0, 0, Math.PI * 2);
    x.fill();
  }
  stall(x, lx, floor, s, 'rgb(90,200,190)');
  stall(x, rx, floor, s, 'rgb(240,130,90)');
  for (let k = 0; k < 3; k++) apple(x, rx - s * 0.25 + k * s * 0.25, floor - s * 0.52, s * 0.08);
  for (let k = 0; k < 2; k++) coin(x, lx - s * 0.15 + k * s * 0.3, floor - s * 0.52, s * 0.08);
  const c = smooth((tt - 1.0) / 1.2);
  const a = smooth((tt - 2.3) / 1.2);
  const top = floor - s * 1.25;
  const arcY = (u: number): number => lerp(floor - s * 0.6, top, Math.sin(u * Math.PI)) ;
  coin(x, lerp(lx + s * 0.2, rx - s * 0.2, c), c > 0 && c < 1 ? arcY(c) : floor - s * 0.6, s * 0.16);
  apple(x, lerp(rx - s * 0.2, lx + s * 0.2, a), a > 0 && a < 1 ? arcY(a) : floor - s * 0.6, s * 0.16);
  // glints as goods change hands: separate dots
  for (let i = 0; i < 36; i++) {
    const st = 1.2 + rnd(i, 1) * 2.6;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const gx = lerp(W * 0.3, W * 0.7, rnd(i, 2));
    const gy = floor - s * (0.4 + rnd(i, 3) * 0.6);
    disc(x, gx, gy - u * H * 0.05, dot(S), 'rgba(250,' + (i % 2 ? '210,90' : '240,200') + ',' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
