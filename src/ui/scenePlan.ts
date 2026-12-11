/* Plan (flat) — a ~7s story scene: a lumpy mound of dough sits in the dark, a rolling pin rolls
   across and back, puffing separate specks of flour, and the lumps press down into one level sheet
   that a cutter stamps a star from; then three pictograms (Plane, Planar, Planisphere) snap
   together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(130,200,250)';
    x.beginPath();
    x.moveTo(-R * 0.6, R * 0.35);
    x.lineTo(-R * 0.2, -R * 0.35);
    x.lineTo(R * 0.6, -R * 0.35);
    x.lineTo(R * 0.2, R * 0.35);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    // a spirit level, bubble centred
    x.fillStyle = 'rgb(250,200,70)';
    x.fillRect(-R * 0.65, -R * 0.18, R * 1.3, R * 0.36);
    x.fillStyle = 'rgb(170,240,170)';
    x.fillRect(-R * 0.22, -R * 0.1, R * 0.44, R * 0.2);
    disc(x, 0, 0, R * 0.07, 'rgb(250,255,250)');
  } else {
    disc(x, 0, 0, R * 0.62, 'rgb(40,60,120)');
    for (let k = 0; k < 7; k++) disc(x, Math.cos(k * 2.3) * R * 0.4 * ((k % 3) / 3 + 0.3), Math.sin(k * 2.3) * R * 0.4 * ((k % 3) / 3 + 0.3), R * 0.07, 'rgb(250,240,180)');
  }
}

const LABELS = ['Plane', 'Planar', 'Planisphere'];

export const plan: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,10,20)';
  x.fillRect(0, 0, W, H);

  const table = H * 0.8;
  x.fillStyle = 'rgb(120,80,50)';
  x.fillRect(0, table, W, H - table);
  // the pin rolls right then back
  const roll1 = smooth((tt - 0.8) / 1.2);
  const roll2 = smooth((tt - 2.1) / 1.0);
  const pinX = lerp(lerp(W * 0.1, W * 0.88, roll1), W * 0.5, roll2);
  const pressed = (px: number): number => {
    const passed = roll2 > 0 ? 1 : px < pinX ? 1 : 0;
    return passed;
  };
  const left = W * 0.12;
  const right = W * 0.86;
  const flatH = H * 0.06;
  x.fillStyle = 'rgb(245,220,170)';
  x.beginPath();
  x.moveTo(left, table);
  for (let k = 0; k <= 32; k++) {
    const px = left + (k / 32) * (right - left);
    const lump = H * 0.18 * (0.5 + 0.5 * Math.sin(k * 0.9)) + H * 0.06;
    const hgt = pressed(px) ? flatH : lump;
    x.lineTo(px, table - hgt);
  }
  x.lineTo(right, table);
  x.closePath();
  x.fill();
  // rolling pin
  const show = 1 - smooth((tt - 3.2) / 0.5);
  if (show > 0.01 && tt > 0.5) {
    const pr = H * 0.11;
    const py = table - flatH - pr;
    x.globalAlpha = show;
    disc(x, pinX, py, pr, 'rgb(205,155,105)');
    const spin = -(pinX / pr);
    x.strokeStyle = 'rgb(150,100,60)';
    x.lineWidth = Math.max(2, 2 * S);
    x.beginPath();
    x.moveTo(pinX, py);
    x.lineTo(pinX + Math.cos(spin) * pr, py + Math.sin(spin) * pr);
    x.stroke();
    disc(x, pinX, py, pr * 0.3, 'rgb(160,110,70)');
    x.globalAlpha = 1;
  }
  // flour: separate specks puffing up behind the pin
  for (let i = 0; i < 26; i++) {
    const st = 0.9 + rnd(i, 1) * 2.0;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const ox = lerp(left, right, rnd(i, 2));
    disc(x, ox + (rnd(i, 3) - 0.5) * u * W * 0.08, table - flatH - Math.sin(u * Math.PI * 0.8) * H * (0.1 + rnd(i, 4) * 0.25), dot(S), 'rgba(255,250,240,' + (1 - u).toFixed(3) + ')');
  }
  // a star is stamped out of the level sheet
  const st = easeBack((tt - 3.5) / 0.45);
  if (st > 0.01) {
    const sx = W * 0.72;
    const sy = lerp(table - flatH * 0.5, H * 0.55, st);
    x.fillStyle = 'rgb(255,200,90)';
    x.beginPath();
    for (let k = 0; k < 10; k++) {
      const r = (k % 2 === 0 ? H * 0.11 : H * 0.05) * Math.min(1, st);
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      if (k === 0) x.moveTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r);
      else x.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r);
    }
    x.closePath();
    x.fill();
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
