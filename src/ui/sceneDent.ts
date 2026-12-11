/* Dent (tooth) — a ~7s story scene: something small and white gleams in the dark, a brush
   scrubs it back and forth with separate foam bubbles, and it shines clean; then three
   pictograms (dentist, dental, trident) snap together. No words unless opts.reveal; reduced
   motion is one calm frame. */

import { disc, glow, rr, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function tooth(x: CanvasRenderingContext2D, px: number, py: number, s: number, fill: string): void {
  x.fillStyle = fill;
  x.beginPath();
  x.moveTo(px - s * 0.4, py - s * 0.3);
  x.quadraticCurveTo(px - s * 0.45, py - s * 0.55, px - s * 0.2, py - s * 0.55);
  x.quadraticCurveTo(px, py - s * 0.45, px + s * 0.2, py - s * 0.55);
  x.quadraticCurveTo(px + s * 0.45, py - s * 0.55, px + s * 0.4, py - s * 0.3);
  x.quadraticCurveTo(px + s * 0.35, py + s * 0.1, px + s * 0.25, py + s * 0.5);
  x.quadraticCurveTo(px + s * 0.12, py + s * 0.55, px + s * 0.06, py + s * 0.1);
  x.lineTo(px - s * 0.06, py + s * 0.1);
  x.quadraticCurveTo(px - s * 0.12, py + s * 0.55, px - s * 0.25, py + s * 0.5);
  x.quadraticCurveTo(px - s * 0.35, py + s * 0.1, px - s * 0.4, py - s * 0.3);
  x.fill();
}

function brush(x: CanvasRenderingContext2D, px: number, py: number, s: number): void {
  x.fillStyle = 'rgb(90,170,240)';
  rr(x, px - s * 0.1, py - s * 0.05, s * 1.0, s * 0.1, s * 0.05);
  x.fill();
  x.fillStyle = 'rgb(240,240,250)';
  for (let k = 0; k < 4; k++) x.fillRect(px - s * 0.08 + k * s * 0.07, py - s * 0.2, s * 0.05, s * 0.15);
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    tooth(x, -R * 0.15, R * 0.05, R * 0.95, 'rgb(250,250,255)');
    disc(x, R * 0.42, -R * 0.38, R * 0.1, 'rgb(150,220,255)');
  } else if (kind === 1) {
    x.save();
    x.rotate(-0.6);
    brush(x, -R * 0.45, R * 0.05, R * 1.1);
    x.restore();
  } else {
    x.strokeStyle = 'rgb(255,200,60)';
    x.lineWidth = R * 0.1;
    x.beginPath();
    x.moveTo(0, R * 0.6);
    x.lineTo(0, -R * 0.55);
    x.moveTo(-R * 0.35, -R * 0.55);
    x.quadraticCurveTo(-R * 0.35, -R * 0.1, 0, -R * 0.1);
    x.quadraticCurveTo(R * 0.35, -R * 0.1, R * 0.35, -R * 0.55);
    x.stroke();
  }
}

const LABELS = ['Dentist', 'Dental', 'Trident'];

export const dent: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,14,24)';
  x.fillRect(0, 0, W, H);
  const tx = W * 0.5;
  const ty = H * 0.62;
  const s = H * 0.62;
  const a = smooth(tt / 0.8);
  const clean = smooth((tt - 3.3) / 0.4);
  if (tt < 0.8) glow(x, tx, ty, s * 0.5, '255,255,255', 0.4);
  tooth(x, tx, ty, s, 'rgba(' + (clean > 0.5 ? '250,250,255' : '235,225,190') + ',' + a.toFixed(3) + ')');
  if (tt > 1.0 && tt < 3.4) {
    const bx = tx + Math.sin((tt - 1.0) * 9) * s * 0.3 + s * 0.35;
    brush(x, bx - s * 0.3, ty - s * 0.6, s * 0.9);
  }
  // foam bubbles: separate dots that pop up and fade
  for (let i = 0; i < 16; i++) {
    const st = 1.1 + rnd(i, 1) * 2.0;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const px = tx + (rnd(i, 2) - 0.5) * s * 0.9;
    const py = ty - s * 0.5 - u * s * 0.4 + rnd(i, 3) * 6;
    disc(x, px, py, dot(S), 'rgba(220,240,255,' + (1 - u).toFixed(3) + ')');
  }
  if (clean > 0.01) {
    for (let k = 0; k < 3; k++) {
      const tw = Math.max(0, Math.sin((tt - 3.3 - k * 0.3) * 3));
      disc(x, tx + (k - 1) * s * 0.3, ty - s * 0.2 - (k % 2) * s * 0.2, (3 + 4 * tw) * S, 'rgba(255,255,255,' + (clean * tw).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
