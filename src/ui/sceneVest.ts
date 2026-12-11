/* Vest (clothing) — a ~7s story scene: an empty line strung between two posts in the dark, then a
   shirt, trousers, a dress and a sock pop onto it one by one, sway in the breeze, and drip
   separate drops; then three pictograms (vestment, vest, invest) snap together. No words unless
   opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, rr, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function shirt(x: CanvasRenderingContext2D, px: number, py: number, s: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.moveTo(px - s * 0.2, py);
  x.lineTo(px - s * 0.45, py + s * 0.18);
  x.lineTo(px - s * 0.35, py + s * 0.32);
  x.lineTo(px - s * 0.22, py + s * 0.25);
  x.lineTo(px - s * 0.22, py + s * 0.8);
  x.lineTo(px + s * 0.22, py + s * 0.8);
  x.lineTo(px + s * 0.22, py + s * 0.25);
  x.lineTo(px + s * 0.35, py + s * 0.32);
  x.lineTo(px + s * 0.45, py + s * 0.18);
  x.lineTo(px + s * 0.2, py);
  x.closePath();
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(200,150,250)';
    x.beginPath();
    x.moveTo(-R * 0.15, -R * 0.5);
    x.lineTo(R * 0.15, -R * 0.5);
    x.lineTo(R * 0.45, R * 0.55);
    x.lineTo(-R * 0.45, R * 0.55);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(255,210,90)';
    x.fillRect(-R * 0.05, -R * 0.45, R * 0.1, R * 1.0);
  } else if (kind === 1) {
    x.fillStyle = 'rgb(120,170,240)';
    x.beginPath();
    x.moveTo(-R * 0.15, -R * 0.5);
    x.lineTo(-R * 0.4, -R * 0.3);
    x.lineTo(-R * 0.35, R * 0.5);
    x.lineTo(R * 0.35, R * 0.5);
    x.lineTo(R * 0.4, -R * 0.3);
    x.lineTo(R * 0.15, -R * 0.5);
    x.lineTo(0, -R * 0.1);
    x.closePath();
    x.fill();
    for (let k = 0; k < 3; k++) disc(x, R * 0.06, -R * 0.0 + k * R * 0.15, R * 0.04, 'rgb(250,250,255)');
  } else {
    for (let k = 0; k < 3; k++) {
      x.fillStyle = 'rgb(250,200,60)';
      x.beginPath();
      x.ellipse(-R * 0.15, R * 0.4 - k * R * 0.17, R * 0.3, R * 0.09, 0, 0, TAU);
      x.fill();
    }
    x.strokeStyle = 'rgb(120,210,120)';
    x.lineWidth = R * 0.09;
    x.beginPath();
    x.moveTo(R * 0.15, R * 0.0);
    x.lineTo(R * 0.45, -R * 0.4);
    x.moveTo(R * 0.25, -R * 0.4);
    x.lineTo(R * 0.45, -R * 0.4);
    x.lineTo(R * 0.45, -R * 0.2);
    x.stroke();
  }
}

const LABELS = ['Vestment', 'Vest', 'Invest'];

export const vest: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(12,14,22)';
  x.fillRect(0, 0, W, H);
  const ly = H * 0.38;
  x.fillStyle = 'rgb(120,90,60)';
  x.fillRect(W * 0.06, ly - H * 0.05, H * 0.035, H);
  x.fillRect(W * 0.92, ly - H * 0.05, H * 0.035, H);
  x.strokeStyle = 'rgb(220,220,230)';
  x.lineWidth = 1.5;
  x.beginPath();
  x.moveTo(W * 0.07, ly);
  x.quadraticCurveTo(W * 0.5, ly + H * 0.06, W * 0.93, ly);
  x.stroke();
  const sway = Math.sin(tt * 2.2) * 0.08;
  const items: [number, string, number][] = [[0.2, '240,120,140', 0], [0.38, '120,170,240', 1], [0.58, '250,210,100', 2], [0.78, '150,220,150', 3]];
  for (const [ix, c, k] of items) {
    const p = easeBack((tt - (0.5 + k * 0.4)) / 0.35);
    if (p <= 0.01) continue;
    const px = W * ix;
    const py = ly + H * 0.04;
    const s = H * 0.5 * Math.min(1.1, p);
    x.save();
    x.translate(px, py);
    x.rotate(sway * (k % 2 ? 1 : -1));
    if (k === 0) shirt(x, 0, 0, s, 'rgb(' + c + ')');
    else if (k === 1) {
      x.fillStyle = 'rgb(' + c + ')';
      x.fillRect(-s * 0.25, 0, s * 0.5, s * 0.2);
      x.fillRect(-s * 0.25, 0, s * 0.22, s * 0.85);
      x.fillRect(s * 0.03, 0, s * 0.22, s * 0.85);
    } else if (k === 2) {
      x.fillStyle = 'rgb(' + c + ')';
      x.beginPath();
      x.moveTo(-s * 0.15, 0);
      x.lineTo(s * 0.15, 0);
      x.lineTo(s * 0.38, s * 0.85);
      x.lineTo(-s * 0.38, s * 0.85);
      x.closePath();
      x.fill();
    } else {
      x.fillStyle = 'rgb(' + c + ')';
      x.fillRect(-s * 0.1, 0, s * 0.2, s * 0.45);
      rr(x, -s * 0.1, s * 0.35, s * 0.38, s * 0.18, s * 0.08);
      x.fill();
    }
    x.fillStyle = 'rgb(200,160,110)';
    x.fillRect(-s * 0.03, -s * 0.06, s * 0.06, s * 0.1);
    x.restore();
  }
  // drips: separate drops falling from the hems
  for (let i = 0; i < 16; i++) {
    const st = 1.2 + rnd(i, 1) * 2.6;
    const u = (tt - st) / 0.6;
    if (u < 0 || u > 1) continue;
    const it = items[i % 4] ?? [0.5, '255,255,255', 0];
    disc(x, W * it[0] + (rnd(i, 2) - 0.5) * H * 0.2, lerp(ly + H * 0.48, H * 0.98, u * u), dot(S), 'rgba(150,200,250,' + (1 - u * 0.5).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
