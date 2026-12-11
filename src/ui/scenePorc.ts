/* Porc (pig) — a ~7s story scene: a brown puddle glistens in the dark, then a round pink animal
   trots in, flops into it and sends separate splats of mud flying, and comes up grinning; then
   three pictograms (porcine, porcupine, porcelain) snap together. No words unless opts.reveal;
   reduced motion is one calm frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function beast(x: CanvasRenderingContext2D, px: number, py: number, s: number, c: string, step: number, headDx: number, headDy: number, headR: number): void {
  x.fillStyle = c;
  for (const [lx, ph] of [[-0.3, 0], [-0.15, Math.PI], [0.18, Math.PI], [0.32, 0]] as const) {
    const sw = Math.sin(step + ph) * s * 0.08;
    x.fillRect(px + lx * s + sw - s * 0.045, py - s * 0.28, s * 0.09, s * 0.28);
  }
  x.beginPath();
  x.ellipse(px, py - s * 0.38, s * 0.42, s * 0.18, 0, 0, TAU);
  x.fill();
  disc(x, px + headDx * s, py + headDy * s, headR * s, c);
}

function snout(x: CanvasRenderingContext2D, px: number, py: number, r: number): void {
  disc(x, px, py, r, 'rgb(250,150,170)');
  disc(x, px + r * 0.65, py + r * 0.15, r * 0.38, 'rgb(240,120,150)');
  disc(x, px + r * 0.58, py + r * 0.13, r * 0.08, 'rgb(150,60,80)');
  disc(x, px + r * 0.78, py + r * 0.13, r * 0.08, 'rgb(150,60,80)');
  disc(x, px + r * 0.25, py - r * 0.3, r * 0.1, 'rgb(30,20,30)');
  x.fillStyle = 'rgb(240,120,150)';
  x.beginPath();
  x.moveTo(px - r * 0.2, py - r * 0.75);
  x.lineTo(px - r * 0.55, py - r * 1.2);
  x.lineTo(px - r * 0.65, py - r * 0.5);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, 0, 0, R * 0.5, 'rgb(250,150,170)');
    disc(x, 0, R * 0.12, R * 0.22, 'rgb(240,120,150)');
    disc(x, -R * 0.08, R * 0.12, R * 0.05, 'rgb(150,60,80)');
    disc(x, R * 0.08, R * 0.12, R * 0.05, 'rgb(150,60,80)');
    disc(x, -R * 0.2, -R * 0.15, R * 0.06, 'rgb(30,20,30)');
    disc(x, R * 0.2, -R * 0.15, R * 0.06, 'rgb(30,20,30)');
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(160,120,90)';
    x.lineWidth = R * 0.06;
    x.beginPath();
    for (let k = 0; k <= 10; k++) {
      const a = Math.PI + (k / 10) * Math.PI;
      x.moveTo(Math.cos(a) * R * 0.35, R * 0.25 + Math.sin(a) * R * 0.35);
      x.lineTo(Math.cos(a) * R * 0.62, R * 0.25 + Math.sin(a) * R * 0.62);
    }
    x.stroke();
    x.fillStyle = 'rgb(120,90,70)';
    x.beginPath();
    x.arc(0, R * 0.25, R * 0.38, Math.PI, 0);
    x.fill();
    disc(x, R * 0.38, R * 0.18, R * 0.12, 'rgb(200,160,130)');
  } else {
    x.fillStyle = 'rgb(240,245,255)';
    x.beginPath();
    x.moveTo(-R * 0.4, -R * 0.25);
    x.lineTo(R * 0.3, -R * 0.25);
    x.quadraticCurveTo(R * 0.3, R * 0.35, -R * 0.05, R * 0.35);
    x.quadraticCurveTo(-R * 0.4, R * 0.35, -R * 0.4, -R * 0.25);
    x.fill();
    x.strokeStyle = 'rgb(240,245,255)';
    x.lineWidth = R * 0.08;
    x.beginPath();
    x.arc(R * 0.35, R * 0.02, R * 0.15, -1.4, 1.4);
    x.stroke();
    x.fillStyle = 'rgb(90,140,230)';
    x.fillRect(-R * 0.36, -R * 0.08, R * 0.62, R * 0.07);
  }
}

const LABELS = ['Porcine', 'Porcupine', 'Porcelain'];

export const porc: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,14,10)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.92;
  const px = W * 0.55;
  x.fillStyle = 'rgb(100,70,40)';
  x.beginPath();
  x.ellipse(px, gy, W * 0.2, H * 0.07, 0, 0, TAU);
  x.fill();
  if (tt < 1.0) glow(x, px - W * 0.05, gy - H * 0.02, H * 0.08, '255,240,200', 0.5);
  const walk = smooth((tt - 0.6) / 1.4);
  const flop = smooth((tt - 2.0) / 0.3);
  const s = H * 0.6;
  const bx = lerp(-W * 0.1, px, walk);
  const by = gy - lerp(Math.abs(Math.sin(tt * 10)) * H * 0.03 * (1 - walk), -H * 0.04, flop);
  if (tt > 0.6) {
    beast(x, bx, by, s, 'rgb(250,150,170)', tt * 10 * (1 - flop), 0, 0, 0);
    snout(x, bx + s * 0.42, by - s * 0.45, s * 0.2);
    x.strokeStyle = 'rgb(250,150,170)';
    x.lineWidth = Math.max(2, s * 0.03);
    x.beginPath();
    x.arc(bx - s * 0.46, by - s * 0.42, s * 0.05, 0, TAU * 0.8);
    x.stroke();
  }
  // mud splats: separate blobs flying out from the flop
  const u = (tt - 2.2) / 1.1;
  if (u > 0 && u < 1) {
    for (let i = 0; i < 16; i++) {
      const a = -Math.PI * (0.05 + (i / 15) * 0.9) + (rnd(i, 1) - 0.5) * 0.15;
      const r = H * (0.15 + u * (0.3 + rnd(i, 2) * 0.2));
      disc(x, px + Math.cos(a) * r * 1.6, gy - H * 0.05 + Math.sin(a) * r + u * u * H * 0.3, dot(S), 'rgba(120,80,45,' + (1 - u * 0.7).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
