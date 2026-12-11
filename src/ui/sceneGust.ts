/* Gust (taste) — a ~7s story scene: an empty cone glows in the dark; scoops plop on one at a
   time, separate sprinkles shower down onto them, a face leans in and licks — and its eyes
   squeeze shut in delight with a burst of little hearts-sparks, then three pictograms (gusto,
   disgust, gustatory) snap together. No words unless opts.reveal. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const SCOOPS = ['255,170,200', '255,240,200', '150,100,70'];

function face(x: CanvasRenderingContext2D, px: number, py: number, r: number, mood: number): void {
  disc(x, px, py, r, 'rgb(255,210,90)');
  x.strokeStyle = 'rgb(60,40,30)';
  x.lineWidth = Math.max(1.5, r * 0.1);
  x.lineCap = 'round';
  for (const s of [-1, 1]) {
    x.beginPath();
    if (mood > 0) x.arc(px + s * r * 0.35, py - r * 0.15, r * 0.14, Math.PI * 1.1, Math.PI * 1.9);
    else {
      x.moveTo(px + s * r * 0.45, py - r * 0.3);
      x.lineTo(px + s * r * 0.22, py - r * 0.15);
    }
    x.stroke();
  }
  x.beginPath();
  if (mood > 0) x.arc(px, py + r * 0.1, r * 0.4, 0.2, Math.PI - 0.2);
  else {
    x.moveTo(px - r * 0.4, py + r * 0.4);
    for (let k = 1; k <= 4; k++) x.lineTo(px - r * 0.4 + k * r * 0.2, py + r * (k % 2 ? 0.3 : 0.4));
  }
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    face(x, 0, 0, R * 0.5, 1);
  } else if (kind === 1) {
    face(x, 0, 0, R * 0.5, -1);
    x.fillStyle = 'rgba(120,200,90,0.5)';
    x.beginPath();
    x.arc(0, 0, R * 0.5, 0, TAU);
    x.fill();
  } else {
    // gustatory: a tongue dotted with taste buds
    x.fillStyle = 'rgb(255,120,150)';
    x.beginPath();
    x.ellipse(0, R * 0.05, R * 0.35, R * 0.5, 0, 0, TAU);
    x.fill();
    for (let k = 0; k < 7; k++) disc(x, (rnd(k, 1) - 0.5) * R * 0.45, (rnd(k, 2) - 0.4) * R * 0.7, R * 0.05, 'rgb(255,190,210)');
  }
}

const LABELS = ['Gusto', 'Disgust', 'Gustatory'];

export const gust: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '244,114,182';
  x.fillStyle = 'rgb(18,10,18)';
  x.fillRect(0, 0, W, H);
  const cx = W * 0.32;
  const cy = H * 0.95;
  const cw = H * 0.12;
  const ch = H * 0.3;
  if (tt < 0.8) glow(x, cx, cy - ch, H * 0.3, '230,180,110', 0.4);
  x.fillStyle = 'rgb(220,160,90)';
  x.beginPath();
  x.moveTo(cx - cw, cy - ch);
  x.lineTo(cx + cw, cy - ch);
  x.lineTo(cx, cy);
  x.fill();
  let top = cy - ch;
  SCOOPS.forEach((c, k) => {
    const p = easeBack(Math.min(1, Math.max(0, (tt - (0.6 + k * 0.4)) / 0.35)));
    if (p <= 0.01) return;
    const r = cw * 1.05;
    const sy = lerp(-r, top - r * 0.7, Math.min(1, p));
    disc(x, cx, sy, r * Math.min(1, p), 'rgb(' + c + ')');
    if (p >= 1) top = sy - r * 0.3;
  });
  // sprinkles shower down: separate specks
  const SPR = ['255,90,90', '90,170,255', '255,230,90', '120,220,120'];
  for (let i = 0; i < 16; i++) {
    const st = 1.9 + rnd(i, 1) * 0.5;
    const u = Math.min(1, Math.max(0, (tt - st) / 0.5));
    if (u <= 0) continue;
    const px = cx + (rnd(i, 2) - 0.5) * cw * 1.6;
    const py = lerp(-4, top + cw * 0.2 + rnd(i, 3) * cw * 1.2, u);
    disc(x, px, py, Math.min(2.8, Math.max(2, 1.8 * S)), 'rgb(' + (SPR[i % 4] ?? '255,255,255') + ')');
  }
  // a face leans in, licks, and beams
  const fk = smooth((tt - 2.6) / 0.5);
  if (fk > 0.01) {
    const fr = H * 0.2;
    const fx = lerp(W * 1.1, cx + cw * 3.2, fk);
    const fy = top + fr * 0.4;
    face(x, fx, fy, fr, tt > 3.2 ? 1 : 0.5);
    if (tt > 2.9 && tt < 3.3) {
      x.fillStyle = 'rgb(255,120,150)';
      x.beginPath();
      x.ellipse(fx - fr * 0.9, fy + fr * 0.2, fr * 0.35, fr * 0.15, 0, 0, TAU);
      x.fill();
    }
    const u = tt - 3.3;
    if (u > 0 && u < 1.2) {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        disc(x, fx + Math.cos(a) * fr * (1.2 + u * 1.5), fy + Math.sin(a) * fr * (1.2 + u * 1.5), 2 * S, 'rgba(' + col + ',' + (1 - u / 1.2).toFixed(3) + ')');
      }
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
