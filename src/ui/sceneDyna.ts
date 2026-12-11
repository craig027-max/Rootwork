/* Dyna (power) — a ~7s story scene: a kid hops on a stationary bike wired to a dark light bulb; they pedal faster and faster, sparks fly off the little generator as separate dots, and the bulb glows dim, then bright, lighting the room; then three pictograms (Dynamic, Dynamite, Dynamo) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.fillStyle = 'rgb(250,200,70)';
    x.beginPath();
    x.moveTo(R * 0.15, -R * 0.5);
    x.lineTo(-R * 0.25, R * 0.05);
    x.lineTo(R * 0.0, R * 0.05);
    x.lineTo(-R * 0.15, R * 0.5);
    x.lineTo(R * 0.3, -R * 0.08);
    x.lineTo(R * 0.05, -R * 0.08);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(130,200,250)';
    for (let k = 0; k < 3; k++) x.fillRect(-R * 0.52, -R * 0.2 + k * R * 0.16, R * 0.2, R * 0.05);
  } else if (kind === 1) {
    x.fillStyle = 'rgb(220,70,70)';
    x.fillRect(-R * 0.14, -R * 0.2, R * 0.28, R * 0.62);
    x.strokeStyle = 'rgb(200,200,210)';
    x.lineWidth = Math.max(1.4, R * 0.06);
    x.beginPath();
    x.moveTo(0, -R * 0.2);
    x.quadraticCurveTo(R * 0.1, -R * 0.35, R * 0.2, -R * 0.38);
    x.stroke();
    disc(x, R * 0.24, -R * 0.42, R * 0.1, 'rgb(250,210,80)');
  } else {
    disc(x, 0, 0, R * 0.42, 'rgb(170,180,200)');
    disc(x, 0, 0, R * 0.3, 'rgb(60,70,90)');
    x.fillStyle = 'rgb(250,210,80)';
    x.beginPath();
    x.moveTo(R * 0.06, -R * 0.24);
    x.lineTo(-R * 0.12, R * 0.04);
    x.lineTo(R * 0.0, R * 0.04);
    x.lineTo(-R * 0.06, R * 0.24);
    x.lineTo(R * 0.12, -R * 0.04);
    x.lineTo(R * 0.0, -R * 0.04);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Dynamic', 'Dynamite', 'Dynamo'];

export const dyna: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(12,12,20)';
  x.fillRect(0, 0, W, H);

  const pedal = smooth((tt - 0.6) / 2.4);
  const glow = smooth((tt - 1.2) / 2.0);
  // room light from the bulb
  x.fillStyle = 'rgba(250,220,130,' + (0.18 * glow).toFixed(3) + ')';
  x.fillRect(0, H * 0.35, W, H * 0.65);
  const floor = H * 0.94;
  x.fillStyle = 'rgb(60,55,65)';
  x.fillRect(0, floor, W, H - floor);
  // bike frame
  const bx = W * 0.32;
  const wheelR = H * 0.11;
  const spin = still ? 0 : tt * (2 + 14 * pedal);
  x.strokeStyle = 'rgb(170,180,200)';
  x.lineWidth = Math.max(2, H * 0.025);
  x.beginPath();
  x.arc(bx + W * 0.06, floor - wheelR, wheelR, 0, Math.PI * 2);
  x.moveTo(bx + W * 0.06, floor - wheelR);
  x.lineTo(bx + W * 0.06 + Math.cos(spin) * wheelR, floor - wheelR + Math.sin(spin) * wheelR);
  x.moveTo(bx - W * 0.06, floor);
  x.lineTo(bx, floor - H * 0.2);
  x.lineTo(bx + W * 0.06, floor - wheelR);
  x.stroke();
  // the kid on the saddle, legs pumping
  const bob = still ? 0 : Math.sin(spin) * H * 0.01;
  kid(x, bx - W * 0.01, floor - H * 0.16 + bob, H * 0.42, 'rgb(240,140,90)', glow);
  // generator box and wire to the bulb
  const gx = W * 0.5;
  x.fillStyle = 'rgb(90,100,130)';
  x.fillRect(gx - W * 0.03, floor - H * 0.12, W * 0.06, H * 0.12);
  x.strokeStyle = 'rgb(200,120,60)';
  x.lineWidth = 1.6;
  x.beginPath();
  x.moveTo(gx, floor - H * 0.12);
  x.quadraticCurveTo(W * 0.62, H * 0.5, W * 0.72, H * 0.5);
  x.stroke();
  const lx = W * 0.75;
  const ly = H * 0.52;
  if (glow > 0) disc(x, lx, ly, H * 0.16 * glow, 'rgba(250,230,140,' + (0.3 * glow).toFixed(3) + ')');
  disc(x, lx, ly, H * 0.07, 'rgb(' + Math.round(lerp(70, 255, glow)) + ',' + Math.round(lerp(70, 240, glow)) + ',' + Math.round(lerp(80, 160, glow)) + ')');
  x.fillStyle = 'rgb(160,165,180)';
  x.fillRect(lx - H * 0.035, ly + H * 0.06, H * 0.07, H * 0.05);
  // sparks: separate dots flying off the generator while pedalling
  for (let i = 0; i < 90; i++) {
    const st = 0.8 + rnd(i, 1) * 2.6;
    const u = (tt - st) / 0.7;
    if (u < 0 || u > 1) continue;
    const a = -Math.PI / 2 + (rnd(i, 2) - 0.5) * 2.4;
    const rr = H * (0.04 + 0.16 * u);
    disc(x, gx + Math.cos(a) * rr, floor - H * 0.12 + Math.sin(a) * rr, dot(S), 'rgba(255,220,110,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
