/* Prim (first) — a ~7s story scene: a row of runners waits in the dark; a flash, and they
   dash for a ribbon across the track; one pulls ahead and breaks the tape first, and a burst
   of separate confetti flies, then three pictograms (primary, primer, primitive) snap
   together. No numerals or words unless opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, glow, rr, type SceneFn } from './sceneUtil';
import { easeOut, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const RUN = ['255,90,90', '90,170,255', '255,214,90', '120,220,140'];

function runner(x: CanvasRenderingContext2D, px: number, gY: number, s: number, c: string, ph: number): void {
  disc(x, px + s * 0.08, gY - s * 0.9, s * 0.13, 'rgb(' + c + ')');
  x.strokeStyle = 'rgb(' + c + ')';
  x.lineCap = 'round';
  x.lineWidth = s * 0.12;
  x.beginPath();
  x.moveTo(px + s * 0.05, gY - s * 0.75);
  x.lineTo(px - s * 0.03, gY - s * 0.4);
  x.stroke();
  x.lineWidth = s * 0.08;
  const a = Math.sin(ph) * s * 0.22;
  x.beginPath();
  x.moveTo(px - s * 0.03, gY - s * 0.4);
  x.lineTo(px + a, gY);
  x.moveTo(px - s * 0.03, gY - s * 0.4);
  x.lineTo(px - a, gY);
  x.moveTo(px + s * 0.04, gY - s * 0.65);
  x.lineTo(px + s * 0.04 - a * 0.8, gY - s * 0.45);
  x.moveTo(px + s * 0.04, gY - s * 0.65);
  x.lineTo(px + s * 0.04 + a * 0.8, gY - s * 0.45);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    // primary: three paint blobs — red, yellow, blue
    disc(x, -R * 0.3, R * 0.15, R * 0.22, 'rgb(240,60,60)');
    disc(x, R * 0.3, R * 0.15, R * 0.22, 'rgb(60,120,240)');
    disc(x, 0, -R * 0.28, R * 0.22, 'rgb(250,210,40)');
  } else if (kind === 1) {
    // primer: a paint roller laying the first coat
    x.fillStyle = 'rgb(240,240,250)';
    rr(x, -R * 0.55, -R * 0.45, R * 0.9, R * 0.3, R * 0.1);
    x.fill();
    x.fillStyle = 'rgb(160,170,190)';
    x.fillRect(R * 0.3, -R * 0.3, R * 0.07, R * 0.45);
    x.fillRect(-R * 0.05, R * 0.12, R * 0.42, R * 0.07);
    x.fillRect(-R * 0.05, R * 0.12, R * 0.07, R * 0.45);
  } else {
    // primitive: a stone axe
    x.fillStyle = 'rgb(160,110,70)';
    x.save();
    x.rotate(0.5);
    x.fillRect(-R * 0.05, -R * 0.5, R * 0.1, R * 1.0);
    x.restore();
    x.fillStyle = 'rgb(150,150,160)';
    x.beginPath();
    x.ellipse(R * 0.18, -R * 0.3, R * 0.28, R * 0.16, 0.5, 0, TAU);
    x.fill();
  }
}

const LABELS = ['Primary', 'Primer', 'Primitive'];

export const prim: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '6,182,212';
  x.fillStyle = 'rgb(10,14,22)';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.92;
  x.fillStyle = 'rgb(120,60,50)';
  x.fillRect(0, gY, W, H - gY);
  const fin = W * 0.8;
  const tapeY = gY - H * 0.32;
  const s = H * 0.42;
  const go = tt > 1.0;
  const run = Math.max(0, tt - 1.0);
  if (tt > 0.95 && tt < 1.15) glow(x, W * 0.12, H * 0.5, H * 0.6, '255,255,255', 0.5);
  // the tape: whole until the leader hits it, then two loose ends
  const win = 1.9;
  const broke = tt > win;
  x.fillStyle = 'rgb(255,255,255)';
  x.fillRect(fin - 1.5, tapeY - H * 0.25, 3, H * 0.25 + (gY - tapeY));
  x.strokeStyle = 'rgb(' + col + ')';
  x.lineWidth = Math.max(1.5, 2 * S);
  x.beginPath();
  if (!broke) {
    x.moveTo(fin, tapeY);
    x.lineTo(fin + W * 0.12, tapeY);
  } else {
    const fl = smooth((tt - win) / 0.4);
    x.moveTo(fin + W * 0.12, tapeY);
    x.lineTo(fin + W * 0.12 - W * 0.06, tapeY + fl * H * 0.2);
  }
  x.stroke();
  RUN.forEach((c, k) => {
    const speed = k === 2 ? 1 : 0.8 - k * 0.04;
    const startX = W * 0.06 + k * W * 0.03;
    const px = go ? Math.min(W * 1.1, startX + easeOut(Math.min(1, run / 2.6)) * (fin - startX + W * 0.25) * speed * (1 / 0.9)) : startX;
    runner(x, px, gY - k * 2 * S, s * (1 - k * 0.05), c, go ? run * 18 + k : 0);
  });
  // confetti burst at the tape
  const u = tt - win;
  if (u > 0 && u < 2.2) {
    for (let i = 0; i < 20; i++) {
      const a = -Math.PI / 2 + (rnd(i, 1) - 0.5) * 2.4;
      const v = H * (0.6 + 0.6 * rnd(i, 2));
      const px = fin + Math.cos(a) * v * u;
      const py = tapeY + Math.sin(a) * v * u + H * 0.9 * u * u;
      if (py > gY) continue;
      disc(x, px, py, Math.min(3, Math.max(2.2, 2 * S)), 'rgb(' + (RUN[i % 4] ?? '255,255,255') + ')');
    }
  }
  void lerp;

  payoff(x, tt, { cx: W * 0.45, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.26, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
