/* Clud (shut) — a ~7s story scene: on a dark seabed a giant clam lies still with bubbles rising as separate dots; it slowly opens to reveal a glowing pearl, a curious fish swims close, and the clam snaps shut just in time, the fish darting off; then three pictograms (Include, Exclude, Seclude) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
  x.strokeStyle = 'rgb(140,200,250)';
  x.lineWidth = Math.max(1.5, R * 0.06);
  if (kind === 0) {
    x.beginPath();
    x.arc(0, 0, R * 0.3, 0, TAU);
    x.stroke();
    disc(x, 0, 0, R * 0.1, 'rgb(250,200,90)');
  } else if (kind === 1) {
    x.beginPath();
    x.arc(-R * 0.1, 0, R * 0.22, 0, TAU);
    x.stroke();
    disc(x, R * 0.3, -R * 0.14, R * 0.08, 'rgb(240,120,110)');
    line(x, [R * 0.04, 0, R * 0.22, -R * 0.1], 'rgb(240,120,110)', Math.max(1.5, R * 0.05));
  } else {
    ell(x, 0, R * 0.22, R * 0.34, R * 0.08, 'rgb(90,150,210)');
    ell(x, 0, R * 0.14, R * 0.18, R * 0.06, 'rgb(220,190,130)');
    x.fillStyle = 'rgb(240,120,110)';
    x.fillRect(-R * 0.08, -R * 0.06, R * 0.16, R * 0.18);
    x.beginPath();
    x.moveTo(-R * 0.13, -R * 0.06);
    x.lineTo(0, -R * 0.2);
    x.lineTo(R * 0.13, -R * 0.06);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Include', 'Exclude', 'Seclude'];

export const clud: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(10, 20, smooth((tt - 1) / 1.6))) + ',' + Math.round(lerp(24, 60, smooth((tt - 1) / 1.6))) + ',' + Math.round(lerp(50, 100, smooth((tt - 1) / 1.6))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(180,160,110)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  const cx = W * 0.45;
  const cy = H * 0.8;
  const open = smooth((tt - 0.8) / 1.0) * (1 - smooth((tt - 2.9) / 0.15));
  const cw = W * 0.12;
  // pearl glow
  if (open > 0.05) {
    disc(x, cx, cy - H * 0.04, H * 0.12 * open, 'rgba(255,240,200,0.25)');
    disc(x, cx, cy - H * 0.04, H * 0.05, 'rgb(250,245,235)');
  }
  // bottom shell
  x.fillStyle = 'rgb(150,120,190)';
  x.beginPath();
  x.ellipse(cx, cy, cw, H * 0.08, 0, 0, Math.PI);
  x.closePath();
  x.fill();
  // top shell hinged at the back, rotating up
  x.save();
  x.translate(cx - cw, cy);
  x.rotate(-open * 0.7);
  x.fillStyle = 'rgb(180,150,220)';
  x.beginPath();
  x.ellipse(cw, 0, cw, H * 0.14, 0, Math.PI, TAU);
  x.closePath();
  x.fill();
  for (let i = 1; i < 5; i++) line(x, [cw, 0, cw + Math.cos(Math.PI + (i * Math.PI) / 5) * cw * 0.9, Math.sin(Math.PI + (i * Math.PI) / 5) * H * 0.12], 'rgb(140,110,180)', Math.max(1, H * 0.012));
  x.restore();
  // fish: swims close, then darts off when it snaps shut
  const near = smooth((tt - 1.6) / 1.2);
  const dart = smooth((tt - 3.0) / 0.6);
  const fx = lerp(W * 0.95, W * 0.62, near) + dart * W * 0.45;
  const fyy = H * 0.66 - dart * H * 0.1;
  ell(x, fx, fyy, W * 0.035, H * 0.06, 'rgb(250,170,60)');
  x.fillStyle = 'rgb(250,170,60)';
  x.beginPath();
  x.moveTo(fx + W * 0.03, fyy);
  x.lineTo(fx + W * 0.06, fyy - H * 0.05);
  x.lineTo(fx + W * 0.06, fyy + H * 0.05);
  x.closePath();
  x.fill();
  disc(x, fx - W * 0.015, fyy - H * 0.01, Math.max(1, H * 0.014), 'rgb(20,20,30)');
  // rising bubbles as separate dots
  for (let i = 0; i < 16; i++) {
    const k = (tt * 0.45 + rnd(i, 1)) % 1;
    disc(x, W * (0.08 + 0.84 * rnd(i, 2)) + Math.sin(k * 7 + i) * W * 0.01, H * 0.95 - k * H * 0.55, dot(S), 'rgba(190,225,255,' + ((1 - k) * 0.8).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
