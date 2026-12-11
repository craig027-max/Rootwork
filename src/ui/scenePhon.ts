/* Phon (sound) — a ~7s story scene: in the dark separate grains of sand shiver on a skin,
   a stick drops and the drum booms, the grains jump, bold rings roll outward and
   separate notes bounce away, then three pictograms (telephone, microphone, symphony)
   snap together. No words unless opts.reveal; reduced motion is one frame. */

import { TAU, disc, glow, rr, type SceneFn } from './sceneUtil';
import { clamp01, lerp, loopVeil, payoff, rnd, smooth, star, storyScale, twinkle } from './sceneStory';

const PERIOD = 7.2;
const STILL_T = 6.4;
const HITS = [1.2, 2.0, 2.5, 3.0, 3.5];
const SAND = 26;

function note(x: CanvasRenderingContext2D, px: number, py: number, s: number, col: string): void {
  x.fillStyle = col;
  x.beginPath();
  x.ellipse(px, py, s * 0.55, s * 0.4, -0.4, 0, TAU);
  x.fill();
  x.fillRect(px + s * 0.4, py - s * 1.6, s * 0.18, s * 1.6);
  x.beginPath();
  x.moveTo(px + s * 0.58, py - s * 1.6);
  x.quadraticCurveTo(px + s * 1.2, py - s * 1.2, px + s * 0.9, py - s * 0.7);
  x.lineTo(px + s * 0.58, py - s * 1.2);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(220,236,246)';
    rr(x, -R * 0.36, -R * 0.66, R * 0.72, R * 1.32, R * 0.14);
    x.fill();
    x.fillStyle = 'rgb(60,200,190)';
    rr(x, -R * 0.27, -R * 0.52, R * 0.54, R * 0.92, R * 0.06);
    x.fill();
    disc(x, 0, R * 0.52, R * 0.07, 'rgb(60,80,100)');
  } else if (kind === 1) {
    disc(x, 0, -R * 0.3, R * 0.32, 'rgb(220,236,246)');
    x.strokeStyle = 'rgba(60,80,100,0.6)';
    x.lineWidth = R * 0.05;
    for (let k = -1; k <= 1; k++) {
      x.beginPath();
      x.moveTo(-R * 0.28, -R * 0.3 + k * R * 0.12);
      x.lineTo(R * 0.28, -R * 0.3 + k * R * 0.12);
      x.stroke();
    }
    x.fillStyle = 'rgb(60,200,190)';
    rr(x, -R * 0.12, R * 0.0, R * 0.24, R * 0.62, R * 0.08);
    x.fill();
  } else {
    note(x, -R * 0.3, R * 0.4, R * 0.42, 'rgb(255,214,90)');
    note(x, R * 0.25, R * 0.2, R * 0.42, 'rgb(120,230,220)');
  }
}

const LABELS = ['Telephone', 'Microphone', 'Symphony'];

export const phon: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? STILL_T : t % PERIOD;
  const S = storyScale(H);
  const col = pal[0] ?? '45,212,191';
  x.fillStyle = 'rgb(8,16,22)';
  x.fillRect(0, 0, W, H);

  const dx = W * 0.2;
  const topY = H * 0.62;
  const dw = Math.min(W * 0.14, 46 * S);
  const lit = smooth((tt - 0.9) / 0.5);

  // last hit and its strength
  let since = 9;
  for (const h of HITS) if (tt >= h) since = tt - h;
  const boom = Math.exp(-since * 7);

  /* the drum */
  x.save();
  x.globalAlpha = 0.25 + 0.75 * lit;
  x.fillStyle = 'rgb(200,60,70)';
  x.fillRect(dx - dw, topY, dw * 2, H * 0.3);
  x.strokeStyle = 'rgb(250,220,120)';
  x.lineWidth = 2 * S;
  for (let k = 0; k < 4; k++) {
    x.beginPath();
    x.moveTo(dx - dw + k * dw * 0.66, topY);
    x.lineTo(dx - dw + (k + 0.5) * dw * 0.66, topY + H * 0.3);
    x.stroke();
  }
  x.fillStyle = 'rgb(240,236,220)';
  x.beginPath();
  x.ellipse(dx, topY, dw, 6 * S * (1 - 0.3 * boom), 0, 0, TAU);
  x.fill();
  x.restore();

  /* separate sand grains on the skin: shiver in the dark, leap on each boom */
  for (let k = 0; k < SAND; k++) {
    const u = (rnd(k, 1) - 0.5) * 1.7;
    const gx = dx + u * dw * 0.9;
    const v = (40 + rnd(k, 2) * 50) * S * boom * 1.2;
    const hop = Math.max(0, v * since * 2.2 - 0.5 * 900 * S * since * since * boom) ;
    const shiver = Math.sin(tt * 40 + k) * 0.6 * S;
    disc(x, gx + shiver, topY - 1.5 * S - hop, 1.4 * S, 'rgba(255,240,200,0.95)');
  }

  /* the stick swings down on each hit */
  if (lit > 0.01) {
    const swing = since < 0.12 ? 0 : Math.min(1, (since - 0.12) * 4);
    const ang = lerp(0.35, -0.6, swing);
    x.save();
    x.translate(dx + dw * 1.3, topY - 26 * S);
    x.rotate(ang);
    x.strokeStyle = 'rgb(220,180,120)';
    x.lineWidth = 3.5 * S;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(-dw * 1.1, 22 * S);
    x.stroke();
    disc(x, -dw * 1.1, 22 * S, 4 * S, 'rgb(250,240,220)');
    x.restore();
  }

  /* bold rings roll outward from every hit */
  for (const h of HITS) {
    const age = tt - h;
    if (age < 0 || age > 2.2) continue;
    const r = age * W * 0.42;
    x.strokeStyle = 'rgba(' + col + ',' + (0.85 * (1 - age / 2.2)).toFixed(3) + ')';
    x.lineWidth = Math.max(2, 4 * S * (1 - age / 2.2));
    x.beginPath();
    x.arc(dx, topY, r, -0.9, 0.25);
    x.stroke();
  }
  glow(x, dx, topY, 40 * S * boom + 4, col, 0.6 * boom);

  /* separate notes bounce away to the right */
  for (let k = 0; k < 6; k++) {
    const t0 = 1.3 + k * 0.45;
    const age = tt - t0;
    if (age < 0) continue;
    const k2 = clamp01(age / 2.6);
    const nx = lerp(dx + dw, W * (0.62 + 0.06 * k), k2);
    const ny = topY - 10 * S - Math.abs(Math.sin(age * 5)) * 18 * S * (1 - k2) - k2 * H * 0.15 * rnd(k, 3);
    note(x, nx, ny, 7 * S, k % 2 ? 'rgba(255,214,90,0.95)' : 'rgba(' + col + ',0.95)');
  }
  if (tt > 3.8) star(x, dx, topY - 8 * S, 6 * S, twinkle((tt - 3.8) * 4, 8));

  payoff(x, tt, {
    cx: W * 0.55,
    cy: H * 0.22,
    R: Math.min(0.075 * W, 0.17 * H),
    S,
    spread: W * 0.18,
    t0: 4.4,
    draw: pictogram,
    labels: LABELS,
    reveal: opts?.reveal === true,
  });
  loopVeil(x, W, H, tt, PERIOD, still);
};
