/* Pent (five) — a ~7s story scene: on a dark sea floor a starfish slowly unfurls its arms one
   at a time while separate bubbles rise; then five shells drift up and settle into a ring
   joined as a five-sided shape, then three pictograms (pentagon, pentathlon, pentameter)
   snap together. No numerals or words unless opts.reveal; reduced motion is one frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { easeOut, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

function ngon(x: CanvasRenderingContext2D, px: number, py: number, r: number, n: number, rot: number): void {
  x.beginPath();
  for (let k = 0; k < n; k++) {
    const a = rot + (k / n) * TAU;
    if (k === 0) x.moveTo(px + Math.cos(a) * r, py + Math.sin(a) * r);
    else x.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r);
  }
  x.closePath();
}

function star5(x: CanvasRenderingContext2D, px: number, py: number, r: number, arms: number[], fill: string): void {
  x.fillStyle = fill;
  disc(x, px, py, r * 0.3, fill);
  arms.forEach((k, i) => {
    if (k <= 0.01) return;
    const a = -Math.PI / 2 + (i / 5) * TAU;
    const L = r * k;
    x.beginPath();
    x.moveTo(px + Math.cos(a - 0.5) * r * 0.28, py + Math.sin(a - 0.5) * r * 0.28);
    x.lineTo(px + Math.cos(a) * L, py + Math.sin(a) * L);
    x.lineTo(px + Math.cos(a + 0.5) * r * 0.28, py + Math.sin(a + 0.5) * r * 0.28);
    x.fill();
  });
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(80,220,240)';
    ngon(x, 0, R * 0.05, R * 0.58, 5, -Math.PI / 2);
    x.fill();
  } else if (kind === 1) {
    // pentathlon: five small rings in two rows
    x.lineWidth = R * 0.07;
    const cs = ['80,160,255', '240,240,250', '255,90,90', '255,214,90', '90,220,120'];
    const pos: [number, number][] = [[-0.42, -0.12], [0, -0.12], [0.42, -0.12], [-0.21, 0.16], [0.21, 0.16]];
    pos.forEach(([px, py], k) => {
      x.strokeStyle = 'rgb(' + (cs[k] ?? '255,255,255') + ')';
      x.beginPath();
      x.arc(px * R, py * R, R * 0.18, 0, TAU);
      x.stroke();
    });
  } else {
    // pentameter: five beats — alternating short and tall bars
    for (let k = 0; k < 5; k++) {
      const h = k % 2 ? R * 0.8 : R * 0.4;
      x.fillStyle = 'rgb(80,220,240)';
      x.fillRect(-R * 0.6 + k * R * 0.26, R * 0.4 - h, R * 0.16, h);
    }
  }
}

const LABELS = ['Pentagon', 'Pentathlon', 'Pentameter'];

export const pent: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '6,182,212';
  x.fillStyle = 'rgb(6,18,30)';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.9;
  x.fillStyle = 'rgb(60,70,60)';
  x.fillRect(0, gY, W, H - gY);

  /* bubbles rise, separate and wobbling */
  for (let i = 0; i < 12; i++) {
    const u = ((tt * 0.35 + rnd(i, 1)) % 1);
    const bx = W * (0.05 + 0.9 * rnd(i, 2)) + Math.sin(tt * 3 + i) * 3 * S;
    disc(x, bx, gY - u * H * 0.9, Math.min(3, Math.max(2.2, 2 * S)), 'rgba(180,230,255,' + (0.7 * (1 - u)).toFixed(3) + ')');
  }
  /* the starfish unfurls arm by arm */
  const sx = W * 0.28;
  const sy = gY - H * 0.28;
  const sr = H * 0.3;
  const arms = [0, 1, 2, 3, 4].map((k) => 0.3 + 0.7 * easeOut((tt - (0.4 + k * 0.3)) / 0.4));
  if (tt < 1.0) glow(x, sx, sy, sr, '255,140,100', 0.3);
  star5(x, sx, sy, sr, arms, 'rgb(255,140,100)');

  /* five shells drift up and settle into a ring, then join */
  const cx = W * 0.72;
  const cy = H * 0.6;
  const rr0 = H * 0.26;
  for (let k = 0; k < 5; k++) {
    const a = -Math.PI / 2 + (k / 5) * TAU;
    const u = smooth((tt - (2.1 + k * 0.15)) / 0.6);
    if (u <= 0.01) continue;
    const px = lerp(cx + (rnd(k, 3) - 0.5) * W * 0.2, cx + Math.cos(a) * rr0, u);
    const py = lerp(gY, cy + Math.sin(a) * rr0, u);
    disc(x, px, py, 4 * S, 'rgb(245,225,200)');
  }
  const join = smooth((tt - 3.2) / 0.5);
  if (join > 0.01) {
    x.strokeStyle = 'rgba(' + col + ',' + join.toFixed(3) + ')';
    x.lineWidth = Math.max(2, 3 * S);
    ngon(x, cx, cy, rr0, 5, -Math.PI / 2);
    x.stroke();
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.28, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
