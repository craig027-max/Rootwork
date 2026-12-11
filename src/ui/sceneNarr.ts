/* Narr (tale) — a ~7s story scene: a closed book glows beside a little campfire; its cover flips open, pages flutter, and shadow shapes rise out of it, a castle and a flying dragon, while separate sparks float up; then three pictograms (Narrative, Narrator, Narration) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function book(x: CanvasRenderingContext2D, px: number, py: number, s: number, open: number): void {
  x.fillStyle = 'rgb(120,60,50)';
  x.fillRect(px - s * 0.5, py - s * 0.08, s, s * 0.08);
  x.fillStyle = 'rgb(245,235,210)';
  x.beginPath();
  x.moveTo(px, py - s * 0.05);
  x.quadraticCurveTo(px - s * 0.25, py - s * 0.1 - s * 0.2 * open, px - s * 0.48, py - s * 0.08 - s * 0.05 * open);
  x.lineTo(px - s * 0.48, py - s * 0.05);
  x.closePath();
  x.moveTo(px, py - s * 0.05);
  x.quadraticCurveTo(px + s * 0.25, py - s * 0.1 - s * 0.2 * open, px + s * 0.48, py - s * 0.08 - s * 0.05 * open);
  x.lineTo(px + s * 0.48, py - s * 0.05);
  x.closePath();
  x.fill();
  if (open < 0.5) {
    x.fillStyle = 'rgb(150,70,60)';
    x.fillRect(px - s * 0.48, py - s * 0.2, s * 0.96, s * 0.15);
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    book(x, 0, R * 0.25, R * 1.2, 1);
    disc(x, 0, -R * 0.3, R * 0.15, 'rgb(250,210,90)');
  } else if (kind === 1) {
    disc(x, -R * 0.15, 0, R * 0.38, 'rgb(250,200,150)');
    x.fillStyle = 'rgb(160,60,70)';
    x.beginPath();
    x.ellipse(-R * 0.02, R * 0.1, R * 0.12, R * 0.08, 0, 0, Math.PI * 2);
    x.fill();
    x.strokeStyle = 'rgb(150,210,250)';
    x.lineWidth = Math.max(1.4, R * 0.08);
    x.beginPath();
    x.arc(R * 0.1, R * 0.05, R * 0.35, -0.6, 0.6);
    x.moveTo(R * 0.1 + R * 0.5 * Math.cos(-0.6), R * 0.05 + R * 0.5 * Math.sin(-0.6));
    x.arc(R * 0.1, R * 0.05, R * 0.5, -0.6, 0.6);
    x.stroke();
  } else {
    x.fillStyle = 'rgb(230,235,250)';
    x.beginPath();
    x.ellipse(0, -R * 0.05, R * 0.58, R * 0.4, 0, 0, Math.PI * 2);
    x.fill();
    x.beginPath();
    x.moveTo(-R * 0.3, R * 0.25);
    x.lineTo(-R * 0.45, R * 0.55);
    x.lineTo(-R * 0.05, R * 0.3);
    x.fill();
    for (let k = -1; k <= 1; k++) disc(x, k * R * 0.22, -R * 0.05, R * 0.07, 'rgb(60,60,90)');
  }
}

const LABELS = ['Narrative', 'Narrator', 'Narration'];

export const narr: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(12,10,22)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  x.fillStyle = 'rgb(30,40,30)';
  x.fillRect(0, floor - H * 0.05, W, H * 0.05);
  // campfire on the left
  const fx = W * 0.15;
  for (let k = -1; k <= 1; k++) {
    const fh = H * (0.14 + 0.05 * Math.sin(tt * 9 + k * 2)) * (k === 0 ? 1.3 : 1);
    x.fillStyle = k === 0 ? 'rgb(250,200,80)' : 'rgb(240,110,50)';
    x.beginPath();
    x.moveTo(fx + k * W * 0.025 - W * 0.022, floor - H * 0.05);
    x.lineTo(fx + k * W * 0.025, floor - H * 0.05 - fh);
    x.lineTo(fx + k * W * 0.025 + W * 0.022, floor - H * 0.05);
    x.fill();
  }
  // the book
  const bx = W * 0.42;
  const open = smooth((tt - 0.8) / 0.5);
  x.fillStyle = 'rgba(255,230,150,' + (0.1 + 0.15 * open).toFixed(3) + ')';
  x.beginPath();
  x.ellipse(bx, floor - H * 0.12, W * 0.14, H * 0.12, 0, 0, Math.PI * 2);
  x.fill();
  book(x, bx, floor - H * 0.05, W * 0.26, open);
  // shapes rise from the pages: a castle on the right, a dragon flying
  const rise = smooth((tt - 1.5) / 1.0);
  if (rise > 0.01) {
    const cx = W * 0.75;
    const cb = floor - H * 0.05;
    const ch = H * 0.4 * rise;
    x.fillStyle = 'rgba(150,140,200,' + (0.85 * rise).toFixed(3) + ')';
    x.fillRect(cx - W * 0.08, cb - ch * 0.6, W * 0.16, ch * 0.6);
    x.fillRect(cx - W * 0.1, cb - ch, W * 0.045, ch);
    x.fillRect(cx + W * 0.055, cb - ch, W * 0.045, ch);
    x.fillStyle = 'rgb(20,16,30)';
    x.beginPath();
    x.arc(cx, cb, W * 0.03, Math.PI, 0);
    x.fill();
  }
  const fly = smooth((tt - 2.2) / 1.6);
  if (fly > 0.01) {
    const dx = lerp(bx, W * 0.62, fly);
    const dy = lerp(floor - H * 0.2, H * 0.48, fly) + Math.sin(fly * 6) * H * 0.03;
    const flap = still ? 0.5 : Math.sin(tt * 12);
    x.fillStyle = 'rgb(110,200,140)';
    x.beginPath();
    x.ellipse(dx, dy, W * 0.04, H * 0.04, 0, 0, Math.PI * 2);
    x.fill();
    disc(x, dx + W * 0.045, dy - H * 0.03, H * 0.035, 'rgb(110,200,140)');
    x.beginPath();
    x.moveTo(dx - W * 0.02, dy);
    x.lineTo(dx - W * 0.01, dy - H * 0.14 * flap);
    x.lineTo(dx + W * 0.02, dy);
    x.fill();
    x.beginPath();
    x.moveTo(dx - W * 0.035, dy);
    x.lineTo(dx - W * 0.08, dy + H * 0.03);
    x.lineTo(dx - W * 0.035, dy + H * 0.02);
    x.fill();
  }
  // sparks float up from the fire and the pages: separate dots
  for (let i = 0; i < 40; i++) {
    const st = 0.6 + rnd(i, 1) * 3.4;
    const u = (tt - st) / 1.2;
    if (u < 0 || u > 1) continue;
    const ox = i % 2 ? fx : bx;
    const sx = ox + (rnd(i, 2) - 0.5) * W * 0.12 + Math.sin(u * 5 + i) * W * 0.015;
    const sy = floor - H * 0.15 - u * H * (0.3 + rnd(i, 3) * 0.15);
    disc(x, sx, sy, dot(S), 'rgba(255,' + (i % 2 ? '170,80' : '235,170') + ',' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
