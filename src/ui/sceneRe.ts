/* Re (again) — a ~7s story scene: a faint ring pulses in the dark, a ball drops and bounces
   the same arc again and again, leaving separate glowing marks where it lands, a circular
   arrow spins round it, then three pictograms (return, replay, rewind) snap together.
   No words unless opts.reveal; reduced motion is one frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, smooth, star, storyScale, twinkle } from './sceneStory';

function arrowHead(x: CanvasRenderingContext2D, px: number, py: number, a: number, s: number): void {
  x.beginPath();
  x.moveTo(px + Math.cos(a) * s, py + Math.sin(a) * s);
  x.lineTo(px + Math.cos(a + 2.5) * s, py + Math.sin(a + 2.5) * s);
  x.lineTo(px + Math.cos(a - 2.5) * s, py + Math.sin(a - 2.5) * s);
  x.closePath();
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  x.lineJoin = 'round';
  if (kind === 0) {
    // return: a U-turn arrow
    x.strokeStyle = 'rgb(120,230,210)';
    x.lineWidth = R * 0.16;
    x.beginPath();
    x.moveTo(R * 0.4, R * 0.55);
    x.lineTo(R * 0.4, -R * 0.1);
    x.arc(0, -R * 0.1, R * 0.4, 0, Math.PI, true);
    x.lineTo(-R * 0.4, R * 0.15);
    x.stroke();
    x.fillStyle = 'rgb(120,230,210)';
    x.beginPath();
    x.moveTo(-R * 0.4, R * 0.5);
    x.lineTo(-R * 0.68, R * 0.15);
    x.lineTo(-R * 0.12, R * 0.15);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    // replay: a play triangle inside a loop
    x.strokeStyle = 'rgb(120,230,210)';
    x.lineWidth = R * 0.14;
    x.beginPath();
    x.arc(0, 0, R * 0.6, -2.4, 3.2);
    x.stroke();
    x.fillStyle = 'rgb(120,230,210)';
    arrowHead(x, Math.cos(-2.4) * R * 0.6, Math.sin(-2.4) * R * 0.6, -2.4 + 1.2, R * 0.28);
    x.fillStyle = 'rgb(255,214,90)';
    x.beginPath();
    x.moveTo(-R * 0.15, -R * 0.28);
    x.lineTo(R * 0.3, 0);
    x.lineTo(-R * 0.15, R * 0.28);
    x.closePath();
    x.fill();
  } else {
    // rewind: two back triangles
    x.fillStyle = 'rgb(120,230,210)';
    for (const o of [-R * 0.05, R * 0.4]) {
      x.beginPath();
      x.moveTo(o - R * 0.42, 0);
      x.lineTo(o + R * 0.02, -R * 0.4);
      x.lineTo(o + R * 0.02, R * 0.4);
      x.closePath();
      x.fill();
    }
  }
}

const LABELS = ['Return', 'Replay', 'Rewind'];

export const re: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '45,212,191';
  const dim = smooth((tt - 0.9) / 0.8);
  x.fillStyle = 'rgb(' + Math.round(lerp(6, 14, dim)) + ',' + Math.round(lerp(14, 40, dim)) + ',' + Math.round(lerp(20, 54, dim)) + ')';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.86;
  x.fillStyle = 'rgb(' + Math.round(lerp(14, 30, dim)) + ',' + Math.round(lerp(26, 80, dim)) + ',' + Math.round(lerp(34, 90, dim)) + ')';
  x.fillRect(0, gY, W, H - gY);

  const bx = W * 0.3;
  const R0 = 8 * S;
  const top = H * 0.2;

  /* mystery: a faint ring pulses, then the ball drops out of it */
  const pulse = 0.5 + 0.5 * Math.sin(tt * 7);
  const born = smooth((tt - 0.9) / 0.4);
  if (born < 1) {
    x.strokeStyle = 'rgba(' + col + ',' + (0.6 * (1 - born) * (0.4 + 0.6 * pulse)).toFixed(3) + ')';
    x.lineWidth = Math.max(1.5, 2.5 * S);
    x.beginPath();
    x.arc(bx, top, (12 + 5 * pulse) * S, 0, TAU);
    x.stroke();
  }

  /* ball: drop, then the exact same bounce again and again (period 0.95s) */
  const per = 0.95;
  const phase = ((tt - 1.0) % per + per) % per;
  const k = phase / per;
  const height = gY - R0 - top;
  const by = gY - R0 - 4 * height * k * (1 - k);
  const bounces = Math.floor((tt - 1.0) / per);
  const onTrack = tt > 1.0;
  const squash = onTrack && (k < 0.05 || k > 0.95) ? 0.75 : 1;

  /* separate glowing marks where it landed each time */
  for (let i = 0; i <= Math.min(bounces, 5); i++) {
    const age = tt - (1.0 + i * per);
    if (age < 0) continue;
    const mx = bx + i * W * 0.1;
    if (i > 0 || tt > 1.0 + per * 0.99) {
      glow(x, mx, gY, 10 * S, col, 0.35 * Math.max(0, 1 - age / 2.4));
      disc(x, mx, gY, 2.2 * S, 'rgba(' + col + ',' + Math.max(0.35, 1 - age / 3).toFixed(3) + ')');
    }
  }
  const bxNow = bx + (onTrack ? Math.min(5, bounces + k) * W * 0.1 : 0);
  if (onTrack) {
    glow(x, bxNow, by, 20 * S, col, 0.35);
    x.save();
    x.translate(bxNow, by + R0 * (1 - squash));
    x.scale(1 / squash, squash);
    disc(x, 0, 0, R0, 'rgb(255,140,110)');
    disc(x, -R0 * 0.3, -R0 * 0.3, R0 * 0.28, 'rgba(255,255,255,0.7)');
    x.restore();
  }

  /* a circular arrow spins around the scene */
  const spin = smooth((tt - 2.0) / 0.4) * (1 - smooth((tt - 4.2) / 0.3));
  if (spin > 0.01) {
    const cx = W * 0.62;
    const cy = H * 0.5;
    const r = Math.min(H * 0.32, W * 0.12);
    const a0 = tt * 3;
    x.strokeStyle = 'rgba(' + col + ',' + (0.95 * spin).toFixed(3) + ')';
    x.lineWidth = Math.max(2, 4 * S);
    x.lineCap = 'round';
    x.beginPath();
    x.arc(cx, cy, r, a0, a0 + 4.6);
    x.stroke();
    x.fillStyle = 'rgba(' + col + ',' + spin.toFixed(3) + ')';
    arrowHead(x, cx + Math.cos(a0 + 4.6) * r, cy + Math.sin(a0 + 4.6) * r, a0 + 4.6 + Math.PI / 2, 8 * S);
    // little copies of the ball orbit again and again
    for (let i = 0; i < 3; i++) disc(x, cx + Math.cos(tt * 3 + i * 2.1) * r * 0.45, cy + Math.sin(tt * 3 + i * 2.1) * r * 0.45, 2.4 * S, 'rgba(255,140,110,' + spin.toFixed(3) + ')');
  }
  if (tt > 4.0) star(x, bx, top, 6 * S, twinkle((tt - 4.0) * 4, 8));

  payoff(x, tt, { cx: W * 0.62, cy: H * 0.5, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.14, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
