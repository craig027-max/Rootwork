/* Anti (against) — a ~7s story scene: spiky red blobs drift in from the right toward a soft
   glowing figure; a shield flashes up and pushes back against them — each blob bounces off
   and bursts into separate specks — then three pictograms (antifreeze, antibiotic, antidote)
   snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, glow, rr, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

function germ(x: CanvasRenderingContext2D, px: number, py: number, r: number, a: number): void {
  x.strokeStyle = 'rgba(255,90,90,' + a.toFixed(3) + ')';
  x.lineWidth = Math.max(1, r * 0.2);
  x.beginPath();
  for (let k = 0; k < 8; k++) {
    const ang = (k / 8) * TAU;
    x.moveTo(px + Math.cos(ang) * r, py + Math.sin(ang) * r);
    x.lineTo(px + Math.cos(ang) * r * 1.5, py + Math.sin(ang) * r * 1.5);
  }
  x.stroke();
  x.fillStyle = 'rgba(230,60,70,' + a.toFixed(3) + ')';
  x.beginPath();
  x.arc(px, py, r, 0, TAU);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    // antifreeze: a jug with a snowflake
    x.fillStyle = 'rgb(80,200,255)';
    rr(x, -R * 0.4, -R * 0.4, R * 0.8, R * 0.95, R * 0.12);
    x.fill();
    x.fillRect(-R * 0.12, -R * 0.6, R * 0.24, R * 0.22);
    x.strokeStyle = 'rgb(255,255,255)';
    x.lineWidth = R * 0.06;
    x.beginPath();
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI;
      x.moveTo(Math.cos(a) * R * 0.25, R * 0.08 + Math.sin(a) * R * 0.25);
      x.lineTo(-Math.cos(a) * R * 0.25, R * 0.08 - Math.sin(a) * R * 0.25);
    }
    x.stroke();
  } else if (kind === 1) {
    // antibiotic: a two-tone capsule
    x.save();
    x.rotate(-0.6);
    x.fillStyle = 'rgb(255,120,100)';
    rr(x, -R * 0.6, -R * 0.2, R * 0.6, R * 0.4, R * 0.2);
    x.fill();
    x.fillStyle = 'rgb(240,240,250)';
    rr(x, 0, -R * 0.2, R * 0.6, R * 0.4, R * 0.2);
    x.fill();
    x.restore();
  } else {
    // antidote: a small bottle with a plus mark
    x.fillStyle = 'rgb(120,230,160)';
    rr(x, -R * 0.35, -R * 0.25, R * 0.7, R * 0.8, R * 0.12);
    x.fill();
    x.fillStyle = 'rgb(200,205,220)';
    x.fillRect(-R * 0.13, -R * 0.55, R * 0.26, R * 0.3);
    x.fillStyle = 'rgb(255,255,255)';
    x.fillRect(-R * 0.2, R * 0.08, R * 0.4, R * 0.1);
    x.fillRect(-R * 0.05, -R * 0.07, R * 0.1, R * 0.4);
  }
}

const LABELS = ['Antifreeze', 'Antibiotic', 'Antidote'];
const N = 5;

export const anti: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '80,200,255';
  x.fillStyle = 'rgb(12,10,18)';
  x.fillRect(0, 0, W, H);
  const hx = W * 0.2;
  const hy = H * 0.6;
  const hr = H * 0.18;
  glow(x, hx, hy, hr * 2.2, '255,220,180', 0.3);
  disc(x, hx, hy, hr, 'rgb(255,214,170)');
  // the shield flashes up in front of the figure
  const sk = smooth((tt - 1.0) / 0.4);
  const sx = hx + hr * 2.2;
  if (sk > 0.01) {
    x.strokeStyle = 'rgba(' + col + ',' + sk.toFixed(3) + ')';
    x.lineWidth = Math.max(3, 5 * S);
    x.beginPath();
    x.arc(hx, hy, hr * 2.2, -0.9, 0.9);
    x.stroke();
    glow(x, sx, hy, hr * 1.6, col, 0.35 * sk);
  }
  const gr = Math.max(5, 7 * S);
  for (let i = 0; i < N; i++) {
    const t0 = 0.3 + i * 0.5;
    const hit = t0 + 1.3;
    const ay = hy + (i - 2) * H * 0.14;
    const u = tt - t0;
    if (u < 0) continue;
    if (tt < hit) {
      germ(x, lerp(W + gr * 2, sx + gr * 1.4, u / 1.3), ay + Math.sin(u * 5 + i) * 3 * S, gr, 1);
    } else {
      const v = tt - hit;
      // bounces off, then bursts into specks
      if (v < 0.35) germ(x, sx + gr * 1.4 + v * W * 0.3, ay, gr * (1 - v), 1 - v * 2);
      else if (v < 1.6) {
        const bx = sx + gr * 1.4 + 0.35 * W * 0.3;
        for (let k = 0; k < 7; k++) {
          const a = (k / 7) * TAU + rnd(i * 7 + k, 1);
          const d = (v - 0.35) * H * 0.4;
          disc(x, bx + Math.cos(a) * d, ay + Math.sin(a) * d, 1.8 * S, 'rgba(255,120,120,' + Math.max(0, 1 - (v - 0.35) / 1.25).toFixed(3) + ')');
        }
      }
    }
  }

  payoff(x, tt, { cx: W * 0.62, cy: H * 0.2, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.18, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
