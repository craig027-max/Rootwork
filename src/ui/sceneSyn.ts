/* Syn (together) — a ~7s story scene: three kids hold a drum, a horn and a bell and each plays at a different time, notes scattering every which way as separate dots; then they glance at each other, find the beat, and bob in step while their notes rise together in neat rows; then three pictograms (Symphony, Synonym, Synchronize) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function clock(x: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  disc(x, cx, cy, r, 'rgb(235,235,245)');
  disc(x, cx, cy, r * 0.82, 'rgb(250,250,255)');
  x.strokeStyle = 'rgb(40,40,60)';
  x.lineWidth = Math.max(1.4, r * 0.12);
  x.beginPath();
  x.moveTo(cx, cy);
  x.lineTo(cx + r * 0.5, cy);
  x.moveTo(cx, cy);
  x.lineTo(cx, cy - r * 0.6);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(250,210,90)';
    disc(x, -R * 0.22, R * 0.25, R * 0.13, 'rgb(250,210,90)');
    disc(x, R * 0.25, R * 0.15, R * 0.13, 'rgb(250,210,90)');
    x.fillRect(-R * 0.12, -R * 0.35, R * 0.06, R * 0.6);
    x.fillRect(R * 0.35, -R * 0.45, R * 0.06, R * 0.6);
    x.fillRect(-R * 0.12, -R * 0.45, R * 0.53, R * 0.1);
  } else if (kind === 1) {
    for (const sx of [-1, 1]) {
      x.fillStyle = 'rgb(240,245,255)';
      x.beginPath();
      x.ellipse(sx * R * 0.24, -R * 0.05, R * 0.22, R * 0.17, 0, 0, Math.PI * 2);
      x.fill();
      disc(x, sx * R * 0.24, -R * 0.05, R * 0.07, 'rgb(240,110,140)');
    }
  } else {
    clock(x, -R * 0.26, 0, R * 0.24);
    clock(x, R * 0.26, 0, R * 0.24);
  }
}

const LABELS = ['Symphony', 'Synonym', 'Synchronize'];

export const syn: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(20,16,28)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.94;
  x.fillStyle = 'rgb(90,60,80)';
  x.fillRect(0, floor, W, H - floor);
  const sync = smooth((tt - 2.2) / 0.5);
  const cols = ['rgb(240,140,90)', 'rgb(120,170,240)', 'rgb(150,120,220)'];
  const xs = [0.28, 0.5, 0.72];
  for (let k = 0; k < 3; k++) {
    const own = Math.abs(Math.sin(tt * (5 + k * 1.7) + k * 2));
    const shared = Math.abs(Math.sin(tt * 6));
    const b = still ? 0 : lerp(own, shared, sync) * H * 0.025;
    kid(x, W * (xs[k] ?? 0.5), floor - b, H * 0.42, cols[k] ?? 'rgb(240,140,90)', sync);
  }
  // instruments
  x.fillStyle = 'rgb(200,80,80)';
  x.fillRect(W * 0.28 + H * 0.04, floor - H * 0.2, H * 0.1, H * 0.08);
  x.fillStyle = 'rgb(240,200,90)';
  x.beginPath();
  x.moveTo(W * 0.5 + H * 0.05, floor - H * 0.28);
  x.lineTo(W * 0.5 + H * 0.16, floor - H * 0.33);
  x.lineTo(W * 0.5 + H * 0.16, floor - H * 0.23);
  x.closePath();
  x.fill();
  disc(x, W * 0.72 + H * 0.08, floor - H * 0.24, H * 0.035, 'rgb(250,220,110)');
  // notes: separate dots, scattered at first, then rising together in rows
  for (let i = 0; i < 72; i++) {
    const k = i % 3;
    const together = rnd(i, 5) < sync;
    const st = together ? 2.4 + Math.floor(rnd(i, 1) * 6) * 0.4 : rnd(i, 1) * 2.4;
    const u = (tt - st) / 1.0;
    if (u < 0 || u > 1) continue;
    const sx = W * (xs[k] ?? 0.5) + H * 0.08;
    const dx = together ? (k - 1) * W * 0.02 : (rnd(i, 2) - 0.5) * W * 0.3 * u;
    const dy = together ? u * H * 0.3 : (rnd(i, 3) - 0.3) * H * 0.3 * u;
    disc(x, sx + dx, floor - H * 0.3 - dy, dot(S), 'rgba(250,' + (200 + k * 20) + ',' + (120 + k * 50) + ',' + (1 - u * 0.5).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
