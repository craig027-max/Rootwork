/* Aug (grow) — a ~7s story scene: a single seed sits in a flowerpot in the dark; a drop lands, it
   sprouts, and a beanstalk shoots up and up, popping leaves left and right while separate sparkles
   rise around it, until a bud bursts open at the top; then three pictograms (Augment, Augmentation,
   Auction) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, glow, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(120,200,250)';
    x.fillRect(-R * 0.6, R * 0.1, R * 0.35, R * 0.35);
    x.fillRect(-R * 0.05, -R * 0.45, R * 0.65, R * 0.9);
    x.fillStyle = 'rgb(250,250,255)';
    x.fillRect(R * 0.22, -R * 0.25, R * 0.1, R * 0.5);
    x.fillRect(R * 0.02, -R * 0.05, R * 0.5, R * 0.1);
  } else if (kind === 1) {
    const hs = [0.25, 0.45, 0.7, 1.0];
    x.fillStyle = 'rgb(120,220,140)';
    for (let k = 0; k < 4; k++) x.fillRect(-R * 0.6 + k * R * 0.32, R * 0.5 - R * hs[k]!, R * 0.24, R * hs[k]!);
  } else {
    // a gavel and its block
    x.fillStyle = 'rgb(180,120,70)';
    x.fillRect(-R * 0.6, R * 0.35, R * 0.7, R * 0.16);
    x.save();
    x.rotate(-0.6);
    x.fillStyle = 'rgb(200,140,80)';
    x.fillRect(-R * 0.1, -R * 0.55, R * 0.42, R * 0.24);
    x.fillStyle = 'rgb(150,100,60)';
    x.fillRect(R * 0.06, -R * 0.33, R * 0.1, R * 0.7);
    x.restore();
  }
}

const LABELS = ['Augment', 'Augmentation', 'Auction'];

export const aug: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(8,12,22)';
  x.fillRect(0, 0, W, H);

  const px = W * 0.15;
  const potTop = H * 0.78;
  // the pot
  x.fillStyle = 'rgb(200,110,70)';
  x.beginPath();
  x.moveTo(px - H * 0.16, potTop);
  x.lineTo(px + H * 0.16, potTop);
  x.lineTo(px + H * 0.12, H);
  x.lineTo(px - H * 0.12, H);
  x.closePath();
  x.fill();
  // a drop lands
  const dropU = (tt - 0.4) / 0.6;
  if (dropU > 0 && dropU < 1) disc(x, px, lerp(-5, potTop, dropU * dropU), H * 0.03, 'rgb(130,200,250)');
  if (tt < 1.0) disc(x, px, potTop - H * 0.02, H * 0.025, 'rgb(170,130,80)');
  // the stalk shoots up in a gentle S, leaves popping
  const grow = smooth((tt - 1.0) / 2.4);
  const topH = H * 0.56 * grow;
  const pts: [number, number][] = [];
  for (let k = 0; k <= 20; k++) {
    const u = k / 20;
    pts.push([px + Math.sin(u * 5) * H * 0.06 * grow + u * W * 0.03 * grow, potTop - u * topH]);
  }
  if (grow > 0.01) {
    x.strokeStyle = 'rgb(80,180,80)';
    x.lineWidth = Math.max(3, 3 * S);
    x.lineCap = 'round';
    x.beginPath();
    pts.forEach(([a, b], i) => (i === 0 ? x.moveTo(a, b) : x.lineTo(a, b)));
    x.stroke();
    for (let k = 0; k < 5; k++) {
      const pop = easeBack((tt - 1.4 - k * 0.38) / 0.35);
      if (pop <= 0.01) continue;
      const p = pts[3 + k * 3]!;
      const side = k % 2 === 0 ? 1 : -1;
      x.fillStyle = 'rgb(100,200,90)';
      x.beginPath();
      x.ellipse(p[0] + side * H * 0.08 * pop, p[1], H * 0.08 * pop, H * 0.035 * pop, side * 0.4, 0, Math.PI * 2);
      x.fill();
    }
  }
  // the bud bursts open at the top
  const bloom = easeBack((tt - 3.5) / 0.45);
  if (bloom > 0.01) {
    const tp = pts[pts.length - 1]!;
    glow(x, tp[0], tp[1], H * 0.25, '255,150,200', 0.35 * Math.min(1, bloom));
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      disc(x, tp[0] + Math.cos(a) * H * 0.06 * bloom, tp[1] + Math.sin(a) * H * 0.06 * bloom, H * 0.045 * Math.min(1, bloom), 'rgb(250,130,180)');
    }
    disc(x, tp[0], tp[1], H * 0.04, 'rgb(255,220,90)');
  }
  // sparkles rise around it: separate dots
  for (let i = 0; i < 28; i++) {
    const st = 1.4 + rnd(i, 1) * 2.4;
    const u = (tt - st) / 1.2;
    if (u < 0 || u > 1) continue;
    disc(x, px + (rnd(i, 2) - 0.5) * W * 0.3, potTop - u * H * (0.3 + rnd(i, 3) * 0.4), dot(S), 'rgba(200,255,170,' + Math.sin(u * Math.PI).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
