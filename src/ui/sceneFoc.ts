/* Foc (hearth) — a ~7s story scene: a cold stone arch in a dark room, then a fire catches inside
   it, warm light floods the floor, embers drift up the chimney and a cat curls up in front of it;
   then three pictograms (focus, focal, focaccia) snap together. No words unless opts.reveal;
   reduced motion is one calm frame. */

import { TAU, disc, glow, rr, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function flame(x: CanvasRenderingContext2D, px: number, py: number, s: number, f: number): void {
  const w = Math.sin(f) * s * 0.05;
  x.fillStyle = 'rgb(250,140,40)';
  x.beginPath();
  x.moveTo(px - s * 0.25, py);
  x.quadraticCurveTo(px - s * 0.3, py - s * 0.5, px + w, py - s);
  x.quadraticCurveTo(px + s * 0.3, py - s * 0.5, px + s * 0.25, py);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgb(255,220,90)';
  x.beginPath();
  x.moveTo(px - s * 0.12, py);
  x.quadraticCurveTo(px - s * 0.15, py - s * 0.3, px + w * 0.5, py - s * 0.6);
  x.quadraticCurveTo(px + s * 0.15, py - s * 0.3, px + s * 0.12, py);
  x.closePath();
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(255,220,120)';
    x.lineWidth = R * 0.05;
    x.beginPath();
    for (const dy of [-0.35, 0, 0.35]) {
      x.moveTo(-R * 0.6, dy * R);
      x.lineTo(-R * 0.1, dy * R * 0.8);
      x.lineTo(R * 0.45, 0);
    }
    x.stroke();
    x.fillStyle = 'rgba(160,210,250,0.9)';
    x.beginPath();
    x.ellipse(-R * 0.1, 0, R * 0.1, R * 0.45, 0, 0, TAU);
    x.fill();
    disc(x, R * 0.45, 0, R * 0.08, 'rgb(255,240,150)');
  } else if (kind === 1) {
    disc(x, 0, 0, R * 0.55, 'rgb(240,80,90)');
    disc(x, 0, 0, R * 0.4, 'rgb(250,250,255)');
    disc(x, 0, 0, R * 0.25, 'rgb(240,80,90)');
    disc(x, 0, 0, R * 0.1, 'rgb(250,250,255)');
  } else {
    x.fillStyle = 'rgb(230,180,100)';
    rr(x, -R * 0.55, -R * 0.35, R * 1.1, R * 0.7, R * 0.2);
    x.fill();
    for (let k = 0; k < 6; k++) disc(x, -R * 0.3 + (k % 3) * R * 0.3, -R * 0.12 + Math.floor(k / 3) * R * 0.25, R * 0.05, 'rgb(180,130,60)');
    disc(x, R * 0.15, R * 0.0, R * 0.06, 'rgb(90,150,60)');
  }
}

const LABELS = ['Focus', 'Focal', 'Focaccia'];

export const foc: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(12,10,12)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.95;
  const hx = W * 0.45;
  const aw = H * 0.6;
  const fire = smooth((tt - 0.8) / 1.0);
  if (fire > 0.01) {
    x.fillStyle = 'rgba(250,170,80,' + (0.25 * fire).toFixed(3) + ')';
    x.beginPath();
    x.ellipse(hx, gy, W * 0.4 * fire, H * 0.08, 0, 0, TAU);
    x.fill();
  }
  x.fillStyle = 'rgb(110,100,100)';
  x.fillRect(hx - aw * 0.75, gy - aw * 1.05, aw * 1.5, aw * 1.05);
  x.fillRect(hx - aw * 0.3, gy - aw * 1.3, aw * 0.6, aw * 0.25);
  x.fillStyle = 'rgb(20,14,14)';
  x.beginPath();
  x.moveTo(hx - aw * 0.45, gy);
  x.lineTo(hx - aw * 0.45, gy - aw * 0.55);
  x.arc(hx, gy - aw * 0.55, aw * 0.45, Math.PI, 0);
  x.lineTo(hx + aw * 0.45, gy);
  x.fill();
  if (fire > 0.01) {
    glow(x, hx, gy - aw * 0.3, aw * 0.7, '250,150,50', 0.6 * fire);
    flame(x, hx - aw * 0.12, gy - aw * 0.05, aw * 0.55 * fire, tt * 8);
    flame(x, hx + aw * 0.13, gy - aw * 0.05, aw * 0.45 * fire, tt * 9 + 1);
  }
  x.fillStyle = 'rgb(110,70,40)';
  x.fillRect(hx - aw * 0.3, gy - aw * 0.08, aw * 0.6, aw * 0.08);
  // embers drift up: separate dots
  for (let i = 0; i < 14; i++) {
    const st = 1.2 + rnd(i, 1) * 2.6;
    const u = (tt - st) / 1.0;
    if (u < 0 || u > 1) continue;
    disc(x, hx + (rnd(i, 2) - 0.5) * aw * 0.5 + Math.sin(u * 6 + i) * 4, gy - aw * 0.3 - u * aw * 0.6, dot(S), 'rgba(255,180,70,' + (1 - u).toFixed(3) + ')');
  }
  // a cat curls up in the warmth
  const ck = smooth((tt - 2.8) / 0.8);
  if (ck > 0.01) {
    const cx = lerp(W * 1.1, W * 0.78, ck);
    x.fillStyle = 'rgb(240,160,80)';
    x.beginPath();
    x.ellipse(cx, gy - H * 0.07, H * 0.14, H * 0.07, 0, 0, TAU);
    x.fill();
    disc(x, cx - H * 0.12, gy - H * 0.1, H * 0.06, 'rgb(240,160,80)');
    for (const sx of [-1, 1]) {
      x.beginPath();
      x.moveTo(cx - H * 0.12 + sx * H * 0.05, gy - H * 0.13);
      x.lineTo(cx - H * 0.12 + sx * H * 0.04, gy - H * 0.19);
      x.lineTo(cx - H * 0.12 + sx * H * 0.0, gy - H * 0.15);
      x.fill();
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
