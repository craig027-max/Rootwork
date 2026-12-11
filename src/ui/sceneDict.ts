/* Dict (speak) — a ~7s story scene: a glowing shape opens and shuts in the dark, it is a
   mouth on a big bold face, a speech bubble pops out and fills with picture-symbols
   (star, heart, bolt — never letters) while separate dots pulse, then three pictograms
   (dictionary, predict, dictate) snap together. No words unless opts.reveal. */

import { TAU, disc, glow, rr, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, smooth, star, storyScale, twinkle } from './sceneStory';

const PERIOD = 7.2;
const STILL_T = 6.4;

function heart(x: CanvasRenderingContext2D, px: number, py: number, s: number, fill: string): void {
  x.fillStyle = fill;
  x.beginPath();
  x.moveTo(px, py + s * 0.7);
  x.bezierCurveTo(px - s * 1.2, py - s * 0.1, px - s * 0.5, py - s * 0.9, px, py - s * 0.25);
  x.bezierCurveTo(px + s * 0.5, py - s * 0.9, px + s * 1.2, py - s * 0.1, px, py + s * 0.7);
  x.fill();
}
function bolt(x: CanvasRenderingContext2D, px: number, py: number, s: number, fill: string): void {
  x.fillStyle = fill;
  x.beginPath();
  x.moveTo(px + s * 0.2, py - s);
  x.lineTo(px - s * 0.5, py + s * 0.1);
  x.lineTo(px, py + s * 0.1);
  x.lineTo(px - s * 0.2, py + s);
  x.lineTo(px + s * 0.5, py - s * 0.15);
  x.lineTo(px, py - s * 0.15);
  x.closePath();
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    // dictionary: a thick book
    x.fillStyle = 'rgb(240,90,140)';
    rr(x, -R * 0.5, -R * 0.6, R * 1.0, R * 1.2, R * 0.08);
    x.fill();
    x.fillStyle = 'rgb(250,246,236)';
    x.fillRect(-R * 0.36, R * 0.42, R * 0.86, R * 0.12);
    x.fillStyle = 'rgb(255,214,90)';
    x.fillRect(-R * 0.2, -R * 0.35, R * 0.5, R * 0.12);
  } else if (kind === 1) {
    // predict: a crystal ball
    glow(x, 0, -R * 0.1, R * 0.7, '200,160,255', 0.5);
    disc(x, 0, -R * 0.1, R * 0.48, 'rgb(190,160,255)');
    disc(x, -R * 0.16, -R * 0.26, R * 0.12, 'rgba(255,255,255,0.8)');
    x.fillStyle = 'rgb(200,150,90)';
    rr(x, -R * 0.45, R * 0.36, R * 0.9, R * 0.2, R * 0.06);
    x.fill();
  } else {
    // dictate: a megaphone
    x.fillStyle = 'rgb(255,200,80)';
    x.beginPath();
    x.moveTo(-R * 0.5, -R * 0.15);
    x.lineTo(R * 0.35, -R * 0.5);
    x.lineTo(R * 0.35, R * 0.5);
    x.lineTo(-R * 0.5, R * 0.15);
    x.closePath();
    x.fill();
    x.fillRect(-R * 0.68, -R * 0.15, R * 0.2, R * 0.3);
    x.strokeStyle = 'rgb(255,200,80)';
    x.lineWidth = R * 0.07;
    for (let k = 1; k <= 2; k++) {
      x.beginPath();
      x.arc(R * 0.4, 0, R * 0.16 * k, -0.8, 0.8);
      x.stroke();
    }
  }
}

const LABELS = ['Dictionary', 'Predict', 'Dictate'];

export const dict: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? STILL_T : t % PERIOD;
  const S = storyScale(H);
  const col = pal[0] ?? '245,122,208';
  x.fillStyle = 'rgb(20,10,24)';
  x.fillRect(0, 0, W, H);

  const fx = W * 0.16;
  const fy = H * 0.56;
  const FR = Math.min(H * 0.36, W * 0.12);
  const face = smooth((tt - 0.9) / 0.5);
  const talking = tt > 1.1 && tt < 4.2;
  const open = talking || tt < 1.1 ? 0.25 + 0.75 * Math.abs(Math.sin(tt * 9)) : 0.15;

  /* face fades in around the mouth */
  if (face > 0.01) {
    x.save();
    x.globalAlpha = face;
    disc(x, fx, fy, FR, 'rgb(250,200,150)');
    x.fillStyle = 'rgb(80,50,40)';
    x.beginPath();
    x.arc(fx, fy - FR * 0.15, FR * 1.02, Math.PI * 1.05, Math.PI * 1.95);
    x.fill();
    disc(x, fx + FR * 0.35, fy - FR * 0.2, FR * 0.1, 'rgb(40,30,40)');
    disc(x, fx - FR * 0.25, fy - FR * 0.2, FR * 0.1, 'rgb(40,30,40)');
    x.restore();
  }
  /* the mouth: the mysterious glowing shape */
  const mx = fx + FR * 0.1;
  const my = fy + FR * 0.4;
  glow(x, mx, my, FR * 0.8, col, 0.5 * (1 - face) + 0.15);
  x.fillStyle = 'rgb(150,30,60)';
  x.beginPath();
  x.ellipse(mx, my, FR * 0.34, FR * 0.24 * open, 0, 0, TAU);
  x.fill();

  /* speech bubble pops out */
  const bub = easeBack((tt - 1.6) / 0.45) * (1 - smooth((tt - 4.05) / 0.3));
  const bx = W * 0.62;
  const by = H * 0.5;
  const bw = Math.min(W * 0.26, H * 1.1);
  const bh = H * 0.62;
  if (bub > 0.01) {
    x.save();
    x.translate(lerp(mx, bx, bub), lerp(my, by, bub));
    x.scale(bub, bub);
    x.fillStyle = 'rgb(250,250,255)';
    rr(x, -bw, -bh / 2, bw * 2, bh, bh * 0.3);
    x.fill();
    x.beginPath();
    x.moveTo(-bw * 0.9, bh * 0.1);
    x.lineTo(-bw * 1.35, bh * 0.4);
    x.lineTo(-bw * 0.7, bh * 0.3);
    x.fill();
    const items = [2.1, 2.6, 3.1];
    for (let i = 0; i < 3; i++) {
      const k = easeBack((tt - (items[i] ?? 9)) / 0.35);
      if (k <= 0.01) continue;
      const ix = (i - 1) * bw * 0.62;
      const s = bh * 0.28 * k;
      if (i === 0) star(x, ix, 0, s * 1.2, 1);
      if (i === 0) disc(x, ix, 0, s * 0.35, 'rgb(255,200,60)');
      if (i === 1) heart(x, ix, 0, s, 'rgb(240,80,120)');
      if (i === 2) bolt(x, ix, 0, s, 'rgb(255,190,40)');
    }
    // separate typing dots before the symbols arrive
    if (tt < 2.1) {
      for (let k = 0; k < 3; k++) disc(x, (k - 1) * bw * 0.3, 0, bh * 0.06 * (0.6 + 0.4 * twinkle(tt * 8 - k, 2)), 'rgb(120,110,140)');
    }
    x.restore();
  }
  /* sound dots spray from the mouth while talking */
  if (talking) {
    for (let k = 0; k < 10; k++) {
      const age = (tt * 1.8 + k / 10) % 1;
      disc(x, mx + FR * 0.4 + age * W * 0.15, my - age * H * 0.2 * ((k % 3) - 1), 1.5 * S, 'rgba(' + col + ',' + (1 - age).toFixed(3) + ')');
    }
  }
  if (tt > 3.6) star(x, bx + bw * 0.9, by - bh * 0.5, 6 * S, twinkle((tt - 3.6) * 4, 8));

  payoff(x, tt, {
    cx: W * 0.62,
    cy: H * 0.2,
    R: Math.min(0.075 * W, 0.17 * H),
    S,
    spread: W * 0.17,
    t0: 4.4,
    draw: pictogram,
    labels: LABELS,
    reveal: opts?.reveal === true,
  });
  loopVeil(x, W, H, tt, PERIOD, still);
};
