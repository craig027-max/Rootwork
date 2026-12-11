/* Noct (night) — a ~7s story scene: a warm sun slides below the hills and the sky darkens;
   stars prick through, an owl on a branch blinks its big eyes open, and separate fireflies
   start to drift and blink, then three pictograms (nocturnal, nocturne, noctilucent) snap
   together. No words unless opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale, twinkle } from './sceneStory';

function owl(x: CanvasRenderingContext2D, px: number, py: number, s: number, eyes: number): void {
  x.fillStyle = 'rgb(140,110,90)';
  x.beginPath();
  x.ellipse(px, py, s * 0.3, s * 0.4, 0, 0, TAU);
  x.fill();
  x.beginPath();
  x.moveTo(px - s * 0.28, py - s * 0.3);
  x.lineTo(px - s * 0.22, py - s * 0.52);
  x.lineTo(px - s * 0.08, py - s * 0.36);
  x.moveTo(px + s * 0.28, py - s * 0.3);
  x.lineTo(px + s * 0.22, py - s * 0.52);
  x.lineTo(px + s * 0.08, py - s * 0.36);
  x.fill();
  for (const sx of [-1, 1]) {
    disc(x, px + sx * s * 0.13, py - s * 0.15, s * 0.12, 'rgb(240,230,200)');
    if (eyes > 0.05) {
      x.fillStyle = 'rgb(255,200,40)';
      x.beginPath();
      x.ellipse(px + sx * s * 0.13, py - s * 0.15, s * 0.09, s * 0.09 * eyes, 0, 0, TAU);
      x.fill();
      disc(x, px + sx * s * 0.13, py - s * 0.15, s * 0.04 * eyes, 'rgb(20,20,20)');
    } else {
      x.fillStyle = 'rgb(140,110,90)';
      x.fillRect(px + sx * s * 0.13 - s * 0.1, py - s * 0.16, s * 0.2, s * 0.03);
    }
  }
  x.fillStyle = 'rgb(240,170,60)';
  x.beginPath();
  x.moveTo(px - s * 0.04, py - s * 0.05);
  x.lineTo(px + s * 0.04, py - s * 0.05);
  x.lineTo(px, py + s * 0.04);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) owl(x, 0, R * 0.1, R * 1.1, 1);
  else if (kind === 1) {
    // nocturne: a music note under a crescent
    disc(x, R * 0.3, -R * 0.3, R * 0.22, 'rgb(240,236,215)');
    disc(x, R * 0.2, -R * 0.36, R * 0.2, 'rgb(30,30,50)');
    disc(x, -R * 0.2, R * 0.35, R * 0.15, 'rgb(200,170,255)');
    x.fillStyle = 'rgb(200,170,255)';
    x.fillRect(-R * 0.08, -R * 0.35, R * 0.06, R * 0.7);
    x.beginPath();
    x.moveTo(-R * 0.08, -R * 0.35);
    x.lineTo(R * 0.15, -R * 0.15);
    x.lineTo(-R * 0.02, -R * 0.15);
    x.fill();
  } else {
    // noctilucent: thin glowing ripples of cloud high in a dark sky
    x.strokeStyle = 'rgb(140,220,255)';
    x.lineWidth = R * 0.07;
    x.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      x.beginPath();
      for (let i = 0; i <= 10; i++) {
        const px = -R * 0.6 + i * R * 0.12;
        const py = -R * 0.3 + k * R * 0.25 + Math.sin(i * 1.2 + k) * R * 0.06;
        if (i === 0) x.moveTo(px, py);
        else x.lineTo(px, py);
      }
      x.stroke();
    }
  }
}

const LABELS = ['Nocturnal', 'Nocturne', 'Noctilucent'];

export const noct: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '167,139,250';
  const dusk = smooth((tt - 0.3) / 1.8);
  x.fillStyle = 'rgb(' + Math.round(lerp(240, 12, dusk)) + ',' + Math.round(lerp(150, 10, dusk)) + ',' + Math.round(lerp(90, 30, dusk)) + ')';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.82;
  // the sun sinks
  const sy = lerp(H * 0.55, H * 1.1, dusk);
  disc(x, W * 0.3, sy, H * 0.14, 'rgb(255,200,90)');
  // stars prick through
  for (let i = 0; i < 20; i++) {
    const a = smooth((tt - 1.4 - rnd(i, 1)) / 0.4);
    if (a <= 0.01) continue;
    disc(x, W * rnd(i, 2), gY * 0.8 * rnd(i, 3), 1.1 * S, 'rgba(240,240,255,' + (a * (0.4 + 0.6 * twinkle(tt * 2 + i, 2))).toFixed(3) + ')');
  }
  x.fillStyle = 'rgb(' + Math.round(lerp(60, 14, dusk)) + ',' + Math.round(lerp(50, 16, dusk)) + ',' + Math.round(lerp(40, 22, dusk)) + ')';
  x.beginPath();
  x.moveTo(0, gY);
  x.quadraticCurveTo(W * 0.3, gY - H * 0.12, W * 0.6, gY);
  x.quadraticCurveTo(W * 0.8, gY - H * 0.08, W, gY);
  x.lineTo(W, H);
  x.lineTo(0, H);
  x.fill();
  // branch and owl
  const bx = W * 0.76;
  const by = H * 0.6;
  x.strokeStyle = 'rgb(70,50,40)';
  x.lineWidth = Math.max(3, 5 * S);
  x.beginPath();
  x.moveTo(W, by + H * 0.08);
  x.lineTo(bx - H * 0.25, by + H * 0.12);
  x.stroke();
  const eyes = tt < 2.4 ? 0 : smooth((tt - 2.4) / 0.25) * (Math.sin(tt * 2.2) > -0.97 ? 1 : 0);
  owl(x, bx, by - H * 0.05, H * 0.42, eyes);
  // fireflies drift and blink: separate dots
  for (let i = 0; i < 12; i++) {
    const a = smooth((tt - 2.8 - rnd(i, 4) * 0.6) / 0.3);
    if (a <= 0.01) continue;
    const px = W * (0.05 + 0.6 * rnd(i, 5)) + Math.sin(tt * 0.9 + i) * 10 * S;
    const py = H * (0.45 + 0.35 * rnd(i, 6)) + Math.cos(tt * 1.3 + i * 2) * 6 * S;
    const bl = a * (0.3 + 0.7 * twinkle(tt * 2.5 + i * 1.3, 2));
    glow(x, px, py, 6 * S, '200,255,120', 0.5 * bl);
    disc(x, px, py, Math.min(3, Math.max(2.2, 1.8 * S)), 'rgba(220,255,150,' + bl.toFixed(3) + ')');
  }
  void col;

  payoff(x, tt, { cx: W * 0.4, cy: H * 0.2, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.22, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
