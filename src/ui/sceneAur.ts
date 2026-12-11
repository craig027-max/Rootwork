/* Aur (ear) — a ~7s story scene: a little bell glows in the dark and rings; rings of
   separate sound dots ripple outward across the card until they reach a big ear, which lights
   up as each ripple arrives, then three pictograms (aural, auricle, binaural) snap together.
   No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, glow, rr, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, storyScale } from './sceneStory';

function ear(x: CanvasRenderingContext2D, px: number, py: number, s: number, fill: string): void {
  x.fillStyle = fill;
  x.beginPath();
  x.moveTo(px - s * 0.15, py + s * 0.45);
  x.bezierCurveTo(px - s * 0.45, py + s * 0.1, px - s * 0.45, py - s * 0.55, px, py - s * 0.55);
  x.bezierCurveTo(px + s * 0.45, py - s * 0.55, px + s * 0.4, py, px + s * 0.1, py + s * 0.15);
  x.quadraticCurveTo(px - s * 0.02, py + s * 0.3, px - s * 0.15, py + s * 0.45);
  x.fill();
  x.strokeStyle = 'rgba(120,60,60,0.5)';
  x.lineWidth = Math.max(1.5, s * 0.06);
  x.beginPath();
  x.arc(px, py - s * 0.12, s * 0.2, Math.PI * 1.1, Math.PI * 0.4);
  x.stroke();
}

function bell(x: CanvasRenderingContext2D, px: number, py: number, s: number, swing: number): void {
  x.save();
  x.translate(px, py);
  x.rotate(swing);
  x.fillStyle = 'rgb(255,206,90)';
  x.beginPath();
  x.moveTo(-s * 0.4, s * 0.35);
  x.quadraticCurveTo(-s * 0.35, -s * 0.4, 0, -s * 0.45);
  x.quadraticCurveTo(s * 0.35, -s * 0.4, s * 0.4, s * 0.35);
  x.closePath();
  x.fill();
  disc(x, 0, s * 0.42, s * 0.1, 'rgb(220,160,60)');
  x.restore();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    ear(x, -R * 0.15, 0, R * 1.0, 'rgb(250,200,170)');
    x.strokeStyle = 'rgb(190,160,255)';
    x.lineWidth = R * 0.06;
    for (let k = 0; k < 2; k++) {
      x.beginPath();
      x.arc(-R * 0.15, 0, R * (0.55 + k * 0.15), -0.6, 0.6);
      x.stroke();
    }
  } else if (kind === 1) ear(x, 0, 0, R * 1.1, 'rgb(250,200,170)');
  else {
    // binaural: headphones
    x.strokeStyle = 'rgb(190,160,255)';
    x.lineWidth = R * 0.1;
    x.beginPath();
    x.arc(0, R * 0.1, R * 0.45, Math.PI, 0);
    x.stroke();
    for (const s of [-1, 1]) {
      x.fillStyle = 'rgb(160,130,240)';
      rr(x, s * R * 0.45 - R * 0.12, R * 0.0, R * 0.24, R * 0.4, R * 0.08);
      x.fill();
    }
  }
}

const LABELS = ['Aural', 'Auricle', 'Binaural'];

export const aur: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '167,139,250';
  x.fillStyle = 'rgb(12,10,24)';
  x.fillRect(0, 0, W, H);
  const bx = W * 0.18;
  const by = H * 0.6;
  const ex = W * 0.8;
  const ey = H * 0.6;
  const dist = ex - bx;
  const rings = [0.5, 1.2, 1.9, 2.6];
  const ring = tt > 0.5 && tt < 3.4;
  bell(x, bx, by, H * 0.34, ring ? Math.sin(tt * 14) * 0.3 : 0);
  if (tt < 0.6) glow(x, bx, by, H * 0.3, '255,206,90', 0.5);
  let hit = 0;
  rings.forEach((st) => {
    const u = (tt - st) / 1.4;
    if (u < 0) return;
    if (u >= 1) {
      hit = Math.max(hit, 1 - Math.min(1, (u - 1) * 3));
      return;
    }
    const r = u * dist;
    for (let i = 0; i < 9; i++) {
      const a = -0.55 + (i / 8) * 1.1;
      disc(x, bx + Math.cos(a) * r, by + Math.sin(a) * r * 0.9, Math.min(3, Math.max(2.2, 2 * S)), 'rgba(' + col + ',' + (1 - u * 0.5).toFixed(3) + ')');
    }
  });
  const es = H * 0.55;
  if (hit > 0.01) glow(x, ex, ey, es * 0.9, col, 0.6 * hit);
  ear(x, ex, ey, es, 'rgb(250,200,170)');

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
