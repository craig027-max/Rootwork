/* Cur (care) — a ~7s story scene: a tiny sprout droops in the dark; a watering can tips over it and
   separate drops sprinkle down, a warm lamp glows, the sprout lifts its head, unfurls two leaves and
   a little heart pops beside it; then three pictograms (Curious, Secure, Curator) snap together. No
   words unless opts.reveal; reduced motion is one calm frame. */

import { disc, glow, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function heart(x: CanvasRenderingContext2D, px: number, py: number, s: number, col: string): void {
  x.fillStyle = col;
  x.beginPath();
  x.moveTo(px, py + s * 0.35);
  x.bezierCurveTo(px - s * 0.6, py - s * 0.05, px - s * 0.3, py - s * 0.55, px, py - s * 0.2);
  x.bezierCurveTo(px + s * 0.3, py - s * 0.55, px + s * 0.6, py - s * 0.05, px, py + s * 0.35);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(240,170,90)';
    x.beginPath();
    x.arc(0, R * 0.15, R * 0.45, Math.PI, 0);
    x.fill();
    x.beginPath();
    x.moveTo(-R * 0.42, R * 0.05);
    x.lineTo(-R * 0.35, -R * 0.45);
    x.lineTo(-R * 0.1, -R * 0.25);
    x.moveTo(R * 0.42, R * 0.05);
    x.lineTo(R * 0.35, -R * 0.45);
    x.lineTo(R * 0.1, -R * 0.25);
    x.fill();
    x.fillStyle = 'rgb(160,160,180)';
    x.fillRect(-R * 0.6, R * 0.15, R * 1.2, R * 0.3);
    disc(x, -R * 0.17, -R * 0.02, R * 0.11, 'rgb(250,250,240)');
    disc(x, R * 0.17, -R * 0.02, R * 0.11, 'rgb(250,250,240)');
    disc(x, -R * 0.17, -R * 0.02, R * 0.05, 'rgb(30,30,30)');
    disc(x, R * 0.17, -R * 0.02, R * 0.05, 'rgb(30,30,30)');
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(200,200,215)';
    x.lineWidth = Math.max(2, R * 0.14);
    x.beginPath();
    x.arc(0, -R * 0.1, R * 0.25, Math.PI, 0);
    x.stroke();
    x.fillStyle = 'rgb(250,200,70)';
    x.fillRect(-R * 0.4, -R * 0.1, R * 0.8, R * 0.6);
    disc(x, 0, R * 0.15, R * 0.08, 'rgb(90,70,30)');
  } else {
    x.strokeStyle = 'rgb(170,120,70)';
    x.lineWidth = Math.max(1.4, R * 0.09);
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-R * 0.35, R * 0.55);
    x.lineTo(0, -R * 0.55);
    x.lineTo(R * 0.35, R * 0.55);
    x.stroke();
    x.fillStyle = 'rgb(250,200,70)';
    x.fillRect(-R * 0.45, -R * 0.35, R * 0.9, R * 0.6);
    x.fillStyle = 'rgb(120,190,240)';
    x.fillRect(-R * 0.35, -R * 0.26, R * 0.7, R * 0.42);
    x.fillStyle = 'rgb(90,180,90)';
    x.beginPath();
    x.moveTo(-R * 0.35, R * 0.16);
    x.lineTo(-R * 0.05, -R * 0.1);
    x.lineTo(R * 0.35, R * 0.16);
    x.fill();
  }
}

const LABELS = ['Curious', 'Secure', 'Curator'];

export const cur: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,10,22)';
  x.fillRect(0, 0, W, H);

  const potY = H * 0.94;
  const px = W * 0.42;
  const lamp = smooth((tt - 2.4) / 0.6);
  if (lamp > 0.01) glow(x, px, potY - H * 0.3, H * 0.7, '255,200,120', 0.4 * lamp);
  x.fillStyle = 'rgb(200,110,70)';
  x.beginPath();
  x.moveTo(px - H * 0.14, potY - H * 0.2);
  x.lineTo(px + H * 0.14, potY - H * 0.2);
  x.lineTo(px + H * 0.1, potY);
  x.lineTo(px - H * 0.1, potY);
  x.closePath();
  x.fill();
  // the sprout perks up
  const perk = smooth((tt - 2.2) / 0.9);
  const base = potY - H * 0.2;
  const tipX = px + lerp(H * 0.14, 0, perk);
  const tipY = base - lerp(H * 0.12, H * 0.3, perk);
  x.strokeStyle = 'rgb(90,180,80)';
  x.lineWidth = Math.max(3, 3 * S);
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(px, base);
  x.quadraticCurveTo(px, lerp(base - H * 0.15, base - H * 0.2, perk), tipX, tipY);
  x.stroke();
  const leaves = easeBack((tt - 2.9) / 0.4);
  if (leaves > 0.01) {
    x.fillStyle = 'rgb(100,200,90)';
    x.beginPath();
    x.ellipse(tipX - H * 0.08 * leaves, tipY, H * 0.08 * leaves, H * 0.035 * leaves, -0.4, 0, Math.PI * 2);
    x.fill();
    x.beginPath();
    x.ellipse(tipX + H * 0.08 * leaves, tipY, H * 0.08 * leaves, H * 0.035 * leaves, 0.4, 0, Math.PI * 2);
    x.fill();
  }
  // the watering can tips in from the right
  const tip = smooth((tt - 0.8) / 0.5) * (1 - smooth((tt - 2.6) / 0.4));
  const cx = W * 0.66;
  const cy = H * 0.48;
  if (tip > 0.01) {
    x.save();
    x.translate(cx, cy);
    x.rotate(-tip * 0.5);
    x.globalAlpha = Math.min(1, tip * 2);
    x.fillStyle = 'rgb(120,180,230)';
    x.fillRect(-H * 0.12, -H * 0.1, H * 0.24, H * 0.2);
    x.strokeStyle = 'rgb(120,180,230)';
    x.lineWidth = Math.max(3, 3 * S);
    x.beginPath();
    x.moveTo(-H * 0.12, H * 0.02);
    x.lineTo(-H * 0.3, -H * 0.08);
    x.stroke();
    x.globalAlpha = 1;
    x.restore();
  }
  // drops sprinkle down: separate dots
  for (let i = 0; i < 34; i++) {
    const st = 1.1 + rnd(i, 1) * 1.4;
    const u = (tt - st) / 0.6;
    if (u < 0 || u > 1) continue;
    const sx = cx - H * 0.3 + (rnd(i, 2) - 0.5) * H * 0.12;
    disc(x, lerp(sx, px + (rnd(i, 3) - 0.5) * H * 0.3, u), lerp(cy - H * 0.05, base, u), dot(S), 'rgba(150,210,255,0.9)');
  }
  const hp = easeBack((tt - 3.3) / 0.45);
  if (hp > 0.01) heart(x, tipX + H * 0.28, tipY - H * 0.02, H * 0.18 * Math.min(1, hp), 'rgb(240,90,120)');

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
