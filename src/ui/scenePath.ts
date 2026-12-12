/* Path (feeling) — a ~7s story scene: a kid sits alone on a bench, tears falling as separate drops; a friend walks over, sits beside them and puts an arm round their shoulders, the tears stop and a heart of dots glows above them both; then three pictograms (Sympathy, Empathy, Pathetic) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function heartDots(x: CanvasRenderingContext2D, cx: number, cy: number, s: number, r: number, c: string): void {
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    const hx = 16 * Math.pow(Math.sin(a), 3);
    const hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
    disc(x, cx + hx * s, cy + hy * s, r, c);
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(250,240,230)';
    x.fillRect(-R * 0.34, -R * 0.24, R * 0.68, R * 0.5);
    heartDots(x, 0, 0, R * 0.012, R * 0.04, 'rgb(240,110,140)');
  } else if (kind === 1) {
    for (const s of [-1, 1]) {
      disc(x, s * R * 0.2, -R * 0.14, R * 0.12, 'rgb(240,200,160)');
      x.fillStyle = s < 0 ? 'rgb(120,200,250)' : 'rgb(250,170,120)';
      x.fillRect(s * R * 0.2 - R * 0.1, R * 0.0, R * 0.2, R * 0.3);
    }
    line(x, [-R * 0.12, R * 0.06, R * 0.12, R * 0.06], 'rgb(240,200,160)', Math.max(1.4, R * 0.06));
  } else {
    disc(x, 0, 0, R * 0.32, 'rgb(150,170,210)');
    disc(x, -R * 0.12, -R * 0.06, R * 0.05, 'rgb(30,30,40)');
    disc(x, R * 0.12, -R * 0.06, R * 0.05, 'rgb(30,30,40)');
    x.strokeStyle = 'rgb(30,30,40)';
    x.lineWidth = Math.max(1.2, R * 0.05);
    x.beginPath();
    x.arc(0, R * 0.2, R * 0.12, Math.PI + 0.3, -0.3);
    x.stroke();
  }
}

const LABELS = ['Sympathy', 'Empathy', 'Pathetic'];

export const path: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(26,30,42)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(70,120,70)';
  x.fillRect(0, H * 0.9, W, H * 0.1);
  // bench
  x.fillStyle = 'rgb(150,100,60)';
  x.fillRect(W * 0.3, H * 0.74, W * 0.4, H * 0.04);
  x.fillRect(W * 0.32, H * 0.78, W * 0.02, H * 0.12);
  x.fillRect(W * 0.66, H * 0.78, W * 0.02, H * 0.12);
  const ax = W * 0.42;
  const sad = 1 - smooth((tt - 2.6) / 0.6);
  // kid on the bench
  x.fillStyle = 'rgb(120,170,240)';
  x.fillRect(ax - W * 0.03, H * 0.58, W * 0.06, H * 0.16);
  disc(x, ax, H * 0.52 + sad * H * 0.02, H * 0.07, 'rgb(240,200,160)');
  // tears as separate drops
  if (sad > 0.1) {
    for (let i = 0; i < 24; i++) {
      const ph = ((still ? 0.5 : tt * 1.2) + i / 24) % 1;
      const s = i % 2 ? 1 : -1;
      disc(x, ax + s * (H * 0.04 + ph * W * 0.04 * rnd(i, 4)), H * 0.54 + ph * H * 0.3, dot(S), 'rgba(140,200,250,' + (sad * (1 - ph)).toFixed(3) + ')');
    }
  }
  // friend walks over and sits
  const walk = smooth((tt - 0.8) / 1.4);
  const sit = smooth((tt - 2.2) / 0.4);
  const fx = lerp(W * 1.05, W * 0.56, walk);
  const fy = lerp(H * 0.66, H * 0.58, sit);
  x.fillStyle = 'rgb(250,170,90)';
  x.fillRect(fx - W * 0.03, fy, W * 0.06, H * (0.24 - 0.08 * sit));
  disc(x, fx, fy - H * 0.06, H * 0.07, 'rgb(220,170,130)');
  if (sit > 0.5) line(x, [fx - W * 0.02, fy + H * 0.03, ax + W * 0.02, H * 0.6], 'rgb(220,170,130)', Math.max(2, H * 0.025));
  const glow = smooth((tt - 3.0) / 0.4);
  if (glow > 0 && tt < 4.4) heartDots(x, (ax + fx) / 2, H * 0.42, H * 0.005, dot(S), 'rgba(250,120,150,' + glow.toFixed(3) + ')');
  for (let i = 0; i < 14; i++) {
    if (glow <= 0) break;
    const ph = ((still ? 0.3 : tt * 0.5) + rnd(i, 1)) % 1;
    disc(x, (ax + fx) / 2 + (rnd(i, 2) - 0.5) * W * 0.3, H * (0.5 + 0.35 * rnd(i, 3)) - ph * H * 0.1, dot(S) * 0.8, 'rgba(255,220,230,' + (0.6 * glow * (1 - ph)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
