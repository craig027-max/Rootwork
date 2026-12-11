/* Bi (two) — a ~7s story scene: one glowing blob pulses in the dark, pinches and splits
   in two, the two halves drop and become two wheels, a frame snaps between them and the
   bicycle rolls off kicking up separate dust, then three pictograms (bicycle, binoculars,
   bilingual) snap together. No words unless opts.reveal; reduced motion is one frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { easeOut, lerp, loopVeil, payoff, rnd, smooth, star, storyScale, twinkle } from './sceneStory';

function wheel(x: CanvasRenderingContext2D, px: number, py: number, r: number, spin: number, col: string): void {
  x.strokeStyle = col;
  x.lineWidth = Math.max(1.5, r * 0.18);
  x.beginPath();
  x.arc(px, py, r, 0, TAU);
  x.stroke();
  x.lineWidth = Math.max(0.8, r * 0.06);
  x.beginPath();
  for (let k = 0; k < 4; k++) {
    const a = spin + (k * Math.PI) / 4;
    x.moveTo(px - Math.cos(a) * r, py - Math.sin(a) * r);
    x.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r);
  }
  x.stroke();
}

function bike(x: CanvasRenderingContext2D, ax: number, bx: number, y: number, r: number, spin: number, frame: number, col: string): void {
  wheel(x, ax, y, r, spin, col);
  wheel(x, bx, y, r, spin, col);
  if (frame <= 0.01) return;
  const mx = (ax + bx) / 2;
  x.save();
  x.globalAlpha = frame;
  x.strokeStyle = 'rgb(255,140,120)';
  x.lineWidth = Math.max(1.5, r * 0.2);
  x.lineJoin = 'round';
  x.beginPath();
  x.moveTo(ax, y);
  x.lineTo(mx, y);
  x.lineTo(mx - r * 0.3, y - r * 1.1);
  x.lineTo(ax, y);
  x.moveTo(mx, y);
  x.lineTo(bx - r * 0.3, y - r * 1.1);
  x.lineTo(mx - r * 0.3, y - r * 1.1);
  x.moveTo(bx, y);
  x.lineTo(bx - r * 0.4, y - r * 1.5);
  x.stroke();
  x.fillStyle = 'rgb(255,140,120)';
  x.fillRect(mx - r * 0.6, y - r * 1.35, r * 0.6, r * 0.2);
  x.restore();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    bike(x, -R * 0.42, R * 0.42, R * 0.3, R * 0.28, 0.3, 1, 'rgb(200,240,250)');
  } else if (kind === 1) {
    disc(x, -R * 0.3, R * 0.05, R * 0.3, 'rgb(200,240,250)');
    disc(x, R * 0.3, R * 0.05, R * 0.3, 'rgb(200,240,250)');
    disc(x, -R * 0.3, R * 0.05, R * 0.18, 'rgb(60,160,220)');
    disc(x, R * 0.3, R * 0.05, R * 0.18, 'rgb(60,160,220)');
    x.fillStyle = 'rgb(200,240,250)';
    x.fillRect(-R * 0.12, -R * 0.15, R * 0.24, R * 0.18);
  } else {
    // bilingual: two speech bubbles in different colours
    x.fillStyle = 'rgb(120,220,200)';
    x.beginPath();
    x.ellipse(-R * 0.22, -R * 0.18, R * 0.42, R * 0.3, 0, 0, TAU);
    x.fill();
    x.fillStyle = 'rgb(255,190,90)';
    x.beginPath();
    x.ellipse(R * 0.24, R * 0.22, R * 0.42, R * 0.3, 0, 0, TAU);
    x.fill();
    for (let k = -1; k <= 1; k++) disc(x, R * 0.24 + k * R * 0.16, R * 0.22, R * 0.05, 'rgb(90,60,30)');
  }
}

const LABELS = ['Bicycle', 'Binoculars', 'Bilingual'];

export const bi: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '106,200,240';
  const day = smooth((tt - 2.0) / 0.8);
  x.fillStyle = 'rgb(' + Math.round(lerp(6, 30, day)) + ',' + Math.round(lerp(14, 60, day)) + ',' + Math.round(lerp(22, 90, day)) + ')';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.9;
  x.fillStyle = 'rgba(40,80,100,' + day.toFixed(3) + ')';
  x.fillRect(0, gY, W, H - gY);

  const r = 14 * S;
  const ox = W * 0.5;
  const oy = H * 0.45;
  const split = smooth((tt - 0.9) / 0.8);
  const drop = easeOut((tt - 1.9) / 0.45);
  const roll = smooth((tt - 2.9) / 1.4);
  const sep = lerp(0, r * 1.25, split);
  const y = lerp(oy, gY - r, drop);
  const shift = roll * W * 0.3;
  const ax = ox - sep + shift;
  const bx = ox + sep + shift;
  const pulse = 1 + 0.12 * Math.sin(tt * 6);

  if (drop < 0.99) {
    glow(x, ox, oy, 34 * S, col, 0.6 * (1 - drop));
    const a = (1 - drop).toFixed(3);
    disc(x, ax, y, r * pulse * (1 - 0.15 * split), 'rgba(' + col + ',' + a + ')');
    disc(x, bx, y, r * pulse * (1 - 0.15 * split), 'rgba(' + col + ',' + a + ')');
    if (split > 0.05 && split < 0.95) {
      // the pinch neck
      x.fillStyle = 'rgba(' + col + ',' + a + ')';
      x.fillRect(ax, y - r * 0.5 * (1 - split), bx - ax, r * (1 - split));
    }
  }
  if (drop > 0.01) {
    x.save();
    x.globalAlpha = drop;
    bike(x, ax, bx, y, r, shift / r, smooth((tt - 2.3) / 0.4), 'rgb(220,240,250)');
    x.restore();
    for (let k = 0; k < 8; k++) {
      const age = (tt * 2 + k / 8) % 1;
      const a = (1 - age) * 0.7 * (roll > 0.02 && roll < 0.98 ? 1 : 0);
      if (a < 0.02) continue;
      disc(x, ax - r - age * 26 * S, gY - 2 * S - age * 8 * S * rnd(k, 3), 1.5 * S, 'rgba(200,220,230,' + a.toFixed(3) + ')');
    }
  }
  if (tt > 4.3) star(x, bx, gY - r * 2.6, 7 * S, twinkle((tt - 4.3) * 4, 8));

  payoff(x, tt, { cx: W * 0.3, cy: H * 0.24, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.18, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
