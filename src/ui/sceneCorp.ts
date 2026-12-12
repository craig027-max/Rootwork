/* Corp (body) — a ~7s story scene: dozens of tiny fish dart about as separate scattered dots in a dark sea while a big shadow looms; the tiny fish swim together into one giant fish-shaped body that chases the shadow away; then three pictograms (Corporation, Corpse, Incorporate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.strokeStyle = 'rgb(140,200,250)';
    x.lineWidth = Math.max(1.5, R * 0.06);
    x.beginPath();
    x.ellipse(0, 0, R * 0.36, R * 0.26, 0, 0, TAU);
    x.stroke();
    for (let i = 0; i < 3; i++) disc(x, -R * 0.16 + i * R * 0.16, R * 0.02, R * 0.08, 'rgb(250,200,90)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(170,170,180)';
    x.beginPath();
    x.moveTo(-R * 0.2, R * 0.28);
    x.lineTo(-R * 0.2, -R * 0.08);
    x.arc(0, -R * 0.08, R * 0.2, Math.PI, 0);
    x.lineTo(R * 0.2, R * 0.28);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(90,160,80)';
    x.fillRect(-R * 0.36, R * 0.24, R * 0.72, R * 0.08);
  } else {
    disc(x, R * 0.12, 0, R * 0.24, 'rgb(140,220,160)');
    disc(x, -R * 0.28, 0, R * 0.09, 'rgb(250,200,90)');
    line(x, [-R * 0.16, 0, -R * 0.02, 0], 'rgb(240,240,250)', Math.max(1.5, R * 0.06));
  }
}

const LABELS = ['Corporation', 'Corpse', 'Incorporate'];
const N = 40;

export const corp: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(14, 24, smooth((tt - 2) / 1.6))) + ',' + Math.round(lerp(30, 60, smooth((tt - 2) / 1.6))) + ',' + Math.round(lerp(60, 100, smooth((tt - 2) / 1.6))) + ')';
  x.fillRect(0, 0, W, H);

  const gather = smooth((tt - 2.8) / 1.0);
  const swim = smooth((tt - 3.6) / 1.4);
  // the looming shadow on the right, chased off
  const shx = lerp(W * 0.8, W * 1.15, swim);
  ell(x, shx, H * 0.62, W * 0.12, H * 0.13, 'rgb(8,14,30)');
  disc(x, shx - W * 0.08, H * 0.58, H * 0.02, tt < 3.6 ? 'rgb(240,90,80)' : 'rgb(8,14,30)');
  // big-fish target positions: an ellipse body plus a tail fan
  const bx = lerp(W * 0.42, W * 0.6, swim);
  const by = H * 0.62;
  for (let i = 0; i < N; i++) {
    let txp: number;
    let typ: number;
    if (i < 32) {
      const a = (i / 32) * TAU;
      const r = i % 2 === 0 ? 1 : 0.55;
      txp = Math.cos(a) * W * 0.11 * r;
      typ = Math.sin(a) * H * 0.15 * r;
    } else {
      const j = i - 32;
      txp = -W * 0.12 - (j % 2) * W * 0.04;
      typ = (Math.floor(j / 2) - 1.5) * H * 0.07;
    }
    const fx0 = W * (0.1 + 0.6 * rnd(i, 1)) + Math.sin(tt * 2 + i) * W * 0.03;
    const fy0 = H * (0.45 + 0.45 * rnd(i, 2)) + Math.cos(tt * 2.3 + i) * H * 0.04;
    const px = lerp(fx0, bx + txp, gather);
    const py = lerp(fy0, by + typ, gather);
    disc(x, px, py, dot(S), 'rgb(250,190,90)');
  }
  // eye of the big fish
  if (gather > 0.9) disc(x, bx + W * 0.07, by - H * 0.04, H * 0.03, 'rgb(250,250,250)');

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
