/* Quie (quiet / rest) — a ~7s story scene: a dark meadow is loud with crickets, each one sending out pulsing sound arcs; one by one the crickets stop and settle, the arcs fade away, the moon rises and only slow drifting firefly dots remain in a still, hushed night; then three pictograms (Quiet, Acquiesce, Quiescent) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, 0, 0, R * 0.28, 'rgb(250,210,170)');
    line(x, [-R * 0.1, R * 0.08, R * 0.1, R * 0.08], 'rgb(60,40,30)', Math.max(1.5, R * 0.05));
    line(x, [R * 0.0, -R * 0.24, R * 0.0, R * 0.14], 'rgb(240,170,140)', Math.max(2, R * 0.08));
  } else if (kind === 1) {
    disc(x, 0, -R * 0.06, R * 0.24, 'rgb(140,200,250)');
    x.strokeStyle = 'rgb(30,40,60)';
    x.lineWidth = Math.max(1.5, R * 0.05);
    x.beginPath();
    x.arc(0, -R * 0.08, R * 0.1, 0.2, Math.PI - 0.2);
    x.stroke();
    line(x, [-R * 0.2, R * 0.26, R * 0.2, R * 0.26], 'rgb(250,200,90)', Math.max(1.5, R * 0.06));
    line(x, [0, R * 0.18, 0, R * 0.32], 'rgb(250,200,90)', Math.max(1.5, R * 0.06));
  } else {
    x.fillStyle = 'rgb(240,235,200)';
    x.beginPath();
    x.arc(0, 0, R * 0.26, 0, TAU);
    x.fill();
    x.fillStyle = 'rgb(30,40,60)';
    x.beginPath();
    x.arc(R * 0.1, -R * 0.06, R * 0.22, 0, TAU);
    x.fill();
  }
}

const LABELS = ['Quiet', 'Acquiesce', 'Quiescent'];

export const quie: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(24, 14, smooth((tt - 1.8) / 2))) + ',' + Math.round(lerp(28, 18, smooth((tt - 1.8) / 2))) + ',' + Math.round(lerp(50, 38, smooth((tt - 1.8) / 2))) + ')';
  x.fillRect(0, 0, W, H);

  const mr = smooth((tt - 2.2) / 1.6);
  disc(x, W * 0.88, lerp(H * 0.95, H * 0.5, mr), H * 0.08, 'rgb(240,240,215)');
  x.fillStyle = 'rgb(40,70,45)';
  x.fillRect(0, H * 0.82, W, H * 0.18);
  for (let i = 0; i < 22; i++) {
    const gx = W * (i / 21);
    line(x, [gx, H * 0.84, gx + Math.sin(i) * W * 0.01, H * (0.7 + 0.06 * rnd(i, 7))], 'rgb(60,100,60)', Math.max(1.5, H * 0.015));
  }
  // crickets: each goes silent at its own time
  const spots = [0.18, 0.36, 0.55, 0.72];
  for (let i = 0; i < 4; i++) {
    const cx = W * (spots[i] ?? 0.5);
    const cy = H * (0.78 + 0.03 * (i % 2));
    const stop = 1.2 + i * 0.6;
    const loud = tt < stop ? 1 : 1 - smooth((tt - stop) / 0.4);
    const hop = loud > 0.5 ? Math.abs(Math.sin(tt * 18 + i)) * H * 0.01 : 0;
    ell(x, cx, cy - hop, W * 0.025, H * 0.03, 'rgb(90,150,70)');
    disc(x, cx + W * 0.022, cy - H * 0.01 - hop, H * 0.022, 'rgb(90,150,70)');
    line(x, [cx + W * 0.03, cy - H * 0.025 - hop, cx + W * 0.06, cy - H * 0.09], 'rgb(90,150,70)', Math.max(1, H * 0.008));
    line(x, [cx - W * 0.01, cy - hop, cx - W * 0.035, cy + H * 0.03, cx - W * 0.03, cy - H * 0.04], 'rgb(70,120,55)', Math.max(1.5, H * 0.015));
    if (loud > 0) {
      for (let r = 0; r < 2; r++) {
        const k = (tt * 2 + r * 0.5 + i * 0.3) % 1;
        x.strokeStyle = 'rgba(250,240,170,' + ((1 - k) * loud * 0.8).toFixed(3) + ')';
        x.lineWidth = Math.max(1, H * 0.012);
        x.beginPath();
        x.arc(cx, cy - H * 0.02, H * (0.04 + 0.12 * k), -Math.PI * 0.85, -Math.PI * 0.15);
        x.stroke();
      }
    }
  }
  // slow firefly dots
  for (let i = 0; i < 16; i++) {
    const a = 0.3 + 0.7 * Math.abs(Math.sin(tt * 0.8 + i * 1.3));
    disc(x, W * (0.04 + 0.92 * rnd(i, 1)) + Math.sin(tt * 0.5 + i) * W * 0.02, H * (0.42 + 0.3 * rnd(i, 2)) + Math.cos(tt * 0.4 + i) * H * 0.03, dot(S), 'rgba(230,250,140,' + (a * 0.75).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
