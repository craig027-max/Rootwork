/* Vit (life) — a ~7s story scene: a wilted potted plant droops on a windowsill; a kid tips a watering can and drops fall as separate dots, the stem straightens, leaves spread and a bud opens; then three pictograms (Vital, Vitamin, Revitalize) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function kid(x: CanvasRenderingContext2D, px: number, foot: number, s: number, col: string, smile: number): void {
  disc(x, px, foot - s * 0.85, s * 0.17, 'rgb(250,200,150)');
  x.fillStyle = col;
  x.fillRect(px - s * 0.15, foot - s * 0.66, s * 0.3, s * 0.42);
  x.fillStyle = 'rgb(60,60,90)';
  x.fillRect(px - s * 0.13, foot - s * 0.26, s * 0.1, s * 0.26);
  x.fillRect(px + s * 0.03, foot - s * 0.26, s * 0.1, s * 0.26);
  x.strokeStyle = 'rgb(80,50,40)';
  x.lineWidth = 1.4;
  x.beginPath();
  x.arc(px, foot - s * 0.84, s * 0.08, 0.3 - smile * 0.2, Math.PI - 0.3 + smile * 0.2);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(240,100,120)';
    x.lineWidth = Math.max(2, R * 0.12);
    x.lineJoin = 'round';
    x.beginPath();
    x.moveTo(-R * 0.5, 0);
    x.lineTo(-R * 0.2, 0);
    x.lineTo(-R * 0.08, -R * 0.35);
    x.lineTo(R * 0.06, R * 0.35);
    x.lineTo(R * 0.18, 0);
    x.lineTo(R * 0.5, 0);
    x.stroke();
  } else if (kind === 1) {
    x.save();
    x.rotate(-0.6);
    x.fillStyle = 'rgb(250,180,70)';
    x.beginPath();
    x.arc(-R * 0.2, 0, R * 0.2, Math.PI / 2, Math.PI * 1.5);
    x.lineTo(0, -R * 0.2);
    x.lineTo(0, R * 0.2);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(240,240,250)';
    x.beginPath();
    x.arc(R * 0.2, 0, R * 0.2, -Math.PI / 2, Math.PI / 2);
    x.lineTo(0, R * 0.2);
    x.lineTo(0, -R * 0.2);
    x.closePath();
    x.fill();
    x.restore();
  } else {
    x.fillStyle = 'rgb(120,200,110)';
    x.beginPath();
    x.moveTo(0, -R * 0.5);
    x.lineTo(R * 0.32, -R * 0.12);
    x.lineTo(R * 0.12, -R * 0.12);
    x.lineTo(R * 0.12, R * 0.45);
    x.lineTo(-R * 0.12, R * 0.45);
    x.lineTo(-R * 0.12, -R * 0.12);
    x.lineTo(-R * 0.32, -R * 0.12);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Vital', 'Vitamin', 'Revitalize'];

export const vit: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(18,20,30)';
  x.fillRect(0, 0, W, H);

  const sill = H * 0.86;
  x.fillStyle = 'rgb(140,110,90)';
  x.fillRect(W * 0.3, sill, W * 0.5, H * 0.05);
  // pot
  const px = W * 0.56;
  x.fillStyle = 'rgb(200,110,70)';
  x.beginPath();
  x.moveTo(px - W * 0.06, sill - H * 0.16);
  x.lineTo(px + W * 0.06, sill - H * 0.16);
  x.lineTo(px + W * 0.045, sill);
  x.lineTo(px - W * 0.045, sill);
  x.closePath();
  x.fill();
  // the plant perks up after the water lands
  const perk = smooth((tt - 2.0) / 1.4);
  const base = sill - H * 0.16;
  const tipX = px + lerp(W * 0.07, 0, perk);
  const tipY = base - lerp(H * 0.12, H * 0.3, perk);
  x.strokeStyle = 'rgb(' + Math.round(lerp(150, 90, perk)) + ',' + Math.round(lerp(140, 180, perk)) + ',80)';
  x.lineWidth = Math.max(2, H * 0.025);
  x.beginPath();
  x.moveTo(px, base);
  x.quadraticCurveTo(px, base - H * 0.12, tipX, tipY);
  x.stroke();
  x.fillStyle = x.strokeStyle;
  x.beginPath();
  x.ellipse(px - W * 0.03 * (0.4 + perk), base - H * 0.1, W * 0.03, H * 0.025, lerp(1.0, -0.3, perk), 0, Math.PI * 2);
  x.ellipse(px + W * 0.03 * (0.4 + perk), base - H * 0.14, W * 0.03, H * 0.025, lerp(-1.0, 0.3, perk), 0, Math.PI * 2);
  x.fill();
  const bloom = smooth((tt - 3.3) / 0.5);
  if (bloom > 0) {
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      disc(x, tipX + Math.cos(a) * H * 0.035 * bloom, tipY + Math.sin(a) * H * 0.035 * bloom, H * 0.03 * bloom, 'rgb(250,120,160)');
    }
    disc(x, tipX, tipY, H * 0.022 * bloom, 'rgb(250,220,90)');
  } else {
    disc(x, tipX, tipY, H * 0.02, 'rgb(150,170,90)');
  }
  // the kid with a watering can
  const tip = smooth((tt - 0.7) / 0.4) * (1 - smooth((tt - 2.4) / 0.4));
  const kx = W * 0.3;
  kid(x, kx, H * 0.95, H * 0.46, 'rgb(120,170,240)', perk);
  x.save();
  x.translate(kx + H * 0.12, H * 0.62);
  x.rotate(tip * 0.5);
  x.fillStyle = 'rgb(120,190,220)';
  x.fillRect(-H * 0.06, -H * 0.05, H * 0.12, H * 0.1);
  x.fillRect(H * 0.05, -H * 0.03, H * 0.1, H * 0.025);
  x.restore();
  // drops: separate dots falling from the spout onto the soil
  for (let i = 0; i < 50; i++) {
    const st = 0.9 + rnd(i, 1) * 1.5;
    const u = (tt - st) / 0.5;
    if (u < 0 || u > 1) continue;
    const sx = lerp(kx + H * 0.26, px, u) + (rnd(i, 2) - 0.5) * W * 0.04;
    disc(x, sx, lerp(H * 0.66, base, u) + (rnd(i, 3) - 0.5) * H * 0.04, dot(S), 'rgba(140,200,250,0.9)');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
