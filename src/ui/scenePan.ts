/* Pan (all) — a ~7s story scene: a little bear sits alone on a hilltop at dusk looking a bit lonely; a rabbit hops up and hugs it, then a fox, a deer, an owl and a hedgehog come one by one from every side and squeeze in until every single animal is wrapped in one giant group hug, and a big warm glow surrounds them all while separate firefly dots circle; then three pictograms (Pandemic, Panorama, Panacea) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, 0, 0, R * 0.26, 'rgb(110,170,230)');
    ell(x, -R * 0.08, -R * 0.06, R * 0.1, R * 0.07, 'rgb(110,200,120)');
    ell(x, R * 0.1, R * 0.08, R * 0.08, R * 0.06, 'rgb(110,200,120)');
    for (let i = 0; i < 4; i++) disc(x, Math.cos(i * 1.6) * R * 0.33, Math.sin(i * 1.6) * R * 0.33, R * 0.035, 'rgb(250,200,90)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(140,200,250)';
    x.fillRect(-R * 0.34, -R * 0.14, R * 0.68, R * 0.28);
    x.fillStyle = 'rgb(110,170,110)';
    x.beginPath();
    x.moveTo(-R * 0.34, R * 0.14);
    x.lineTo(-R * 0.16, -R * 0.06);
    x.lineTo(0, R * 0.06);
    x.lineTo(R * 0.16, -R * 0.1);
    x.lineTo(R * 0.34, R * 0.14);
    x.closePath();
    x.fill();
  } else {
    x.fillStyle = 'rgb(180,230,200)';
    x.fillRect(-R * 0.14, -R * 0.06, R * 0.28, R * 0.32);
    x.fillRect(-R * 0.06, -R * 0.2, R * 0.12, R * 0.14);
    line(x, [-R * 0.06, R * 0.1, R * 0.06, R * 0.1], 'rgb(240,90,90)', Math.max(2, R * 0.06));
    line(x, [0, R * 0.04, 0, R * 0.16], 'rgb(240,90,90)', Math.max(2, R * 0.06));
  }
}

const LABELS = ['Pandemic', 'Panorama', 'Panacea'];

export const pan: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(40, 70, smooth((tt - 1.6) / 2.4))) + ',' + Math.round(lerp(34, 54, smooth((tt - 1.6) / 2.4))) + ',' + Math.round(lerp(66, 80, smooth((tt - 1.6) / 2.4))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(60,90,60)';
  x.beginPath();
  x.arc(W * 0.5, H * 1.6, H * 0.8, Math.PI, 0);
  x.fill();
  const cx = W * 0.5;
  const g = H * 0.84;
  const glow = smooth((tt - 3.0) / 0.8);
  if (glow > 0) disc(x, cx, g - H * 0.1, H * 0.3 * glow, 'rgba(255,220,140,0.25)');
  // friends arrive from both sides, one by one
  const friends = [
    { c: 'rgb(230,225,215)', s: -1, d: 0.13, t: 0.6 },
    { c: 'rgb(230,130,60)', s: 1, d: 0.13, t: 1.0 },
    { c: 'rgb(190,140,90)', s: -1, d: 0.25, t: 1.4 },
    { c: 'rgb(160,130,110)', s: 1, d: 0.25, t: 1.8 },
    { c: 'rgb(130,100,80)', s: -1, d: 0.35, t: 2.2 },
    { c: 'rgb(200,170,120)', s: 1, d: 0.35, t: 2.6 },
  ];
  for (const f of friends) {
    const k = smooth((tt - f.t) / 0.5);
    if (k <= 0) continue;
    const fx = cx + f.s * lerp(W * 0.6, H * f.d, k);
    const hop = k < 1 ? Math.abs(Math.sin(tt * 12)) * H * 0.04 : 0;
    ell(x, fx, g - H * 0.07 - hop, H * 0.06, H * 0.075, f.c);
    disc(x, fx, g - H * 0.17 - hop, H * 0.045, f.c);
    disc(x, fx - H * 0.015, g - H * 0.175 - hop, Math.max(1, H * 0.008), 'rgb(30,20,20)');
    disc(x, fx + H * 0.015, g - H * 0.175 - hop, Math.max(1, H * 0.008), 'rgb(30,20,20)');
    if (k >= 1) line(x, [fx - f.s * H * 0.03, g - H * 0.09, fx - f.s * H * 0.11, g - H * 0.1], f.c, Math.max(3, H * 0.03));
  }
  // the little bear in the middle
  const bc = 'rgb(150,100,65)';
  ell(x, cx, g - H * 0.08, H * 0.07, H * 0.085, bc);
  disc(x, cx, g - H * 0.2, H * 0.055, bc);
  disc(x, cx - H * 0.04, g - H * 0.245, H * 0.02, bc);
  disc(x, cx + H * 0.04, g - H * 0.245, H * 0.02, bc);
  const happy = smooth((tt - 0.8) / 0.4);
  x.strokeStyle = 'rgb(40,25,20)';
  x.lineWidth = Math.max(1.2, H * 0.01);
  x.beginPath();
  if (happy > 0.5) x.arc(cx, g - H * 0.19, H * 0.018, 0.2, Math.PI - 0.2);
  else x.arc(cx, g - H * 0.17, H * 0.018, Math.PI + 0.3, -0.3);
  x.stroke();
  disc(x, cx - H * 0.018, g - H * 0.21, Math.max(1, H * 0.009), 'rgb(30,20,20)');
  disc(x, cx + H * 0.018, g - H * 0.21, Math.max(1, H * 0.009), 'rgb(30,20,20)');
  // fireflies circle, separate dots
  for (let i = 0; i < 16; i++) {
    const a = rnd(i, 1) * TAU + tt * 0.6;
    const r = H * (0.3 + 0.12 * rnd(i, 2));
    const tw = 0.5 + 0.5 * Math.sin(tt * 4 + i * 1.7);
    disc(x, cx + Math.cos(a) * r * 1.8, g - H * 0.12 + Math.sin(a) * r * 0.5, dot(S), 'rgba(250,240,140,' + (tw * 0.85).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
