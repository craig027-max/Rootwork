/* Odont (tooth) — a ~7s story scene: by a dark river only two eyes poke out of the water; a crocodile hauls out and opens its huge jaws full of pointy teeth, and a brave little bird hops right inside to peck its teeth clean, crumbs flying out as separate dots, before hopping out as the jaws close with a grin; then three pictograms (Orthodontist, Periodontal, Mastodon) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
  const tooth = (c: string): void => {
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(-R * 0.22, -R * 0.2);
    x.quadraticCurveTo(0, -R * 0.34, R * 0.22, -R * 0.2);
    x.lineTo(R * 0.16, R * 0.28);
    x.lineTo(R * 0.04, R * 0.08);
    x.lineTo(-R * 0.04, R * 0.08);
    x.lineTo(-R * 0.16, R * 0.28);
    x.closePath();
    x.fill();
  };
  if (kind === 0) {
    tooth('rgb(250,250,245)');
    line(x, [-R * 0.3, -R * 0.08, R * 0.3, -R * 0.08], 'rgb(150,170,200)', Math.max(1.5, R * 0.06));
    x.fillStyle = 'rgb(150,170,200)';
    x.fillRect(-R * 0.06, -R * 0.13, R * 0.12, R * 0.1);
  } else if (kind === 1) {
    tooth('rgb(250,250,245)');
    x.fillStyle = 'rgb(240,130,150)';
    x.beginPath();
    x.ellipse(0, R * 0.16, R * 0.32, R * 0.12, 0, 0, Math.PI);
    x.closePath();
    x.fill();
  } else {
    disc(x, 0, -R * 0.06, R * 0.2, 'rgb(150,120,100)');
    line(x, [R * 0.04, R * 0.06, R * 0.08, R * 0.3], 'rgb(150,120,100)', Math.max(2, R * 0.1));
    line(x, [-R * 0.08, R * 0.06, -R * 0.26, R * 0.22, -R * 0.3, R * 0.06], 'rgb(250,245,225)', Math.max(2, R * 0.07));
  }
}

const LABELS = ['Orthodontist', 'Periodontal', 'Mastodon'];

export const odont: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(14, 40, smooth((tt - 1) / 2))) + ',' + Math.round(lerp(22, 60, smooth((tt - 1) / 2))) + ',' + Math.round(lerp(34, 70, smooth((tt - 1) / 2))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(40,80,110)';
  x.fillRect(0, H * 0.78, W, H * 0.22);
  x.fillStyle = 'rgb(120,110,70)';
  x.fillRect(W * 0.3, H * 0.84, W * 0.7, H * 0.16);
  const out = smooth((tt - 0.6) / 0.8);
  const open = smooth((tt - 1.4) / 0.4) * (1 - smooth((tt - 3.4) / 0.3));
  const cx = W * 0.5;
  const cy = lerp(H * 0.86, H * 0.74, out);
  const c = 'rgb(80,130,70)';
  // body and tail
  ell(x, cx - W * 0.14, cy, W * 0.14, H * 0.08, c);
  line(x, [cx - W * 0.27, cy, cx - W * 0.4, cy + H * 0.04], c, Math.max(3, H * 0.06));
  for (let i = 0; i < 5; i++) disc(x, cx - W * 0.22 + i * W * 0.04, cy - H * 0.07, H * 0.02, 'rgb(60,105,55)');
  // lower jaw (fixed) and upper jaw hinged at the back of the head
  const hx = cx;
  const hy = cy - H * 0.02;
  const jl = W * 0.2;
  x.fillStyle = c;
  x.beginPath();
  x.moveTo(hx, hy);
  x.lineTo(hx + jl, hy + H * 0.02);
  x.lineTo(hx + jl, hy + H * 0.07);
  x.lineTo(hx, hy + H * 0.08);
  x.closePath();
  x.fill();
  const ang = -open * 0.55;
  const ux = hx + Math.cos(ang) * jl;
  const uy = hy + Math.sin(ang) * jl;
  x.fillStyle = 'rgb(220,110,110)';
  if (open > 0.05) {
    x.beginPath();
    x.moveTo(hx, hy + H * 0.01);
    x.lineTo(ux, uy);
    x.lineTo(hx + jl, hy + H * 0.02);
    x.closePath();
    x.fill();
  }
  // teeth along both jaws
  for (let i = 1; i < 7; i++) {
    const u = i / 7;
    const lx = hx + jl * u;
    const ly = hy + H * 0.02 * u;
    x.fillStyle = 'rgb(250,250,240)';
    x.beginPath();
    x.moveTo(lx - W * 0.008, ly);
    x.lineTo(lx, ly - H * 0.035);
    x.lineTo(lx + W * 0.008, ly);
    x.closePath();
    x.fill();
    const tx = hx + (ux - hx) * u;
    const ty = hy + (uy - hy) * u;
    x.beginPath();
    x.moveTo(tx - W * 0.008, ty);
    x.lineTo(tx, ty + H * 0.035);
    x.lineTo(tx + W * 0.008, ty);
    x.closePath();
    x.fill();
  }
  x.strokeStyle = c;
  x.lineWidth = Math.max(4, H * 0.06);
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(hx, hy - H * 0.01);
  x.lineTo(ux, uy - H * 0.01);
  x.stroke();
  disc(x, hx + W * 0.02, hy - H * 0.06 + (uy - hy) * 0.15, H * 0.03, 'rgb(230,220,120)');
  disc(x, hx + W * 0.022, hy - H * 0.06 + (uy - hy) * 0.15, Math.max(1, H * 0.012), 'rgb(20,20,30)');
  // little bird hops in, pecks, hops out
  const inK = smooth((tt - 1.8) / 0.4);
  const outK = smooth((tt - 3.1) / 0.4);
  const bx = lerp(W * 0.9, hx + jl * 0.6, inK) + outK * W * 0.3;
  const peck = inK > 0.99 && outK < 0.01 ? Math.abs(Math.sin(tt * 14)) * H * 0.02 : 0;
  const by = lerp(H * 0.8, hy - H * 0.01, inK) - Math.sin(Math.PI * inK) * H * 0.1 - Math.sin(Math.PI * outK) * H * 0.1 + peck;
  ell(x, bx, by - H * 0.04, W * 0.02, H * 0.04, 'rgb(230,230,235)');
  disc(x, bx - W * 0.012, by - H * 0.08, H * 0.025, 'rgb(60,60,70)');
  line(x, [bx - W * 0.025, by - H * 0.08, bx - W * 0.04, by - H * 0.075], 'rgb(250,170,60)', Math.max(1.5, H * 0.012));
  // crumbs flicked out as separate dots
  if (tt > 2.0 && tt < 3.4) {
    for (let i = 0; i < 14; i++) {
      const k = ((tt - 2.0) * 1.8 + rnd(i, 1)) % 1;
      const a = -Math.PI * (0.2 + 0.6 * rnd(i, 2));
      disc(x, hx + jl * 0.55 + Math.cos(a) * W * 0.12 * k, hy + Math.sin(a) * H * 0.25 * k + k * k * H * 0.2, dot(S), 'rgba(240,220,170,' + (1 - k).toFixed(3) + ')');
    }
  }
  // ripples on the water
  for (let i = 0; i < 12; i++) {
    const k = (tt * 0.3 + rnd(i, 3)) % 1;
    disc(x, W * (0.02 + 0.3 * rnd(i, 4)) + k * W * 0.05, H * (0.8 + 0.15 * rnd(i, 5)), dot(S) * 0.8, 'rgba(160,210,240,' + ((1 - k) * 0.7).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
