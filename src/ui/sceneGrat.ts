/* Grat (thanks) — a ~7s story scene: rain pelts a little kid with no cover; a friend runs up and holds an umbrella over them, the rain bounces off, and the kid answers with a bow and a floating heart amid separate sparkles; then three pictograms (Grateful, Gratitude, Congratulate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function kid(x: CanvasRenderingContext2D, px: number, foot: number, s: number, col: string, smile: number): void {
  disc(x, px, foot - s * 0.85, s * 0.17, 'rgb(250,200,150)');
  x.fillStyle = col;
  x.fillRect(px - s * 0.15, foot - s * 0.66, s * 0.3, s * 0.42);
  x.fillStyle = 'rgb(60,60,90)';
  x.fillRect(px - s * 0.13, foot - s * 0.26, s * 0.1, s * 0.26);
  x.fillRect(px + s * 0.03, foot - s * 0.26, s * 0.1, s * 0.26);
  x.strokeStyle = 'rgb(80,50,40)';
  x.lineWidth = 1.4;
  x.beginPath();
  if (smile >= 0) x.arc(px, foot - s * 0.84, s * 0.08, 0.3 - smile * 0.2, Math.PI - 0.3 + smile * 0.2);
  else x.arc(px, foot - s * 0.74, s * 0.07, Math.PI + 0.4, -0.4);
  x.stroke();
}
function heart(x: CanvasRenderingContext2D, px: number, py: number, s: number, col: string): void {
  x.fillStyle = col;
  x.beginPath();
  x.moveTo(px, py + s * 0.35);
  x.bezierCurveTo(px - s * 0.6, py - s * 0.05, px - s * 0.3, py - s * 0.55, px, py - s * 0.2);
  x.bezierCurveTo(px + s * 0.3, py - s * 0.55, px + s * 0.6, py - s * 0.05, px, py + s * 0.35);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(250,200,150)';
    x.beginPath();
    x.ellipse(0, R * 0.3, R * 0.55, R * 0.25, 0, 0, Math.PI);
    x.fill();
    heart(x, 0, 0, R * 0.8, 'rgb(240,90,120)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(250,220,140)';
    x.beginPath();
    x.moveTo(-R * 0.55, -R * 0.35);
    x.lineTo(R * 0.35, -R * 0.35);
    x.lineTo(R * 0.6, 0);
    x.lineTo(R * 0.35, R * 0.35);
    x.lineTo(-R * 0.55, R * 0.35);
    x.closePath();
    x.fill();
    heart(x, -R * 0.1, 0, R * 0.45, 'rgb(240,90,120)');
  } else {
    x.fillStyle = 'rgb(240,140,220)';
    x.beginPath();
    x.moveTo(-R * 0.55, R * 0.55);
    x.lineTo(-R * 0.15, -R * 0.2);
    x.lineTo(R * 0.2, R * 0.15);
    x.closePath();
    x.fill();
    disc(x, R * 0.25, -R * 0.35, R * 0.09, 'rgb(250,210,90)');
    disc(x, R * 0.45, -R * 0.05, R * 0.08, 'rgb(120,200,250)');
    disc(x, 0, -R * 0.55, R * 0.08, 'rgb(140,230,150)');
  }
}

const LABELS = ['Grateful', 'Gratitude', 'Congratulate'];

export const grat: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,16,28)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  const s = H * 0.44;
  const kx = W * 0.72;
  const fx = lerp(W * 0.08, W * 0.62, smooth((tt - 0.8) / 1.2));
  const cover = smooth((tt - 1.8) / 0.3);
  const happy = smooth((tt - 2.4) / 0.4);
  kid(x, kx, floor, s, 'rgb(120,200,140)', happy > 0.5 ? 1 : -1);
  kid(x, fx, floor, s, 'rgb(240,140,90)', 0.6);
  // the umbrella
  const ux = lerp(fx + s * 0.1, kx - s * 0.05, cover);
  const uy = floor - s * 1.12;
  x.strokeStyle = 'rgb(200,200,210)';
  x.lineWidth = Math.max(1.6, H * 0.018);
  x.beginPath();
  x.moveTo(ux, uy);
  x.lineTo(fx + s * 0.18, floor - s * 0.55);
  x.stroke();
  x.fillStyle = 'rgb(240,90,110)';
  x.beginPath();
  x.arc(ux, uy, s * 0.36, Math.PI, 0);
  x.fill();
  // rain: separate drops, which stop short where the umbrella covers
  for (let i = 0; i < 50; i++) {
    const rx = W * (0.3 + rnd(i, 1) * 0.68);
    const ph = (tt * 0.9 + rnd(i, 2)) % 1;
    let ry = H * 0.38 + ph * H * 0.6;
    const under = Math.abs(rx - ux) < s * 0.36 && cover > 0.5;
    if (under && ry > uy - s * 0.05) ry = uy - s * 0.05 - rnd(i, 3) * H * 0.04;
    const fade = 1 - smooth((tt - 3.6) / 0.6);
    if (fade <= 0) break;
    disc(x, rx, ry, dot(S), 'rgba(140,190,250,' + (0.85 * fade).toFixed(3) + ')');
  }
  // the thank-you: a heart floats up from the kid
  const hp = smooth((tt - 2.6) / 0.9);
  if (hp > 0.01) heart(x, kx + s * 0.35, lerp(floor - s * 0.7, floor - s * 1.05, hp), H * 0.14, 'rgba(240,90,120,' + Math.min(1, hp * 2).toFixed(3) + ')');

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
