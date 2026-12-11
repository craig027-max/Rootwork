/* Ole (oil) — a ~7s story scene: a green olive glints on a branch, drops into a press that squeezes,
   and separate golden drops drip into a bottle below; then a pan sizzles with little spatters;
   then three pictograms (petroleum, linoleum, oleaginous) snap together. No words unless
   opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, glow, rr, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function bottle(x: CanvasRenderingContext2D, px: number, py: number, s: number, fill: number): void {
  x.fillStyle = 'rgba(220,240,220,0.25)';
  rr(x, px - s * 0.22, py - s * 0.6, s * 0.44, s * 0.6, s * 0.1);
  x.fill();
  x.fillRect(px - s * 0.08, py - s * 0.85, s * 0.16, s * 0.27);
  x.fillStyle = 'rgb(220,190,60)';
  rr(x, px - s * 0.2, py - s * 0.58 * fill, s * 0.4, s * 0.58 * fill, s * 0.08);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(180,180,200)';
    x.lineWidth = R * 0.07;
    x.beginPath();
    x.moveTo(-R * 0.35, R * 0.55);
    x.lineTo(-R * 0.05, -R * 0.5);
    x.lineTo(R * 0.25, R * 0.55);
    x.moveTo(-R * 0.25, R * 0.15);
    x.lineTo(R * 0.15, R * 0.15);
    x.stroke();
    disc(x, R * 0.4, R * 0.4, R * 0.15, 'rgb(40,40,50)');
  } else if (kind === 1) {
    for (let k = 0; k < 16; k++) {
      x.fillStyle = (k + Math.floor(k / 4)) % 2 ? 'rgb(90,160,220)' : 'rgb(240,240,250)';
      x.fillRect(-R * 0.5 + (k % 4) * R * 0.25, -R * 0.5 + Math.floor(k / 4) * R * 0.25, R * 0.25, R * 0.25);
    }
  } else {
    x.fillStyle = 'rgb(230,190,60)';
    x.beginPath();
    x.moveTo(0, -R * 0.55);
    x.quadraticCurveTo(R * 0.4, R * 0.0, 0, R * 0.4);
    x.quadraticCurveTo(-R * 0.4, R * 0.0, 0, -R * 0.55);
    x.fill();
    disc(x, -R * 0.1, R * 0.05, R * 0.07, 'rgb(255,245,200)');
  }
}

const LABELS = ['Petroleum', 'Linoleum', 'Oleaginous'];

export const ole: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,14,10)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.95;
  const px = W * 0.4;
  const s = H * 0.6;
  // olive drops into the press
  const d = smooth((tt - 0.5) / 0.5);
  if (tt < 1.1) {
    if (tt < 0.6) glow(x, px, H * 0.32, H * 0.1, '160,220,90', 0.6);
    x.fillStyle = 'rgb(130,170,60)';
    x.beginPath();
    x.ellipse(px, lerp(H * 0.32, gy - s * 1.05, d * d), H * 0.05, H * 0.035, 0.3, 0, TAU);
    x.fill();
  }
  const sq = tt > 1.0 && tt < 2.0 ? Math.abs(Math.sin((tt - 1) * 6)) : 0;
  x.fillStyle = 'rgb(140,110,80)';
  x.fillRect(px - s * 0.25, gy - s * 1.2 + sq * s * 0.08, s * 0.5, s * 0.12);
  x.fillStyle = 'rgb(110,85,60)';
  x.fillRect(px - s * 0.3, gy - s * 1.0, s * 0.6, s * 0.08);
  const fill = smooth((tt - 1.2) / 2.0);
  // drops: separate golden dots
  for (let i = 0; i < 18; i++) {
    const st = 1.1 + i * 0.12;
    const u = (tt - st) / 0.4;
    if (u < 0 || u > 1) continue;
    disc(x, px + (rnd(i, 1) - 0.5) * 3, lerp(gy - s * 0.92, gy - s * 0.58 * fill, u * u), dot(S), 'rgb(230,195,70)');
  }
  bottle(x, px, gy, s, fill);
  // pan sizzles on the right with spatters
  const pk = smooth((tt - 2.8) / 0.4);
  if (pk > 0.01) {
    const qx = W * 0.75;
    x.fillStyle = 'rgb(60,60,70)';
    x.beginPath();
    x.ellipse(qx, gy - H * 0.05, H * 0.2, H * 0.05, 0, 0, TAU);
    x.fill();
    x.fillRect(qx + H * 0.18, gy - H * 0.07, H * 0.18, H * 0.03);
    x.fillStyle = 'rgba(230,195,70,' + pk.toFixed(3) + ')';
    x.beginPath();
    x.ellipse(qx, gy - H * 0.06, H * 0.15, H * 0.03, 0, 0, TAU);
    x.fill();
    for (let i = 0; i < 10; i++) {
      const u = ((tt - 2.8) * 1.5 + rnd(i, 3)) % 1;
      disc(x, qx + (rnd(i, 4) - 0.5) * H * 0.3, gy - H * 0.06 - Math.sin(u * Math.PI) * H * 0.15, dot(S), 'rgba(255,230,140,' + (pk * (1 - u)).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
