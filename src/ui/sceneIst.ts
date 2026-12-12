/* Ist (one who) — a ~7s story scene: a blank easel stands alone; a kid walks up, dips a brush and swishes bold color strokes onto the canvas while separate paint-fleck dots fly, then a beret pops onto the kid's head; then three pictograms (Artist, Scientist, Pianist) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    ell(x, 0, 0, R * 0.42, R * 0.32, 'rgb(220,180,130)');
    disc(x, R * 0.18, R * 0.12, R * 0.08, 'rgb(40,46,60)');
    disc(x, -R * 0.2, -R * 0.08, R * 0.08, 'rgb(240,80,80)');
    disc(x, 0, -R * 0.16, R * 0.08, 'rgb(80,160,240)');
    disc(x, -R * 0.06, R * 0.14, R * 0.08, 'rgb(250,210,60)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(200,230,250)';
    x.beginPath();
    x.moveTo(-R * 0.1, -R * 0.4);
    x.lineTo(R * 0.1, -R * 0.4);
    x.lineTo(R * 0.1, -R * 0.1);
    x.lineTo(R * 0.34, R * 0.36);
    x.lineTo(-R * 0.34, R * 0.36);
    x.lineTo(-R * 0.1, -R * 0.1);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(120,220,120)';
    x.fillRect(-R * 0.26, R * 0.14, R * 0.52, R * 0.22);
  } else {
    x.fillStyle = 'rgb(240,240,245)';
    x.fillRect(-R * 0.42, -R * 0.2, R * 0.84, R * 0.4);
    x.fillStyle = 'rgb(30,30,40)';
    for (let i = 0; i < 5; i++) if (i !== 2) x.fillRect(-R * 0.32 + i * R * 0.16, -R * 0.2, R * 0.08, R * 0.22);
  }
}

const LABELS = ['Artist', 'Scientist', 'Pianist'];

export const ist: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(32,28,40)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(110,80,60)';
  x.fillRect(0, H * 0.9, W, H * 0.1);
  // easel and canvas
  const ex = W * 0.62;
  line(x, [ex - W * 0.06, H * 0.9, ex, H * 0.4, ex + W * 0.06, H * 0.9], 'rgb(160,120,80)', Math.max(2, H * 0.025));
  x.fillStyle = 'rgb(245,242,235)';
  x.fillRect(ex - W * 0.09, H * 0.42, W * 0.18, H * 0.3);
  const cols = ['rgb(240,80,80)', 'rgb(80,160,240)', 'rgb(250,200,60)'];
  for (let s = 0; s < 3; s++) {
    const k = smooth((tt - 1.6 - s * 0.6) / 0.5);
    if (k <= 0) continue;
    const y = H * (0.5 + s * 0.08);
    line(x, [ex - W * 0.07, y, ex - W * 0.07 + W * 0.14 * k, y + Math.sin(k * 5 + s) * H * 0.02], cols[s] ?? 'rgb(240,80,80)', Math.max(3, H * 0.04));
  }
  // the kid walks up and paints
  const kx = lerp(W * 0.1, W * 0.4, smooth((tt - 0.4) / 1.0));
  x.fillStyle = 'rgb(120,200,140)';
  x.fillRect(kx - W * 0.02, H * 0.64, W * 0.04, H * 0.26);
  disc(x, kx, H * 0.57, H * 0.07, 'rgb(240,200,160)');
  const painting = tt > 1.5 && tt < 3.4;
  const arm = painting ? Math.sin(tt * 9) * 0.4 : 0.2;
  const hx = kx + W * 0.03 + Math.cos(-0.3 + arm) * W * 0.09;
  const hy = H * 0.68 + Math.sin(-0.3 + arm) * H * 0.12;
  line(x, [kx + W * 0.015, H * 0.68, hx, hy], 'rgb(200,160,110)', Math.max(2, H * 0.02));
  disc(x, hx, hy, H * 0.02, cols[Math.floor(tt * 2) % 3] ?? 'rgb(240,80,80)');
  // beret pops on
  const b = smooth((tt - 3.6) / 0.3);
  if (b > 0) {
    ell(x, kx + W * 0.005, H * 0.51 - (1 - b) * H * 0.08, W * 0.035, H * 0.03, 'rgb(200,40,60)');
    disc(x, kx + W * 0.01, H * 0.48 - (1 - b) * H * 0.08, H * 0.01, 'rgb(200,40,60)');
  }
  for (let i = 0; i < 44; i++) {
    const k = tt - 1.6 - rnd(i, 1) * 1.6;
    if (k < 0 || k > 0.8) continue;
    const a = -Math.PI * rnd(i, 2);
    disc(x, ex - W * 0.08 + Math.cos(a) * k * W * 0.15, Math.max(H * 0.36, H * 0.55 + Math.sin(a) * k * H * 0.3 + k * k * H * 0.3), dot(S), cols[i % 3] ?? 'rgb(240,80,80)');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
