/* Crat (rule) — a ~7s story scene: a kid sits on a big chair surrounded by a jumble of scattered toys; a golden crown floats down onto the kid's head with a sparkle of separate dots, the kid points, and the toys march into a neat row and bow; then three pictograms (Autocrat, Bureaucracy, Aristocrat) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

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

function crown(x: CanvasRenderingContext2D, cx: number, cy: number, s: number): void {
  x.fillStyle = 'rgb(250,200,50)';
  x.beginPath();
  x.moveTo(cx - s, cy);
  x.lineTo(cx - s, cy - s * 0.7);
  x.lineTo(cx - s * 0.5, cy - s * 0.3);
  x.lineTo(cx, cy - s * 0.9);
  x.lineTo(cx + s * 0.5, cy - s * 0.3);
  x.lineTo(cx + s, cy - s * 0.7);
  x.lineTo(cx + s, cy);
  x.closePath();
  x.fill();
  disc(x, cx, cy - s * 0.25, s * 0.15, 'rgb(220,50,80)');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    crown(x, 0, R * 0.12, R * 0.34);
    x.fillStyle = 'rgb(200,160,60)';
    x.fillRect(-R * 0.34, R * 0.14, R * 0.68, R * 0.12);
  } else if (kind === 1) {
    for (let i = 0; i < 3; i++) {
      x.fillStyle = 'rgb(230,232,240)';
      x.fillRect(-R * 0.3 + i * R * 0.08, -R * 0.36 + i * R * 0.12, R * 0.5, R * 0.44);
    }
    disc(x, R * 0.2, R * 0.26, R * 0.09, 'rgb(220,60,70)');
  } else {
    disc(x, 0, -R * 0.1, R * 0.16, 'rgb(240,200,160)');
    x.fillStyle = 'rgb(150,90,200)';
    x.fillRect(-R * 0.22, R * 0.08, R * 0.44, R * 0.3);
    crown(x, 0, -R * 0.24, R * 0.14);
  }
}

const LABELS = ['Autocrat', 'Bureaucracy', 'Aristocrat'];
const TOYS = ['rgb(240,90,90)', 'rgb(90,160,240)', 'rgb(250,200,60)', 'rgb(120,200,120)', 'rgb(200,130,230)'];

export const crat: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(30,24,40)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(120,60,70)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  // throne chair
  const kx = W * 0.2;
  x.fillStyle = 'rgb(150,40,60)';
  x.fillRect(kx - W * 0.06, H * 0.52, W * 0.12, H * 0.36);
  x.fillStyle = 'rgb(200,160,60)';
  x.fillRect(kx - W * 0.07, H * 0.5, W * 0.14, H * 0.03);
  // kid
  x.fillStyle = 'rgb(90,170,240)';
  x.fillRect(kx - W * 0.025, H * 0.68, W * 0.05, H * 0.16);
  disc(x, kx, H * 0.62, H * 0.06, 'rgb(240,200,160)');
  const drop = smooth((tt - 0.6) / 0.8);
  crown(x, kx, lerp(H * 0.36, H * 0.56, drop), H * 0.05);
  const point = smooth((tt - 1.6) / 0.3);
  line(x, [kx + W * 0.02, H * 0.72, kx + W * 0.02 + point * W * 0.08, H * 0.72 - point * H * 0.06], 'rgb(240,200,160)', Math.max(2, H * 0.022));
  if (drop >= 1 && tt < 2.4) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      const k = (tt - 1.4) / 1.0;
      disc(x, kx + Math.cos(a) * H * (0.08 + k * 0.08), H * 0.54 + Math.sin(a) * H * (0.05 + k * 0.05), dot(S), 'rgba(255,230,120,' + (1 - k).toFixed(3) + ')');
    }
  }
  // toys: scattered, then march into a neat row and bow
  const march = smooth((tt - 1.9) / 1.0);
  const bow = smooth((tt - 3.0) / 0.3) * (1 - smooth((tt - 3.8) / 0.3));
  for (let i = 0; i < 5; i++) {
    const sx = W * (0.4 + 0.55 * rnd(i, 1));
    const sy = H * (0.66 + 0.18 * rnd(i, 2));
    const tx = W * (0.42 + i * 0.11);
    const ty = H * 0.84;
    const px = lerp(sx, tx, march);
    const py = lerp(sy, ty, march);
    const tilt = lerp((rnd(i, 3) - 0.5) * 1.2, bow * 0.5, march);
    x.save();
    x.translate(px, py);
    x.rotate(tilt);
    x.fillStyle = TOYS[i] ?? 'rgb(240,90,90)';
    x.fillRect(-W * 0.02, -H * 0.12, W * 0.04, H * 0.12);
    disc(x, 0, -H * 0.15, H * 0.035, TOYS[i] ?? 'rgb(240,90,90)');
    x.restore();
  }
  for (let i = 0; i < 18; i++) {
    const k = tt - 1.9 - rnd(i, 4) * 1.0;
    if (k < 0 || k > 0.6) continue;
    disc(x, W * (0.42 + 0.44 * rnd(i, 5)), H * 0.86 - k * H * 0.08, dot(S), 'rgba(220,200,180,' + (1 - k / 0.6).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
