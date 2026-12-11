/* Later (side) — a ~7s story scene: two eyes peep out of the dark sand; a crab pops up and
   scuttles sideways, left then right, leaving separate little footprints, then a triangle
   lights up one side at a time, all three the same length, then three pictograms (lateral,
   equilateral, bilateral) snap together. No words unless opts.reveal. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { easeOut, lerp, loopVeil, payoff, smooth, storyScale } from './sceneStory';

function crab(x: CanvasRenderingContext2D, px: number, gY: number, s: number, ph: number, fill: string): void {
  x.strokeStyle = fill;
  x.lineCap = 'round';
  x.lineWidth = s * 0.07;
  for (const side of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const sw = Math.sin(ph + k * 1.3) * s * 0.06;
      x.beginPath();
      x.moveTo(px + side * s * 0.25, gY - s * 0.25);
      x.lineTo(px + side * (s * 0.45 + k * s * 0.05) + sw, gY);
      x.stroke();
    }
    disc(x, px + side * s * 0.5, gY - s * 0.55, s * 0.12, fill);
  }
  x.fillStyle = fill;
  x.beginPath();
  x.ellipse(px, gY - s * 0.3, s * 0.35, s * 0.2, 0, 0, TAU);
  x.fill();
  disc(x, px - s * 0.1, gY - s * 0.55, s * 0.06, 'rgb(255,255,255)');
  disc(x, px + s * 0.1, gY - s * 0.55, s * 0.06, 'rgb(255,255,255)');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    // lateral: a figure with an arrow pointing out to the side
    disc(x, -R * 0.3, -R * 0.25, R * 0.14, 'rgb(255,200,160)');
    x.fillStyle = 'rgb(255,200,160)';
    x.fillRect(-R * 0.4, -R * 0.1, R * 0.2, R * 0.5);
    x.fillStyle = 'rgb(255,214,90)';
    x.fillRect(-R * 0.1, R * 0.0, R * 0.45, R * 0.12);
    x.beginPath();
    x.moveTo(R * 0.6, R * 0.06);
    x.lineTo(R * 0.32, -R * 0.15);
    x.lineTo(R * 0.32, R * 0.27);
    x.fill();
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(255,170,110)';
    x.lineWidth = R * 0.1;
    x.lineJoin = 'round';
    x.beginPath();
    x.moveTo(0, -R * 0.5);
    x.lineTo(R * 0.55, R * 0.42);
    x.lineTo(-R * 0.55, R * 0.42);
    x.closePath();
    x.stroke();
  } else {
    // bilateral: a butterfly, the same on both sides
    for (const s of [-1, 1]) {
      x.fillStyle = 'rgb(255,140,120)';
      x.beginPath();
      x.ellipse(s * R * 0.28, -R * 0.15, R * 0.26, R * 0.2, s * 0.4, 0, TAU);
      x.fill();
      x.fillStyle = 'rgb(255,190,120)';
      x.beginPath();
      x.ellipse(s * R * 0.22, R * 0.22, R * 0.18, R * 0.15, -s * 0.4, 0, TAU);
      x.fill();
    }
    x.fillStyle = 'rgb(60,50,50)';
    x.fillRect(-R * 0.04, -R * 0.35, R * 0.08, R * 0.7);
  }
}

const LABELS = ['Lateral', 'Equilateral', 'Bilateral'];

export const later: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '255,170,110';
  x.fillStyle = 'rgb(14,12,20)';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.88;
  x.fillStyle = 'rgb(150,124,90)';
  x.fillRect(0, gY, W, H - gY);
  const s = H * 0.42;
  const pop = easeOut((tt - 0.6) / 0.4);
  // sideways: left, then right, then settle
  const pathX = (v: number): number => {
    if (v < 1.0) return W * 0.3;
    if (v < 1.8) return lerp(W * 0.3, W * 0.1, smooth((v - 1.0) / 0.8));
    return lerp(W * 0.1, W * 0.42, smooth((v - 1.8) / 1.2));
  };
  const px = pathX(tt);
  // footprints left behind: separate dots
  for (let i = 0; i < 16; i++) {
    const at = 1.0 + i * 0.12;
    if (tt < at) break;
    const fx = pathX(at);
    disc(x, fx + (i % 2 ? 1 : -1) * s * 0.4 + (i % 3) * 2 * S, gY + 2 * S + (i % 4) * 1.6 * S, Math.min(2.8, Math.max(2.2, 1.8 * S)), 'rgba(30,22,16,0.95)');
  }
  if (tt < 0.6) {
    disc(x, W * 0.3 - s * 0.1, gY - 3 * S, s * 0.06, 'rgba(255,255,255,' + smooth(tt / 0.3).toFixed(3) + ')');
    disc(x, W * 0.3 + s * 0.1, gY - 3 * S, s * 0.06, 'rgba(255,255,255,' + smooth(tt / 0.3).toFixed(3) + ')');
  } else {
    x.save();
    x.beginPath();
    x.rect(0, 0, W, gY);
    x.clip();
    crab(x, px, gY + s * 0.6 * (1 - pop), s, tt * 22, 'rgb(235,90,70)');
    x.restore();
  }
  /* the triangle lights one side at a time */
  const tx = W * 0.76;
  const ty = H * 0.62;
  const tr = H * 0.3;
  const V: [number, number][] = [0, 1, 2].map((k) => {
    const a = -Math.PI / 2 + (k / 3) * TAU;
    return [tx + Math.cos(a) * tr, ty + Math.sin(a) * tr];
  });
  for (let k = 0; k < 3; k++) {
    const f = smooth((tt - (2.6 + k * 0.4)) / 0.35);
    if (f <= 0.01) continue;
    const a = V[k] ?? [tx, ty];
    const b = V[(k + 1) % 3] ?? [tx, ty];
    x.strokeStyle = 'rgb(' + col + ')';
    x.lineWidth = Math.max(2.5, 4 * S);
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(a[0], a[1]);
    x.lineTo(lerp(a[0], b[0], f), lerp(a[1], b[1], f));
    x.stroke();
    if (f > 0.95 && tt < 2.6 + k * 0.4 + 0.7) glow(x, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 10 * S, col, 0.6);
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.28, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
