/* Clar (clear) — a ~7s story scene: a window is fogged over grey; a cloth wipes across it in big strokes, fog specks scatter off, and a bright sunny hillside shows through; then three pictograms (Clarify, Declare, Clarity) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function megaphone(x: CanvasRenderingContext2D, R: number, col: string): void {
  x.fillStyle = col;
  x.beginPath();
  x.moveTo(-R * 0.5, -R * 0.15);
  x.lineTo(R * 0.4, -R * 0.5);
  x.lineTo(R * 0.4, R * 0.5);
  x.lineTo(-R * 0.5, R * 0.15);
  x.closePath();
  x.fill();
  x.fillRect(-R * 0.62, -R * 0.15, R * 0.14, R * 0.3);
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, 0, -R * 0.12, R * 0.38, 'rgb(250,220,100)');
    x.fillStyle = 'rgb(180,180,200)';
    x.fillRect(-R * 0.18, R * 0.25, R * 0.36, R * 0.3);
  } else if (kind === 1) {
    megaphone(x, R, 'rgb(240,130,90)');
  } else {
    x.fillStyle = 'rgb(240,245,255)';
    x.beginPath();
    x.ellipse(0, 0, R * 0.6, R * 0.32, 0, 0, Math.PI * 2);
    x.fill();
    disc(x, 0, 0, R * 0.24, 'rgb(90,160,240)');
    disc(x, 0, 0, R * 0.11, 'rgb(20,20,40)');
  }
}

const LABELS = ['Clarify', 'Declare', 'Clarity'];

export const clar: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,14,24)';
  x.fillRect(0, 0, W, H);

  const wx = W * 0.27;
  const ww = W * 0.46;
  const wy = H * 0.38;
  const wh = H * 0.56;
  // the view outside: sky, sun, green hills
  x.fillStyle = 'rgb(110,180,240)';
  x.fillRect(wx, wy, ww, wh);
  disc(x, wx + ww * 0.78, wy + wh * 0.3, wh * 0.16, 'rgb(255,220,90)');
  x.fillStyle = 'rgb(90,190,100)';
  x.beginPath();
  x.ellipse(wx + ww * 0.3, wy + wh, ww * 0.45, wh * 0.45, 0, Math.PI, 0);
  x.fill();
  x.fillStyle = 'rgb(60,160,90)';
  x.beginPath();
  x.ellipse(wx + ww * 0.8, wy + wh, ww * 0.4, wh * 0.35, 0, Math.PI, 0);
  x.fill();
  // fog covers the part not yet wiped
  const wipe = smooth((tt - 0.9) / 2.0);
  const edge = wx + ww * wipe;
  x.fillStyle = 'rgba(170,175,190,0.96)';
  x.fillRect(edge, wy, wx + ww - edge, wh);
  // the cloth
  if (wipe > 0 && wipe < 1) {
    const cy = wy + wh * (0.5 + 0.35 * Math.sin(tt * 9));
    x.fillStyle = 'rgb(240,120,120)';
    x.fillRect(edge - W * 0.03, cy - H * 0.08, W * 0.05, H * 0.16);
  }
  // frame
  x.strokeStyle = 'rgb(160,110,70)';
  x.lineWidth = Math.max(3, H * 0.04);
  x.beginPath();
  x.rect(wx, wy, ww, wh);
  x.moveTo(wx + ww / 2, wy);
  x.lineTo(wx + ww / 2, wy + wh);
  x.stroke();
  // fog specks flick off the cloth: separate dots
  for (let i = 0; i < 40; i++) {
    const st = 0.9 + rnd(i, 1) * 2.0;
    const u = (tt - st) / 0.8;
    if (u < 0 || u > 1) continue;
    const ex = wx + ww * smooth((st - 0.9) / 2.0);
    const dir = rnd(i, 4) < 0.5 ? -1 : 1;
    const gx = ex + dir * u * W * (0.05 + rnd(i, 2) * 0.12) + (dir < 0 ? -W * 0.02 : W * 0.02);
    const gy = lerp(wy + wh * rnd(i, 3), H * 0.98, u * 0.6);
    disc(x, dir < 0 && gx > wx - W * 0.02 ? wx - W * 0.03 - rnd(i, 5) * W * 0.18 : (gx < wx + ww ? wx + ww + W * 0.03 + rnd(i, 5) * W * 0.18 : gx), gy, dot(S), 'rgba(200,210,230,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
