/* Per (through) — a ~7s story scene: a red ball rolls toward a grassy hill with a dark tunnel mouth; it vanishes inside, a rumble shakes a few pebbles loose as separate dots, and it pops out the far side and rolls on, bouncing to a stop; then three pictograms (Permeate, Persist, Perfect) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(250,220,110)';
    x.fillRect(-R * 0.42, -R * 0.05, R * 0.84, R * 0.42);
    for (let k = 0; k < 6; k++) disc(x, -R * 0.3 + (k % 3) * R * 0.3, R * 0.08 + Math.floor(k / 3) * R * 0.16, R * 0.05, 'rgb(220,180,70)');
    x.fillStyle = 'rgb(110,180,250)';
    x.beginPath();
    x.moveTo(0, -R * 0.5);
    x.quadraticCurveTo(R * 0.16, -R * 0.25, 0, -R * 0.12);
    x.quadraticCurveTo(-R * 0.16, -R * 0.25, 0, -R * 0.5);
    x.fill();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(130,140,160)';
    x.beginPath();
    x.moveTo(-R * 0.5, R * 0.4);
    x.lineTo(0, -R * 0.35);
    x.lineTo(R * 0.5, R * 0.4);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(200,200,210)';
    x.fillRect(-R * 0.02, -R * 0.55, R * 0.04, R * 0.22);
    x.fillStyle = 'rgb(240,90,90)';
    x.fillRect(R * 0.02, -R * 0.55, R * 0.18, R * 0.1);
  } else {
    x.fillStyle = 'rgb(250,205,70)';
    x.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const r = k % 2 === 0 ? R * 0.5 : R * 0.22;
      x.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    x.closePath();
    x.fill();
    x.strokeStyle = 'rgb(255,255,255)';
    x.lineWidth = Math.max(1.6, R * 0.08);
    x.beginPath();
    x.moveTo(-R * 0.12, 0);
    x.lineTo(-R * 0.02, R * 0.1);
    x.lineTo(R * 0.14, -R * 0.1);
    x.stroke();
  }
}

const LABELS = ['Permeate', 'Persist', 'Perfect'];

export const per: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,20,30)';
  x.fillRect(0, 0, W, H);

  const ground = H * 0.92;
  x.fillStyle = 'rgb(80,70,60)';
  x.fillRect(0, ground, W, H - ground);
  // the ball path: in from the left, hidden in the tunnel, out the right
  const into = smooth((tt - 0.4) / 1.2);
  const out = smooth((tt - 2.4) / 1.4);
  let bxp = lerp(W * 0.02, W * 0.36, into);
  if (tt > 1.6) bxp = lerp(W * 0.36, W * 0.64, Math.min(1, (tt - 1.6) / 0.8));
  if (tt > 2.4) bxp = lerp(W * 0.64, W * 0.9, out);
  const hidden = tt > 1.6 && tt < 2.4;
  const bounce = tt > 2.4 && !still ? Math.abs(Math.sin(out * Math.PI * 3)) * H * 0.06 * (1 - out) : 0;
  // the hill (kept under the badge row) with tunnel mouths on both sides
  const shake = tt > 1.6 && tt < 2.4 && !still ? Math.sin(tt * 40) * W * 0.003 : 0;
  x.fillStyle = 'rgb(70,140,70)';
  x.beginPath();
  x.ellipse(W * 0.5 + shake, ground, W * 0.2, H * 0.4, 0, Math.PI, 0);
  x.fill();
  x.fillStyle = 'rgb(20,20,25)';
  x.beginPath();
  x.arc(W * 0.36, ground, H * 0.09, Math.PI, 0);
  x.arc(W * 0.64, ground, H * 0.09, Math.PI, 0);
  x.fill();
  if (!hidden) disc(x, bxp, ground - H * 0.06 - bounce, H * 0.06, 'rgb(230,70,70)');
  // pebbles: separate dots shaken loose from the hill during the rumble
  for (let i = 0; i < 50; i++) {
    const st = 1.6 + rnd(i, 1) * 0.9;
    const u = (tt - st) / 0.8;
    if (u < 0 || u > 1) continue;
    const a = Math.PI + rnd(i, 2) * Math.PI;
    const sx = W * 0.5 + Math.cos(a) * W * 0.19 * (0.6 + rnd(i, 3) * 0.4);
    const sy = ground + Math.sin(a) * H * 0.38 * (0.6 + rnd(i, 3) * 0.4);
    disc(x, sx + (rnd(i, 4) - 0.5) * W * 0.04 * u, sy + u * u * H * 0.2, dot(S), 'rgb(150,130,100)');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
