/* Sesqui (one and a half) — a ~7s story scene: a little mouse in a cosy pantry spots a round wheel of cheese and rolls it out onto the shelf; it scurries back and rolls out a half-moon piece too, sets them side by side, counts them with a tap on each and does a happy hop while separate crumb dots twinkle; then three pictograms (Sesquipedalian, Sesquicentennial, Sesquialteral) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.lineJoin = 'round';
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
    x.fillStyle = 'rgb(150,200,250)';
    x.fillRect(-R * 0.34, -R * 0.06, R * 0.68, R * 0.12);
    for (let i = 0; i < 6; i++) disc(x, -R * 0.28 + i * R * 0.11, 0, R * 0.025, 'rgb(40,60,90)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(250,200,210)';
    x.fillRect(-R * 0.24, -R * 0.02, R * 0.48, R * 0.26);
    for (let i = 0; i < 3; i++) {
      line(x, [-R * 0.12 + i * R * 0.12, -R * 0.02, -R * 0.12 + i * R * 0.12, -R * 0.18], 'rgb(150,200,250)', Math.max(2, R * 0.05));
      disc(x, -R * 0.12 + i * R * 0.12, -R * 0.22, R * 0.03, 'rgb(255,200,80)');
    }
  } else {
    disc(x, -R * 0.12, 0, R * 0.16, 'rgb(250,210,90)');
    x.fillStyle = 'rgb(250,210,90)';
    x.beginPath();
    x.arc(R * 0.14, 0, R * 0.16, -Math.PI / 2, Math.PI / 2);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Sesquipedalian', 'Sesquicentennial', 'Sesquialteral'];

function cheese(x: CanvasRenderingContext2D, cx: number, cy: number, r: number, half: boolean, spin: number): void {
  x.save();
  x.translate(cx, cy);
  x.rotate(spin);
  x.fillStyle = 'rgb(250,205,80)';
  x.beginPath();
  if (half) {
    x.arc(0, 0, r, Math.PI, 0);
    x.closePath();
  } else x.arc(0, 0, r, 0, TAU);
  x.fill();
  disc(x, -r * 0.35, -r * 0.3, r * 0.14, 'rgb(225,175,60)');
  disc(x, r * 0.3, -r * 0.45, r * 0.1, 'rgb(225,175,60)');
  if (!half) disc(x, r * 0.1, r * 0.35, r * 0.12, 'rgb(225,175,60)');
  x.restore();
}

export const sesqui: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(40, 60, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(30, 46, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(30, 40, smooth((tt - 3) / 1.2))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(130,90,60)';
  x.fillRect(0, H * 0.86, W, H * 0.06);
  x.fillStyle = 'rgb(60,40,35)';
  x.fillRect(W * 0.04, H * 0.5, H * 0.3, H * 0.36);
  const g = H * 0.86;
  const r = H * 0.11;
  const k1 = smooth((tt - 0.4) / 0.8);
  const k2 = smooth((tt - 1.6) / 0.8);
  const c1x = lerp(W * 0.04 + H * 0.15, W * 0.4, k1);
  const c2x = lerp(W * 0.04 + H * 0.15, W * 0.4 + r * 2.3, k2);
  if (k2 > 0) cheese(x, c2x, g, r, true, 0);
  if (k1 > 0) cheese(x, c1x, g - r, r, false, (c1x - W * 0.1) / r);
  // mouse: pushes wheel, then half, then taps and hops
  let mx = c1x - r - H * 0.05;
  if (tt > 1.4) mx = c2x - r - H * 0.05;
  if (tt > 2.6) mx = W * 0.4 + r * 4.2;
  const tap = tt > 2.8 && tt < 3.6 ? Math.floor((tt - 2.8) / 0.4) : -1;
  const hop = tt > 3.6 && tt < 4.4 ? Math.abs(Math.sin((tt - 3.6) * 8)) * H * 0.08 : 0;
  const face = tt > 2.6 ? -1 : 1;
  const my = g - H * 0.05 - hop;
  ell(x, mx, my, H * 0.07, H * 0.045, 'rgb(170,160,165)');
  disc(x, mx + face * H * 0.06, my - H * 0.02, H * 0.035, 'rgb(170,160,165)');
  disc(x, mx + face * H * 0.03, my - H * 0.06, H * 0.025, 'rgb(230,180,190)');
  disc(x, mx + face * H * 0.08, my - H * 0.03, Math.max(1, H * 0.009), 'rgb(20,20,20)');
  line(x, [mx - face * H * 0.07, my, mx - face * H * 0.14, my - H * 0.04], 'rgb(200,160,170)', Math.max(1.5, H * 0.01));
  if (tap >= 0) {
    const tx = tap === 0 ? W * 0.4 : W * 0.4 + r * 2.3;
    disc(x, tx, g - r * (tap === 0 ? 2.1 : 1.1), H * 0.025, 'rgba(255,240,180,0.9)');
  }
  // crumb dots twinkle
  for (let i = 0; i < 14; i++) {
    const tw = 0.5 + 0.5 * Math.sin(tt * 5 + i * 2.3);
    disc(x, W * (0.2 + 0.7 * rnd(i, 1)), H * (0.4 + 0.4 * rnd(i, 2)), dot(S), 'rgba(255,225,140,' + (tw * 0.8).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
