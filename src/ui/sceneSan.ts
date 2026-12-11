/* San (healthy) — a ~7s story scene: a drooping flower in the dark gets separate drops of rain,
   then straightens, brightens and blooms, and a little heart beats beside it; then three
   pictograms (sane, sanitary, insane) snap together. No words unless opts.reveal; reduced motion
   is one calm frame. */

import { TAU, disc, glow, rr, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function face(x: CanvasRenderingContext2D, R: number, swirl: boolean): void {
  disc(x, 0, 0, R * 0.55, 'rgb(255,210,90)');
  x.strokeStyle = 'rgb(90,60,30)';
  x.lineWidth = R * 0.07;
  if (swirl) {
    for (const sx of [-1, 1]) {
      x.beginPath();
      for (let i = 0; i <= 20; i++) {
        const a = i * 0.6;
        const r = R * 0.012 * i;
        const ex = sx * R * 0.2 + Math.cos(a) * r;
        const ey = -R * 0.12 + Math.sin(a) * r;
        if (i === 0) x.moveTo(ex, ey);
        else x.lineTo(ex, ey);
      }
      x.stroke();
    }
    x.beginPath();
    x.moveTo(-R * 0.25, R * 0.25);
    for (let i = 1; i <= 6; i++) x.lineTo(-R * 0.25 + i * R * 0.083, R * (i % 2 ? 0.18 : 0.28));
    x.stroke();
  } else {
    disc(x, -R * 0.2, -R * 0.12, R * 0.07, 'rgb(90,60,30)');
    disc(x, R * 0.2, -R * 0.12, R * 0.07, 'rgb(90,60,30)');
    x.beginPath();
    x.arc(0, R * 0.05, R * 0.25, 0.3, Math.PI - 0.3);
    x.stroke();
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) face(x, R, false);
  else if (kind === 1) {
    x.fillStyle = 'rgb(150,210,250)';
    rr(x, -R * 0.45, -R * 0.05, R * 0.9, R * 0.45, R * 0.15);
    x.fill();
    disc(x, -R * 0.2, -R * 0.3, R * 0.15, 'rgb(240,250,255)');
    disc(x, R * 0.15, -R * 0.42, R * 0.11, 'rgb(240,250,255)');
    disc(x, R * 0.38, -R * 0.22, R * 0.08, 'rgb(240,250,255)');
  } else face(x, R, true);
}

const LABELS = ['Sane', 'Sanitary', 'Insane'];

export const san: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(12,16,14)';
  x.fillRect(0, 0, W, H);
  const fx = W * 0.45;
  const gy = H * 0.95;
  const up = smooth((tt - 2.0) / 1.0);
  const stem = H * 0.5;
  const lean = lerp(1.1, 0, up);
  const tipX = fx + Math.sin(lean) * stem * 0.8;
  const tipY = gy - Math.cos(lean) * stem * 0.8 - stem * 0.2 * up;
  x.strokeStyle = 'rgb(' + Math.round(lerp(110, 90, up)) + ',' + Math.round(lerp(120, 190, up)) + ',' + Math.round(lerp(70, 90, up)) + ')';
  x.lineWidth = Math.max(3, H * 0.04);
  x.beginPath();
  x.moveTo(fx, gy);
  x.quadraticCurveTo(fx, gy - stem * 0.5, tipX, tipY);
  x.stroke();
  x.fillStyle = 'rgb(' + Math.round(lerp(110, 120, up)) + ',' + Math.round(lerp(120, 200, up)) + ',90)';
  x.beginPath();
  x.ellipse(fx + H * 0.08, gy - stem * 0.3, H * 0.09, H * 0.035, -0.5 + lean * 0.6, 0, TAU);
  x.fill();
  const pr = lerp(H * 0.05, H * 0.08, up);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU;
    disc(x, tipX + Math.cos(a) * pr * 1.3, tipY + Math.sin(a) * pr * 1.3, pr, 'rgb(' + Math.round(lerp(120, 250, up)) + ',' + Math.round(lerp(90, 120, up)) + ',' + Math.round(lerp(100, 170, up)) + ')');
  }
  disc(x, tipX, tipY, pr * 0.9, 'rgb(255,210,90)');
  // rain drops: separate dots falling onto the flower
  for (let i = 0; i < 16; i++) {
    const st = 0.5 + rnd(i, 1) * 1.6;
    const u = (tt - st) / 0.6;
    if (u < 0 || u > 1) continue;
    disc(x, fx + (rnd(i, 2) - 0.3) * W * 0.25, lerp(H * 0.05, gy - H * 0.1 * rnd(i, 3), u), dot(S), 'rgba(140,200,250,0.9)');
  }
  // a little heart beats once it stands
  const hk = smooth((tt - 3.0) / 0.4);
  if (hk > 0.01) {
    const beat = 1 + 0.15 * Math.max(0, Math.sin(tt * 7));
    const hx = W * 0.72;
    const hy = H * 0.62;
    const hs = H * 0.18 * hk * beat;
    glow(x, hx, hy, hs * 2, '240,90,120', 0.4 * hk);
    disc(x, hx - hs * 0.45, hy - hs * 0.2, hs * 0.55, 'rgb(240,90,120)');
    disc(x, hx + hs * 0.45, hy - hs * 0.2, hs * 0.55, 'rgb(240,90,120)');
    x.fillStyle = 'rgb(240,90,120)';
    x.beginPath();
    x.moveTo(hx - hs * 0.98, hy - hs * 0.05);
    x.lineTo(hx + hs * 0.98, hy - hs * 0.05);
    x.lineTo(hx, hy + hs * 0.9);
    x.fill();
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
