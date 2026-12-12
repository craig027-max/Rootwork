/* Sphere (ball) — a ~7s story scene: a shapeless lump of clay sits on a table, glinting; two hands press and roll it, separate dust dots puffing out, until it turns into a perfectly smooth ball that bounces away and settles with a shine; then three pictograms (Atmosphere, Hemisphere, Spherical) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, 0, 0, R * 0.34, 'rgba(140,200,255,0.35)');
    disc(x, 0, 0, R * 0.24, 'rgb(60,140,220)');
    ell(x, -R * 0.06, -R * 0.04, R * 0.1, R * 0.07, 'rgb(90,190,110)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(250,170,60)';
    x.beginPath();
    x.arc(0, R * 0.1, R * 0.3, Math.PI, TAU);
    x.closePath();
    x.fill();
    line(x, [-R * 0.36, R * 0.1, R * 0.36, R * 0.1], 'rgb(220,225,240)', Math.max(1.5, R * 0.06));
  } else {
    disc(x, 0, 0, R * 0.3, 'rgb(200,90,170)');
    disc(x, R * 0.06, R * 0.06, R * 0.2, 'rgb(170,60,140)');
    disc(x, -R * 0.1, -R * 0.1, R * 0.07, 'rgb(255,220,245)');
  }
}

const LABELS = ['Atmosphere', 'Hemisphere', 'Spherical'];

export const orb: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(26,28,44)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(130,90,60)';
  x.fillRect(0, H * 0.8, W, H * 0.2);
  const roll = smooth((tt - 0.9) / 1.6);
  const go = smooth((tt - 2.7) / 1.4);
  const bounce = Math.abs(Math.sin(go * Math.PI * 3)) * (1 - go) * H * 0.22;
  const bx = lerp(W * 0.3, W * 0.66, go);
  const r = H * 0.13;
  const by = H * 0.8 - r - bounce;
  // the lump: bumpy outline that smooths into a ball
  x.fillStyle = 'rgb(220,110,90)';
  x.beginPath();
  for (let i = 0; i <= 16; i++) {
    const a = (i / 16) * TAU;
    const bump = (1 - roll) * (0.2 * Math.sin(a * 3 + 1) + 0.12 * Math.cos(a * 5));
    const squash = (1 - roll) * 0.25;
    const px = bx + Math.cos(a) * r * (1 + bump) * (1 + squash);
    const py = by + Math.sin(a) * r * (1 + bump) * (1 - squash) + squash * r * 0.2;
    if (i === 0) x.moveTo(px, py);
    else x.lineTo(px, py);
  }
  x.closePath();
  x.fill();
  if (roll > 0.6) disc(x, bx - r * 0.35, by - r * 0.35, r * 0.22 * roll, 'rgba(255,220,210,0.85)');
  if (tt < 0.9) disc(x, bx + r * 0.3, by - r * 0.2, H * 0.012, 'rgba(255,255,255,' + (0.5 + 0.5 * Math.sin(tt * 10)).toFixed(3) + ')');
  // two hands press and roll
  const hands = smooth((tt - 0.7) / 0.3) * (1 - smooth((tt - 2.5) / 0.3));
  if (hands > 0) {
    const sway = Math.sin(tt * 12) * W * 0.02;
    const hy = lerp(H * 0.3, H * 0.6, hands);
    ell(x, W * 0.3 - W * 0.12 + sway, hy, W * 0.05, H * 0.08, 'rgba(240,200,160,' + hands.toFixed(3) + ')');
    ell(x, W * 0.3 + W * 0.12 - sway, hy, W * 0.05, H * 0.08, 'rgba(240,200,160,' + hands.toFixed(3) + ')');
  }
  // separate dust dots puff out
  if (tt > 0.9 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 0.9) * 1.1 + rnd(i, 1)) % 1;
      const a = -Math.PI * rnd(i, 2);
      disc(x, bx + Math.cos(a) * (r + W * 0.1 * k), H * 0.78 + Math.sin(a) * H * 0.25 * k, dot(S), 'rgba(240,200,180,' + (0.9 * (1 - k)).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
