/* Avi (bird) — a ~7s story scene: a lone feather drifts down through the dark, the sky
   brightens, a bird sweeps in flapping with big wings and separate feathers shaking loose,
   more birds join into a V formation across the sun, then three pictograms (aviary, avian,
   aviation) snap together. No words unless opts.reveal; reduced motion is one frame. */

import { TAU, disc, glow, rr, type SceneFn } from './sceneUtil';
import { easeOut, lerp, loopVeil, payoff, smooth, star, storyScale, twinkle } from './sceneStory';

function bird(x: CanvasRenderingContext2D, px: number, py: number, s: number, flap: number, col: string): void {
  x.save();
  x.translate(px, py);
  x.fillStyle = col;
  x.beginPath();
  x.ellipse(0, 0, s * 0.9, s * 0.42, 0, 0, TAU);
  x.fill();
  disc(x, s * 0.85, -s * 0.18, s * 0.3, col);
  x.fillStyle = 'rgb(255,170,60)';
  x.beginPath();
  x.moveTo(s * 1.1, -s * 0.2);
  x.lineTo(s * 1.5, -s * 0.1);
  x.lineTo(s * 1.1, -s * 0.0);
  x.closePath();
  x.fill();
  x.fillStyle = col;
  x.beginPath();
  x.moveTo(-s * 0.2, 0);
  x.quadraticCurveTo(-s * 0.1, -s * 1.6 * flap, s * 0.6, -s * 1.1 * flap);
  x.quadraticCurveTo(s * 0.2, -s * 0.4 * flap, s * 0.5, 0);
  x.closePath();
  x.fill();
  x.beginPath();
  x.moveTo(-s * 0.8, 0);
  x.lineTo(-s * 1.5, -s * 0.15);
  x.lineTo(-s * 1.4, s * 0.25);
  x.closePath();
  x.fill();
  x.restore();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    // aviary: a cage with a bird
    bird(x, 0, R * 0.12, R * 0.2, 0.4, 'rgb(90,210,250)');
    x.strokeStyle = 'rgb(230,240,250)';
    x.lineWidth = R * 0.06;
    for (let k = -3; k <= 3; k++) {
      x.beginPath();
      x.moveTo(k * R * 0.2, -R * 0.45);
      x.lineTo(k * R * 0.2, R * 0.55);
      x.stroke();
    }
    x.beginPath();
    x.arc(0, -R * 0.45, R * 0.6, Math.PI, TAU);
    x.stroke();
    x.beginPath();
    x.moveTo(-R * 0.65, R * 0.55);
    x.lineTo(R * 0.65, R * 0.55);
    x.stroke();
  } else if (kind === 1) {
    // avian: a feather
    x.save();
    x.rotate(-0.6);
    x.fillStyle = 'rgb(90,210,250)';
    x.beginPath();
    x.ellipse(0, 0, R * 0.28, R * 0.7, 0, 0, TAU);
    x.fill();
    x.strokeStyle = 'rgb(20,80,120)';
    x.lineWidth = R * 0.06;
    x.beginPath();
    x.moveTo(0, -R * 0.7);
    x.lineTo(0, R * 0.78);
    x.stroke();
    x.restore();
  } else {
    // aviation: a plane
    x.fillStyle = 'rgb(240,246,255)';
    x.beginPath();
    x.ellipse(0, 0, R * 0.7, R * 0.15, -0.25, 0, TAU);
    x.fill();
    x.beginPath();
    x.moveTo(-R * 0.1, -R * 0.05);
    x.lineTo(-R * 0.35, -R * 0.62);
    x.lineTo(R * 0.05, -R * 0.1);
    x.closePath();
    x.fill();
    x.beginPath();
    x.moveTo(-R * 0.1, R * 0.0);
    x.lineTo(-R * 0.5, R * 0.45);
    x.lineTo(R * 0.1, R * 0.05);
    x.closePath();
    x.fill();
    rr(x, -R * 0.68, -R * 0.2, R * 0.22, R * 0.2, R * 0.04);
    x.fill();
  }
}

const LABELS = ['Aviary', 'Avian', 'Aviation'];
const FEATHERS = 12;

export const avi: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '90,210,250';
  const day = smooth((tt - 1.2) / 1.2);
  const sky = x.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, 'rgb(' + Math.round(lerp(8, 80, day)) + ',' + Math.round(lerp(10, 170, day)) + ',' + Math.round(lerp(26, 240, day)) + ')');
  sky.addColorStop(1, 'rgb(' + Math.round(lerp(14, 255, day)) + ',' + Math.round(lerp(12, 226, day)) + ',' + Math.round(lerp(30, 170, day)) + ')');
  x.fillStyle = sky;
  x.fillRect(0, 0, W, H);
  const sx = W * 0.82;
  const sy = H * 0.34;
  glow(x, sx, sy, 50 * S, '255,236,170', 0.5 * day);
  disc(x, sx, sy, 13 * S * day, 'rgb(255,234,140)');

  /* mystery: one feather drifts down, glowing, before anything else is seen */
  const fa = 1 - smooth((tt - 1.6) / 0.6);
  if (fa > 0.01) {
    const u = (tt * 0.4) % 1;
    const fx = W * 0.5 + Math.sin(u * 8) * 20 * S;
    const fy = H * 0.05 + u * H * 0.8;
    glow(x, fx, fy, 14 * S, col, 0.5 * fa);
    x.save();
    x.translate(fx, fy);
    x.rotate(Math.sin(u * 8) * 0.6);
    x.fillStyle = 'rgba(' + col + ',' + fa.toFixed(3) + ')';
    x.beginPath();
    x.ellipse(0, 0, 3 * S, 9 * S, 0, 0, TAU);
    x.fill();
    x.restore();
  }

  /* the first bird sweeps in, flapping */
  const lead = easeOut((tt - 1.4) / 1.6);
  const flap = (ph: number): number => 0.35 + 0.65 * Math.abs(Math.sin(tt * 9 + ph));
  const bx = lerp(-W * 0.1, W * 0.5, lead);
  const by = lerp(H * 0.7, H * 0.4, lead) + Math.sin(tt * 3) * 3 * S;
  if (tt > 1.3) bird(x, bx, by, 10 * S, flap(0), 'rgb(40,50,90)');

  /* separate feathers shake loose and spin down */
  if (tt > 1.8) {
    for (let k = 0; k < FEATHERS; k++) {
      const age = (tt * 0.9 + k / FEATHERS) % 1;
      const ox = bx - 10 * S - age * 30 * S + Math.sin(age * 6 + k) * 8 * S;
      const oy = by + 4 * S + age * H * 0.4;
      x.save();
      x.translate(ox, oy);
      x.rotate(age * 5 + k);
      x.fillStyle = 'rgba(255,255,255,' + (0.9 * (1 - age)).toFixed(3) + ')';
      x.beginPath();
      x.ellipse(0, 0, 1.2 * S, 3.2 * S, 0, 0, TAU);
      x.fill();
      x.restore();
      // a tiny glint trails each loose feather
      disc(x, ox + 5 * S, oy - 4 * S, 1.1 * S, 'rgba(255,255,255,' + (0.8 * (1 - age)).toFixed(3) + ')');
    }
  }

  /* the flock joins in a V and crosses the sun */
  const flock = smooth((tt - 2.6) / 1.2);
  if (flock > 0.01) {
    for (let i = 1; i <= 4; i++) {
      const side = i % 2 ? 1 : -1;
      const rank = Math.ceil(i / 2);
      const fx = lerp(-W * 0.15, bx - rank * 16 * S, flock);
      const fy = lerp(H * 0.2 + side * 10 * S, by + side * rank * 9 * S, flock);
      bird(x, fx, fy, 8 * S, flap(i), 'rgb(50,64,110)');
    }
  }
  if (tt > 4.0) star(x, bx + 12 * S, by - 12 * S, 6 * S, twinkle((tt - 4.0) * 4, 8));

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.2, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.2, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
