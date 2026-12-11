/* Uni (one) — a ~7s story scene: separate sparks drift apart in the dark, swirl together
   and merge into one bright orb, the orb drops and becomes a single wheel, a rider rolls
   across on a unicycle kicking up separate dust, then three pictograms (unicorn,
   unicycle, uniform) snap together. No words unless opts.reveal; reduced motion is one frame. */

import { TAU, disc, glow, person, type SceneFn } from './sceneUtil';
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

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    // unicorn head with one horn
    x.fillStyle = 'rgb(250,246,255)';
    x.beginPath();
    x.ellipse(R * 0.05, R * 0.05, R * 0.32, R * 0.5, -0.5, 0, TAU);
    x.fill();
    x.beginPath();
    x.ellipse(-R * 0.25, R * 0.35, R * 0.28, R * 0.18, -0.3, 0, TAU);
    x.fill();
    x.fillStyle = 'rgb(255,214,90)';
    x.beginPath();
    x.moveTo(R * 0.12, -R * 0.38);
    x.lineTo(R * 0.45, -R * 0.85);
    x.lineTo(R * 0.28, -R * 0.3);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(200,140,255)';
    x.beginPath();
    x.ellipse(R * 0.38, -R * 0.05, R * 0.14, R * 0.42, -0.4, 0, TAU);
    x.fill();
    disc(x, -R * 0.02, -R * 0.08, R * 0.06, 'rgb(40,30,60)');
  } else if (kind === 1) {
    wheel(x, 0, R * 0.32, R * 0.32, 0.4, 'rgb(200,190,255)');
    x.strokeStyle = 'rgb(200,190,255)';
    x.lineWidth = R * 0.1;
    x.beginPath();
    x.moveTo(0, R * 0.32);
    x.lineTo(0, -R * 0.45);
    x.stroke();
    x.fillStyle = 'rgb(255,140,170)';
    x.fillRect(-R * 0.24, -R * 0.58, R * 0.48, R * 0.14);
  } else {
    // uniform: a shirt
    x.fillStyle = 'rgb(110,160,255)';
    x.beginPath();
    x.moveTo(-R * 0.25, -R * 0.55);
    x.lineTo(-R * 0.7, -R * 0.3);
    x.lineTo(-R * 0.52, R * 0.0);
    x.lineTo(-R * 0.38, -R * 0.08);
    x.lineTo(-R * 0.38, R * 0.6);
    x.lineTo(R * 0.38, R * 0.6);
    x.lineTo(R * 0.38, -R * 0.08);
    x.lineTo(R * 0.52, R * 0.0);
    x.lineTo(R * 0.7, -R * 0.3);
    x.lineTo(R * 0.25, -R * 0.55);
    x.lineTo(0, -R * 0.35);
    x.closePath();
    x.fill();
    disc(x, 0, -R * 0.05, R * 0.06, 'rgb(250,250,255)');
    disc(x, 0, R * 0.2, R * 0.06, 'rgb(250,250,255)');
  }
}

const LABELS = ['Unicorn', 'Unicycle', 'Uniform'];
const SPARKS = 24;

export const uni: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '177,140,255';
  const day = smooth((tt - 2.2) / 0.8);
  x.fillStyle = 'rgb(' + Math.round(lerp(10, 40, day)) + ',' + Math.round(lerp(8, 30, day)) + ',' + Math.round(lerp(26, 80, day)) + ')';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.9;
  if (day > 0.01) {
    x.fillStyle = 'rgba(70,56,120,' + day.toFixed(3) + ')';
    x.fillRect(0, gY, W, H - gY);
  }

  /* separate sparks swirl in and merge into one orb */
  const ox = W * 0.5;
  const oy = H * 0.45;
  const merge = smooth((tt - 0.5) / 1.4);
  const wr = 16 * S;
  if (tt < 2.4) {
    for (let k = 0; k < SPARKS; k++) {
      const a = rnd(k, 1) * TAU + tt * (1 + merge * 3);
      const d = lerp(W * 0.1 + rnd(k, 2) * W * 0.35, 0, merge);
      const sx = ox + Math.cos(a) * d;
      const sy = oy + Math.sin(a) * d * 0.5;
      disc(x, sx, sy, 1.6 * S, 'rgba(' + col + ',' + (0.6 + 0.4 * twinkle(tt * 6 + k, 2)).toFixed(3) + ')');
    }
  }
  const orb = smooth((tt - 1.5) / 0.4);
  /* the orb drops to the ground and becomes a wheel that rolls across */
  const drop = easeOut((tt - 2.2) / 0.4);
  const roll = smooth((tt - 2.7) / 1.6);
  const wx = lerp(ox, W * 0.84, roll);
  const wy = lerp(oy, gY - wr, drop);
  if (orb > 0.01 && tt < 2.6) glow(x, wx, wy, 30 * S, col, 0.7 * orb * (1 - drop));
  if (orb > 0.01) {
    if (tt < 2.4) disc(x, wx, wy, wr * orb, 'rgba(' + col + ',' + (1 - drop).toFixed(3) + ')');
    if (drop > 0.01) {
      const spin = (wx - ox) / wr;
      wheel(x, wx, wy, wr, spin, 'rgba(230,226,255,' + drop.toFixed(3) + ')');
      const rider = smooth((tt - 2.5) / 0.3);
      if (rider > 0.01) {
        x.save();
        x.globalAlpha = rider;
        x.strokeStyle = 'rgb(230,226,255)';
        x.lineWidth = 2.5 * S;
        x.beginPath();
        x.moveTo(wx, wy);
        x.lineTo(wx, wy - wr * 1.9);
        x.stroke();
        x.translate(wx, wy - wr * 1.6);
        x.scale(S * 0.75, S * 0.75);
        person(x, 0, 0, '255,220,170', tt * 6);
        x.restore();
      }
      // separate dust puffs behind the rolling wheel
      for (let k = 0; k < 8; k++) {
        const age = (tt * 2 + k / 8) % 1;
        const a = (1 - age) * 0.7 * (roll > 0.02 && roll < 0.98 ? 1 : 0);
        if (a < 0.02) continue;
        disc(x, wx - wr - age * 26 * S, gY - 2 * S - age * 8 * S * rnd(k, 3), 1.5 * S, 'rgba(210,200,240,' + a.toFixed(3) + ')');
      }
    }
  }
  if (tt > 4.3) star(x, W * 0.84, gY - wr * 3.6, 7 * S, twinkle((tt - 4.3) * 4, 8));

  payoff(x, tt, { cx: W * 0.36, cy: H * 0.24, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.18, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
