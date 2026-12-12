/* Pau (few / little) — a ~7s story scene: in a snowy winter wood a squirrel peeks into its tree hollow, hoping for a big pile; it pulls out its stash and finds only three little acorns, lines them up, counts them with its nose one by one and hugs them close as separate snowflakes drift down; then three pictograms (Paucity, Pauper, Poverty) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.strokeStyle = 'rgb(200,200,210)';
    x.lineWidth = Math.max(1.5, R * 0.05);
    x.beginPath();
    x.arc(0, R * 0.02, R * 0.3, 0, Math.PI);
    x.stroke();
    disc(x, -R * 0.08, R * 0.18, R * 0.05, 'rgb(250,200,90)');
    disc(x, R * 0.08, R * 0.2, R * 0.05, 'rgb(250,200,90)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(170,140,110)';
    x.beginPath();
    x.moveTo(-R * 0.26, R * 0.28);
    x.lineTo(R * 0.26, R * 0.28);
    x.lineTo(R * 0.16, -R * 0.16);
    x.lineTo(-R * 0.16, -R * 0.16);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(130,100,80)';
    x.fillRect(-R * 0.06, R * 0.02, R * 0.14, R * 0.12);
  } else {
    x.fillStyle = 'rgb(140,200,250)';
    x.fillRect(-R * 0.3, -R * 0.12, R * 0.6, R * 0.36);
    x.fillStyle = 'rgb(30,40,60)';
    x.fillRect(-R * 0.22, -R * 0.06, R * 0.44, R * 0.08);
    disc(x, R * 0.14, R * 0.14, R * 0.05, 'rgb(250,200,90)');
  }
}

const LABELS = ['Paucity', 'Pauper', 'Poverty'];

function acorn(x: CanvasRenderingContext2D, ax: number, ay: number, s: number): void {
  ell(x, ax, ay, s * 0.6, s * 0.75, 'rgb(190,130,70)');
  x.fillStyle = 'rgb(120,80,50)';
  x.beginPath();
  x.ellipse(ax, ay - s * 0.45, s * 0.7, s * 0.35, 0, Math.PI, TAU);
  x.fill();
  line(x, [ax, ay - s * 0.8, ax + s * 0.15, ay - s * 1.05], 'rgb(120,80,50)', Math.max(1, s * 0.2));
}

export const pau: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(20, 44, smooth((tt - 2.4) / 1.6))) + ',' + Math.round(lerp(26, 54, smooth((tt - 2.4) / 1.6))) + ',' + Math.round(lerp(46, 80, smooth((tt - 2.4) / 1.6))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(230,235,245)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  // tree with hollow on the left
  const tx = W * 0.22;
  x.fillStyle = 'rgb(90,65,50)';
  x.fillRect(tx - W * 0.06, H * 0.38, W * 0.12, H * 0.5);
  ell(x, tx, H * 0.6, W * 0.03, H * 0.07, 'rgb(30,20,15)');
  // squirrel: peeks in, then sits on the snow with the acorns
  const out = smooth((tt - 1.2) / 0.8);
  const sqx = lerp(tx + W * 0.06, W * 0.46, out);
  const sqy = lerp(H * 0.62, H * 0.82, out);
  const c = 'rgb(200,110,60)';
  x.strokeStyle = c;
  x.lineWidth = Math.max(4, H * 0.07);
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(sqx - W * 0.03, sqy);
  x.quadraticCurveTo(sqx - W * 0.1, sqy - H * 0.1, sqx - W * 0.05, sqy - H * 0.22);
  x.stroke();
  ell(x, sqx, sqy - H * 0.04, W * 0.03, H * 0.07, c);
  const count = tt > 2.2 && tt < 3.6 ? Math.floor((tt - 2.2) / 0.45) : -1;
  const nod = count >= 0 ? Math.abs(Math.sin((tt - 2.2) * 7)) * H * 0.02 : 0;
  const lookX = count >= 0 ? W * 0.03 * Math.min(2, count) : 0;
  const hx = sqx + W * 0.025 + lookX * 0.4;
  const hy = sqy - H * 0.13 + nod;
  disc(x, hx, hy, H * 0.045, c);
  x.fillStyle = c;
  x.beginPath();
  x.moveTo(hx - H * 0.02, hy - H * 0.03);
  x.lineTo(hx - H * 0.01, hy - H * 0.08);
  x.lineTo(hx + H * 0.01, hy - H * 0.035);
  x.closePath();
  x.fill();
  disc(x, hx + H * 0.02, hy - H * 0.005, Math.max(1, H * 0.01), 'rgb(20,20,30)');
  // three little acorns lined up
  for (let i = 0; i < 3; i++) {
    const k = smooth((tt - 1.8 - i * 0.12) / 0.3);
    if (k <= 0) continue;
    const glow = count === i ? 1 : 0;
    const ax = W * (0.54 + i * 0.065);
    if (glow) disc(x, ax, H * 0.82, H * 0.05, 'rgba(255,230,140,0.35)');
    acorn(x, ax, lerp(H * 0.7, H * 0.82, k), H * 0.06);
  }
  // snowflakes as separate dots
  for (let i = 0; i < 20; i++) {
    const k = (tt * 0.25 + rnd(i, 1)) % 1;
    disc(x, W * (0.02 + 0.96 * rnd(i, 2)) + Math.sin(k * 6 + i) * W * 0.02, H * 0.38 + k * H * 0.5, dot(S), 'rgba(245,248,255,' + (0.6 + 0.4 * rnd(i, 3)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
