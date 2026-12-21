/* Ferv (boil) — a ~7s story scene: a calm rocky pool sits in a cold blue valley; a few bubbles rise, then more and faster until the water churns, and a tall geyser of hot water and steam shoots up with separate spray dots raining back down; then three pictograms (Fervent, Fervor, Effervescent) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, 0, 0, R * 0.14, 'rgb(250,150,90)');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      line(x, [Math.cos(a) * R * 0.2, Math.sin(a) * R * 0.2, Math.cos(a) * R * 0.32, Math.sin(a) * R * 0.32], 'rgb(250,190,90)', Math.max(2, R * 0.06));
    }
  } else if (kind === 1) {
    line(x, [-R * 0.06, R * 0.3, -R * 0.06, -R * 0.06], 'rgb(250,200,160)', Math.max(3, R * 0.12));
    disc(x, -R * 0.06, -R * 0.14, R * 0.1, 'rgb(250,200,160)');
    for (let i = 0; i < 3; i++) line(x, [R * 0.12, -R * 0.26 + i * R * 0.12, R * 0.3, -R * 0.3 + i * R * 0.12], 'rgb(250,120,90)', Math.max(1.5, R * 0.05));
  } else {
    x.fillStyle = 'rgb(140,200,240)';
    x.beginPath();
    x.moveTo(-R * 0.2, -R * 0.26);
    x.lineTo(R * 0.2, -R * 0.26);
    x.lineTo(R * 0.14, R * 0.3);
    x.lineTo(-R * 0.14, R * 0.3);
    x.closePath();
    x.fill();
    for (let i = 0; i < 4; i++) disc(x, -R * 0.08 + (i % 2) * R * 0.14, R * 0.2 - i * R * 0.12, R * 0.04, 'rgb(250,250,255)');
  }
}

const LABELS = ['Fervent', 'Fervor', 'Effervescent'];

export const ferv: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(24, 40, smooth((tt - 2) / 1.5))) + ',' + Math.round(lerp(34, 46, smooth((tt - 2) / 1.5))) + ',' + Math.round(lerp(60, 70, smooth((tt - 2) / 1.5))) + ')';
  x.fillRect(0, 0, W, H);

  // valley hills
  x.fillStyle = 'rgb(50,60,85)';
  x.beginPath();
  x.moveTo(0, H * 0.7);
  x.lineTo(W * 0.2, H * 0.5);
  x.lineTo(W * 0.35, H * 0.7);
  x.lineTo(W * 0.7, H * 0.55);
  x.lineTo(W, H * 0.7);
  x.lineTo(W, H);
  x.lineTo(0, H);
  x.closePath();
  x.fill();
  const heat = smooth((tt - 0.4) / 2.0);
  const blow = smooth((tt - 2.4) / 0.3) * (1 - smooth((tt - 3.8) / 0.6));
  const cx = W * 0.5;
  const py = H * 0.84;
  // rocks and pool
  for (let i = 0; i < 7; i++) disc(x, cx + (i - 3) * H * 0.12, py + H * 0.04, H * 0.06, 'rgb(110,105,110)');
  ell(x, cx, py, H * 0.36, H * 0.06 + Math.sin(tt * 20) * H * 0.006 * heat, 'rgb(' + Math.round(lerp(70, 120, heat)) + ',' + Math.round(lerp(140, 190, heat)) + ',' + Math.round(lerp(190, 210, heat)) + ')');
  // bubbles: more and faster as it heats
  for (let i = 0; i < 14; i++) {
    if (rnd(i, 1) > 0.25 + 0.75 * heat) continue;
    const k = (tt * (0.6 + 2 * heat) + rnd(i, 2)) % 1;
    disc(x, cx + (rnd(i, 3) - 0.5) * H * 0.6, py - k * H * 0.08, dot(S) * (0.6 + 0.6 * k), 'rgba(230,245,255,0.8)');
  }
  // geyser column
  if (blow > 0) {
    const top = py - H * 0.55 * blow;
    x.fillStyle = 'rgba(220,240,255,0.85)';
    x.beginPath();
    x.moveTo(cx - H * 0.05, py);
    x.lineTo(cx - H * 0.03 + Math.sin(tt * 30) * H * 0.01, top);
    x.lineTo(cx + H * 0.03 + Math.sin(tt * 27) * H * 0.01, top);
    x.lineTo(cx + H * 0.05, py);
    x.closePath();
    x.fill();
    ell(x, cx, top, H * 0.1, H * 0.05, 'rgba(240,248,255,0.7)');
  }
  // spray and steam, separate dots
  if (tt > 2.4 && tt < 4.8) {
    for (let i = 0; i < 20; i++) {
      const k = ((tt - 2.4) * 0.8 + rnd(i, 4)) % 1;
      const vx = (rnd(i, 5) - 0.5) * W * 0.35;
      disc(x, cx + vx * k, py - H * 0.45 * Math.sin(Math.PI * Math.min(1, k * 1.2)) * (0.6 + 0.4 * rnd(i, 6)), dot(S), 'rgba(230,245,255,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
