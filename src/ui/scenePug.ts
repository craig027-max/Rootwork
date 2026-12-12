/* Pug (fight) — a ~7s story scene: two shadowy goats stand at opposite ends of a hilltop, stamping; they lower their horns, charge, and bonk heads with a burst of separate spark dots, then both stagger back dizzy; then three pictograms (Pugnacious, Repugnant, Impugn) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, R * 0.04, -R * 0.06, R * 0.24, 'rgb(240,90,80)');
    disc(x, -R * 0.2, -R * 0.02, R * 0.1, 'rgb(240,90,80)');
    x.fillStyle = 'rgb(250,240,230)';
    x.fillRect(-R * 0.14, R * 0.16, R * 0.32, R * 0.14);
  } else if (kind === 1) {
    x.fillStyle = 'rgb(170,140,110)';
    x.beginPath();
    x.arc(0, R * 0.08, R * 0.26, 0, Math.PI);
    x.closePath();
    x.fill();
    for (let i = -1; i <= 1; i++) {
      const pts: number[] = [];
      for (let j = 0; j <= 8; j++) pts.push(i * R * 0.14 + Math.sin(j * 1.2) * R * 0.04, R * 0.02 - j * R * 0.04);
      line(x, pts, 'rgb(140,220,120)', Math.max(1.5, R * 0.05));
    }
  } else {
    x.fillStyle = 'rgb(240,230,200)';
    x.fillRect(-R * 0.24, -R * 0.3, R * 0.48, R * 0.6);
    line(x, [-R * 0.16, -R * 0.12, R * 0.16, R * 0.2], 'rgb(240,90,80)', Math.max(2, R * 0.08));
    line(x, [R * 0.16, -R * 0.12, -R * 0.16, R * 0.2], 'rgb(240,90,80)', Math.max(2, R * 0.08));
  }
}

const LABELS = ['Pugnacious', 'Repugnant', 'Impugn'];

function goat(x: CanvasRenderingContext2D, gx: number, gy: number, s: number, dir: number, tilt: number, c: string): void {
  ell(x, gx, gy, s * 1.1, s * 0.6, c);
  for (const lx of [-0.7, -0.3, 0.3, 0.7]) line(x, [gx + lx * s, gy + s * 0.4, gx + lx * s, gy + s * 1.0], c, Math.max(2, s * 0.18));
  const hx = gx + dir * s * 1.1;
  const hy = gy - s * 0.4 + tilt * s * 0.5;
  ell(x, hx, hy, s * 0.45, s * 0.35, c);
  line(x, [hx - dir * s * 0.1, hy - s * 0.25, hx - dir * s * 0.5, hy - s * 0.65, hx - dir * s * 0.2, hy - s * 0.8], 'rgb(230,210,170)', Math.max(2, s * 0.16));
  disc(x, hx + dir * s * 0.15, hy - s * 0.08, Math.max(1, s * 0.08), 'rgb(20,20,30)');
}

export const pug: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(18, 36, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(22, 46, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(44, 80, smooth((tt - 3) / 1.2))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(70,120,70)';
  x.fillRect(0, H * 0.84, W, H * 0.16);
  const s = H * 0.13;
  const gy = H * 0.68;
  const charge = smooth((tt - 1.2) / 0.8);
  const back = tt > 2.0 ? smooth((tt - 2.0) / 0.8) : 0;
  const stamp = tt < 1.2 ? Math.abs(Math.sin(tt * 10)) * H * 0.015 : 0;
  const lx = lerp(W * 0.18, W * 0.39, charge) - back * W * 0.08;
  const rx = lerp(W * 0.82, W * 0.61, charge) + back * W * 0.08;
  const tilt = charge * (1 - back);
  const dark = tt < 0.8 ? 1 : 1 - smooth((tt - 0.8) / 0.6);
  const cl = 'rgb(' + Math.round(lerp(240, 40, dark)) + ',' + Math.round(lerp(240, 40, dark)) + ',' + Math.round(lerp(235, 60, dark)) + ')';
  const cr = 'rgb(' + Math.round(lerp(150, 40, dark)) + ',' + Math.round(lerp(110, 40, dark)) + ',' + Math.round(lerp(80, 60, dark)) + ')';
  goat(x, lx, gy - stamp, s, 1, tilt, cl);
  goat(x, rx, gy - (tt < 1.2 ? Math.abs(Math.cos(tt * 10)) * H * 0.015 : 0), s, -1, tilt, cr);
  // bonk burst: separate spark dots
  if (tt > 1.9 && tt < 4.4) {
    for (let i = 0; i < 18; i++) {
      const k = Math.min(1, (tt - 1.9) / 1.2 + rnd(i, 3) * 0.3);
      const a = (i / 18) * TAU + rnd(i, 1);
      disc(x, W * 0.5 + Math.cos(a) * W * 0.12 * k, H * 0.6 + Math.sin(a) * H * 0.25 * k, dot(S), 'rgba(255,230,120,' + (1 - k * 0.85).toFixed(3) + ')');
    }
  }
  // dizzy circles over both heads
  if (back > 0.5) {
    for (const hx of [lx + s * 1.1, rx - s * 1.1]) {
      for (let i = 0; i < 3; i++) {
        const a = tt * 5 + (i * TAU) / 3;
        disc(x, hx + Math.cos(a) * s * 0.5, gy - s * 1.4 + Math.sin(a) * s * 0.15, Math.max(1.5, s * 0.1), 'rgb(250,220,90)');
      }
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
