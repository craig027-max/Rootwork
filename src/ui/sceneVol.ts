/* Vol (wish) — a ~7s story scene: a fluffy dandelion glows on a dark hill; a kid takes a breath and blows, and its seeds drift off as separate specks while a shooting star streaks by; then three pictograms (Volunteer, Voluntary, Volition) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function kid(x: CanvasRenderingContext2D, px: number, foot: number, s: number, col: string, smile: number): void {
  disc(x, px, foot - s * 0.85, s * 0.17, 'rgb(250,200,150)');
  x.fillStyle = col;
  x.fillRect(px - s * 0.15, foot - s * 0.66, s * 0.3, s * 0.42);
  x.fillStyle = 'rgb(60,60,90)';
  x.fillRect(px - s * 0.13, foot - s * 0.26, s * 0.1, s * 0.26);
  x.fillRect(px + s * 0.03, foot - s * 0.26, s * 0.1, s * 0.26);
  x.strokeStyle = 'rgb(80,50,40)';
  x.lineWidth = 1.4;
  x.beginPath();
  if (smile >= 0) x.arc(px, foot - s * 0.84, s * 0.08, 0.3 - smile * 0.2, Math.PI - 0.3 + smile * 0.2);
  else x.arc(px, foot - s * 0.74, s * 0.07, Math.PI + 0.4, -0.4);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(250,200,150)';
    x.fillRect(-R * 0.18, -R * 0.1, R * 0.36, R * 0.6);
    for (let k = 0; k < 4; k++) x.fillRect(-R * 0.18 + k * R * 0.095, -R * 0.55, R * 0.08, R * 0.5);
    x.fillRect(R * 0.18, -R * 0.05, R * 0.18, R * 0.1);
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(220,225,240)';
    x.lineWidth = Math.max(1.6, R * 0.09);
    x.beginPath();
    x.rect(-R * 0.45, -R * 0.45, R * 0.9, R * 0.9);
    x.stroke();
    x.strokeStyle = 'rgb(130,230,160)';
    x.lineWidth = Math.max(2, R * 0.14);
    x.beginPath();
    x.moveTo(-R * 0.25, 0);
    x.lineTo(-R * 0.05, R * 0.2);
    x.lineTo(R * 0.3, -R * 0.25);
    x.stroke();
  } else {
    disc(x, 0, 0, R * 0.55, 'rgb(240,90,90)');
    disc(x, 0, 0, R * 0.38, 'rgb(250,250,250)');
    disc(x, 0, 0, R * 0.2, 'rgb(240,90,90)');
  }
}

const LABELS = ['Volunteer', 'Voluntary', 'Volition'];

export const vol: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,12,30)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  x.fillStyle = 'rgb(35,60,45)';
  x.beginPath();
  x.ellipse(W * 0.3, floor + H * 0.12, W * 0.35, H * 0.25, 0, Math.PI, 0);
  x.fill();
  const kx = W * 0.18;
  kid(x, kx, floor - H * 0.05, H * 0.55, 'rgb(240,140,90)', 0.4);
  // the dandelion
  const dx = W * 0.33;
  const dy = floor - H * 0.45;
  x.strokeStyle = 'rgb(110,190,110)';
  x.lineWidth = Math.max(1.6, H * 0.02);
  x.beginPath();
  x.moveTo(dx, floor - H * 0.08);
  x.lineTo(dx, dy);
  x.stroke();
  const blow = smooth((tt - 1.3) / 0.3);
  const left = 1 - smooth((tt - 1.4) / 1.4);
  x.fillStyle = 'rgba(240,240,250,' + (0.25 + 0.6 * left).toFixed(3) + ')';
  x.beginPath();
  x.arc(dx, dy, H * 0.11 * (0.4 + 0.6 * left), 0, Math.PI * 2);
  x.fill();
  // the breath: a soft puff
  if (blow > 0 && tt < 2.2) {
    x.fillStyle = 'rgba(200,220,250,' + (0.4 * (1 - smooth((tt - 1.6) / 0.6))).toFixed(3) + ')';
    x.beginPath();
    x.ellipse(kx + W * 0.06, floor - H * 0.5, W * 0.03, H * 0.04, 0, 0, Math.PI * 2);
    x.fill();
  }
  // seeds drift off: separate dots
  for (let i = 0; i < 44; i++) {
    const st = 1.4 + rnd(i, 1) * 1.4;
    const u = (tt - st) / 2.2;
    if (u < 0 || u > 1) continue;
    const sx = dx + u * W * (0.3 + rnd(i, 2) * 0.35);
    const sy = dy - u * H * (0.05 + rnd(i, 3) * 0.1) + Math.sin(u * 8 + i) * H * 0.06 + (rnd(i, 4) - 0.5) * H * 0.2;
    disc(x, sx, sy, dot(S), 'rgba(240,240,250,' + (1 - u * 0.7).toFixed(3) + ')');
  }
  // a shooting star streaks across low on the right
  const ss = smooth((tt - 2.6) / 0.7);
  if (ss > 0 && ss < 1) {
    const sx = lerp(W * 0.98, W * 0.7, ss);
    const sy = lerp(H * 0.42, H * 0.6, ss);
    x.strokeStyle = 'rgba(255,230,140,0.7)';
    x.lineWidth = Math.max(1.6, H * 0.02);
    x.beginPath();
    x.moveTo(sx, sy);
    x.lineTo(sx + W * 0.08, sy - H * 0.05);
    x.stroke();
    disc(x, sx, sy, H * 0.03, 'rgb(255,240,170)');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
