/* Mont (mountain) — a ~7s story scene: mist hides a dark shape, then the mist parts and huge
   snowy-topped slopes rise, the sun comes up behind them, separate snowflakes swirl off the top
   and a tiny flag pops up at the summit; then three pictograms (Vermont, Montana, Piedmont) snap
   together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, glow, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function range(x: CanvasRenderingContext2D, R: number, fill: string, snow: boolean): void {
  x.fillStyle = fill;
  x.beginPath();
  x.moveTo(-R * 0.6, R * 0.45);
  x.lineTo(-R * 0.15, -R * 0.4);
  x.lineTo(R * 0.1, -R * 0.05);
  x.lineTo(R * 0.3, -R * 0.25);
  x.lineTo(R * 0.6, R * 0.45);
  x.closePath();
  x.fill();
  if (snow) {
    x.fillStyle = 'rgb(250,250,255)';
    x.beginPath();
    x.moveTo(-R * 0.27, -R * 0.17);
    x.lineTo(-R * 0.15, -R * 0.4);
    x.lineTo(-R * 0.04, -R * 0.2);
    x.fill();
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) range(x, R, 'rgb(90,180,90)', false);
  else if (kind === 1) {
    x.fillStyle = 'rgb(120,180,240)';
    x.fillRect(-R * 0.6, -R * 0.5, R * 1.2, R * 0.6);
    disc(x, R * 0.3, -R * 0.25, R * 0.12, 'rgb(255,210,90)');
    range(x, R, 'rgb(130,110,150)', true);
  } else {
    range(x, R * 0.9, 'rgb(130,120,150)', true);
    x.fillStyle = 'rgb(110,180,100)';
    x.beginPath();
    x.ellipse(-R * 0.3, R * 0.45, R * 0.3, R * 0.15, 0, Math.PI, 0);
    x.fill();
    x.beginPath();
    x.ellipse(R * 0.25, R * 0.45, R * 0.35, R * 0.18, 0, Math.PI, 0);
    x.fill();
  }
}

const LABELS = ['Vermont', 'Montana', 'Piedmont'];

export const mont: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,12,22)';
  x.fillRect(0, 0, W, H);
  const rise = smooth((tt - 0.6) / 1.4);
  const sun = smooth((tt - 1.6) / 1.2);
  if (sun > 0.01) {
    glow(x, W * 0.7, H * 0.55, H * 0.6, '255,170,90', 0.45 * sun);
    disc(x, W * 0.7, lerp(H * 0.9, H * 0.48, sun), H * 0.1, 'rgb(255,200,110)');
  }
  const base = H * 0.98;
  const top = lerp(H * 0.85, H * 0.36, rise);
  const px = W * 0.45;
  x.fillStyle = 'rgb(90,90,120)';
  x.beginPath();
  x.moveTo(W * 0.05, base);
  x.lineTo(px, top);
  x.lineTo(W * 0.85, base);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgb(70,70,100)';
  x.beginPath();
  x.moveTo(W * 0.55, base);
  x.lineTo(W * 0.78, lerp(H * 0.9, H * 0.55, rise));
  x.lineTo(W * 1.02, base);
  x.closePath();
  x.fill();
  const sh = (base - top) * 0.25;
  x.fillStyle = 'rgb(245,248,255)';
  x.beginPath();
  x.moveTo(px - sh * 0.9, top + sh);
  x.lineTo(px, top);
  x.lineTo(px + sh * 0.9, top + sh);
  x.lineTo(px + sh * 0.3, top + sh * 0.75);
  x.lineTo(px - sh * 0.2, top + sh * 0.95);
  x.closePath();
  x.fill();
  // mist band, thinning out
  const mist = 1 - smooth((tt - 0.4) / 1.4);
  if (mist > 0.01) {
    x.fillStyle = 'rgba(180,190,210,' + (0.6 * mist).toFixed(3) + ')';
    x.fillRect(0, H * 0.55, W, H * 0.45);
  }
  // snowflakes swirl off the top: separate dots
  for (let i = 0; i < 18; i++) {
    const st = 1.8 + rnd(i, 1) * 2.0;
    const u = (tt - st) / 1.2;
    if (u < 0 || u > 1) continue;
    disc(x, px + u * W * (0.12 + rnd(i, 2) * 0.2) + Math.sin(u * 7 + i) * 5, top + (rnd(i, 3) - 0.4) * H * 0.15 - Math.sin(u * Math.PI) * H * 0.08, dot(S), 'rgba(245,250,255,' + (1 - u).toFixed(3) + ')');
  }
  const fk = easeBack((tt - 3.2) / 0.4);
  if (fk > 0.01) {
    x.strokeStyle = 'rgb(220,220,230)';
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(px, top);
    x.lineTo(px, top - H * 0.12 * Math.min(1, fk));
    x.stroke();
    x.fillStyle = 'rgb(240,80,90)';
    x.beginPath();
    x.moveTo(px, top - H * 0.12 * Math.min(1, fk));
    x.lineTo(px + H * 0.08 * Math.min(1.1, fk), top - H * 0.095);
    x.lineTo(px, top - H * 0.07);
    x.fill();
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
