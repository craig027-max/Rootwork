/* Soph (wisdom) — a ~7s story scene: two big round eyes blink open in a dark tree; a wise old owl lights a little lantern, opens a huge book of squiggles and turns its pages while separate star dots swirl up out of the book like bright ideas; then three pictograms (Sophisticated, Philosophy, Sophomore) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(150,110,220)';
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(-R * 0.3, -R * 0.16);
    x.lineTo(-R * 0.3, R * 0.16);
    x.closePath();
    x.fill();
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(R * 0.3, -R * 0.16);
    x.lineTo(R * 0.3, R * 0.16);
    x.closePath();
    x.fill();
    disc(x, 0, 0, R * 0.07, 'rgb(180,140,240)');
  } else if (kind === 1) {
    disc(x, -R * 0.1, R * 0.08, R * 0.16, 'rgb(240,200,160)');
    ell(x, R * 0.14, -R * 0.2, R * 0.16, R * 0.1, 'rgb(230,235,250)');
    disc(x, R * 0.04, -R * 0.06, R * 0.04, 'rgb(230,235,250)');
  } else {
    x.fillStyle = 'rgb(40,40,60)';
    x.beginPath();
    x.moveTo(-R * 0.34, -R * 0.06);
    x.lineTo(0, -R * 0.22);
    x.lineTo(R * 0.34, -R * 0.06);
    x.lineTo(0, R * 0.1);
    x.closePath();
    x.fill();
    x.fillRect(-R * 0.16, R * 0.0, R * 0.32, R * 0.16);
    disc(x, -R * 0.1, R * 0.28, R * 0.05, 'rgb(250,210,80)');
    disc(x, R * 0.1, R * 0.28, R * 0.05, 'rgb(250,210,80)');
  }
}

const LABELS = ['Sophisticated', 'Philosophy', 'Sophomore'];

export const soph: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,20,36)';
  x.fillRect(0, 0, W, H);

  // branch
  line(x, [0, H * 0.82, W, H * 0.78], 'rgb(100,70,50)', Math.max(4, H * 0.05));
  const ox = W * 0.36;
  const oy = H * 0.64;
  const blink = Math.sin(tt * 2.5) > 0.95 ? 0.15 : 1;
  const show = smooth((tt - 0.6) / 0.6);
  // owl body appears out of the dark
  ell(x, ox, oy, H * 0.11, H * 0.14, 'rgba(150,110,80,' + Math.max(0.15, show).toFixed(3) + ')');
  ell(x, ox, oy + H * 0.03, H * 0.07, H * 0.09, 'rgba(210,180,140,' + Math.max(0.1, show).toFixed(3) + ')');
  for (const s of [-1, 1]) {
    disc(x, ox + s * H * 0.045, oy - H * 0.06, H * 0.04, 'rgb(250,240,200)');
    disc(x, ox + s * H * 0.045, oy - H * 0.06, H * 0.02 * blink, 'rgb(30,20,20)');
  }
  x.fillStyle = 'rgb(240,170,60)';
  x.beginPath();
  x.moveTo(ox - H * 0.012, oy - H * 0.03);
  x.lineTo(ox + H * 0.012, oy - H * 0.03);
  x.lineTo(ox, oy - H * 0.005);
  x.closePath();
  x.fill();
  // lantern
  const lit = smooth((tt - 1.0) / 0.3);
  const lx = W * 0.2;
  x.fillStyle = 'rgb(90,80,70)';
  x.fillRect(lx - W * 0.015, H * 0.66, W * 0.03, H * 0.1);
  disc(x, lx, H * 0.71, H * 0.03, 'rgba(255,210,110,' + lit.toFixed(3) + ')');
  // the big book opens and pages turn
  const open = smooth((tt - 1.4) / 0.5);
  const bx = W * 0.56;
  const by = H * 0.72;
  x.fillStyle = 'rgb(160,60,60)';
  x.fillRect(bx - W * 0.12 * open - W * 0.01, by - H * 0.01, W * (0.24 * open + 0.02), H * 0.07);
  x.fillStyle = 'rgb(245,240,225)';
  x.fillRect(bx - W * 0.11 * open, by - H * 0.03, W * 0.22 * open, H * 0.07);
  if (open > 0.5) {
    for (let i = 0; i < 3; i++) {
      line(x, [bx - W * 0.09, by - H * 0.01 + i * H * 0.016, bx - W * 0.03, by - H * 0.01 + i * H * 0.016 + Math.sin(i + tt) * H * 0.003], 'rgb(150,140,130)', 1);
      line(x, [bx + W * 0.03, by - H * 0.01 + i * H * 0.016, bx + W * 0.09, by - H * 0.01 + i * H * 0.016], 'rgb(150,140,130)', 1);
    }
    const turn = tt > 2.0 && tt < 3.6 ? ((tt - 2.0) * 1.5) % 1 : 0;
    if (turn > 0) {
      x.fillStyle = 'rgba(250,248,235,0.9)';
      x.fillRect(bx, by - H * 0.03, W * 0.11 * Math.cos(turn * Math.PI), H * 0.07);
    }
  }
  // separate star dots swirl up from the book
  if (tt > 1.8 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 1.8) * 0.7 + rnd(i, 1)) % 1;
      const a = k * 5 + i;
      disc(x, bx + Math.cos(a) * W * 0.08 * k + (rnd(i, 2) - 0.5) * W * 0.1, by - H * 0.04 - k * H * 0.3, dot(S), 'rgba(255,230,140,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
