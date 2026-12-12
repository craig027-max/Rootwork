/* Tox (poison) — a ~7s story scene: a happy flower stands by a bubbling green bottle that glows in the dark; a gloopy green splash tips onto the flower and it wilts and droops, then a single clear drop of cure falls and it springs back up bright, separate sparkle dots popping; then three pictograms (Toxic, Detox, Antitoxin) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function bottle(x: CanvasRenderingContext2D, cx: number, cy: number, s: number, tilt: number): void {
  x.save();
  x.translate(cx, cy);
  x.rotate(tilt);
  ell(x, 0, 0, s * 0.6, s * 0.6, 'rgb(110,220,90)');
  x.fillStyle = 'rgb(110,220,90)';
  x.fillRect(-s * 0.18, -s * 1.0, s * 0.36, s * 0.6);
  x.fillStyle = 'rgb(150,110,80)';
  x.fillRect(-s * 0.22, -s * 1.15, s * 0.44, s * 0.2);
  disc(x, -s * 0.2, -s * 0.15, s * 0.12, 'rgba(255,255,255,0.4)');
  x.restore();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    bottle(x, 0, R * 0.12, R * 0.32, 0);
    disc(x, R * 0.24, R * 0.3, R * 0.05, 'rgb(110,220,90)');
  } else if (kind === 1) {
    x.fillStyle = 'rgba(160,210,250,0.8)';
    x.fillRect(-R * 0.16, -R * 0.2, R * 0.32, R * 0.46);
    ell(x, R * 0.06, -R * 0.3, R * 0.12, R * 0.06, 'rgb(110,200,90)');
  } else {
    x.fillStyle = 'rgb(120,170,240)';
    x.beginPath();
    x.moveTo(-R * 0.28, -R * 0.3);
    x.lineTo(R * 0.28, -R * 0.3);
    x.lineTo(R * 0.24, R * 0.06);
    x.lineTo(0, R * 0.34);
    x.lineTo(-R * 0.24, R * 0.06);
    x.closePath();
    x.fill();
    disc(x, 0, R * 0.0, R * 0.1, 'rgb(230,245,255)');
  }
}

const LABELS = ['Toxic', 'Detox', 'Antitoxin'];

export const tox: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(24,22,40)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(90,70,60)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  const fx = W * 0.52;
  const splash = smooth((tt - 1.0) / 0.5);
  const wilt = smooth((tt - 1.5) / 0.6) * (1 - smooth((tt - 2.9) / 0.5));
  // flower
  const hx = fx + wilt * W * 0.06;
  const hy = H * 0.5 + wilt * H * 0.2;
  line(x, [fx, H * 0.86, fx, H * 0.66, hx, hy], wilt > 0.5 ? 'rgb(120,130,70)' : 'rgb(90,170,80)', Math.max(2, H * 0.03));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    disc(x, hx + Math.cos(a) * H * 0.055, hy + Math.sin(a) * H * 0.055, H * 0.04, wilt > 0.5 ? 'rgb(150,120,140)' : 'rgb(250,120,160)');
  }
  disc(x, hx, hy, H * 0.035, 'rgb(250,210,80)');
  // the bottle tips
  const tip = Math.sin(Math.PI * splash) * 0.9;
  bottle(x, W * 0.3, H * 0.76, H * 0.1, tip);
  if (tt > 1.0 && tt < 1.8) {
    const k = (tt - 1.0) / 0.8;
    ell(x, lerp(W * 0.34, hx, k), lerp(H * 0.62, hy, k) - Math.sin(Math.PI * k) * H * 0.1, H * 0.04, H * 0.03, 'rgb(110,220,90)');
  }
  // a drop of cure falls
  if (tt > 2.3 && tt < 2.9) {
    const k = (tt - 2.3) / 0.6;
    disc(x, hx, lerp(H * 0.25, hy - H * 0.06, k), H * 0.025, 'rgb(170,220,255)');
  }
  if (tt < 1.0) disc(x, W * 0.3, H * 0.62, H * 0.014, 'rgba(255,240,180,' + (0.5 + 0.5 * Math.sin(tt * 9)).toFixed(3) + ')');
  // separate dots: bubbles, then sparkles
  if (tt > 0.6 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 0.6) * 1.0 + rnd(i, 1)) % 1;
      const cure = tt > 2.8;
      const ox = cure ? fx : W * 0.3;
      const oy = cure ? H * 0.5 : H * 0.62;
      const a = rnd(i, 2) * TAU;
      disc(x, ox + Math.cos(a) * W * 0.12 * k, oy + Math.sin(a) * H * 0.2 * k - k * H * 0.08, dot(S), cure ? 'rgba(255,240,170,' + (1 - k).toFixed(3) + ')' : 'rgba(150,240,120,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
