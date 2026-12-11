/* Metr (measure) — a ~7s story scene: a tiny seedling sits in a pot next to a tall striped measuring stick; it grows up and up past the marks, each mark it passes glinting with a few separate dots, until a kid slides a marker to the top and grins; then three pictograms (Metric, Thermometer, Diameter) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function kid(x: CanvasRenderingContext2D, px: number, foot: number, s: number, col: string, smile: number): void {
  disc(x, px, foot - s * 0.85, s * 0.17, 'rgb(250,200,150)');
  x.fillStyle = col;
  x.fillRect(px - s * 0.15, foot - s * 0.66, s * 0.3, s * 0.42);
  x.fillStyle = 'rgb(60,60,90)';
  x.fillRect(px - s * 0.13, foot - s * 0.26, s * 0.1, s * 0.26);
  x.fillRect(px + s * 0.03, foot - s * 0.26, s * 0.1, s * 0.26);
  x.strokeStyle = 'rgb(80,50,40)';
  x.lineWidth = 1.4;
  x.beginPath();
  x.arc(px, foot - s * 0.84, s * 0.08, 0.3 - smile * 0.2, Math.PI - 0.3 + smile * 0.2);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(250,210,90)';
    x.fillRect(-R * 0.5, -R * 0.16, R, R * 0.32);
    x.fillStyle = 'rgb(80,60,40)';
    for (let k = 0; k < 9; k++) x.fillRect(-R * 0.45 + k * R * 0.11, -R * 0.16, R * 0.03, k % 2 === 0 ? R * 0.16 : R * 0.09);
  } else if (kind === 1) {
    x.fillStyle = 'rgb(230,235,245)';
    x.fillRect(-R * 0.08, -R * 0.45, R * 0.16, R * 0.7);
    disc(x, 0, R * 0.3, R * 0.16, 'rgb(240,80,80)');
    x.fillStyle = 'rgb(240,80,80)';
    x.fillRect(-R * 0.04, -R * 0.1, R * 0.08, R * 0.4);
  } else {
    x.strokeStyle = 'rgb(130,200,250)';
    x.lineWidth = Math.max(1.6, R * 0.08);
    x.beginPath();
    x.arc(0, 0, R * 0.4, 0, Math.PI * 2);
    x.stroke();
    x.strokeStyle = 'rgb(250,210,90)';
    x.beginPath();
    x.moveTo(-R * 0.4, 0);
    x.lineTo(R * 0.4, 0);
    x.stroke();
  }
}

const LABELS = ['Metric', 'Thermometer', 'Diameter'];

export const metr: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,20,30)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.94;
  x.fillStyle = 'rgb(70,60,70)';
  x.fillRect(0, floor, W, H - floor);
  // the stick, kept below the badge row, with stripes
  const sx = W * 0.62;
  const top = H * 0.38;
  x.fillStyle = 'rgb(245,245,240)';
  x.fillRect(sx, top, W * 0.04, floor - top);
  for (let k = 0; k < 6; k++) {
    x.fillStyle = k % 2 === 0 ? 'rgb(240,90,90)' : 'rgb(245,245,240)';
    x.fillRect(sx, top + k * (floor - top) / 6, W * 0.04, (floor - top) / 6);
  }
  // pot and growing plant
  const px = W * 0.52;
  x.fillStyle = 'rgb(200,110,70)';
  x.fillRect(px - W * 0.04, floor - H * 0.12, W * 0.08, H * 0.12);
  const grow = smooth((tt - 0.6) / 2.6);
  const tipY = lerp(floor - H * 0.16, top + H * 0.04, grow);
  x.strokeStyle = 'rgb(100,180,90)';
  x.lineWidth = Math.max(2, H * 0.025);
  x.beginPath();
  x.moveTo(px, floor - H * 0.12);
  x.lineTo(px, tipY);
  x.stroke();
  x.fillStyle = 'rgb(100,180,90)';
  for (let k = 1; k <= 3; k++) {
    const ly = lerp(floor - H * 0.12, tipY, k / 4);
    x.beginPath();
    x.ellipse(px + (k % 2 === 0 ? W * 0.025 : -W * 0.025), ly, W * 0.025, H * 0.02, k % 2 === 0 ? -0.4 : 0.4, 0, Math.PI * 2);
    x.fill();
  }
  disc(x, px, tipY, H * 0.025, 'rgb(150,220,120)');
  // the marker slides up to the new height
  const mark = smooth((tt - 3.3) / 0.4);
  const my = lerp(floor - H * 0.1, tipY, mark);
  x.fillStyle = 'rgb(250,210,80)';
  x.beginPath();
  x.moveTo(sx + W * 0.04, my);
  x.lineTo(sx + W * 0.08, my - H * 0.03);
  x.lineTo(sx + W * 0.08, my + H * 0.03);
  x.closePath();
  x.fill();
  kid(x, W * 0.8, floor, H * 0.42, 'rgb(120,170,240)', mark);
  // glints: separate dots at each mark as the tip passes it
  for (let i = 0; i < 96; i++) {
    const k = i % 6;
    const markY = top + (k + 0.5) * (floor - top) / 6;
    const passT = 0.6 + 2.6 * Math.min(1, Math.max(0, (floor - H * 0.16 - markY) / (floor - H * 0.16 - top - H * 0.04)));
    const st = passT + rnd(i, 1) * 0.3;
    const u = (tt - st) / 1.0;
    if (u < 0 || u > 1) continue;
    disc(x, sx + W * 0.02 + (rnd(i, 2) - 0.5) * W * 0.16, markY + (rnd(i, 3) - 0.5) * H * 0.06 - u * H * 0.04, dot(S), 'rgba(255,240,170,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
