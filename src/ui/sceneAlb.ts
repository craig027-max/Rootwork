/* Alb (white) — a ~7s story scene: a dark, bare hillside; separate snowflakes begin to
   drift down and settle until the ground is all white, the moonlight bounces off it so the
   whole scene brightens, and a white hare with pink eyes pops up out of the snow, then three
   pictograms (albino, albumen, albedo) snap together. No words unless opts.reveal. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

function hare(x: CanvasRenderingContext2D, px: number, gY: number, s: number): void {
  const w = 'rgb(250,250,255)';
  x.fillStyle = w;
  x.beginPath();
  x.ellipse(px, gY - s * 0.3, s * 0.32, s * 0.26, 0, 0, TAU);
  x.fill();
  disc(x, px + s * 0.25, gY - s * 0.6, s * 0.17, w);
  x.beginPath();
  x.ellipse(px + s * 0.2, gY - s * 0.95, s * 0.05, s * 0.24, -0.15, 0, TAU);
  x.fill();
  x.beginPath();
  x.ellipse(px + s * 0.32, gY - s * 0.93, s * 0.05, s * 0.22, 0.2, 0, TAU);
  x.fill();
  disc(x, px + s * 0.32, gY - s * 0.63, s * 0.04, 'rgb(240,90,130)');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) hare(x, -R * 0.1, R * 0.55, R * 1.0);
  else if (kind === 1) {
    // albumen: a fried egg, white around a yolk
    x.fillStyle = 'rgb(250,250,255)';
    x.beginPath();
    x.ellipse(0, 0, R * 0.6, R * 0.45, 0.2, 0, TAU);
    x.fill();
    disc(x, R * 0.05, 0, R * 0.2, 'rgb(255,200,60)');
  } else {
    // albedo: sunlight striking a white patch and bouncing back up
    x.fillStyle = 'rgb(250,250,255)';
    x.fillRect(-R * 0.6, R * 0.3, R * 1.2, R * 0.2);
    x.strokeStyle = 'rgb(255,214,90)';
    x.lineWidth = R * 0.08;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-R * 0.5, -R * 0.5);
    x.lineTo(0, R * 0.25);
    x.lineTo(R * 0.5, -R * 0.5);
    x.stroke();
  }
}

const LABELS = ['Albino', 'Albumen', 'Albedo'];

export const alb: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '170,185,205';
  const white = smooth((tt - 1.0) / 2.0);
  const bright = smooth((tt - 2.6) / 0.8);
  x.fillStyle = 'rgb(' + Math.round(lerp(10, 40, bright)) + ',' + Math.round(lerp(12, 50, bright)) + ',' + Math.round(lerp(22, 80, bright)) + ')';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.8;
  // the hillside: dark earth turning white
  const g = Math.round(lerp(50, 245, white));
  x.fillStyle = 'rgb(' + g + ',' + g + ',' + Math.min(255, g + 8) + ')';
  x.beginPath();
  x.moveTo(0, gY);
  x.quadraticCurveTo(W * 0.5, gY - H * 0.12, W, gY);
  x.lineTo(W, H);
  x.lineTo(0, H);
  x.fill();
  if (bright > 0.01) glow(x, W * 0.5, gY, W * 0.5, '230,240,255', 0.3 * bright);
  // snowflakes drift down: separate dots
  for (let i = 0; i < 26; i++) {
    const st = 0.3 + rnd(i, 1) * 0.8;
    if (tt < st) continue;
    const v = ((tt - st) * 0.35 + rnd(i, 2)) % 1;
    const px = W * rnd(i, 3) + Math.sin(tt * 1.5 + i) * 6 * S;
    disc(x, px, v * gY, Math.min(3, Math.max(2.2, 1.8 * S)), 'rgba(250,250,255,0.9)');
  }
  // a white hare pops up out of the snow
  const pop = easeBack(Math.min(1, Math.max(0, (tt - 3.2) / 0.5)));
  if (pop > 0.01) {
    x.save();
    x.beginPath();
    x.rect(0, 0, W, gY - H * 0.04);
    x.clip();
    hare(x, W * 0.66, gY - H * 0.04 + H * 0.4 * (1 - pop), H * 0.4);
    x.restore();
  }
  void col;

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
