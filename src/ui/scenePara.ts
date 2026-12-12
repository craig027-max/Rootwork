/* Para (beside) — a ~7s story scene: a kid walks alone along a long path at dusk, a little shape rustling in the grass; a puppy trots out and falls in right beside the kid, and the two walk side by side, separate footstep dots trailing in two neat rows; then three pictograms (Parachute, Paragraph, Parallel) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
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
    x.fillStyle = 'rgb(250,120,110)';
    x.beginPath();
    x.arc(0, -R * 0.06, R * 0.3, Math.PI, TAU);
    x.closePath();
    x.fill();
    line(x, [-R * 0.3, -R * 0.06, -R * 0.06, R * 0.22, R * 0.3, -R * 0.06], 'rgb(220,225,240)', Math.max(1, R * 0.03));
    x.fillStyle = 'rgb(200,150,90)';
    x.fillRect(-R * 0.08, R * 0.2, R * 0.16, R * 0.14);
  } else if (kind === 1) {
    for (let i = 0; i < 4; i++) line(x, [-R * 0.28 + (i === 0 ? R * 0.08 : 0), -R * 0.2 + i * R * 0.13, i === 3 ? R * 0.1 : R * 0.28, -R * 0.2 + i * R * 0.13], 'rgb(220,225,240)', Math.max(1.5, R * 0.06));
  } else {
    line(x, [-R * 0.3, -R * 0.1, R * 0.3, -R * 0.1], 'rgb(140,210,250)', Math.max(2, R * 0.09));
    line(x, [-R * 0.3, R * 0.12, R * 0.3, R * 0.12], 'rgb(140,210,250)', Math.max(2, R * 0.09));
  }
}

const LABELS = ['Parachute', 'Paragraph', 'Parallel'];

export const para: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(36,30,52)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(70,120,70)';
  x.fillRect(0, H * 0.7, W, H * 0.3);
  x.fillStyle = 'rgb(190,160,120)';
  x.fillRect(0, H * 0.78, W, H * 0.12);
  const walk = (tt / 7.2) * W * 0.3;
  const kx = W * 0.3 + walk;
  const step = Math.sin(tt * 9);
  // kid
  x.fillStyle = 'rgb(110,170,240)';
  x.fillRect(kx - W * 0.02, H * 0.6, W * 0.04, H * 0.14);
  disc(x, kx, H * 0.55, H * 0.055, 'rgb(240,200,160)');
  line(x, [kx - W * 0.01, H * 0.73, kx - W * 0.01 - step * W * 0.015, H * 0.84], 'rgb(60,70,100)', Math.max(2, H * 0.025));
  line(x, [kx + W * 0.01, H * 0.73, kx + W * 0.01 + step * W * 0.015, H * 0.84], 'rgb(60,70,100)', Math.max(2, H * 0.025));
  // puppy trots out of the grass and falls in beside
  const join = smooth((tt - 1.0) / 1.2);
  const dx = lerp(W * 0.9, kx + W * 0.08, join);
  const dy = lerp(H * 0.72, H * 0.8, join) - Math.abs(Math.sin(tt * 9)) * H * 0.02;
  if (tt < 1.0) ell(x, W * 0.9, H * 0.72, W * 0.04, H * 0.04 + Math.abs(Math.sin(tt * 12)) * H * 0.01, 'rgb(60,110,60)');
  else {
    ell(x, dx, dy, H * 0.07, H * 0.04, 'rgb(220,170,110)');
    disc(x, dx + H * 0.07, dy - H * 0.03, H * 0.035, 'rgb(230,180,120)');
    disc(x, dx + H * 0.085, dy - H * 0.035, H * 0.008, 'rgb(30,30,30)');
    line(x, [dx - H * 0.06, dy - H * 0.01, dx - H * 0.1, dy - H * 0.05], 'rgb(220,170,110)', Math.max(2, H * 0.015));
  }
  // separate footstep dots in two neat rows
  if (tt > 1.4 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 1.4) * 0.8 + i / 16) % 1;
      const row = i % 2;
      disc(x, kx - W * 0.04 - k * W * 0.4 + row * W * 0.08, H * (0.86 + row * 0.03) + (i % 4 < 2 ? 0 : H * 0.01), dot(S), 'rgba(250,240,210,' + (0.9 * (1 - k)).toFixed(3) + ')');
    }
    for (let i = 0; i < 6; i++) {
      const k = ((tt - 1.4) * 1.1 + rnd(i, 3)) % 1;
      disc(x, W * (0.2 + 0.6 * rnd(i, 4)), H * (0.5 + 0.15 * rnd(i, 5)) - k * H * 0.08, dot(S), 'rgba(255,240,170,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
