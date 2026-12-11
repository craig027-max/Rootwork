/* Ambul (walk) — a ~7s story scene: footprints appear one by one in the dark, then a person and
   a little dog stroll along the park path under a lamp while separate leaves drift down around them;
   then three pictograms (Ambulance, Ambulatory, Perambulate) snap together. No words unless
   opts.reveal; reduced motion is one calm frame. */

import { disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function print(x: CanvasRenderingContext2D, px: number, py: number, s: number, col: string): void {
  x.fillStyle = col;
  x.beginPath();
  x.ellipse(px, py, s * 0.35, s * 0.55, 0, 0, Math.PI * 2);
  x.fill();
  for (let k = 0; k < 3; k++) disc(x, px - s * 0.25 + k * s * 0.25, py - s * 0.75, s * 0.12, col);
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    // a rescue van with a beacon
    x.fillStyle = 'rgb(245,245,250)';
    x.fillRect(-R * 0.6, -R * 0.25, R * 1.0, R * 0.55);
    x.fillRect(R * 0.4, -R * 0.05, R * 0.25, R * 0.35);
    x.fillStyle = 'rgb(240,90,80)';
    x.fillRect(-R * 0.6, R * 0.02, R * 1.25, R * 0.1);
    x.fillStyle = 'rgb(90,160,250)';
    x.fillRect(-R * 0.15, -R * 0.42, R * 0.2, R * 0.17);
    disc(x, -R * 0.35, R * 0.35, R * 0.13, 'rgb(40,40,50)');
    disc(x, R * 0.35, R * 0.35, R * 0.13, 'rgb(40,40,50)');
  } else if (kind === 1) {
    print(x, -R * 0.22, R * 0.25, R * 0.5, 'rgb(200,170,240)');
    print(x, R * 0.22, -R * 0.05, R * 0.5, 'rgb(200,170,240)');
  } else {
    // a pram
    x.fillStyle = 'rgb(120,190,240)';
    x.beginPath();
    x.arc(0, -R * 0.05, R * 0.45, 0, Math.PI);
    x.fill();
    x.beginPath();
    x.moveTo(0, -R * 0.05);
    x.arc(0, -R * 0.05, R * 0.45, Math.PI, Math.PI * 1.5);
    x.fill();
    disc(x, -R * 0.3, R * 0.5, R * 0.12, 'rgb(240,240,250)');
    disc(x, R * 0.3, R * 0.5, R * 0.12, 'rgb(240,240,250)');
    x.strokeStyle = 'rgb(240,240,250)';
    x.lineWidth = Math.max(1.4, R * 0.08);
    x.beginPath();
    x.moveTo(R * 0.45, -R * 0.05);
    x.lineTo(R * 0.65, -R * 0.35);
    x.stroke();
  }
}

const LABELS = ['Ambulance', 'Ambulatory', 'Perambulate'];

export const ambul: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,12,24)';
  x.fillRect(0, 0, W, H);

  const path = H * 0.86;
  const lamp = smooth((tt - 1.4) / 0.6);
  // the lamp post
  x.fillStyle = 'rgb(70,70,90)';
  x.fillRect(W * 0.78, path - H * 0.55, H * 0.03, H * 0.55);
  if (lamp > 0.01) {
    glow(x, W * 0.78, path - H * 0.55, H * 0.6, '255,210,120', 0.5 * lamp);
    disc(x, W * 0.785, path - H * 0.56, H * 0.05, 'rgb(255,220,130)');
  }
  x.fillStyle = 'rgb(60,70,60)';
  x.fillRect(0, path, W, H - path);
  // footprints in the dark, one by one
  for (let k = 0; k < 6; k++) {
    const a = smooth((tt - 0.3 - k * 0.18) / 0.2) * (1 - smooth((tt - 1.8) / 0.6));
    if (a <= 0.01) continue;
    print(x, W * (0.1 + k * 0.08), path - H * 0.12 - (k % 2) * H * 0.08, H * 0.07, 'rgba(200,170,240,' + a.toFixed(3) + ')');
  }
  // a person and a dog stroll along
  const walk = smooth((tt - 1.4) / 3.0);
  const px = lerp(-W * 0.05, W * 0.55, walk);
  const ph = walk < 1 ? tt * 7 : 0;
  const s = H * 0.36;
  if (tt > 1.4) {
    const bob = Math.abs(Math.sin(ph)) * s * 0.03;
    disc(x, px, path - s * 0.92 - bob, s * 0.12, 'rgb(255,210,170)');
    x.fillStyle = 'rgb(80,150,230)';
    x.fillRect(px - s * 0.11, path - s * 0.78 - bob, s * 0.22, s * 0.35);
    x.strokeStyle = 'rgb(60,60,90)';
    x.lineWidth = Math.max(2.5, s * 0.07);
    x.lineCap = 'round';
    const a = Math.sin(ph) * s * 0.14;
    x.beginPath();
    x.moveTo(px, path - s * 0.45);
    x.lineTo(px + a, path);
    x.moveTo(px, path - s * 0.45);
    x.lineTo(px - a, path);
    x.stroke();
    // the leash and the dog
    const dx = px + s * 0.45;
    x.strokeStyle = 'rgb(240,90,80)';
    x.lineWidth = 1.5;
    x.beginPath();
    x.moveTo(px + s * 0.1, path - s * 0.55);
    x.lineTo(dx, path - s * 0.25);
    x.stroke();
    x.fillStyle = 'rgb(210,160,100)';
    x.beginPath();
    x.ellipse(dx + s * 0.08, path - s * 0.16, s * 0.14, s * 0.07, 0, 0, Math.PI * 2);
    x.fill();
    disc(x, dx + s * 0.24, path - s * 0.24, s * 0.07, 'rgb(210,160,100)');
    x.strokeStyle = 'rgb(150,110,70)';
    x.beginPath();
    x.moveTo(dx, path - s * 0.1);
    x.lineTo(dx + Math.sin(ph * 1.5) * s * 0.05, path);
    x.moveTo(dx + s * 0.16, path - s * 0.1);
    x.lineTo(dx + s * 0.16 - Math.sin(ph * 1.5) * s * 0.05, path);
    x.stroke();
  }
  // leaves drift down: separate dots
  for (let i = 0; i < 28; i++) {
    const st = 1.6 + rnd(i, 1) * 2.4;
    const u = (tt - st) / 1.6;
    if (u < 0 || u > 1) continue;
    const lx = W * (0.05 + rnd(i, 2) * 0.9) + Math.sin(u * 6 + i) * W * 0.02;
    const col = rnd(i, 3) < 0.5 ? '240,150,60' : '230,90,60';
    disc(x, lx, lerp(H * 0.3, path, u), dot(S), 'rgba(' + col + ',' + (1 - u * 0.4).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
