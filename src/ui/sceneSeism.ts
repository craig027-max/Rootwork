/* Seism (quake) — a ~7s story scene: a quiet dark town, then a low rumble — the ground
   jolts, separate pebbles hop, a crack zigzags across and the little houses wobble, while a
   needle scratches a wild zigzag onto a moving strip, then three pictograms (seismic,
   seismograph, seismology) snap together. No words unless opts.reveal. */

import { disc, glow, rr, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

function house(x: CanvasRenderingContext2D, px: number, gY: number, s: number, tilt: number, fill: string): void {
  x.save();
  x.translate(px, gY);
  x.rotate(tilt);
  x.fillStyle = fill;
  x.fillRect(-s * 0.4, -s * 0.6, s * 0.8, s * 0.6);
  x.fillStyle = 'rgb(200,90,80)';
  x.beginPath();
  x.moveTo(-s * 0.5, -s * 0.55);
  x.lineTo(0, -s * 0.95);
  x.lineTo(s * 0.5, -s * 0.55);
  x.fill();
  x.fillStyle = 'rgb(255,220,120)';
  x.fillRect(-s * 0.2, -s * 0.42, s * 0.16, s * 0.14);
  x.restore();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  x.lineJoin = 'round';
  if (kind === 0) {
    x.strokeStyle = 'rgb(255,140,80)';
    x.lineWidth = R * 0.08;
    for (let k = 0; k < 3; k++) {
      x.beginPath();
      x.arc(-R * 0.45, R * 0.35, R * (0.3 + k * 0.25), -1.1, -0.1);
      x.stroke();
    }
    disc(x, -R * 0.45, R * 0.35, R * 0.1, 'rgb(255,140,80)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(240,240,250)';
    rr(x, -R * 0.6, -R * 0.35, R * 1.2, R * 0.7, R * 0.08);
    x.fill();
    x.strokeStyle = 'rgb(230,70,60)';
    x.lineWidth = R * 0.06;
    x.beginPath();
    const ys = [0, 0, -0.25, 0.28, -0.3, 0.2, -0.1, 0, 0];
    ys.forEach((y, k) => (k === 0 ? x.moveTo(-R * 0.5 + k * R * 0.125, y * R) : x.lineTo(-R * 0.5 + k * R * 0.125, y * R)));
    x.stroke();
  } else {
    disc(x, 0, 0, R * 0.55, 'rgb(70,140,230)');
    x.strokeStyle = 'rgb(255,140,80)';
    x.lineWidth = R * 0.08;
    x.beginPath();
    x.moveTo(-R * 0.3, -R * 0.35);
    x.lineTo(-R * 0.05, -R * 0.1);
    x.lineTo(-R * 0.2, R * 0.1);
    x.lineTo(R * 0.15, R * 0.35);
    x.stroke();
  }
}

const LABELS = ['Seismic', 'Seismograph', 'Seismology'];

export const seism: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '255,120,60';
  x.fillStyle = 'rgb(12,12,22)';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.78;
  const q = smooth((tt - 1.0) / 0.3) * (1 - smooth((tt - 3.4) / 0.6));
  const jx = Math.sin(tt * 47) * 3 * S * q;
  const jy = Math.cos(tt * 59) * 2 * S * q;
  if (tt < 1.0) glow(x, W * 0.3, gY + H * 0.1, H * 0.3, col, 0.25 * (0.5 + 0.5 * Math.sin(tt * 6)));
  x.fillStyle = 'rgb(56,44,36)';
  x.fillRect(0, gY + jy, W, H - gY);
  // the crack zigzags across
  const ck = smooth((tt - 1.4) / 0.8);
  if (ck > 0.01) {
    x.strokeStyle = 'rgb(' + col + ')';
    x.lineWidth = Math.max(2, 3 * S);
    x.beginPath();
    x.moveTo(0, gY + 6 * S + jy);
    for (let k = 1; k <= 12; k++) {
      const px = (W * 0.62 * k) / 12;
      if (px > W * 0.62 * ck) break;
      x.lineTo(px, gY + jy + (k % 2 ? 10 : 4) * S);
    }
    x.stroke();
  }
  // houses wobble
  for (let k = 0; k < 3; k++) house(x, W * (0.1 + 0.18 * k) + jx, gY + jy, H * 0.38, Math.sin(tt * 18 + k * 2) * 0.12 * q, 'rgb(190,180,200)');
  // pebbles hop: separate specks
  for (let i = 0; i < 12; i++) {
    const hop = Math.abs(Math.sin(tt * 9 + i * 1.7)) * H * 0.08 * q;
    disc(x, W * 0.62 * rnd(i, 1) + jx, gY - 2 * S - hop + jy, Math.min(3, Math.max(2.2, 2 * S)), 'rgb(170,150,120)');
  }
  // the recorder: a strip scrolls under a needle that scratches the shaking
  const sx = W * 0.68;
  const sw = W * 0.3;
  const sy = H * 0.58;
  const sh = H * 0.32;
  x.fillStyle = 'rgb(235,235,245)';
  x.fillRect(sx, sy - sh / 2, sw, sh);
  x.strokeStyle = 'rgb(220,60,60)';
  x.lineWidth = Math.max(1.2, 1.6 * S);
  x.beginPath();
  for (let k = 0; k <= 60; k++) {
    const f = k / 60;
    const age = tt - (1 - f) * 2.5;
    const amp = smooth((age - 1.0) / 0.3) * (1 - smooth((age - 3.4) / 0.6));
    const y = sy + Math.sin(age * 47 + k) * sh * 0.42 * amp * (0.6 + 0.4 * rnd(k, 3));
    if (k === 0) x.moveTo(sx + f * sw, y);
    else x.lineTo(sx + f * sw, y);
  }
  x.stroke();

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
