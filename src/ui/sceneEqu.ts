/* Equ (equal) — a ~7s story scene: a dim beam wobbles in the dark, then it lights up as a
   balance scale; weights drop one at a time on alternating pans so it tips left, right,
   left, until both sides hold the same and it settles dead level with a glow, then three
   pictograms (equal, equator, equation) snap together. No words unless opts.reveal. */

import { TAU, disc, glow, rr, type SceneFn } from './sceneUtil';
import { easeOut, lerp, loopVeil, payoff, smooth, star, storyScale, twinkle } from './sceneStory';

const DROPS = 6;

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    // equal: two bold bars
    x.fillStyle = 'rgb(120,240,220)';
    rr(x, -R * 0.55, -R * 0.32, R * 1.1, R * 0.2, R * 0.08);
    x.fill();
    rr(x, -R * 0.55, R * 0.12, R * 1.1, R * 0.2, R * 0.08);
    x.fill();
  } else if (kind === 1) {
    // equator: a globe with a bright belt
    disc(x, 0, 0, R * 0.6, 'rgb(70,140,230)');
    x.fillStyle = 'rgb(90,200,120)';
    x.beginPath();
    x.ellipse(-R * 0.15, -R * 0.25, R * 0.22, R * 0.15, 0.4, 0, TAU);
    x.fill();
    x.beginPath();
    x.ellipse(R * 0.2, R * 0.3, R * 0.18, R * 0.12, -0.3, 0, TAU);
    x.fill();
    x.fillStyle = 'rgb(255,214,90)';
    x.fillRect(-R * 0.62, -R * 0.06, R * 1.24, R * 0.12);
  } else {
    // equation: a level balance
    x.fillStyle = 'rgb(200,210,230)';
    x.fillRect(-R * 0.05, -R * 0.4, R * 0.1, R * 0.85);
    x.fillRect(-R * 0.7, -R * 0.4, R * 1.4, R * 0.09);
    x.fillStyle = 'rgb(120,240,220)';
    x.beginPath();
    x.arc(-R * 0.55, -R * 0.1, R * 0.22, 0, Math.PI);
    x.fill();
    x.beginPath();
    x.arc(R * 0.55, -R * 0.1, R * 0.22, 0, Math.PI);
    x.fill();
    x.fillRect(-R * 0.35, R * 0.42, R * 0.7, R * 0.1);
  }
}

const LABELS = ['Equal', 'Equator', 'Equation'];

export const equ: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '45,212,191';
  x.fillStyle = 'rgb(8,16,22)';
  x.fillRect(0, 0, W, H);

  const cx = W * 0.5;
  const pivotY = H * 0.5;
  const arm = Math.min(W * 0.3, H * 1.0);
  const lit = smooth((tt - 0.6) / 0.6);

  /* count weights landed on each side; tilt follows the difference, with a springy wobble */
  let left = 0;
  let right = 0;
  let lastLand = -9;
  for (let i = 0; i < DROPS; i++) {
    const land = 1.2 + i * 0.42 + 0.3;
    if (tt >= land) {
      if (i % 2 === 0) left++;
      else right++;
      lastLand = land;
    }
  }
  const diff = right - left;
  const since = tt - lastLand;
  const wob = Math.exp(-since * 3) * Math.sin(since * 14) * 0.08;
  const idle = tt < 1.2 ? Math.sin(tt * 3) * 0.12 : 0;
  const ang = diff * 0.22 + wob + idle;
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);

  // post and base
  x.fillStyle = 'rgba(200,210,230,' + (0.3 + 0.7 * lit).toFixed(3) + ')';
  x.fillRect(cx - 3 * S, pivotY, 6 * S, H * 0.44);
  rr(x, cx - 22 * S, H * 0.92, 44 * S, 6 * S, 3 * S);
  x.fill();
  // beam
  x.strokeStyle = 'rgba(220,228,245,' + (0.35 + 0.65 * lit).toFixed(3) + ')';
  x.lineWidth = Math.max(2.5, 4 * S);
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(cx - ca * arm, pivotY - sa * arm);
  x.lineTo(cx + ca * arm, pivotY + sa * arm);
  x.stroke();
  disc(x, cx, pivotY, 4 * S, 'rgb(255,214,90)');

  // pans hang straight down from each beam end
  const panW = Math.min(W * 0.1, 30 * S);
  const ends: [number, number][] = [[cx - ca * arm, pivotY - sa * arm], [cx + ca * arm, pivotY + sa * arm]];
  ends.forEach(([ex, ey], side) => {
    const py = ey + 18 * S;
    x.strokeStyle = 'rgba(200,210,230,' + lit.toFixed(3) + ')';
    x.lineWidth = Math.max(1, 1.2 * S);
    x.beginPath();
    x.moveTo(ex, ey);
    x.lineTo(ex - panW * 0.8, py);
    x.moveTo(ex, ey);
    x.lineTo(ex + panW * 0.8, py);
    x.stroke();
    x.fillStyle = 'rgba(' + col + ',' + (0.4 + 0.6 * lit).toFixed(3) + ')';
    x.beginPath();
    x.arc(ex, py, panW, 0, Math.PI);
    x.fill();
    // weights stacked on this pan: separate round blocks
    const n = side === 0 ? left : right;
    for (let k = 0; k < n; k++) {
      disc(x, ex + (k - (n - 1) / 2) * 6 * S, py - 2.2 * S - (k % 2) * 3 * S, Math.min(3, Math.max(2.6, 2.3 * S)), 'rgb(255,200,120)');
    }
  });

  // weights falling toward their pan: separate pieces
  for (let i = 0; i < DROPS; i++) {
    const start = 1.2 + i * 0.42;
    const u = (tt - start) / 0.3;
    if (u < 0 || u >= 1) continue;
    const [ex, ey] = ends[i % 2] ?? [cx, pivotY];
    disc(x, ex, lerp(-6 * S, ey + 16 * S, easeOut(u * u)), Math.min(3, Math.max(2.6, 2.3 * S)), 'rgb(255,200,120)');
  }

  // level and balanced: a calm glow and a twinkle
  const lvl = smooth((tt - 4.0) / 0.4);
  if (lvl > 0.01) {
    glow(x, cx, pivotY, arm * 0.9, col, 0.25 * lvl);
    star(x, cx, pivotY - 10 * S, 7 * S, lvl * twinkle((tt - 4) * 4 + 1.6, 6));
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.2, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.22, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
