/* Liter (letter) — a ~7s story scene: a red mailbox waits at a garden gate; a sealed envelope floats down, slips into the slot, the little flag flips up and separate sparkle dots pop around it; then three pictograms (Literature, Literal, Alliteration) snap together. No written letters are drawn. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.fillStyle = 'rgb(120,170,240)';
    x.fillRect(-R * 0.42, -R * 0.3, R * 0.4, R * 0.6);
    x.fillStyle = 'rgb(240,140,120)';
    x.fillRect(R * 0.02, -R * 0.3, R * 0.4, R * 0.6);
  } else if (kind === 1) {
    line(x, [-R * 0.36, 0, R * 0.36, 0], 'rgb(230,235,245)', Math.max(2, R * 0.1));
    line(x, [R * 0.2, -R * 0.16, R * 0.36, 0, R * 0.2, R * 0.16], 'rgb(230,235,245)', Math.max(2, R * 0.1));
  } else {
    for (let i = 0; i < 3; i++) disc(x, -R * 0.3 + i * R * 0.3, 0, R * 0.12, 'rgb(250,200,90)');
  }
}

const LABELS = ['Literature', 'Literal', 'Alliteration'];

export const liter: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(26,34,30)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(70,130,70)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  x.fillStyle = 'rgb(200,180,140)';
  for (let i = 0; i < 6; i++) x.fillRect(W * (0.04 + i * 0.05), H * 0.62, W * 0.02, H * 0.26);
  x.fillRect(W * 0.03, H * 0.68, W * 0.3, H * 0.02);
  const mx = W * 0.58;
  x.fillStyle = 'rgb(120,85,55)';
  x.fillRect(mx - W * 0.012, H * 0.66, W * 0.024, H * 0.22);
  x.fillStyle = 'rgb(220,60,60)';
  x.fillRect(mx - W * 0.08, H * 0.48, W * 0.16, H * 0.18);
  ell(x, mx, H * 0.48, W * 0.08, H * 0.06, 'rgb(220,60,60)');
  x.fillStyle = 'rgb(60,20,20)';
  x.fillRect(mx - W * 0.05, H * 0.52, W * 0.1, H * 0.025);
  // the flag flips up once the envelope is in
  const up = smooth((tt - 3.0) / 0.3);
  x.save();
  x.translate(mx + W * 0.08, H * 0.6);
  x.rotate(-up * Math.PI / 2);
  x.fillStyle = 'rgb(250,200,60)';
  x.fillRect(0, -H * 0.012, W * 0.07, H * 0.024);
  x.fillRect(W * 0.05, -H * 0.05, W * 0.025, H * 0.05);
  x.restore();
  // the envelope drifts down and slips in
  const k = smooth((tt - 0.6) / 2.2);
  if (k < 1) {
    const ex = lerp(W * 0.25, mx, k) + Math.sin(k * 9) * W * 0.03 * (1 - k);
    const ey = lerp(H * 0.4, H * 0.53, k);
    const sc = 1 - 0.4 * smooth((k - 0.8) / 0.2);
    x.fillStyle = 'rgb(245,240,230)';
    x.fillRect(ex - W * 0.045 * sc, ey - H * 0.05 * sc, W * 0.09 * sc, H * 0.1 * sc);
    line(x, [ex - W * 0.045 * sc, ey - H * 0.05 * sc, ex, ey, ex + W * 0.045 * sc, ey - H * 0.05 * sc], 'rgb(180,170,160)', Math.max(1, H * 0.01));
    disc(x, ex, ey, H * 0.015 * sc, 'rgb(220,60,60)');
  }
  for (let i = 0; i < 20; i++) {
    const kk = tt - 3.0 - rnd(i, 1) * 0.3;
    if (kk < 0 || kk > 1.4) continue;
    const a = rnd(i, 2) * TAU;
    const d = W * 0.06 + kk * W * 0.08;
    disc(x, mx + W * 0.1 + Math.cos(a) * d, Math.max(H * 0.36, H * 0.55 + Math.sin(a) * d * 0.6), dot(S), 'rgba(255,230,140,' + (1 - kk / 1.4).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
