/* De (down) — a ~7s story scene: a kid on a sled waits at the top of a snowy hill; they push off and whoosh down the slope, snow spraying up as separate specks, and glide to a stop at the bottom; then three pictograms (Demote, Depart, Detour) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(250,190,90)';
    x.lineWidth = Math.max(2, R * 0.14);
    for (let k = 0; k < 2; k++) {
      x.beginPath();
      x.moveTo(-R * 0.4, -R * 0.35 + k * R * 0.35);
      x.lineTo(0, -R * 0.05 + k * R * 0.35);
      x.lineTo(R * 0.4, -R * 0.35 + k * R * 0.35);
      x.stroke();
    }
  } else if (kind === 1) {
    x.fillStyle = 'rgb(200,210,230)';
    x.beginPath();
    x.ellipse(0, 0, R * 0.55, R * 0.12, -0.35, 0, Math.PI * 2);
    x.fill();
    x.beginPath();
    x.moveTo(-R * 0.1, -R * 0.02);
    x.lineTo(-R * 0.35, -R * 0.45);
    x.lineTo(R * 0.05, -R * 0.1);
    x.fill();
    x.beginPath();
    x.moveTo(-R * 0.4, R * 0.15);
    x.lineTo(-R * 0.55, R * 0.4);
    x.lineTo(-R * 0.25, R * 0.12);
    x.fill();
  } else {
    x.strokeStyle = 'rgb(250,150,80)';
    x.lineWidth = Math.max(2, R * 0.12);
    x.beginPath();
    x.moveTo(-R * 0.5, R * 0.35);
    x.lineTo(-R * 0.5, -R * 0.1);
    x.quadraticCurveTo(-R * 0.5, -R * 0.45, 0, -R * 0.45);
    x.quadraticCurveTo(R * 0.4, -R * 0.45, R * 0.4, -R * 0.05);
    x.lineTo(R * 0.4, R * 0.3);
    x.stroke();
    x.fillStyle = 'rgb(250,150,80)';
    x.beginPath();
    x.moveTo(R * 0.2, R * 0.2);
    x.lineTo(R * 0.6, R * 0.2);
    x.lineTo(R * 0.4, R * 0.5);
    x.fill();
  }
}

const LABELS = ['Demote', 'Depart', 'Detour'];

export const dePre: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(12,16,30)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  // the hill: high on the left, sloping down to the right
  const hillY = (px: number): number => {
    const u = Math.min(1, Math.max(0, (px - W * 0.05) / (W * 0.6)));
    return lerp(floor - H * 0.48, floor - H * 0.06, u * u * (3 - 2 * u));
  };
  x.fillStyle = 'rgb(225,235,250)';
  x.beginPath();
  x.moveTo(0, H);
  for (let i = 0; i <= 20; i++) x.lineTo((W * i) / 20, hillY((W * i) / 20));
  x.lineTo(W, H);
  x.closePath();
  x.fill();
  // the sled ride: wait, push off, whoosh, glide to a stop
  const ride = smooth((tt - 0.9) / 2.2);
  const sx = lerp(W * 0.08, W * 0.82, ride);
  const sy = hillY(sx);
  const slope = Math.atan2(hillY(sx + 2) - hillY(sx - 2), 4);
  x.save();
  x.translate(sx, sy);
  x.rotate(slope);
  x.fillStyle = 'rgb(200,60,60)';
  x.fillRect(-H * 0.14, -H * 0.06, H * 0.28, H * 0.05);
  x.strokeStyle = 'rgb(120,80,50)';
  x.lineWidth = Math.max(1.6, H * 0.015);
  x.beginPath();
  x.moveTo(-H * 0.15, -H * 0.005);
  x.lineTo(H * 0.14, -H * 0.005);
  x.quadraticCurveTo(H * 0.2, -H * 0.005, H * 0.18, -H * 0.06);
  x.stroke();
  x.fillStyle = 'rgb(120,180,240)';
  x.fillRect(-H * 0.06, -H * 0.2, H * 0.12, H * 0.14);
  disc(x, 0, -H * 0.26, H * 0.06, 'rgb(250,200,150)');
  x.fillStyle = 'rgb(240,90,110)';
  x.fillRect(-H * 0.06, -H * 0.32, H * 0.12, H * 0.035);
  x.restore();
  // snow spray behind the sled: separate dots
  for (let i = 0; i < 46; i++) {
    const st = 1.1 + rnd(i, 1) * 2.2;
    const u = (tt - st) / 0.7;
    if (u < 0 || u > 1) continue;
    const g = smooth((st - 0.9) / 2.2);
    const ox = lerp(W * 0.08, W * 0.82, g);
    const oy = hillY(ox);
    const a = -Math.PI * (0.55 + rnd(i, 2) * 0.35);
    const d = u * H * (0.1 + rnd(i, 3) * 0.2);
    disc(x, ox - H * 0.12 + Math.cos(a) * d * 1.5, oy + Math.sin(a) * d + u * u * H * 0.12, dot(S), 'rgba(245,250,255,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
