/* Sag (wise) — a ~7s story scene: on a dry, cracked plain under a hot sky two thirsty little elephants wander in circles; the old grandmother elephant lifts her trunk, sniffs the air, walks to one bare spot and digs, and cool water bubbles up as separate drops while the little ones rush to drink; then three pictograms (Sage, Sagacious, Sapient) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, 0, -R * 0.08, R * 0.2, 'rgb(250,210,170)');
    x.fillStyle = 'rgb(235,235,240)';
    x.beginPath();
    x.moveTo(-R * 0.16, R * 0.0);
    x.lineTo(R * 0.16, R * 0.0);
    x.lineTo(0, R * 0.32);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    disc(x, 0, -R * 0.06, R * 0.18, 'rgb(250,220,90)');
    x.fillStyle = 'rgb(170,180,200)';
    x.fillRect(-R * 0.09, R * 0.12, R * 0.18, R * 0.14);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI * (0.1 + 0.2 * i);
      line(x, [Math.cos(a) * R * 0.24, -R * 0.06 + Math.sin(a) * R * 0.24, Math.cos(a) * R * 0.32, -R * 0.06 + Math.sin(a) * R * 0.32], 'rgb(250,220,90)', Math.max(1, R * 0.04));
    }
  } else {
    x.fillStyle = 'rgb(140,200,250)';
    x.beginPath();
    x.moveTo(-R * 0.3, -R * 0.2);
    x.quadraticCurveTo(-R * 0.15, -R * 0.26, 0, -R * 0.16);
    x.lineTo(0, R * 0.26);
    x.quadraticCurveTo(-R * 0.15, R * 0.16, -R * 0.3, R * 0.22);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(140,220,160)';
    x.beginPath();
    x.moveTo(R * 0.3, -R * 0.2);
    x.quadraticCurveTo(R * 0.15, -R * 0.26, 0, -R * 0.16);
    x.lineTo(0, R * 0.26);
    x.quadraticCurveTo(R * 0.15, R * 0.16, R * 0.3, R * 0.22);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Sage', 'Sagacious', 'Sapient'];

function elephant(x: CanvasRenderingContext2D, ex: number, g: number, s: number, dir: number, trunkUp: number, dig: number): void {
  const c = 'rgb(150,150,165)';
  for (const lx of [-0.5, -0.2, 0.25, 0.5]) line(x, [ex + lx * s, g - s * 0.5, ex + lx * s, g], c, Math.max(3, s * 0.22));
  ell(x, ex, g - s * 0.75, s * 0.8, s * 0.5, c);
  const hx = ex + dir * s * 0.8;
  const hy = g - s * 0.95;
  disc(x, hx, hy, s * 0.36, c);
  ell(x, hx - dir * s * 0.15, hy, s * 0.22, s * 0.3, 'rgb(170,170,185)');
  const tx = hx + dir * s * (0.5 + 0.1 * trunkUp);
  const ty = lerp(g - s * 0.1 + dig * s * 0.05, hy - s * 0.7, trunkUp);
  line(x, [hx + dir * s * 0.25, hy + s * 0.1, hx + dir * s * 0.45, lerp(hy + s * 0.4, hy - s * 0.2, trunkUp), tx, ty], c, Math.max(2, s * 0.16));
  disc(x, hx + dir * s * 0.12, hy - s * 0.08, Math.max(1, s * 0.06), 'rgb(30,30,40)');
  line(x, [hx + dir * s * 0.25, hy + s * 0.15, hx + dir * s * 0.4, hy + s * 0.25], 'rgb(245,240,225)', Math.max(1.5, s * 0.07));
}

export const sag: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(60, 40, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(40, 60, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(40, 80, smooth((tt - 3) / 1.2))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(190,150,100)';
  x.fillRect(0, H * 0.84, W, H * 0.16);
  for (let i = 0; i < 6; i++) line(x, [W * (0.1 + i * 0.15), H * 0.88, W * (0.14 + i * 0.15), H * 0.93, W * (0.12 + i * 0.15), H * 0.98], 'rgb(150,110,70)', Math.max(1, H * 0.01));
  const g = H * 0.88;
  const spotX = W * 0.62;
  const sniff = tt > 0.6 && tt < 1.6 ? smooth((tt - 0.6) / 0.3) * (1 - smooth((tt - 1.3) / 0.3)) : 0;
  const walk = smooth((tt - 1.5) / 0.8);
  const dig = tt > 2.3 && tt < 3.0 ? Math.abs(Math.sin(tt * 12)) : 0;
  const gx = lerp(W * 0.35, spotX - H * 0.3, walk);
  // water bubbling up
  const well = smooth((tt - 2.9) / 0.6);
  if (well > 0) ell(x, spotX, g, W * 0.07 * well, H * 0.03 * well, 'rgb(90,160,220)');
  elephant(x, gx, g, H * 0.26, 1, sniff, dig);
  // little ones wander, then rush to drink
  const rush = smooth((tt - 3.1) / 0.6);
  for (let i = 0; i < 2; i++) {
    const wander = Math.sin(tt * 1.5 + i * 2) * W * 0.05;
    const lx = lerp(W * (0.12 + i * 0.7) + wander, spotX + (i === 0 ? -W * 0.06 : W * 0.1), rush);
    const dir = i === 0 ? 1 : -1;
    elephant(x, lx, g, H * 0.14, dir, 0, rush);
  }
  // drops: dust while dry, then water spray, all separate dots
  if (tt > 2.3 && tt < 4.6) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 2.3) * 1.4 + rnd(i, 1)) % 1;
      const a = -Math.PI * (0.25 + 0.5 * rnd(i, 2));
      const wet = tt > 2.9;
      disc(x, spotX + Math.cos(a) * W * 0.06 * k, g + Math.sin(a) * H * 0.3 * k + k * k * H * 0.25, dot(S), wet ? 'rgba(160,210,255,' + (1 - k).toFixed(3) + ')' : 'rgba(210,170,120,' + (1 - k).toFixed(3) + ')');
    }
  }
  if (tt < 2.3) {
    for (let i = 0; i < 12; i++) {
      const k = (tt * 0.6 + rnd(i, 3)) % 1;
      disc(x, W * (0.05 + 0.9 * rnd(i, 4)), H * 0.8 - k * H * 0.2, dot(S), 'rgba(230,190,140,' + ((1 - k) * 0.6).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
