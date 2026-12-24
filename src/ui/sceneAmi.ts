/* Ami (friend) — a ~7s story scene: a lone figure stands in falling rain, separate drops
   bouncing around it, until a second figure walks up and tips an umbrella over both, and a warm
   glow grows; then three pictograms (amity, amicable, amicability) snap together. No words
   unless opts.reveal; reduced motion is one calm frame. */

import { disc, glow, p0, p1, rr, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function fig(x: CanvasRenderingContext2D, px: number, py: number, s: number, c: string): void {
  disc(x, px, py - s * 0.55, s * 0.26, 'rgb(' + c + ')');
  x.fillStyle = 'rgb(' + c + ')';
  rr(x, px - s * 0.28, py - s * 0.24, s * 0.56, s * 0.6, s * 0.2);
  x.fill();
}

function brolly(x: CanvasRenderingContext2D, px: number, py: number, s: number, fill: string): void {
  x.fillStyle = fill;
  x.beginPath();
  x.arc(px, py, s * 0.5, Math.PI, 0);
  x.closePath();
  x.fill();
  x.strokeStyle = 'rgb(200,200,215)';
  x.lineWidth = Math.max(2, s * 0.05);
  x.beginPath();
  x.moveTo(px, py);
  x.lineTo(px, py + s * 0.55);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    fig(x, -R * 0.3, R * 0.55, R * 0.75, '250,180,190');
    fig(x, R * 0.3, R * 0.55, R * 0.75, '140,200,250');
    disc(x, 0, -R * 0.5, R * 0.1, 'rgb(255,210,90)');
  } else if (kind === 1) {
    disc(x, -R * 0.18, 0, R * 0.28, 'rgb(250,200,170)');
    disc(x, R * 0.18, 0, R * 0.28, 'rgb(210,160,120)');
    disc(x, 0, 0, R * 0.12, 'rgb(255,230,200)');
  } else {
    brolly(x, 0, -R * 0.1, R * 1.3, 'rgb(250,120,140)');
    fig(x, -R * 0.25, R * 0.62, R * 0.5, '140,200,250');
    fig(x, R * 0.25, R * 0.62, R * 0.5, '255,210,110');
  }
}

const LABELS = ['Amity', 'Amicable', 'Amicability'];

export const ami: SceneFn = (x, W, H, t, pal, opts) => {
  const tt = opts?.still === true ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const lone = p0(pal);
  const friend = p1(pal);
  x.fillStyle = 'rgba(7,6,15,0.94)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.96;
  const fs = H * 0.42;
  const ax = W * 0.42;
  fig(x, ax, gy, fs, lone);
  const wk = smooth((tt - 1.4) / 1.4);
  const bx = lerp(W * 1.1, ax + fs * 0.62, wk);
  fig(x, bx, gy, fs, friend);
  const uy = gy - fs * 1.05;
  const ux = lerp(bx, (ax + bx) / 2, smooth((tt - 2.8) / 0.4));
  const cover = smooth((tt - 2.8) / 0.4);
  const half = fs * lerp(0.45, 0.8, cover);
  const bscale = fs * lerp(0.9, 1.35, cover);
  brolly(x, ux, uy, bscale, `rgb(${friend})`);
  if (cover > 0.01) glow(x, (ax + bx) / 2, gy - fs * 0.5, fs, friend, 0.38 * cover);
  if (cover > 0.45) {
    x.fillStyle = `rgba(${friend},0.14)`;
    x.beginPath();
    x.ellipse(ux, gy - fs * 0.12, half * 1.15, fs * 0.28, 0, 0, Math.PI);
    x.fill();
    const ly = gy - fs * 0.38;
    x.strokeStyle = `rgba(${friend},0.55)`;
    x.lineWidth = Math.max(2, 2.2 * S);
    x.beginPath();
    x.moveTo(ax + fs * 0.18, ly);
    x.quadraticCurveTo((ax + bx) / 2, ly - fs * 0.12, bx - fs * 0.18, ly);
    x.stroke();
    disc(x, (ax + bx) / 2, ly - fs * 0.06, fs * 0.07, `rgba(${friend},0.75)`);
  }
  if (cover > 0.75) {
    for (let side = 0; side < 2; side++) {
      const edge = side ? W * 0.92 : W * 0.08;
      for (let i = 0; i < 10; i++) {
        const py = (rnd(i + side * 20, 1) * 0.7 + 0.1) * H;
        disc(x, edge + (side ? -1 : 1) * rnd(i, 2) * W * 0.04, py, dot(S), `rgba(${lone},0.35)`);
        x.strokeStyle = `rgba(${lone},0.25)`;
        x.lineWidth = 1;
        x.beginPath();
        x.moveTo(edge, py - 8);
        x.lineTo(edge, py + 6);
        x.stroke();
      }
    }
  }
  // rain: separate drops; the ones over the umbrella stop
  const rain = 1 - smooth((tt - 3.9) / 0.5);
  for (let i = 0; i < 24; i++) {
    const sp = 1.2 + rnd(i, 1) * 0.6;
    const u = ((tt * sp + rnd(i, 2)) % 1);
    const px = rnd(i, 3) * W;
    let py = u * H;
    if (Math.abs(px - ux) < half && py > uy - half * 0.6) py = uy - half * 0.6 - rnd(i, 4) * 6;
    disc(x, px, py, dot(S), `rgba(${lone},${(0.75 * rain).toFixed(3)})`);
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, opts?.still === true);
};
