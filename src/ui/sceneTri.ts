/* Tri (three) — a ~7s story scene: three separate sparks drift in the dark, bright lines
   snap between them into a glowing shape, the corners drop and become three wheels, a
   frame snaps on and a tricycle rolls off kicking up separate dust, then three
   pictograms (triangle, tripod, tricycle) snap together. No words unless opts.reveal. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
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

function trike(x: CanvasRenderingContext2D, fx: number, rx: number, y: number, r: number, spin: number, frame: number, col: string): void {
  // front wheel big at fx, two small rear wheels drawn at rx (one slightly behind)
  wheel(x, fx, y - r * 0.4, r * 1.4, spin, col);
  wheel(x, rx, y, r, spin * 1.4, col);
  wheel(x, rx + r * 0.6, y, r, spin * 1.4, col);
  if (frame <= 0.01) return;
  x.save();
  x.globalAlpha = frame;
  x.strokeStyle = 'rgb(182,232,74)';
  x.lineWidth = Math.max(1.5, r * 0.25);
  x.lineJoin = 'round';
  x.beginPath();
  x.moveTo(rx + r * 0.3, y);
  x.lineTo(fx - r * 0.4, y - r * 1.6);
  x.lineTo(fx, y - r * 0.4);
  x.moveTo(fx - r * 0.4, y - r * 1.6);
  x.lineTo(fx - r * 0.2, y - r * 2.4);
  x.stroke();
  x.fillStyle = 'rgb(182,232,74)';
  x.fillRect(rx - r * 0.2, y - r * 1.5, r, r * 0.3);
  x.restore();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(182,232,74)';
    x.beginPath();
    x.moveTo(0, -R * 0.6);
    x.lineTo(R * 0.62, R * 0.48);
    x.lineTo(-R * 0.62, R * 0.48);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(220,240,220)';
    x.lineWidth = R * 0.1;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(0, -R * 0.1);
    x.lineTo(-R * 0.5, R * 0.6);
    x.moveTo(0, -R * 0.1);
    x.lineTo(R * 0.5, R * 0.6);
    x.moveTo(0, -R * 0.1);
    x.lineTo(0, R * 0.6);
    x.stroke();
    x.fillStyle = 'rgb(220,240,220)';
    x.fillRect(-R * 0.35, -R * 0.5, R * 0.7, R * 0.38);
    disc(x, 0, -R * 0.31, R * 0.13, 'rgb(60,140,80)');
  } else {
    trike(x, R * 0.4, -R * 0.55, R * 0.48, R * 0.16, 0.3, 1, 'rgb(220,240,220)');
  }
}

const LABELS = ['Triangle', 'Tripod', 'Tricycle'];

export const tri: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '182,232,74';
  const day = smooth((tt - 2.2) / 0.8);
  x.fillStyle = 'rgb(' + Math.round(lerp(8, 30, day)) + ',' + Math.round(lerp(14, 60, day)) + ',' + Math.round(lerp(12, 50, day)) + ')';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.9;
  x.fillStyle = 'rgba(50,90,50,' + day.toFixed(3) + ')';
  x.fillRect(0, gY, W, H - gY);

  const ox = W * 0.5;
  const oy = H * 0.5;
  const T = H * 0.3;
  const gather = smooth((tt - 0.3) / 1.0);
  const corners: [number, number][] = [
    [ox, oy - T],
    [ox + T * 1.1, oy + T * 0.6],
    [ox - T * 1.1, oy + T * 0.6],
  ];
  const r = 10 * S;
  const drop = easeOut((tt - 2.3) / 0.45);
  const roll = smooth((tt - 3.0) / 1.3);
  const shift = roll * W * 0.28;
  // wheel targets: front big wheel, two small rear wheels
  const targets: [number, number][] = [
    [ox + 22 * S + shift, gY - r * 1.4],
    [ox - 22 * S + shift, gY - r],
    [ox - 22 * S + r * 0.6 + shift, gY - r],
  ];
  const pts: [number, number][] = corners.map(([cx, cy], i) => {
    const wx = cx + Math.cos(tt * 1.3 + i * 2) * W * 0.25 * (1 - gather);
    const wy = cy + Math.sin(tt * 1.1 + i * 2.2) * H * 0.15 * (1 - gather);
    const tg = targets[i] ?? [cx, cy];
    return [lerp(wx, tg[0], drop), lerp(wy, tg[1], drop)];
  });

  /* lines snap between the three sparks */
  const snap = smooth((tt - 1.3) / 0.3) * (1 - drop);
  if (snap > 0.01) {
    x.strokeStyle = 'rgba(' + col + ',' + (0.95 * snap).toFixed(3) + ')';
    x.lineWidth = 3 * S;
    x.lineJoin = 'round';
    x.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? x.moveTo(px, py) : x.lineTo(px, py)));
    x.closePath();
    x.stroke();
    x.fillStyle = 'rgba(' + col + ',' + (0.25 * snap).toFixed(3) + ')';
    x.fill();
  }
  if (drop < 0.99) {
    for (const [px, py] of pts) {
      glow(x, px, py, 14 * S, col, 0.6 * (1 - drop));
      disc(x, px, py, 3.5 * S, 'rgba(255,255,240,' + (1 - drop).toFixed(3) + ')');
    }
  }
  if (drop > 0.01) {
    x.save();
    x.globalAlpha = drop;
    trike(x, ox + 22 * S + shift, ox - 22 * S + shift, gY - r, r, shift / r, smooth((tt - 2.7) / 0.35), 'rgb(220,240,220)');
    x.restore();
    for (let k = 0; k < 8; k++) {
      const age = (tt * 2 + k / 8) % 1;
      const a = (1 - age) * 0.7 * (roll > 0.02 && roll < 0.98 ? 1 : 0);
      if (a < 0.02) continue;
      disc(x, ox - 22 * S + shift - r - age * 26 * S, gY - 2 * S - age * 8 * S * rnd(k, 3), 1.5 * S, 'rgba(220,240,210,' + a.toFixed(3) + ')');
    }
  }
  if (tt > 4.3) star(x, ox + 22 * S + shift, gY - r * 4.2, 7 * S, twinkle((tt - 4.3) * 4, 8));


  payoff(x, tt, { cx: W * 0.3, cy: H * 0.24, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.18, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
