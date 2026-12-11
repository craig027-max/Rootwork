/* Digit (finger) — a ~7s story scene: a glowing fingertip-ring swirl in the dark, a hand
   rises and its five fingers light up one by one, the pointer finger taps a grid and
   separate pixel squares light up where it lands, then three pictograms (digital, digitize,
   digitate) snap together. No numerals or letters. No words unless opts.reveal. */

import { TAU, disc, glow, leaf, rr, type SceneFn } from './sceneUtil';
import { easeBack, easeOut, lerp, loopVeil, payoff, rnd, smooth, star, storyScale, twinkle } from './sceneStory';

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    // digital: a grid of lit pixels
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const on = (r * 3 + c * 5) % 3 !== 0;
        x.fillStyle = on ? 'rgb(120,240,170)' : 'rgb(40,80,70)';
        x.fillRect(-R * 0.62 + c * R * 0.32, -R * 0.62 + r * R * 0.32, R * 0.26, R * 0.26);
      }
    }
  } else if (kind === 1) {
    // digitize: a fingertip turning into pixels
    x.fillStyle = 'rgb(255,214,170)';
    rr(x, -R * 0.62, -R * 0.2, R * 0.55, R * 0.4, R * 0.18);
    x.fill();
    for (let k = 0; k < 6; k++) {
      x.fillStyle = k % 2 ? 'rgb(120,240,170)' : 'rgb(60,200,140)';
      x.fillRect(R * 0.0 + (k % 3) * R * 0.22, -R * 0.22 + Math.floor(k / 3) * R * 0.22, R * 0.18, R * 0.18);
    }
  } else {
    // digitate: a finger-shaped leaf with five lobes
    for (let k = -2; k <= 2; k++) leaf(x, k * R * 0.22, -R * 0.1 - (2 - Math.abs(k)) * R * 0.08, k * 0.32, R * 0.4, 'rgb(110,220,120)', 'rgba(20,90,40,0.7)');
    x.strokeStyle = 'rgb(110,220,120)';
    x.lineWidth = R * 0.1;
    x.beginPath();
    x.moveTo(0, R * 0.2);
    x.lineTo(0, R * 0.65);
    x.stroke();
  }
}

const LABELS = ['Digital', 'Digitize', 'Digitate'];
const GRID = 5;

export const digit: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '182,232,74';
  const dim = smooth((tt - 1.2) / 0.8);
  x.fillStyle = 'rgb(' + Math.round(lerp(8, 18, dim)) + ',' + Math.round(lerp(12, 28, dim)) + ',' + Math.round(lerp(18, 44, dim)) + ')';
  x.fillRect(0, 0, W, H);

  /* mystery: swirl rings of a fingerprint glow in the dark */
  const myst = 1 - smooth((tt - 1.1) / 0.5);
  if (myst > 0.01) {
    const cx = W * 0.3;
    const cy = H * 0.5;
    glow(x, cx, cy, 36 * S, col, 0.35 * myst);
    x.strokeStyle = 'rgba(' + col + ',' + (0.8 * myst).toFixed(3) + ')';
    x.lineWidth = Math.max(1.2, 1.8 * S);
    for (let k = 1; k <= 4; k++) {
      x.beginPath();
      x.ellipse(cx, cy, (4 + k * 4.5) * S, (6 + k * 6) * S, 0, 0.5 + Math.sin(tt * 3) * 0.1, TAU - 0.6);
      x.stroke();
    }
  }

  /* a hand rises; fingers light one by one */
  const rise = easeOut((tt - 1.0) / 0.6);
  const hx = W * 0.3;
  const hy = lerp(H * 1.1, H * 0.78, rise);
  const fw = 7 * S;
  const lens = [20, 30, 33, 30, 22];
  const xs = [-2.1, -1.05, 0, 1.05, 2.0];
  const ang = [-0.5, -0.18, 0, 0.16, 0.45];
  if (rise > 0.01) {
    x.fillStyle = 'rgb(255,214,170)';
    rr(x, hx - fw * 2.9, hy - fw * 0.5, fw * 5.8, fw * 3.2, fw * 0.9);
    x.fill();
    for (let i = 0; i < 5; i++) {
      const lit = smooth((tt - (1.7 + i * 0.28)) / 0.25);
      const len = (lens[i] ?? 25) * S;
      const up = i === 1 ? easeBack((tt - 3.2) / 0.3) * 0.0 : 0;
      x.save();
      x.translate(hx + (xs[i] ?? 0) * fw * 1.1, hy);
      x.rotate(ang[i] ?? 0);
      x.fillStyle = 'rgb(255,214,170)';
      rr(x, -fw * 0.5, -len - up, fw, len + fw * 0.5, fw * 0.5);
      x.fill();
      x.restore();
      if (lit > 0.01) {
        const tipx = hx + (xs[i] ?? 0) * fw * 1.1 + Math.sin(ang[i] ?? 0) * len;
        const tipy = hy - Math.cos(ang[i] ?? 0) * len;
        glow(x, tipx, tipy, 12 * S * (1 + (1 - lit)), col, 0.8 * lit);
        disc(x, tipx, tipy, 3 * S * lit, 'rgb(240,255,210)');
      }
    }
  }

  /* the grid screen on the right; the pointer taps it and separate squares light up */
  const scr = easeBack((tt - 2.5) / 0.4);
  const cell = Math.min(W * 0.045, 12 * S);
  const gx = W * 0.62;
  const gy = H * 0.5 - (cell * GRID) / 2;
  if (scr > 0.01) {
    x.save();
    x.translate(gx + (cell * GRID) / 2, H * 0.5);
    x.scale(scr, scr);
    x.translate(-(gx + (cell * GRID) / 2), -H * 0.5);
    x.fillStyle = 'rgb(20,40,50)';
    rr(x, gx - 4 * S, gy - 4 * S, cell * GRID + 8 * S, cell * GRID + 8 * S, 4 * S);
    x.fill();
    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        const i = r * GRID + c;
        const t0 = 3.1 + ((i * 7) % 25) * 0.04;
        const on = smooth((tt - t0) / 0.15);
        const pat = (r + c * 2) % 3 !== 0;
        x.fillStyle = pat && on > 0.01 ? 'rgba(' + col + ',' + on.toFixed(3) + ')' : 'rgb(36,60,70)';
        x.fillRect(gx + c * cell + 1, gy + r * cell + 1, cell - 2, cell - 2);
      }
    }
    x.restore();
    // pointer finger arcs over and taps
    const tap = smooth((tt - 2.9) / 0.4) * (1 - smooth((tt - 4.1) / 0.3));
    if (tap > 0.01) {
      const tx = lerp(hx, gx + cell * 2, tap) + 0;
      const ty = lerp(hy - 33 * S, gy + cell * 2 + Math.sin(tt * 18) * 3 * S, tap) - Math.sin(tap * Math.PI) * 14 * S;
      x.fillStyle = 'rgb(255,214,170)';
      rr(x, tx - fw * 0.5, ty, fw, 22 * S, fw * 0.5);
      x.fill();
      for (let k = 0; k < 8; k++) {
        const age = (tt * 3 + k / 8) % 1;
        disc(x, tx + (rnd(k, 1) - 0.5) * 26 * S * age, ty - age * 14 * S, 1.3 * S, 'rgba(' + col + ',' + (1 - age).toFixed(3) + ')');
      }
    }
  }
  if (tt > 4.0) star(x, gx + cell * GRID, gy, 6 * S, twinkle((tt - 4.0) * 4, 8));

  payoff(x, tt, { cx: W * 0.45, cy: H * 0.2, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.18, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
