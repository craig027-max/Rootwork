/* Fin (end) — a ~7s story scene: a tiny turtle plods along a long track toward a far ribbon stretched between two posts; it pushes on, breaks the ribbon at the very end of the race, and separate confetti dots burst and flutter down; then three pictograms (Finite, Infinite, Define) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.lineJoin = 'round';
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
    x.fillStyle = 'rgb(220,190,130)';
    x.beginPath();
    x.moveTo(-R * 0.22, -R * 0.3);
    x.lineTo(R * 0.22, -R * 0.3);
    x.lineTo(-R * 0.22, R * 0.3);
    x.lineTo(R * 0.22, R * 0.3);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(250,210,90)';
    x.beginPath();
    x.moveTo(-R * 0.12, R * 0.3);
    x.lineTo(R * 0.12, R * 0.3);
    x.lineTo(0, R * 0.12);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    const pts: number[] = [];
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * TAU;
      pts.push(Math.sin(a) * R * 0.32, Math.sin(2 * a) * R * 0.14);
    }
    line(x, pts, 'rgb(140,200,250)', Math.max(2, R * 0.08));
  } else {
    x.strokeStyle = 'rgb(220,220,230)';
    x.lineWidth = Math.max(2, R * 0.08);
    x.beginPath();
    x.arc(-R * 0.06, -R * 0.06, R * 0.18, 0, TAU);
    x.stroke();
    disc(x, -R * 0.06, -R * 0.06, R * 0.07, 'rgb(250,200,90)');
    line(x, [R * 0.08, R * 0.08, R * 0.28, R * 0.28], 'rgb(220,220,230)', Math.max(2, R * 0.1));
  }
}

const LABELS = ['Finite', 'Infinite', 'Define'];

export const fin: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(18, 40, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(22, 40, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(44, 76, smooth((tt - 3) / 1.2))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(70,120,70)';
  x.fillRect(0, H * 0.84, W, H * 0.16);
  x.fillStyle = 'rgb(180,120,90)';
  x.fillRect(0, H * 0.78, W, H * 0.07);
  for (let i = 0; i < 8; i++) line(x, [W * (0.05 + i * 0.1), H * 0.815, W * (0.09 + i * 0.1), H * 0.815], 'rgb(240,230,210)', Math.max(1, H * 0.012));
  const fx = W * 0.78;
  // posts
  for (const py of [0, 1]) line(x, [fx + py * W * 0.02, H * 0.8, fx + py * W * 0.02, H * 0.46], 'rgb(230,230,240)', Math.max(2, H * 0.025));
  // turtle plods to the line
  const run = smooth((tt - 0.4) / 2.6);
  const tx = lerp(W * 0.1, W * 0.86, run);
  const bob = run < 1 ? Math.abs(Math.sin(tt * 10)) * H * 0.012 : 0;
  const ty = H * 0.76 - bob;
  ell(x, tx, ty - H * 0.07, W * 0.06, H * 0.08, 'rgb(90,160,90)');
  for (let i = -1; i <= 1; i++) disc(x, tx + i * W * 0.025, ty - H * 0.08, H * 0.025, 'rgb(60,120,60)');
  disc(x, tx + W * 0.07, ty - H * 0.06, H * 0.035, 'rgb(140,200,120)');
  disc(x, tx + W * 0.08, ty - H * 0.07, Math.max(1, H * 0.01), 'rgb(20,20,30)');
  for (const lx of [-0.035, 0.035]) line(x, [tx + W * lx, ty - H * 0.02, tx + W * lx + Math.sin(tt * 10) * W * 0.005, ty + H * 0.02], 'rgb(140,200,120)', Math.max(2, H * 0.03));
  // ribbon: taut, then broken in two pieces
  const broke = tx + W * 0.07 > fx;
  const ry = H * 0.58;
  if (!broke) line(x, [fx, ry, fx + W * 0.02, ry], 'rgb(240,80,80)', Math.max(2, H * 0.03));
  else {
    const fall = smooth((tt - 2.6) / 0.6);
    line(x, [fx, ry, fx - W * 0.01, ry + H * 0.15 * fall], 'rgb(240,80,80)', Math.max(2, H * 0.03));
    line(x, [fx + W * 0.02, ry, fx + W * 0.03, ry + H * 0.15 * fall], 'rgb(240,80,80)', Math.max(2, H * 0.03));
  }
  // dust behind the turtle, then confetti burst — separate dots
  const cols = ['rgb(250,200,60)', 'rgb(240,90,120)', 'rgb(120,200,250)', 'rgb(150,230,140)'];
  if (tt < 3.0) {
    for (let i = 0; i < 12; i++) {
      const k = (tt * 1.5 + rnd(i, 1)) % 1;
      disc(x, tx - W * 0.07 - k * W * 0.1, H * 0.78 - k * H * 0.08 - rnd(i, 2) * H * 0.04, dot(S), 'rgba(220,180,140,' + (1 - k).toFixed(3) + ')');
    }
  }
  if (tt > 2.4 && tt < 4.6) {
    for (let i = 0; i < 20; i++) {
      const k = Math.min(1, (tt - 2.4) / 1.6);
      const a = -Math.PI * (0.1 + 0.8 * rnd(i, 3));
      disc(x, fx + Math.cos(a) * W * 0.16 * k + Math.sin(tt * 5 + i) * W * 0.01, H * 0.6 + Math.sin(a) * H * 0.2 * k + k * k * H * 0.3, dot(S), cols[i % 4] ?? 'rgb(250,200,60)');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
