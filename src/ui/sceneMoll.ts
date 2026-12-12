/* Moll (soft) — a ~7s story scene: a tight spiky ball sits on the grass at dusk, bristling; a gentle hand reaches down and strokes it softly, and the ball slowly relaxes and unrolls into a sleepy hedgehog with a smile while separate soft dandelion fluff dots drift by; then three pictograms (Mollify, Emollient, Mollusk) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, 0, 0, R * 0.28, 'rgb(250,200,90)');
    x.strokeStyle = 'rgb(60,40,30)';
    x.lineWidth = Math.max(1.5, R * 0.05);
    for (const s of [-1, 1]) {
      x.beginPath();
      x.arc(s * R * 0.1, -R * 0.02, R * 0.05, 0, Math.PI);
      x.stroke();
    }
    x.beginPath();
    x.arc(0, R * 0.08, R * 0.1, 0.2, Math.PI - 0.2);
    x.stroke();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(140,200,250)';
    x.fillRect(-R * 0.16, -R * 0.08, R * 0.32, R * 0.38);
    x.fillStyle = 'rgb(220,225,240)';
    x.fillRect(-R * 0.08, -R * 0.24, R * 0.16, R * 0.16);
    disc(x, R * 0.22, -R * 0.26, R * 0.06, 'rgb(250,250,250)');
  } else {
    x.strokeStyle = 'rgb(240,180,140)';
    x.lineWidth = Math.max(2, R * 0.08);
    x.beginPath();
    for (let i = 0; i <= 30; i++) {
      const a = i * 0.4;
      const r = R * 0.3 - i * R * 0.009;
      if (i === 0) x.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else x.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    x.stroke();
  }
}

const LABELS = ['Mollify', 'Emollient', 'Mollusk'];

export const moll: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(20, 44, smooth((tt - 1.6) / 1.6))) + ',' + Math.round(lerp(22, 40, smooth((tt - 1.6) / 1.6))) + ',' + Math.round(lerp(40, 60, smooth((tt - 1.6) / 1.6))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(70,110,60)';
  x.fillRect(0, H * 0.84, W, H * 0.16);
  const cx = W * 0.48;
  const g = H * 0.86;
  const relax = smooth((tt - 1.8) / 1.4);
  const quiver = tt < 1.4 ? Math.sin(tt * 30) * W * 0.003 : 0;
  // body: ball → long oval
  const rx = lerp(H * 0.13, H * 0.2, relax);
  const ry = lerp(H * 0.13, H * 0.1, relax);
  const by = g - ry;
  // spines around the top
  for (let i = 0; i < 16; i++) {
    const a = Math.PI + (i / 15) * Math.PI * (relax > 0 ? 1 : 1) - (relax < 1 ? (1 - relax) * 0.6 : 0) * Math.sin(i);
    const len = H * lerp(0.08, 0.05, relax);
    const sx = cx + quiver + Math.cos(a) * rx * 0.9;
    const sy = by + Math.sin(a) * ry * 0.9;
    line(x, [sx, sy, sx + Math.cos(a) * len, sy + Math.sin(a) * len], 'rgb(110,80,60)', Math.max(2, H * 0.02));
  }
  if (relax < 1) for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI;
    const sx = cx + quiver + Math.cos(a) * rx * 0.9;
    const sy = by + Math.sin(a) * ry * 0.9;
    line(x, [sx, sy, sx + Math.cos(a) * H * 0.06 * (1 - relax), sy + Math.sin(a) * H * 0.06 * (1 - relax)], 'rgb(110,80,60)', Math.max(2, H * 0.02));
  }
  ell(x, cx + quiver, by, rx, ry, 'rgb(140,105,80)');
  // face appears as it unrolls
  if (relax > 0.2) {
    const fx = cx + rx * 0.85;
    const fy = by + ry * 0.2;
    ell(x, fx, fy, H * 0.07 * relax, H * 0.05, 'rgb(220,190,160)');
    disc(x, fx + H * 0.06 * relax, fy, Math.max(1, H * 0.014), 'rgb(30,30,40)');
    x.strokeStyle = 'rgb(30,30,40)';
    x.lineWidth = Math.max(1, H * 0.01);
    x.beginPath();
    x.arc(fx + H * 0.01, fy - H * 0.01, H * 0.014, 0, Math.PI);
    x.stroke();
    disc(x, fx - H * 0.01, fy + H * 0.02, H * 0.012, 'rgba(250,150,160,0.8)');
  }
  // gentle hand strokes, then withdraws
  const reach = smooth((tt - 0.8) / 0.6) * (1 - smooth((tt - 3.4) / 0.6));
  if (reach > 0) {
    const stroke = Math.sin((tt - 1.4) * 3) * W * 0.05;
    const hx = cx - W * 0.02 + stroke;
    const hy = lerp(H * 0.3, by - ry - H * 0.1, reach);
    line(x, [hx - W * 0.15, hy - H * 0.3, hx, hy], 'rgb(240,200,160)', Math.max(4, H * 0.06));
    ell(x, hx + W * 0.01, hy + H * 0.02, W * 0.035, H * 0.04, 'rgb(240,200,160)');
  }
  // fluff dots drifting
  if (tt < 4.6) {
    for (let i = 0; i < 16; i++) {
      const k = (tt * 0.3 + rnd(i, 1)) % 1;
      disc(x, k * W * 1.1 - W * 0.05, H * (0.45 + 0.35 * rnd(i, 2)) + Math.sin(k * 7 + i) * H * 0.04, dot(S), 'rgba(250,250,240,' + (0.5 + 0.4 * rnd(i, 3)).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
