/* Leon (lion) — a ~7s story scene: a golden glow on a rock at dusk, then a big cat with a full
   ruff of a mane rises, throws back its head and lets out a roar of separate sound dots that
   ripple across the grass; then three pictograms (Leo, leonine, chameleon) snap together. No
   words unless opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function constellation(x: CanvasRenderingContext2D, R: number, pts: [number, number][]): void {
  x.strokeStyle = 'rgba(255,230,140,0.6)';
  x.lineWidth = R * 0.04;
  x.beginPath();
  pts.forEach(([a, b], k) => (k === 0 ? x.moveTo(a * R, b * R) : x.lineTo(a * R, b * R)));
  x.stroke();
  for (const [a, b] of pts) disc(x, a * R, b * R, R * 0.08, 'rgb(255,230,140)');
}

function maneFace(x: CanvasRenderingContext2D, px: number, py: number, r: number, open: number): void {
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * TAU;
    disc(x, px + Math.cos(a) * r * 0.85, py + Math.sin(a) * r * 0.85, r * 0.42, 'rgb(190,110,40)');
  }
  disc(x, px, py, r * 0.8, 'rgb(240,180,80)');
  disc(x, px - r * 0.3, py - r * 0.18, r * 0.09, 'rgb(40,25,15)');
  disc(x, px + r * 0.3, py - r * 0.18, r * 0.09, 'rgb(40,25,15)');
  disc(x, px, py + r * 0.15, r * 0.13, 'rgb(120,60,40)');
  if (open > 0.05) {
    x.fillStyle = 'rgb(90,30,30)';
    x.beginPath();
    x.ellipse(px, py + r * 0.45, r * 0.25, r * 0.22 * open, 0, 0, TAU);
    x.fill();
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) constellation(x, R, [[0.1, -0.45], [-0.15, -0.35], [-0.2, -0.1], [0.0, 0.05], [-0.25, 0.3], [0.2, 0.35], [0.5, 0.2]]);
  else if (kind === 1) maneFace(x, 0, 0, R * 0.42, 0);
  else {
    x.fillStyle = 'rgb(120,200,100)';
    x.beginPath();
    x.ellipse(-R * 0.05, 0, R * 0.38, R * 0.2, 0, 0, TAU);
    x.fill();
    disc(x, R * 0.35, -R * 0.08, R * 0.16, 'rgb(120,200,100)');
    disc(x, R * 0.4, -R * 0.12, R * 0.06, 'rgb(250,220,90)');
    x.strokeStyle = 'rgb(120,200,100)';
    x.lineWidth = R * 0.08;
    x.beginPath();
    x.moveTo(-R * 0.4, 0);
    x.quadraticCurveTo(-R * 0.6, R * 0.3, -R * 0.4, R * 0.35);
    x.arc(-R * 0.4, R * 0.25, R * 0.1, Math.PI * 0.5, Math.PI * 2.2);
    x.stroke();
  }
}

const LABELS = ['Leo', 'Leonine', 'Chameleon'];

export const leon: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(24,14,10)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.92;
  glow(x, W * 0.8, H * 0.7, H * 0.7, '250,140,60', 0.35);
  x.fillStyle = 'rgb(90,70,40)';
  x.fillRect(0, gy, W, H - gy);
  x.fillStyle = 'rgb(80,70,70)';
  x.beginPath();
  x.ellipse(W * 0.35, gy, W * 0.16, H * 0.22, 0, Math.PI, 0);
  x.fill();
  const rise = smooth((tt - 0.6) / 1.0);
  const roar = smooth((tt - 2.0) / 0.3) * (1 - smooth((tt - 3.4) / 0.4));
  const s = H * 0.6;
  const cx = W * 0.35;
  const cy = gy - H * 0.2;
  if (rise > 0.01) {
    x.fillStyle = 'rgb(240,180,80)';
    x.beginPath();
    x.ellipse(cx - s * 0.2, cy - s * 0.1 * rise, s * 0.38, s * 0.18, 0, 0, TAU);
    x.fill();
    maneFace(x, cx + s * 0.25, cy - s * 0.35 * rise - roar * s * 0.05, s * 0.24, roar);
  } else {
    glow(x, cx, cy, H * 0.2, '255,200,90', 0.5);
  }
  // the roar: rings of separate dots spreading out
  for (let r0 = 0; r0 < 3; r0++) {
    const u = (tt - 2.1 - r0 * 0.4) / 1.1;
    if (u < 0 || u > 1) continue;
    const ox = cx + s * 0.4;
    const oy = cy - s * 0.3;
    for (let i = 0; i < 7; i++) {
      const a = -0.7 + (i / 6) * 1.4;
      disc(x, ox + Math.cos(a) * u * W * 0.5, oy + Math.sin(a) * u * W * 0.3, dot(S), 'rgba(255,210,120,' + (1 - u).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
