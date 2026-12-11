/* Herb (plant) — a ~7s story scene: a seed glows in dark soil, a shoot pushes up and leaf
   after leaf unfolds into a bushy herb; a rabbit hops in and nibbles, and separate leaf bits
   flutter down, then three pictograms (herbivore, herbal, herbarium) snap together.
   No words unless opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, glow, leaf, rr, type SceneFn } from './sceneUtil';
import { easeOut, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

function bunny(x: CanvasRenderingContext2D, px: number, gY: number, s: number, chew: number): void {
  const fill = 'rgb(220,215,225)';
  x.fillStyle = fill;
  x.beginPath();
  x.ellipse(px, gY - s * 0.3, s * 0.38, s * 0.28, 0, 0, TAU);
  x.fill();
  disc(x, px + s * 0.35, gY - s * 0.55 + chew * s * 0.03, s * 0.2, fill);
  x.beginPath();
  x.ellipse(px + s * 0.3, gY - s * 0.95, s * 0.06, s * 0.25, -0.2, 0, TAU);
  x.fill();
  x.beginPath();
  x.ellipse(px + s * 0.42, gY - s * 0.92, s * 0.06, s * 0.24, 0.25, 0, TAU);
  x.fill();
  disc(x, px - s * 0.38, gY - s * 0.38, s * 0.1, 'rgb(250,250,255)');
  disc(x, px + s * 0.42, gY - s * 0.6, s * 0.04, 'rgb(40,30,40)');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    // herbivore: a cow-ish head munching a leaf
    disc(x, -R * 0.1, 0, R * 0.38, 'rgb(240,235,225)');
    disc(x, -R * 0.1, R * 0.2, R * 0.2, 'rgb(250,180,180)');
    leaf(x, R * 0.38, R * 0.18, 1.2, R * 0.25, 'rgb(110,200,110)', 'rgb(60,140,60)');
  } else if (kind === 1) {
    // herbal: a teacup with a leaf
    x.fillStyle = 'rgb(240,240,250)';
    x.beginPath();
    x.moveTo(-R * 0.45, -R * 0.1);
    x.lineTo(R * 0.35, -R * 0.1);
    x.lineTo(R * 0.25, R * 0.45);
    x.lineTo(-R * 0.35, R * 0.45);
    x.fill();
    x.strokeStyle = 'rgb(240,240,250)';
    x.lineWidth = R * 0.08;
    x.beginPath();
    x.arc(R * 0.42, R * 0.12, R * 0.14, -1.2, 1.2);
    x.stroke();
    leaf(x, -R * 0.05, -R * 0.35, 0.5, R * 0.22, 'rgb(110,200,110)', 'rgb(60,140,60)');
  } else {
    // herbarium: a pressed leaf in a frame
    x.fillStyle = 'rgb(230,220,190)';
    rr(x, -R * 0.45, -R * 0.55, R * 0.9, R * 1.1, R * 0.06);
    x.fill();
    leaf(x, 0, 0, 0.3, R * 0.4, 'rgb(110,180,100)', 'rgb(60,130,60)');
  }
}

const LABELS = ['Herbivore', 'Herbal', 'Herbarium'];
const LEAVES: [number, number, number][] = [[0.3, -1, 0.9], [0.45, 1, 1.2], [0.6, -1, 1.5], [0.72, 1, 1.8], [0.85, -1, 2.1], [1.0, 0, 2.4]];

export const herb: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '34,197,94';
  x.fillStyle = 'rgb(10,16,12)';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.86;
  x.fillStyle = 'rgb(70,50,36)';
  x.fillRect(0, gY, W, H - gY);
  const px = W * 0.4;
  if (tt < 1.0) glow(x, px, gY + 4 * S, 14 * S, col, 0.7);
  disc(x, px, gY + 4 * S, 3 * S, 'rgb(200,160,90)');
  const grow = easeOut((tt - 0.6) / 1.8);
  const h = H * 0.6 * grow;
  if (grow > 0.01) {
    x.strokeStyle = 'rgb(110,190,100)';
    x.lineWidth = Math.max(2, 3 * S);
    x.beginPath();
    x.moveTo(px, gY);
    x.lineTo(px, gY - h);
    x.stroke();
  }
  // leaves unfold one after another; the rabbit nibbles the lower ones away
  const nib = (tt - 3.2) / 1.0;
  LEAVES.forEach(([fy, side, at], k) => {
    const p = smooth((tt - at) / 0.4);
    if (p <= 0.01) return;
    if (k < 2 && nib > (k + 1) * 0.4) return;
    const ly = gY - h * fy;
    leaf(x, px + side * 9 * S * p, ly, side * 1.1, 10 * S * p, 'rgb(' + col + ')', 'rgb(20,110,50)');
  });
  // the rabbit hops in
  const hop = smooth((tt - 2.4) / 0.8);
  if (hop > 0.01) {
    const bx = lerp(W * 1.1, px - H * 0.42, hop);
    const by = gY - Math.abs(Math.sin(hop * Math.PI * 3)) * H * 0.12 * (1 - hop * 0.6);
    bunny(x, bx, by, H * 0.42, Math.sin(tt * 20) * (tt > 3.2 ? 1 : 0));
  }
  // leaf bits flutter down while it chews
  const u = tt - 3.2;
  if (u > 0 && u < 2.0) {
    for (let i = 0; i < 10; i++) {
      const v = (u * 0.8 + rnd(i, 1)) % 1;
      disc(x, px - 8 * S + Math.sin(v * 8 + i) * 6 * S + (rnd(i, 2) - 0.5) * 14 * S, gY - h * 0.45 + v * h * 0.45, 1.8 * S, 'rgba(' + col + ',' + (1 - u / 2).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.55, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.26, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
