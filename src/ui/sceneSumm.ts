/* Summ (highest / top) — a ~7s story scene: a tall dark pine tree stands in the snow with nothing on its tip; a little bird flutters up carrying a glowing star, flies past each layer of branches and sets the star on the very top, and the whole tree lights up with separate twinkling dots; then three pictograms (Summit, Summary, Consummate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.fillStyle = 'rgb(150,160,180)';
    x.beginPath();
    x.moveTo(-R * 0.34, R * 0.26);
    x.lineTo(0, -R * 0.24);
    x.lineTo(R * 0.34, R * 0.26);
    x.closePath();
    x.fill();
    line(x, [0, -R * 0.24, 0, -R * 0.36], 'rgb(220,220,230)', Math.max(1, R * 0.04));
    x.fillStyle = 'rgb(240,90,80)';
    x.fillRect(0, -R * 0.36, R * 0.12, R * 0.07);
  } else if (kind === 1) {
    x.fillStyle = 'rgb(240,235,220)';
    x.fillRect(-R * 0.22, -R * 0.3, R * 0.44, R * 0.6);
    line(x, [-R * 0.12, -R * 0.12, R * 0.12, -R * 0.12], 'rgb(250,180,60)', Math.max(2, R * 0.08));
    for (let i = 0; i < 2; i++) line(x, [-R * 0.12, R * 0.04 + i * R * 0.1, R * 0.08, R * 0.04 + i * R * 0.1], 'rgb(160,160,170)', Math.max(1, R * 0.04));
  } else {
    x.fillStyle = 'rgb(250,210,90)';
    x.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU - Math.PI / 2;
      const r = i % 2 === 0 ? R * 0.3 : R * 0.13;
      if (i === 0) x.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else x.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Summit', 'Summary', 'Consummate'];

function star(x: CanvasRenderingContext2D, sx: number, sy: number, r: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.45;
    if (i === 0) x.moveTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr);
    else x.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr);
  }
  x.closePath();
  x.fill();
}

export const summ: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(14, 26, smooth((tt - 3.2) / 1))) + ',' + Math.round(lerp(18, 30, smooth((tt - 3.2) / 1))) + ',' + Math.round(lerp(36, 56, smooth((tt - 3.2) / 1))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(230,235,245)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  // tree as stacked layers; top sits at 0.42H to stay clear of the badge row
  const tx = W * 0.62;
  const top = H * 0.42;
  x.fillStyle = 'rgb(110,75,50)';
  x.fillRect(tx - W * 0.012, H * 0.82, W * 0.024, H * 0.07);
  for (let i = 0; i < 3; i++) {
    const ly = top + i * H * 0.13;
    x.fillStyle = 'rgb(40,110,70)';
    x.beginPath();
    x.moveTo(tx, ly);
    x.lineTo(tx - W * (0.07 + i * 0.03), ly + H * 0.2);
    x.lineTo(tx + W * (0.07 + i * 0.03), ly + H * 0.2);
    x.closePath();
    x.fill();
  }
  // bird flies the star up in a zig-zag past each layer
  const fly = smooth((tt - 0.6) / 2.4);
  const zig = Math.sin(fly * Math.PI * 3) * W * 0.12 * (1 - fly);
  const bx = lerp(W * 0.2, tx, fly) + zig;
  const by = lerp(H * 0.82, top - H * 0.04, fly);
  const placed = fly >= 0.999;
  const flap = Math.sin(tt * 16) * H * 0.03;
  if (!placed || tt < 3.4) {
    const bxx = placed ? tx + smooth((tt - 3.0) / 0.4) * W * 0.12 : bx;
    const byy = placed ? by - smooth((tt - 3.0) / 0.4) * H * 0.06 : by + H * 0.06;
    ell(x, bxx, byy, W * 0.02, H * 0.035, 'rgb(240,110,90)');
    line(x, [bxx - W * 0.015, byy - H * 0.01, bxx - W * 0.03, byy - H * 0.01 - flap], 'rgb(240,110,90)', Math.max(1.5, H * 0.018));
    line(x, [bxx + W * 0.015, byy - H * 0.01, bxx + W * 0.03, byy - H * 0.01 - flap], 'rgb(240,110,90)', Math.max(1.5, H * 0.018));
  }
  star(x, placed ? tx : bx, placed ? top - H * 0.04 : by, H * 0.05, 'rgb(250,215,90)');
  const lit = smooth((tt - 3.0) / 0.6);
  if (lit > 0) disc(x, tx, top - H * 0.04, H * 0.09 * lit, 'rgba(255,230,120,0.25)');
  // twinkling lights as separate dots on the tree, snowflakes before
  const cols = ['rgb(250,90,90)', 'rgb(250,210,90)', 'rgb(120,200,250)', 'rgb(150,230,140)'];
  for (let i = 0; i < 18; i++) {
    const u = rnd(i, 1);
    const ly = top + H * 0.06 + u * H * 0.4;
    const half = W * (0.03 + (ly - top) / (H * 0.6) * 0.1);
    const px = tx + (rnd(i, 2) - 0.5) * 2 * half * 0.8;
    if (lit > 0) {
      const tw = 0.5 + 0.5 * Math.sin(tt * 5 + i * 1.7);
      disc(x, px, ly, dot(S), cols[i % 4] ?? 'rgb(250,90,90)');
      if (tw > 0.8) disc(x, px, ly, dot(S) * 0.6, 'rgb(255,255,240)');
    } else {
      const k = (tt * 0.3 + rnd(i, 3)) % 1;
      disc(x, W * (0.03 + 0.94 * rnd(i, 4)), H * 0.4 + k * H * 0.48, dot(S), 'rgba(245,248,255,0.8)');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
