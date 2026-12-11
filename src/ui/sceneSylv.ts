/* Sylv (woods) — a ~7s story scene: in the dark, pairs of glowing eyes blink; dawn light grows,
   a row of pines shoots up out of the ground, an owl is revealed on a branch, and separate
   fireflies drift and twinkle between the trunks; then three pictograms (Sylvan, Pennsylvania,
   Transylvania) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale, twinkle } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pine(x: CanvasRenderingContext2D, px: number, base: number, h: number, fill: string): void {
  x.fillStyle = 'rgb(90,60,40)';
  x.fillRect(px - h * 0.04, base - h * 0.18, h * 0.08, h * 0.18);
  x.fillStyle = fill;
  for (let k = 0; k < 3; k++) {
    const y0 = base - h * (0.15 + k * 0.27);
    const w = h * (0.32 - k * 0.07);
    x.beginPath();
    x.moveTo(px - w, y0);
    x.lineTo(px, y0 - h * 0.42);
    x.lineTo(px + w, y0);
    x.closePath();
    x.fill();
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) pine(x, 0, R * 0.6, R * 1.15, 'rgb(70,170,90)');
  else if (kind === 1) {
    // keystone
    x.fillStyle = 'rgb(240,190,80)';
    x.beginPath();
    x.moveTo(-R * 0.55, -R * 0.5);
    x.lineTo(R * 0.55, -R * 0.5);
    x.lineTo(R * 0.32, R * 0.55);
    x.lineTo(-R * 0.32, R * 0.55);
    x.closePath();
    x.fill();
  } else {
    // a castle on a hill under the moon
    disc(x, R * 0.35, -R * 0.4, R * 0.2, 'rgb(250,240,200)');
    x.fillStyle = 'rgb(150,110,190)';
    x.fillRect(-R * 0.5, -R * 0.1, R * 1.0, R * 0.6);
    x.fillRect(-R * 0.6, -R * 0.45, R * 0.3, R * 0.95);
    x.fillRect(R * 0.3, -R * 0.35, R * 0.3, R * 0.85);
    x.beginPath();
    x.moveTo(-R * 0.65, -R * 0.45);
    x.lineTo(-R * 0.45, -R * 0.75);
    x.lineTo(-R * 0.25, -R * 0.45);
    x.fill();
    x.fillStyle = 'rgb(40,30,60)';
    x.fillRect(-R * 0.1, R * 0.15, R * 0.2, R * 0.35);
  }
}

const LABELS = ['Sylvan', 'Pennsylvania', 'Transylvania'];
const TREES = [0.06, 0.18, 0.3, 0.72, 0.84, 0.95];

export const sylv: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(8,12,18)';
  x.fillRect(0, 0, W, H);
  const base = H * 0.98;
  const dawn = smooth((tt - 1.2) / 1.6);
  if (dawn > 0.01) glow(x, W * 0.5, base, W * 0.5, '255,180,110', 0.4 * dawn);
  // the pines shoot up, one after another
  for (let i = 0; i < TREES.length; i++) {
    const g = smooth((tt - 1.4 - i * 0.15) / 0.8);
    if (g <= 0.01) continue;
    const h = H * (0.62 + rnd(i, 7) * 0.2) * g;
    pine(x, W * (TREES[i] ?? 0.5), base, h, i % 2 === 0 ? 'rgb(40,120,70)' : 'rgb(50,140,80)');
  }
  // the big tree with the owl
  const big = smooth((tt - 1.3) / 1.0);
  const ox = W * 0.5;
  if (big > 0.01) {
    x.fillStyle = 'rgb(100,70,45)';
    x.fillRect(ox - H * 0.05, lerp(base, H * 0.42, big), H * 0.1, base - lerp(base, H * 0.42, big));
    x.fillRect(ox, lerp(base, H * 0.58, big), W * 0.09 * big, H * 0.035);
  }
  // owl body appears once the branch is there; eyes glow from the start
  const owl = smooth((tt - 2.2) / 0.6);
  const oy = H * 0.5;
  const obx = ox + W * 0.065;
  if (owl > 0.01) {
    x.fillStyle = 'rgba(160,110,70,' + owl.toFixed(3) + ')';
    x.beginPath();
    x.ellipse(obx, oy, H * 0.09, H * 0.12, 0, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = 'rgba(220,190,140,' + owl.toFixed(3) + ')';
    x.beginPath();
    x.ellipse(obx, oy + H * 0.04, H * 0.05, H * 0.06, 0, 0, Math.PI * 2);
    x.fill();
  }
  // glowing eyes blink in the dark
  const eyes: [number, number, number][] = [
    [obx, oy - H * 0.04, 0],
    [W * 0.2, H * 0.7, 1],
    [W * 0.8, H * 0.62, 2],
  ];
  for (const [ex, ey, k] of eyes) {
    const fade = k === 0 ? 1 : 1 - smooth((tt - 1.6) / 0.6);
    const blink = Math.sin(tt * 2.2 + k * 2) > 0.92 ? 0.1 : 1;
    const a = smooth((tt - 0.3 - k * 0.3) / 0.4) * fade * blink;
    if (a <= 0.01) continue;
    const er = k === 0 ? H * 0.032 : H * 0.022;
    disc(x, ex - er * 1.3, ey, er, 'rgba(255,220,90,' + a.toFixed(3) + ')');
    disc(x, ex + er * 1.3, ey, er, 'rgba(255,220,90,' + a.toFixed(3) + ')');
    disc(x, ex - er * 1.3, ey, er * 0.45, 'rgba(20,10,0,' + a.toFixed(3) + ')');
    disc(x, ex + er * 1.3, ey, er * 0.45, 'rgba(20,10,0,' + a.toFixed(3) + ')');
  }
  // fireflies: separate twinkling dots drifting between the trunks
  for (let i = 0; i < 22; i++) {
    const st = 1.6 + rnd(i, 1) * 1.6;
    const u = (tt - st) / 2.4;
    if (u < 0 || u > 1) continue;
    const fx = W * (0.05 + rnd(i, 2) * 0.9) + Math.sin(u * 5 + i) * W * 0.03;
    const fy = H * (0.45 + rnd(i, 3) * 0.45) - u * H * 0.2;
    const a = Math.sin(u * Math.PI) * (0.5 + 0.5 * twinkle(tt * 5 + i, 2));
    disc(x, fx, fy, dot(S), 'rgba(210,255,120,' + a.toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
