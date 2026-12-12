/* Ultra (beyond) — a ~7s story scene: a kid on a hill tosses a paper plane into the dusk; it climbs past the clouds, past the moon and on beyond into the stars, then loops back home as a shooting streak of separate spark dots; then three pictograms (Ultrasound, Ultraviolet, Ultralight) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function plane(x: CanvasRenderingContext2D, cx: number, cy: number, s: number, a: number): void {
  x.save();
  x.translate(cx, cy);
  x.rotate(a);
  x.fillStyle = 'rgb(245,245,250)';
  x.beginPath();
  x.moveTo(s, 0);
  x.lineTo(-s, -s * 0.6);
  x.lineTo(-s * 0.5, 0);
  x.lineTo(-s, s * 0.6);
  x.closePath();
  x.fill();
  x.restore();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(140,210,250)';
    x.lineWidth = Math.max(1.5, R * 0.06);
    for (let k = 1; k <= 3; k++) {
      x.beginPath();
      x.arc(-R * 0.2, 0, R * 0.12 * k, -0.8, 0.8);
      x.stroke();
    }
  } else if (kind === 1) {
    disc(x, 0, 0, R * 0.18, 'rgb(180,110,250)');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      line(x, [Math.cos(a) * R * 0.24, Math.sin(a) * R * 0.24, Math.cos(a) * R * 0.34, Math.sin(a) * R * 0.34], 'rgb(180,110,250)', Math.max(1.5, R * 0.05));
    }
  } else {
    x.save();
    x.rotate(-0.6);
    ell(x, 0, 0, R * 0.1, R * 0.32, 'rgb(230,235,250)');
    line(x, [0, -R * 0.3, 0, R * 0.38], 'rgb(160,170,200)', Math.max(1, R * 0.03));
    x.restore();
  }
}

const LABELS = ['Ultrasound', 'Ultraviolet', 'Ultralight'];

export const ultra: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,16,40)';
  x.fillRect(0, 0, W, H);

  for (let i = 0; i < 12; i++) disc(x, W * rnd(i, 7), H * (0.05 + 0.45 * rnd(i, 8)), Math.max(1, H * 0.008), 'rgba(255,255,255,' + (0.3 + 0.3 * Math.sin(tt * 2 + i)).toFixed(3) + ')');
  ell(x, W * 0.2, H * 1.0, W * 0.3, H * 0.22, 'rgb(50,80,60)');
  disc(x, W * 0.86, H * 0.5, H * 0.08, 'rgb(240,235,210)');
  ell(x, W * 0.55, H * 0.62, W * 0.1, H * 0.05, 'rgba(200,200,220,0.6)');
  ell(x, W * 0.62, H * 0.6, W * 0.07, H * 0.04, 'rgba(200,200,220,0.6)');
  // kid
  const kx = W * 0.16;
  x.fillStyle = 'rgb(250,170,60)';
  x.fillRect(kx - W * 0.02, H * 0.72, W * 0.04, H * 0.12);
  disc(x, kx, H * 0.68, H * 0.05, 'rgb(240,200,160)');
  const toss = smooth((tt - 0.6) / 0.3);
  line(x, [kx + W * 0.02, H * 0.76, kx + W * 0.05, H * 0.76 - toss * H * 0.08], 'rgb(240,200,160)', Math.max(2, H * 0.02));
  // the plane: out past the clouds and moon, then loops back
  const out = smooth((tt - 0.8) / 2.0);
  const back = smooth((tt - 2.9) / 1.2);
  let px = lerp(kx + W * 0.05, W * 1.05, out);
  let py = lerp(H * 0.66, H * 0.42, out) - Math.sin(Math.PI * out) * H * 0.1;
  if (tt > 2.9) {
    px = lerp(W * 1.05, kx + W * 0.08, back);
    py = lerp(H * 0.42, H * 0.7, back) - Math.sin(Math.PI * back) * H * 0.04;
  }
  if (tt < 2.85 || tt > 2.95) plane(x, px, py, H * 0.05, tt > 2.9 ? Math.PI + 0.25 : -0.2);
  // separate spark dots trail behind
  if (tt > 1.0 && tt < 4.2) {
    for (let i = 0; i < 14; i++) {
      const lag = 0.03 * (i + 1);
      const k = tt > 2.9 ? smooth((tt - lag - 2.9) / 1.2) : smooth((tt - lag - 0.8) / 2.0);
      const qx = tt > 2.9 ? lerp(W * 1.05, kx + W * 0.08, k) : lerp(kx + W * 0.05, W * 1.05, k);
      const qy = tt > 2.9 ? lerp(H * 0.42, H * 0.7, k) : lerp(H * 0.66, H * 0.42, k) - Math.sin(Math.PI * k) * H * 0.1;
      disc(x, qx + (rnd(i, 1) - 0.5) * W * 0.03, qy + (rnd(i, 2) - 0.5) * H * 0.06, dot(S), 'rgba(255,220,130,' + (1 - i / 14).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
