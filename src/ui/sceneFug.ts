/* Fug (flee) — a ~7s story scene: a little mouse nibbles a crumb on the kitchen floor; a big cat shadow creeps across the wall, the mouse jumps and dashes into its hole in the baseboard, kicking up separate dust dots, and peeks out safe; then three pictograms (Refuge, Fugitive, Centrifuge) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}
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
    x.fillStyle = 'rgb(240,170,90)';
    x.beginPath();
    x.moveTo(-R * 0.45, 0);
    x.lineTo(0, -R * 0.4);
    x.lineTo(R * 0.45, 0);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(230,235,245)';
    x.fillRect(-R * 0.3, 0, R * 0.6, R * 0.38);
  } else if (kind === 1) {
    for (let i = 0; i < 4; i++) ell(x, -R * 0.36 + i * R * 0.24, (i % 2 ? 1 : -1) * R * 0.12, R * 0.07, R * 0.11, 'rgb(200,190,230)');
  } else {
    x.strokeStyle = 'rgb(120,220,230)';
    x.lineWidth = Math.max(1.6, R * 0.07);
    x.beginPath();
    x.arc(0, 0, R * 0.36, 0.3, Math.PI * 1.7);
    x.stroke();
    disc(x, 0, 0, R * 0.1, 'rgb(250,200,90)');
    line(x, [R * 0.22, -R * 0.36, R * 0.34, -R * 0.2, R * 0.16, -R * 0.14], 'rgb(120,220,230)', Math.max(1.6, R * 0.07));
  }
}

const LABELS = ['Refuge', 'Fugitive', 'Centrifuge'];

export const fug: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(46,40,52)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(150,110,80)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  x.fillStyle = 'rgb(110,80,60)';
  x.fillRect(0, H * 0.8, W, H * 0.06);
  // the hole in the baseboard
  const hx = W * 0.78;
  x.fillStyle = 'rgb(15,12,18)';
  x.beginPath();
  x.arc(hx, H * 0.86, H * 0.09, Math.PI, 0);
  x.closePath();
  x.fill();
  // cat shadow creeps along the wall
  const sh = smooth((tt - 0.8) / 1.2) * (1 - smooth((tt - 3.6) / 0.6));
  if (sh > 0) {
    const sx = lerp(-W * 0.2, W * 0.18, sh);
    x.fillStyle = 'rgba(10,8,14,' + (0.55 * sh).toFixed(3) + ')';
    ell(x, sx, H * 0.62, W * 0.13, H * 0.14, x.fillStyle);
    x.beginPath();
    x.arc(sx + W * 0.12, H * 0.48, H * 0.1, 0, TAU);
    x.moveTo(sx + W * 0.08, H * 0.42);
    x.lineTo(sx + W * 0.09, H * 0.34);
    x.lineTo(sx + W * 0.12, H * 0.4);
    x.moveTo(sx + W * 0.16, H * 0.42);
    x.lineTo(sx + W * 0.17, H * 0.34);
    x.lineTo(sx + W * 0.13, H * 0.4);
    x.fill();
  }
  // the mouse: nibble, jump, dash, peek
  const run = smooth((tt - 2.0) / 0.8);
  const hide = tt > 2.8;
  const peek = smooth((tt - 3.6) / 0.4);
  let mx = lerp(W * 0.4, hx, run);
  const hop = tt > 1.8 && tt < 2.1 ? Math.sin(((tt - 1.8) / 0.3) * Math.PI) * H * 0.06 : 0;
  if (hide) mx = hx - H * 0.02 - peek * H * 0.03;
  const my = H * 0.84 - hop;
  const mc = 'rgb(190,190,205)';
  if (!hide || peek > 0) {
    if (!hide) {
      ell(x, mx, my, W * 0.035, H * 0.05, mc);
      line(x, [mx + W * 0.03, my, mx + W * 0.07, my - H * 0.03], 'rgb(230,170,180)', Math.max(1.4, H * 0.012));
    }
    const hdx = hide ? mx - H * 0.02 : mx - W * 0.035;
    disc(x, hdx, my - H * 0.02, H * 0.032, mc);
    disc(x, hdx + H * 0.01, my - H * 0.065, H * 0.022, 'rgb(230,170,180)');
    disc(x, hdx - H * 0.012, my - H * 0.025, H * 0.008, 'rgb(20,20,25)');
  }
  if (tt < 2.0) disc(x, W * 0.36, H * 0.86, H * 0.015, 'rgb(240,210,120)');
  // dust kicked up behind the dash
  for (let i = 0; i < 24; i++) {
    const k = tt - 2.0 - rnd(i, 1) * 0.7;
    if (k < 0 || k > 1.2) continue;
    const ox = lerp(W * 0.4, hx, Math.min(1, rnd(i, 2) + 0.1));
    disc(x, ox - k * W * 0.04 * rnd(i, 3), H * 0.85 - k * H * 0.12 * rnd(i, 4), dot(S), 'rgba(220,200,170,' + (0.85 * (1 - k / 1.2)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
