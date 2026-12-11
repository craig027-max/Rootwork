/* Se (apart) — a ~7s story scene: one big cookie sits on a plate; a crack wiggles down its middle, and it snaps into two halves that slide to opposite sides while separate crumb dots tumble down; then three pictograms (Separate, Secret, Select) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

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
    x.fillStyle = 'rgb(240,180,90)';
    x.beginPath();
    x.arc(-R * 0.12, 0, R * 0.36, Math.PI / 2, Math.PI * 1.5);
    x.closePath();
    x.fill();
    x.beginPath();
    x.arc(R * 0.12, 0, R * 0.36, -Math.PI / 2, Math.PI / 2);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(230,225,240)';
    x.fillRect(-R * 0.42, -R * 0.28, R * 0.84, R * 0.56);
    line(x, [-R * 0.42, -R * 0.28, 0, R * 0.05, R * 0.42, -R * 0.28], 'rgb(150,140,170)', Math.max(1.2, R * 0.05));
    disc(x, 0, R * 0.05, R * 0.11, 'rgb(220,60,70)');
  } else {
    for (let i = -1; i <= 1; i++) disc(x, i * R * 0.32, 0, R * 0.12, 'rgb(160,170,190)');
    x.strokeStyle = 'rgb(120,230,140)';
    x.lineWidth = Math.max(1.6, R * 0.07);
    x.beginPath();
    x.arc(R * 0.32, 0, R * 0.2, 0, TAU);
    x.stroke();
  }
}

const LABELS = ['Separate', 'Secret', 'Select'];

export const se: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(24,30,40)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(90,70,60)';
  x.fillRect(0, H * 0.9, W, H * 0.1);
  ell(x, W * 0.5, H * 0.86, W * 0.3, H * 0.05, 'rgb(220,225,235)');
  const cy = H * 0.66;
  const r = H * 0.2;
  const crack = smooth((tt - 0.6) / 0.7);
  const sep = smooth((tt - 1.4) / 0.9) * W * 0.16;
  const wob = tt < 1.4 && tt > 0.9 ? Math.sin(tt * 60) * W * 0.003 : 0;
  const half = (side: number): void => {
    const cx = W * 0.5 + side * (sep + W * 0.004) + wob;
    x.fillStyle = 'rgb(220,160,80)';
    x.beginPath();
    if (side < 0) x.arc(cx, cy, r, Math.PI / 2, Math.PI * 1.5);
    else x.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2);
    x.closePath();
    x.fill();
    for (let i = 0; i < 4; i++) {
      const a = (side < 0 ? Math.PI * 0.6 : -Math.PI * 0.4) + i * 0.6;
      const d = r * (0.35 + 0.35 * rnd(i + (side < 0 ? 0 : 9), 2));
      disc(x, cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * 0.11, 'rgb(90,55,35)');
    }
  };
  half(-1);
  half(1);
  if (crack > 0 && sep < W * 0.01) {
    const pts: number[] = [];
    for (let i = 0; i <= 6; i++) pts.push(W * 0.5 + (i % 2 ? 1 : -1) * W * 0.008, cy - r + (2 * r * i * crack) / 6);
    line(x, pts, 'rgb(120,80,40)', Math.max(1.5, H * 0.012));
  }
  // crumbs: separate dots tumbling from the break
  for (let i = 0; i < 30; i++) {
    const t0 = 1.4 + rnd(i, 1) * 0.5;
    const k = tt - t0;
    if (k < 0 || k > 2) continue;
    const vx = (rnd(i, 2) - 0.5) * W * 0.25;
    const yy = cy + (rnd(i, 3) - 0.5) * r * 1.6 + k * k * H * 0.12;
    if (yy > H * 0.86) continue;
    disc(x, W * 0.5 + vx * k, yy, dot(S), 'rgba(235,180,100,' + (1 - k / 2).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
