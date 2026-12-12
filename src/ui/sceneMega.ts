/* Mega (huge) — a ~7s story scene: a quiet park with a leafy tree; a kid lifts a big cone-shaped megaphone and shouts, a blast of separate sound dots shoots out in a widening cone, and the tree's leaves whoosh off while a hat flies; then three pictograms (Megaphone, Megabyte, Megalith) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(250,150,60)';
    x.beginPath();
    x.moveTo(-R * 0.36, -R * 0.1);
    x.lineTo(R * 0.3, -R * 0.36);
    x.lineTo(R * 0.3, R * 0.36);
    x.lineTo(-R * 0.36, R * 0.1);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      x.fillStyle = (r + c) % 2 ? 'rgb(120,200,250)' : 'rgb(60,120,200)';
      x.fillRect(-R * 0.33 + c * R * 0.23, -R * 0.33 + r * R * 0.23, R * 0.2, R * 0.2);
    }
  } else {
    x.fillStyle = 'rgb(160,160,170)';
    x.fillRect(-R * 0.4, -R * 0.3, R * 0.2, R * 0.66);
    x.fillRect(R * 0.2, -R * 0.3, R * 0.2, R * 0.66);
    x.fillRect(-R * 0.44, -R * 0.42, R * 0.88, R * 0.14);
  }
}

const LABELS = ['Megaphone', 'Megabyte', 'Megalith'];

export const mega: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(22,34,30)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(70,130,70)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  const kx = W * 0.18;
  x.fillStyle = 'rgb(240,90,90)';
  x.fillRect(kx - W * 0.02, H * 0.64, W * 0.04, H * 0.24);
  disc(x, kx, H * 0.57, H * 0.065, 'rgb(240,200,160)');
  const lift = smooth((tt - 0.6) / 0.5);
  const my = lerp(H * 0.78, H * 0.6, lift);
  x.fillStyle = 'rgb(250,150,60)';
  x.beginPath();
  x.moveTo(kx + W * 0.03, my - H * 0.03);
  x.lineTo(kx + W * 0.14, my - H * 0.1);
  x.lineTo(kx + W * 0.14, my + H * 0.1);
  x.lineTo(kx + W * 0.03, my + H * 0.03);
  x.closePath();
  x.fill();
  // the blast: separate dots in a widening cone
  const shout = tt > 1.3 && tt < 3.6;
  if (shout) {
    for (let i = 0; i < 40; i++) {
      const ph = ((tt - 1.3) * 1.2 + rnd(i, 1)) % 1;
      const spread = (rnd(i, 2) - 0.5) * 0.7;
      const d = ph * W * 0.7;
      const yy = my + spread * d;
      if (yy < H * 0.36) continue;
      disc(x, kx + W * 0.15 + d, yy, dot(S), 'rgba(250,230,150,' + (0.9 * (1 - ph)).toFixed(3) + ')');
    }
  }
  // the tree loses its leaves
  const tx = W * 0.74;
  x.fillStyle = 'rgb(120,85,55)';
  x.fillRect(tx - W * 0.015, H * 0.56, W * 0.03, H * 0.32);
  const blow = smooth((tt - 1.8) / 1.2);
  for (let i = 0; i < 22; i++) {
    const a = rnd(i, 3) * TAU;
    const lx = tx + Math.cos(a) * W * 0.06 * rnd(i, 4) + blow * W * (0.2 + 0.3 * rnd(i, 5));
    const ly = H * 0.52 + Math.sin(a) * H * 0.08 * rnd(i, 4) + blow * H * (0.1 * rnd(i, 6) - 0.05);
    if (lx > W * 1.05) continue;
    ell(x, lx, Math.max(H * 0.38, ly), W * 0.018, H * 0.03, 'rgb(80,170,80)');
  }
  // a hat flies off
  const hat = smooth((tt - 2.0) / 1.2);
  const hx = lerp(W * 0.5, W * 1.1, hat);
  const hy = lerp(H * 0.84, H * 0.45, Math.sin(hat * Math.PI * 0.6));
  ell(x, hx, hy, W * 0.03, H * 0.02, 'rgb(60,90,200)');
  x.fillStyle = 'rgb(60,90,200)';
  x.fillRect(hx - W * 0.018, hy - H * 0.05, W * 0.036, H * 0.05);

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
