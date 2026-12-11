/* Insul (island) — a ~7s story scene: a dark night sea rolls, a tiny bump shows on the horizon,
   then a sandy mound rises out of the waves, a palm sprouts and pops its fronds, the sun comes up,
   separate spray drops splash off the shore and a gull glides past; then three pictograms
   (Peninsula, Insulate, Insulin) snap together. No words unless opts.reveal; reduced motion is
   one calm frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    // peninsula: land reaching into blue water
    disc(x, 0, 0, R * 0.72, 'rgb(70,150,220)');
    x.fillStyle = 'rgb(90,190,100)';
    x.beginPath();
    x.moveTo(-R * 0.55, R * 0.5);
    x.lineTo(-R * 0.2, R * 0.05);
    x.quadraticCurveTo(-R * 0.05, -R * 0.55, R * 0.12, -R * 0.2);
    x.lineTo(R * 0.25, R * 0.55);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    // insulate: a warm mitten
    x.fillStyle = 'rgb(230,90,80)';
    x.beginPath();
    x.ellipse(R * 0.05, -R * 0.1, R * 0.36, R * 0.48, 0, 0, TAU);
    x.fill();
    x.beginPath();
    x.ellipse(-R * 0.36, R * 0.02, R * 0.13, R * 0.24, -0.6, 0, TAU);
    x.fill();
    x.fillStyle = 'rgb(250,240,230)';
    x.fillRect(-R * 0.32, R * 0.3, R * 0.74, R * 0.26);
  } else {
    // insulin: a little vial and a drop
    x.fillStyle = 'rgb(235,240,250)';
    x.fillRect(-R * 0.3, -R * 0.35, R * 0.4, R * 0.85);
    x.fillStyle = 'rgb(120,190,240)';
    x.fillRect(-R * 0.3, R * 0.05, R * 0.4, R * 0.45);
    x.fillStyle = 'rgb(80,110,200)';
    x.fillRect(-R * 0.34, -R * 0.55, R * 0.48, R * 0.22);
    x.fillStyle = 'rgb(120,190,240)';
    x.beginPath();
    x.moveTo(R * 0.45, -R * 0.2);
    x.quadraticCurveTo(R * 0.7, R * 0.15, R * 0.45, R * 0.25);
    x.quadraticCurveTo(R * 0.2, R * 0.15, R * 0.45, -R * 0.2);
    x.fill();
  }
}

const LABELS = ['Peninsula', 'Insulate', 'Insulin'];

export const insul: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(8,14,30)';
  x.fillRect(0, 0, W, H);
  const horizon = H * 0.66;
  const sun = smooth((tt - 1.6) / 1.2);
  if (sun > 0.01) {
    glow(x, W * 0.8, horizon, H * 0.7, '255,170,90', 0.45 * sun);
    disc(x, W * 0.8, lerp(horizon + H * 0.1, horizon - H * 0.2, sun), H * 0.1, 'rgb(255,200,110)');
  }
  // sea
  x.fillStyle = 'rgb(22,58,104)';
  x.fillRect(0, horizon, W, H - horizon);
  x.strokeStyle = 'rgba(140,200,255,0.45)';
  x.lineWidth = Math.max(1.5, 1.4 * S);
  for (let r = 0; r < 3; r++) {
    const y = horizon + (H - horizon) * (0.3 + r * 0.28);
    x.beginPath();
    for (let k = 0; k <= 24; k++) {
      const px = (k / 24) * W;
      const py = y + Math.sin(k * 1.3 + tt * 2.4 + r) * 2.2 * S;
      if (k === 0) x.moveTo(px, py);
      else x.lineTo(px, py);
    }
    x.stroke();
  }
  // the island rises out of the sea
  const ix = W * 0.2;
  const bump = smooth((tt - 0.4) / 0.6);
  const rise = smooth((tt - 1.0) / 1.4);
  const iw = lerp(W * 0.03, W * 0.2, rise) * bump;
  const ih = lerp(H * 0.03, H * 0.16, rise) * bump;
  if (bump > 0.01) {
    x.fillStyle = rise > 0.05 ? 'rgb(232,200,130)' : 'rgb(40,50,70)';
    x.beginPath();
    x.ellipse(ix, horizon + H * 0.04, iw, ih, 0, Math.PI, 0);
    x.fill();
  }
  // palm: trunk grows, fronds pop
  const trunk = smooth((tt - 2.0) / 0.9);
  const topY = horizon + H * 0.04 - ih;
  if (trunk > 0.01) {
    const th = H * 0.24 * trunk;
    x.strokeStyle = 'rgb(150,100,60)';
    x.lineWidth = Math.max(3, 3 * S);
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(ix, topY + 1);
    x.quadraticCurveTo(ix + W * 0.02, topY - th * 0.5, ix + W * 0.01, topY - th);
    x.stroke();
    const fr = easeBack((tt - 2.9) / 0.45);
    if (fr > 0.01) {
      x.fillStyle = 'rgb(70,180,90)';
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI + (k / 4) * Math.PI + Math.sin(tt * 2 + k) * 0.08;
        x.save();
        x.translate(ix + W * 0.01, topY - th);
        x.rotate(a);
        x.beginPath();
        x.ellipse(H * 0.09 * fr, 0, H * 0.09 * fr, H * 0.025 * fr, 0.3, 0, TAU);
        x.fill();
        x.restore();
      }
    }
  }
  // spray: separate drops splashing off the shore
  for (let i = 0; i < 30; i++) {
    const st = 1.4 + rnd(i, 1) * 1.4;
    const u = (tt - st) / 1.0;
    if (u < 0 || u > 1) continue;
    const side = rnd(i, 2) < 0.5 ? -1 : 1;
    const sx = ix + side * iw * (0.8 + rnd(i, 3) * 0.3);
    disc(x, sx + side * u * W * (0.03 + rnd(i, 4) * 0.08), horizon + H * 0.04 - Math.sin(u * Math.PI) * H * (0.1 + rnd(i, 5) * 0.16), dot(S), 'rgba(200,235,255,' + (1 - u * 0.7).toFixed(3) + ')');
  }
  // a gull glides by
  const g = (tt - 3.0) / 3.0;
  if (g > 0 && g < 1) {
    const gx = lerp(W * 0.55, W * 1.05, g);
    const gy = H * 0.5 + Math.sin(g * 6) * H * 0.04;
    const flap = Math.sin(tt * 9) * H * 0.03;
    x.strokeStyle = 'rgb(240,240,245)';
    x.lineWidth = Math.max(2, 2 * S);
    x.beginPath();
    x.moveTo(gx - H * 0.07, gy - flap);
    x.quadraticCurveTo(gx - H * 0.03, gy - H * 0.04, gx, gy);
    x.quadraticCurveTo(gx + H * 0.03, gy - H * 0.04, gx + H * 0.07, gy - flap);
    x.stroke();
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
