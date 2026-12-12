/* Cycl (circle) — a ~7s story scene: an empty wheel stands still in a cage; a hamster scampers in, starts running, and the wheel spins round and round faster, its spokes blurring, while separate sparkle dots fly off its rim; then three pictograms (Cycle, Bicycle, Cyclone) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.strokeStyle = 'rgb(120,220,200)';
    x.lineWidth = Math.max(1.6, R * 0.08);
    x.beginPath();
    x.arc(0, 0, R * 0.34, 0.3, Math.PI * 1.85);
    x.stroke();
    line(x, [R * 0.2, -R * 0.4, R * 0.34, -R * 0.2, R * 0.12, -R * 0.14], 'rgb(120,220,200)', Math.max(1.6, R * 0.08));
  } else if (kind === 1) {
    for (const s of [-1, 1]) {
      x.strokeStyle = 'rgb(220,225,240)';
      x.lineWidth = Math.max(1.4, R * 0.06);
      x.beginPath();
      x.arc(s * R * 0.26, R * 0.12, R * 0.17, 0, TAU);
      x.stroke();
    }
    line(x, [-R * 0.26, R * 0.12, -R * 0.04, -R * 0.14, R * 0.18, -R * 0.14, R * 0.26, R * 0.12], 'rgb(240,120,90)', Math.max(1.4, R * 0.06));
  } else {
    for (let i = 0; i < 4; i++) line(x, [-R * (0.36 - i * 0.07), -R * 0.32 + i * R * 0.2, R * (0.36 - i * 0.07), -R * 0.32 + i * R * 0.2], 'rgb(180,190,210)', Math.max(1.6, R * 0.08));
  }
}

const LABELS = ['Cycle', 'Bicycle', 'Cyclone'];

export const cycl: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(30,26,36)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(200,170,110)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  const cx = W * 0.52;
  const cy = H * 0.64;
  const r = H * 0.22;
  const run = smooth((tt - 1.2) / 0.4);
  const spd = smooth((tt - 1.2) / 2.0);
  const ang = still ? 0.4 : tt > 1.2 ? (tt - 1.2) * (tt - 1.2) * 2.5 * (0.3 + spd) : 0;
  // stand
  line(x, [cx - r * 0.6, H * 0.88, cx, cy, cx + r * 0.6, H * 0.88], 'rgb(150,150,165)', Math.max(2, H * 0.025));
  x.strokeStyle = 'rgb(120,200,230)';
  x.lineWidth = Math.max(3, H * 0.035);
  x.beginPath();
  x.arc(cx, cy, r, 0, TAU);
  x.stroke();
  for (let i = 0; i < 6; i++) {
    const a = ang + (i * Math.PI) / 3;
    line(x, [cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r], 'rgba(150,210,235,' + (1 - 0.6 * spd).toFixed(3) + ')', Math.max(1.5, H * 0.015));
  }
  disc(x, cx, cy, H * 0.025, 'rgb(150,150,165)');
  // the hamster scampers in, then runs at the bottom of the wheel
  const hx = run < 1 ? lerp(W * 0.1, cx, smooth(tt / 1.2)) : cx;
  const hy = run < 1 ? H * 0.84 : cy + r * 0.72;
  const hop = Math.abs(Math.sin(tt * (run > 0 ? 18 : 10))) * H * 0.02;
  ell(x, hx, hy - hop, W * 0.035, H * 0.055, 'rgb(230,170,90)');
  disc(x, hx + W * 0.03, hy - hop - H * 0.02, H * 0.035, 'rgb(230,170,90)');
  disc(x, hx + W * 0.038, hy - hop - H * 0.03, H * 0.008, 'rgb(20,20,20)');
  disc(x, hx + W * 0.02, hy - hop - H * 0.055, H * 0.012, 'rgb(240,160,160)');
  for (let i = 0; i < 26; i++) {
    const k = ((still ? 0.4 : tt * 1.2) + rnd(i, 1)) % 1;
    if (spd < 0.2) continue;
    const a = rnd(i, 2) * TAU;
    const d = r + H * 0.02 + k * H * 0.12;
    const yy = cy + Math.sin(a) * d;
    if (yy < H * 0.36 || yy > H * 0.88) continue;
    disc(x, cx + Math.cos(a) * d, yy, dot(S), 'rgba(255,240,170,' + (spd * (1 - k)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
