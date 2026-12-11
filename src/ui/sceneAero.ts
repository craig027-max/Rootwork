/* Aero (air) — a ~7s story scene: a kite lies flat on the grass beside a kid; a breeze picks up, carrying separate specks of seed fluff across, and the kite lifts, wobbles and soars on its string while the kid runs; then three pictograms (Aerial, Aerodynamic, Aerobics) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
  x.arc(px, foot - s * 0.84, s * 0.08, 0.3 - smile * 0.2, Math.PI - 0.3 + smile * 0.2);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(190,200,220)';
    x.lineWidth = Math.max(1.6, R * 0.08);
    x.beginPath();
    x.moveTo(-R * 0.3, R * 0.48);
    x.lineTo(0, -R * 0.3);
    x.lineTo(R * 0.3, R * 0.48);
    x.moveTo(-R * 0.15, R * 0.1);
    x.lineTo(R * 0.15, R * 0.1);
    x.stroke();
    disc(x, 0, -R * 0.34, R * 0.08, 'rgb(240,100,100)');
    x.beginPath();
    x.arc(0, -R * 0.34, R * 0.22, -2.4, -0.7);
    x.stroke();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(120,190,250)';
    x.beginPath();
    x.ellipse(R * 0.1, 0, R * 0.36, R * 0.18, 0, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = 'rgb(200,220,240)';
    for (let k = 0; k < 3; k++) x.fillRect(-R * 0.52, -R * 0.14 + k * R * 0.13, R * 0.22, R * 0.05);
  } else {
    disc(x, 0, -R * 0.32, R * 0.12, 'rgb(250,200,150)');
    x.strokeStyle = 'rgb(250,160,90)';
    x.lineWidth = Math.max(2, R * 0.1);
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-R * 0.35, -R * 0.4);
    x.lineTo(0, -R * 0.1);
    x.lineTo(R * 0.35, -R * 0.4);
    x.moveTo(0, -R * 0.18);
    x.lineTo(0, R * 0.12);
    x.lineTo(-R * 0.3, R * 0.45);
    x.moveTo(0, R * 0.12);
    x.lineTo(R * 0.3, R * 0.45);
    x.stroke();
  }
}

const LABELS = ['Aerial', 'Aerodynamic', 'Aerobics'];

export const aero: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,22,36)';
  x.fillRect(0, 0, W, H);

  const ground = H * 0.9;
  x.fillStyle = 'rgb(60,120,70)';
  x.fillRect(0, ground, W, H - ground);
  const lift = smooth((tt - 1.4) / 1.6);
  const run = smooth((tt - 1.2) / 2.0);
  const kx = lerp(W * 0.14, W * 0.3, run);
  const bob = still ? 0 : Math.sin(tt * 3) * H * 0.02 * lift;
  const kiteX = lerp(W * 0.22, W * 0.7, lift);
  const kiteY = lerp(ground - H * 0.03, H * 0.5, lift) + bob;
  // the string
  x.strokeStyle = 'rgba(240,240,250,0.8)';
  x.lineWidth = 1.2;
  x.beginPath();
  x.moveTo(kx + H * 0.08, ground - H * 0.28);
  x.quadraticCurveTo(lerp(kx, kiteX, 0.6), lerp(ground, kiteY, 0.3), kiteX, kiteY + H * 0.07);
  x.stroke();
  // the kite: flat on the grass, then up
  x.save();
  x.translate(kiteX, kiteY);
  x.rotate(lerp(1.4, 0.2, lift) + (still ? 0 : Math.sin(tt * 4) * 0.08 * lift));
  x.fillStyle = 'rgb(240,90,100)';
  x.beginPath();
  x.moveTo(0, -H * 0.1);
  x.lineTo(H * 0.07, 0);
  x.lineTo(0, H * 0.07);
  x.lineTo(-H * 0.07, 0);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgb(250,210,90)';
  x.beginPath();
  x.moveTo(0, -H * 0.1);
  x.lineTo(H * 0.07, 0);
  x.lineTo(0, 0);
  x.closePath();
  x.fill();
  x.restore();
  kid(x, kx, ground, H * 0.44, 'rgb(120,170,240)', lift);
  // breeze: separate specks of fluff drifting across
  for (let i = 0; i < 60; i++) {
    const st = 0.6 + rnd(i, 1) * 3.6;
    const u = (tt - st) / 1.4;
    if (u < 0 || u > 1) continue;
    disc(x, lerp(-W * 0.02, W * 1.02, u), H * (0.4 + rnd(i, 2) * 0.45) + Math.sin(u * 6 + i) * H * 0.03, dot(S), 'rgba(235,240,250,' + (0.85 - u * 0.4).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
