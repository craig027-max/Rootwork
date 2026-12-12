/* Ate (make) — a ~7s story scene: a bare snowy yard with a few loose snowballs; they roll together, growing, and stack one, two, three into a snowman, then a carrot nose and coal eyes pop on as separate snowflake dots drift; then three pictograms (Activate, Create, Hydrate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(120,230,140)';
    x.lineWidth = Math.max(1.6, R * 0.08);
    x.beginPath();
    x.arc(0, R * 0.04, R * 0.34, -Math.PI * 0.3, Math.PI * 1.3);
    x.stroke();
    line(x, [0, -R * 0.42, 0, -R * 0.02], 'rgb(120,230,140)', Math.max(1.6, R * 0.08));
  } else if (kind === 1) {
    x.fillStyle = 'rgb(250,200,90)';
    x.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU - Math.PI / 2;
      const r = i % 2 ? R * 0.18 : R * 0.42;
      if (i === 0) x.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else x.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    x.closePath();
    x.fill();
  } else {
    x.fillStyle = 'rgb(100,180,250)';
    x.beginPath();
    x.moveTo(0, -R * 0.42);
    x.quadraticCurveTo(R * 0.34, 0, R * 0.26, R * 0.18);
    x.arc(0, R * 0.14, R * 0.27, 0.1, Math.PI - 0.1);
    x.quadraticCurveTo(-R * 0.34, 0, 0, -R * 0.42);
    x.fill();
  }
}

const LABELS = ['Activate', 'Create', 'Hydrate'];

export const ate: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(24,30,50)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(230,236,248)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  const cx = W * 0.5;
  const g = H * 0.88;
  const sizes = [H * 0.1, H * 0.075, H * 0.055];
  const starts = [W * 0.15, W * 0.85, W * 0.25];
  let y = g;
  for (let i = 0; i < 3; i++) {
    const r = sizes[i] ?? H * 0.06;
    const roll = smooth((tt - 0.6 - i * 0.6) / 0.6);
    const lift = smooth((tt - 1.0 - i * 0.6) / 0.4);
    const sx = lerp(starts[i] ?? cx, cx, roll);
    const sr = lerp(r * 0.5, r, roll);
    const sy = i === 0 ? g - sr : lerp(g - sr, y - sr * 0.9, lift);
    disc(x, sx, sy, sr, 'rgb(250,252,255)');
    if (i === 0 || lift > 0.99) y = sy - sr * 0.9;
    if (i === 2 && roll >= 1 && lift >= 1) {
      const face = smooth((tt - 3.0) / 0.3);
      if (face > 0) {
        disc(x, sx - sr * 0.35, sy - sr * 0.2, sr * 0.14, 'rgb(30,30,35)');
        disc(x, sx + sr * 0.35, sy - sr * 0.2, sr * 0.14, 'rgb(30,30,35)');
        x.fillStyle = 'rgb(250,140,40)';
        x.beginPath();
        x.moveTo(sx, sy);
        x.lineTo(sx + sr * 1.1 * face, sy + sr * 0.12);
        x.lineTo(sx, sy + sr * 0.25);
        x.closePath();
        x.fill();
      }
    }
  }
  for (let i = 0; i < 28; i++) {
    const ph = ((still ? 0.4 : tt * 0.1) + rnd(i, 1)) % 1;
    disc(x, W * rnd(i, 2) + Math.sin(tt + i) * W * 0.01, H * (0.36 + 0.5 * ph), dot(S), 'rgba(255,255,255,0.8)');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
