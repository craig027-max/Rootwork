/* Arch (rule · chief) — a ~7s story scene: little ducklings waddle every which way in the reeds; a big mother duck sails in at the front, gives a quack of separate ripple dots, and the ducklings fall into one neat line behind their chief and paddle off; then three pictograms (Monarch, Anarchy, Architect) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}

function duck(x: CanvasRenderingContext2D, cx: number, cy: number, r: number, c: string): void {
  ell(x, cx, cy, r * 1.3, r * 0.8, c);
  disc(x, cx + r * 0.9, cy - r * 0.8, r * 0.55, c);
  disc(x, cx + r * 1.05, cy - r * 0.9, r * 0.1, 'rgb(20,20,30)');
  x.fillStyle = 'rgb(250,150,40)';
  x.fillRect(cx + r * 1.35, cy - r * 0.85, r * 0.5, r * 0.22);
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(250,200,50)';
    x.beginPath();
    x.moveTo(-R * 0.3, R * 0.2);
    x.lineTo(-R * 0.3, -R * 0.2);
    x.lineTo(-R * 0.15, 0);
    x.lineTo(0, -R * 0.3);
    x.lineTo(R * 0.15, 0);
    x.lineTo(R * 0.3, -R * 0.2);
    x.lineTo(R * 0.3, R * 0.2);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    for (let i = 0; i < 5; i++) {
      const a = i * 1.3 + 0.4;
      line(x, [Math.cos(a) * R * 0.08, Math.sin(a) * R * 0.08, Math.cos(a) * R * 0.32, Math.sin(a) * R * 0.32], 'rgb(240,110,100)', Math.max(1.5, R * 0.07));
    }
  } else {
    line(x, [-R * 0.28, R * 0.28, -R * 0.28, -R * 0.04, 0, -R * 0.3, R * 0.28, -R * 0.04, R * 0.28, R * 0.28, -R * 0.28, R * 0.28], 'rgb(140,200,250)', Math.max(1.5, R * 0.06));
    line(x, [-R * 0.06, R * 0.28, -R * 0.06, R * 0.08, R * 0.08, R * 0.08, R * 0.08, R * 0.28], 'rgb(140,200,250)', Math.max(1, R * 0.04));
  }
}

const LABELS = ['Monarch', 'Anarchy', 'Architect'];

export const arch: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(20,34,48)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(40,90,130)';
  x.fillRect(0, H * 0.6, W, H * 0.4);
  for (let i = 0; i < 6; i++) line(x, [W * (0.03 + i * 0.19), H * 0.62, W * (0.05 + i * 0.19), H * 0.42], 'rgb(70,120,60)', Math.max(2, H * 0.02));
  const lead = smooth((tt - 0.8) / 1.0);
  const line_ = smooth((tt - 1.8) / 1.2);
  const go = smooth((tt - 3.0) / 1.2) * W * 0.06;
  const mx = lerp(-W * 0.12, W * 0.66, lead) + go;
  duck(x, mx, H * 0.7, H * 0.08, 'rgb(240,240,235)');
  for (let i = 0; i < 4; i++) {
    const wx = W * (0.1 + 0.8 * rnd(i, 1)) + Math.sin(tt * 3 + i * 2) * W * 0.03;
    const wy = H * (0.72 + 0.18 * rnd(i, 2));
    const lx = mx - W * (0.12 + i * 0.1);
    duck(x, lerp(wx, lx, line_), lerp(wy, H * 0.74, line_), H * 0.045, 'rgb(250,215,70)');
  }
  // separate ripple dots: the quack, then the wake
  if (tt > 1.4 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 1.4) * 0.9 + rnd(i, 3)) % 1;
      const a = -Math.PI * 0.5 + (rnd(i, 4) - 0.5) * 2.4;
      disc(x, mx + W * 0.04 + Math.cos(a) * W * 0.12 * k, H * 0.66 + Math.sin(a) * H * 0.14 * k + H * 0.08, dot(S), 'rgba(200,230,255,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
