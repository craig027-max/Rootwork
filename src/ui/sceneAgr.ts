/* Agr (field) — a ~7s story scene: separate seeds rain down onto dark ploughed rows, sprouts
   pop up, the sun rises and the sprouts grow into a swaying golden crop with glinting grains;
   then three pictograms (Agriculture, Agrarian, Agronomy) snap together. No words unless
   opts.reveal; reduced motion is one calm frame. */

import { disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale, twinkle } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function stalk(x: CanvasRenderingContext2D, px: number, base: number, h: number, sway: number, ripe: number): void {
  const tx = px + sway;
  x.strokeStyle = ripe > 0.5 ? 'rgb(200,170,70)' : 'rgb(90,180,80)';
  x.lineWidth = Math.max(2, h * 0.06);
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(px, base);
  x.quadraticCurveTo(px, base - h * 0.6, tx, base - h);
  x.stroke();
  if (ripe > 0.01) {
    x.fillStyle = 'rgb(240,200,80)';
    for (let k = 0; k < 3; k++) {
      const ky = base - h * (0.82 + k * 0.08);
      const kx = lerp(px, tx, 0.82 + k * 0.08);
      x.beginPath();
      x.ellipse(kx - h * 0.05, ky, h * 0.05 * ripe, h * 0.025 * ripe, -0.6, 0, Math.PI * 2);
      x.fill();
      x.beginPath();
      x.ellipse(kx + h * 0.05, ky, h * 0.05 * ripe, h * 0.025 * ripe, 0.6, 0, Math.PI * 2);
      x.fill();
    }
  } else {
    x.fillStyle = 'rgb(90,200,90)';
    x.beginPath();
    x.ellipse(tx - h * 0.08, base - h * 0.9, h * 0.1, h * 0.04, -0.5, 0, Math.PI * 2);
    x.fill();
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) stalk(x, 0, R * 0.6, R * 1.25, 0, 1);
  else if (kind === 1) {
    // barn
    x.fillStyle = 'rgb(210,70,60)';
    x.beginPath();
    x.moveTo(-R * 0.55, R * 0.5);
    x.lineTo(-R * 0.55, -R * 0.1);
    x.lineTo(0, -R * 0.55);
    x.lineTo(R * 0.55, -R * 0.1);
    x.lineTo(R * 0.55, R * 0.5);
    x.closePath();
    x.fill();
    x.strokeStyle = 'rgb(250,245,235)';
    x.lineWidth = Math.max(1.2, R * 0.08);
    x.strokeRect(-R * 0.2, R * 0.05, R * 0.4, R * 0.45);
    x.beginPath();
    x.moveTo(-R * 0.2, R * 0.05);
    x.lineTo(R * 0.2, R * 0.5);
    x.moveTo(R * 0.2, R * 0.05);
    x.lineTo(-R * 0.2, R * 0.5);
    x.stroke();
  } else {
    // a sprout and its roots in a slice of soil
    x.fillStyle = 'rgb(140,95,60)';
    x.fillRect(-R * 0.6, 0, R * 1.2, R * 0.55);
    x.strokeStyle = 'rgb(240,220,190)';
    x.lineWidth = Math.max(1, R * 0.06);
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(-R * 0.2, R * 0.4);
    x.moveTo(0, 0);
    x.lineTo(R * 0.15, R * 0.42);
    x.stroke();
    x.strokeStyle = 'rgb(90,190,90)';
    x.lineWidth = Math.max(1.4, R * 0.1);
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(0, -R * 0.35);
    x.stroke();
    x.fillStyle = 'rgb(90,200,90)';
    x.beginPath();
    x.ellipse(-R * 0.2, -R * 0.42, R * 0.2, R * 0.1, -0.4, 0, Math.PI * 2);
    x.fill();
    x.beginPath();
    x.ellipse(R * 0.2, -R * 0.42, R * 0.2, R * 0.1, 0.4, 0, Math.PI * 2);
    x.fill();
  }
}

const LABELS = ['Agriculture', 'Agrarian', 'Agronomy'];
const N = 11;

export const agr: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,10,22)';
  x.fillRect(0, 0, W, H);
  const ground = H * 0.78;
  const sun = smooth((tt - 1.4) / 1.4);
  if (sun > 0.01) {
    glow(x, W * 0.88, ground, H * 0.8, '255,190,100', 0.45 * sun);
    disc(x, W * 0.88, lerp(ground + H * 0.1, H * 0.42, sun), H * 0.1, 'rgb(255,205,110)');
  }
  // ploughed rows
  x.fillStyle = 'rgb(90,60,40)';
  x.fillRect(0, ground, W, H - ground);
  x.strokeStyle = 'rgb(60,40,28)';
  x.lineWidth = Math.max(1.5, 1.5 * S);
  for (let r = 0; r < 2; r++) {
    const y = ground + (H - ground) * (0.35 + r * 0.35);
    x.beginPath();
    x.moveTo(0, y);
    x.lineTo(W, y);
    x.stroke();
  }
  // seeds rain down: separate dots
  for (let i = 0; i < 26; i++) {
    const st = 0.3 + rnd(i, 1) * 1.1;
    const u = (tt - st) / 0.6;
    if (u < 0 || u > 1.15) continue;
    const sx = W * (0.04 + rnd(i, 2) * 0.78);
    const sy = Math.min(ground + 2, lerp(-4, ground + 2, u * u));
    disc(x, sx, sy, dot(S), 'rgb(230,200,140)');
  }
  // sprouts grow into a ripe, swaying crop
  const grow = smooth((tt - 1.6) / 1.6);
  const ripe = smooth((tt - 3.0) / 0.8);
  for (let i = 0; i < N; i++) {
    const pop = smooth((tt - 1.5 - rnd(i, 4) * 0.3) / 0.4);
    if (pop <= 0.01) continue;
    const px = W * (0.04 + (i / (N - 1)) * 0.76);
    const h = H * (0.1 + 0.3 * grow) * pop * (0.85 + rnd(i, 5) * 0.2);
    stalk(x, px, ground, h, Math.sin(tt * 2.2 + i * 0.6) * H * 0.03 * grow, ripe);
  }
  // glinting grains
  if (ripe > 0.5) {
    for (let i = 0; i < 6; i++) {
      const a = twinkle(tt * 4 + i * 1.7, 6);
      if (a < 0.05) continue;
      disc(x, W * (0.06 + rnd(i, 8) * 0.72), ground - H * (0.3 + rnd(i, 9) * 0.08), dot(S), 'rgba(255,250,210,' + a.toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
