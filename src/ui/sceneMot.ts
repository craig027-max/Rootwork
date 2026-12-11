/* Mot (move) — a ~7s story scene: in the dark something sits still and rumbles; two
   headlights blink on, wheels start to spin, and a little car zooms across throwing puffs of
   separate exhaust specks, swings round and zips back, then three pictograms (motion, motor,
   promote) snap together. No words unless opts.reveal; reduced motion is one frame. */

import { TAU, disc, glow, rr, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

function car(x: CanvasRenderingContext2D, px: number, gY: number, s: number, dir: number, spin: number, body: string, lights: number): void {
  x.fillStyle = body;
  rr(x, px - s * 0.6, gY - s * 0.55, s * 1.2, s * 0.35, s * 0.1);
  x.fill();
  rr(x, px - s * 0.3, gY - s * 0.82, s * 0.6, s * 0.3, s * 0.1);
  x.fill();
  for (const wx of [-0.35, 0.35]) {
    disc(x, px + wx * s, gY - s * 0.17, s * 0.17, 'rgb(30,30,36)');
    x.strokeStyle = 'rgb(200,200,210)';
    x.lineWidth = Math.max(1, s * 0.04);
    x.beginPath();
    x.moveTo(px + wx * s, gY - s * 0.17);
    x.lineTo(px + wx * s + Math.cos(spin) * s * 0.13, gY - s * 0.17 + Math.sin(spin) * s * 0.13);
    x.stroke();
  }
  if (lights > 0.01) {
    glow(x, px + dir * s * 0.62, gY - s * 0.42, s * 0.5, '255,240,170', 0.6 * lights);
    disc(x, px + dir * s * 0.58, gY - s * 0.42, s * 0.07, 'rgba(255,250,210,' + lights.toFixed(3) + ')');
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    // motion: a ball with speed lines
    disc(x, R * 0.3, 0, R * 0.28, 'rgb(255,150,60)');
    x.strokeStyle = 'rgb(255,210,150)';
    x.lineWidth = R * 0.09;
    for (let k = -1; k <= 1; k++) {
      x.beginPath();
      x.moveTo(-R * 0.65, k * R * 0.22);
      x.lineTo(-R * 0.1, k * R * 0.22);
      x.stroke();
    }
  } else if (kind === 1) {
    // motor: an engine block with a fan
    x.fillStyle = 'rgb(160,170,190)';
    rr(x, -R * 0.55, -R * 0.3, R * 0.8, R * 0.6, R * 0.08);
    x.fill();
    x.fillRect(-R * 0.4, -R * 0.5, R * 0.15, R * 0.2);
    x.fillRect(-R * 0.1, -R * 0.5, R * 0.15, R * 0.2);
    x.fillStyle = 'rgb(255,150,60)';
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * TAU;
      x.beginPath();
      x.ellipse(R * 0.45 + Math.cos(a) * R * 0.12, Math.sin(a) * R * 0.12, R * 0.14, R * 0.06, a, 0, TAU);
      x.fill();
    }
  } else {
    // promote: a figure stepping up onto a higher block
    x.fillStyle = 'rgb(160,170,190)';
    x.fillRect(-R * 0.6, R * 0.2, R * 0.5, R * 0.35);
    x.fillStyle = 'rgb(255,206,77)';
    x.fillRect(-R * 0.05, -R * 0.1, R * 0.6, R * 0.65);
    disc(x, R * 0.25, -R * 0.42, R * 0.17, 'rgb(255,150,60)');
  }
}

const LABELS = ['Motion', 'Motor', 'Promote'];

export const mot: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '255,150,60';
  x.fillStyle = 'rgb(14,12,18)';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.88;
  x.fillStyle = 'rgb(40,38,48)';
  x.fillRect(0, gY, W, H - gY);
  // road dashes slide when the car moves
  const s = H * 0.52;

  /* still and rumbling, lights on, then zoom across and back */
  const go = smooth((tt - 1.2) / 1.3);
  const back = smooth((tt - 2.8) / 1.0);
  const px = lerp(lerp(W * 0.18, W * 0.85, go), W * 0.5, back);
  const dir = back > 0.5 ? -1 : 1;
  const rumble = tt < 1.2 ? Math.sin(tt * 70) * 0.8 * S : 0;
  const lights = smooth((tt - 0.5) / 0.15);
  const spin = tt * (tt < 1.2 ? 1 : 18);
  const fade = tt < 1.0 ? 0.35 : 1;
  car(x, px, gY + rumble, s, dir, spin, 'rgba(' + col + ',' + fade + ')', lights);

  // puffs of exhaust: separate specks left behind, drifting up and fading
  for (let i = 0; i < 16; i++) {
    const born = 0.6 + i * 0.2;
    const u = tt - born;
    if (u < 0 || u > 1.4) continue;
    const bgo = smooth((born - 1.2) / 1.3);
    const bback = smooth((born - 2.8) / 1.0);
    const bx = lerp(lerp(W * 0.18, W * 0.85, bgo), W * 0.5, bback);
    const bdir = bback > 0.5 ? -1 : 1;
    const ex = bx - bdir * s * 0.65 - bdir * u * W * 0.04 + (rnd(i, 1) - 0.5) * 6 * S;
    const ey = gY - s * 0.3 - u * H * 0.2 + (rnd(i, 2) - 0.5) * 6 * S;
    disc(x, ex, ey, Math.min(3, Math.max(2.2, 2 * S)), 'rgba(200,200,215,' + (0.8 * (1 - u / 1.4)).toFixed(3) + ')');
  }
  // speed lines while zooming
  const speed = Math.abs(go - smooth((tt - 1.25) / 1.3)) * 30 + Math.abs(back - smooth((tt - 2.85) / 1.0)) * 30;
  if (speed > 0.2) {
    x.strokeStyle = 'rgba(255,230,190,' + Math.min(0.8, speed).toFixed(3) + ')';
    x.lineWidth = Math.max(1.5, 2 * S);
    for (let k = 0; k < 3; k++) {
      const ly = gY - s * (0.3 + k * 0.18);
      x.beginPath();
      x.moveTo(px - dir * s * (0.75 + k * 0.1), ly);
      x.lineTo(px - dir * s * (1.4 + k * 0.1), ly);
      x.stroke();
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.2, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.24, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
