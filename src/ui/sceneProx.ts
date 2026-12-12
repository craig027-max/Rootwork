/* Prox (near) — a ~7s story scene: a mother duck floats on one side of a pond and a lost duckling paddles far away on the other; the little one paddles closer and closer, ripple dots trailing, until it snuggles right beside her and a small heart of dots pops; then three pictograms (Proximity, Approximate, Proximal) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, smooth, storyScale } from './sceneStory';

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
    disc(x, -R * 0.14, 0, R * 0.18, 'rgb(250,200,60)');
    disc(x, R * 0.18, 0, R * 0.14, 'rgb(250,230,140)');
  } else if (kind === 1) {
    for (let r = 0; r < 2; r++) {
      const pts: number[] = [];
      for (let i = 0; i <= 8; i++) pts.push(-R * 0.4 + i * R * 0.1, -R * 0.08 + r * R * 0.18 + Math.sin(i * 1.4) * R * 0.05);
      line(x, pts, 'rgb(200,210,230)', Math.max(1.6, R * 0.07));
    }
  } else {
    line(x, [-R * 0.1, -R * 0.4, -R * 0.1, R * 0.4], 'rgb(150,160,180)', Math.max(1.6, R * 0.07));
    disc(x, R * 0.08, 0, R * 0.12, 'rgb(250,150,90)');
    disc(x, R * 0.36, 0, R * 0.06, 'rgb(150,160,180)');
  }
}

const LABELS = ['Proximity', 'Approximate', 'Proximal'];

function duck(x: CanvasRenderingContext2D, cx: number, cy: number, s: number, body: string): void {
  ell(x, cx, cy, s * 1.2, s * 0.7, body);
  disc(x, cx - s * 0.9, cy - s * 0.7, s * 0.5, body);
  x.fillStyle = 'rgb(250,150,50)';
  x.beginPath();
  x.moveTo(cx - s * 1.3, cy - s * 0.75);
  x.lineTo(cx - s * 1.75, cy - s * 0.6);
  x.lineTo(cx - s * 1.3, cy - s * 0.5);
  x.closePath();
  x.fill();
  disc(x, cx - s * 1.0, cy - s * 0.85, Math.max(1, s * 0.1), 'rgb(20,20,20)');
}

export const prox: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(20,30,40)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(40,100,140)';
  x.fillRect(0, H * 0.62, W, H * 0.38);
  const my = H * 0.74;
  const mumX = W * 0.22;
  const near = smooth((tt - 0.6) / 3.0);
  const kx = lerp(W * 0.86, mumX + W * 0.11, near);
  const bob = Math.sin(tt * 4) * H * 0.008;
  if (near > 0 && near < 1) {
    for (let i = 0; i < 26; i++) {
      const back = i * W * 0.012;
      const q = Math.max(0, near - back / W);
      if (q <= 0) continue;
      disc(x, kx + W * 0.04 + back, my + H * 0.06 + (i % 2 ? 1 : -1) * H * 0.015 * (1 + i * 0.05), dot(S), 'rgba(190,225,250,' + (0.8 - i * 0.028).toFixed(3) + ')');
    }
  }
  duck(x, mumX, my + bob, H * 0.09, 'rgb(240,240,235)');
  duck(x, kx, my + H * 0.03 - bob, H * 0.05, 'rgb(250,215,80)');
  if (near >= 1 && tt < 4.4) {
    const p = smooth((tt - 3.6) / 0.4);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      const hx = 16 * Math.pow(Math.sin(a), 3);
      const hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
      disc(x, (mumX + kx) / 2 + hx * H * 0.006 * p, H * 0.5 + hy * H * 0.006 * p, dot(S), 'rgba(250,120,150,' + p.toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
