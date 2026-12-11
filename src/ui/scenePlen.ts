/* Plen (full) — a ~7s story scene: an empty bucket waits in the dark; clouds roll over, separate
   rain drops patter down, and the water inside rises and rises until it brims and spills over the
   lip with a splash; then three pictograms (Replenish, Plentiful, Plenary) snap together. No words
   unless opts.reveal; reduced motion is one calm frame. */

import { cloud, disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    // a glass with a circular refill arrow
    x.fillStyle = 'rgb(120,190,250)';
    x.fillRect(-R * 0.25, -R * 0.1, R * 0.5, R * 0.55);
    x.strokeStyle = 'rgb(240,240,250)';
    x.lineWidth = Math.max(1.4, R * 0.08);
    x.strokeRect(-R * 0.25, -R * 0.3, R * 0.5, R * 0.75);
    x.strokeStyle = 'rgb(120,220,140)';
    x.lineWidth = Math.max(1.6, R * 0.1);
    x.beginPath();
    x.arc(0, 0, R * 0.55, -2.6, -0.6);
    x.stroke();
    x.beginPath();
    x.moveTo(R * 0.35, -R * 0.55);
    x.lineTo(R * 0.46, -R * 0.3);
    x.lineTo(R * 0.2, -R * 0.3);
    x.stroke();
  } else if (kind === 1) {
    const cols = ['rgb(240,80,80)', 'rgb(250,200,60)', 'rgb(120,200,90)', 'rgb(250,140,60)', 'rgb(200,90,200)', 'rgb(240,80,80)'];
    const pos = [[-0.3, 0.3], [0, 0.3], [0.3, 0.3], [-0.15, 0.02], [0.15, 0.02], [0, -0.26]];
    for (let k = 0; k < 6; k++) disc(x, pos[k]![0]! * R, pos[k]![1]! * R, R * 0.17, cols[k]!);
  } else {
    // a full round table of seats
    disc(x, 0, 0, R * 0.28, 'rgb(190,140,90)');
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      disc(x, Math.cos(a) * R * 0.48, Math.sin(a) * R * 0.48, R * 0.11, 'rgb(120,190,250)');
    }
  }
}

const LABELS = ['Replenish', 'Plentiful', 'Plenary'];

export const plen: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(8,10,22)';
  x.fillRect(0, 0, W, H);

  const ground = H * 0.94;
  x.fillStyle = 'rgb(50,55,60)';
  x.fillRect(0, ground, W, H - ground);
  const bx = W * 0.74;
  const top = H * 0.56;
  const bw = H * 0.26;
  // clouds roll in
  const roll = smooth((tt - 0.5) / 1.0);
  for (let k = 0; k < 3; k++) cloud(x, lerp(-W * 0.2, W * (0.55 + k * 0.17), roll), H * 0.46 + (k % 2) * H * 0.05, H * 0.18, 'rgba(110,120,140,' + roll.toFixed(3) + ')');
  // the water rises, brims, spills
  const fill = smooth((tt - 1.4) / 2.0);
  const lvl = lerp(ground, top + 1, fill);
  x.fillStyle = 'rgb(90,170,240)';
  x.beginPath();
  x.moveTo(bx - bw * lerp(0.75, 1, fill), lvl);
  x.lineTo(bx + bw * lerp(0.75, 1, fill), lvl);
  x.lineTo(bx + bw * 0.75, ground);
  x.lineTo(bx - bw * 0.75, ground);
  x.closePath();
  x.fill();
  // the bucket
  x.strokeStyle = 'rgb(200,200,215)';
  x.lineWidth = Math.max(3, 3 * S);
  x.beginPath();
  x.moveTo(bx - bw, top);
  x.lineTo(bx - bw * 0.75, ground);
  x.lineTo(bx + bw * 0.75, ground);
  x.lineTo(bx + bw, top);
  x.stroke();
  x.lineWidth = Math.max(1.5, 1.5 * S);
  x.beginPath();
  x.arc(bx, top, bw, Math.PI, 0);
  x.stroke();
  // rain: separate drops
  for (let i = 0; i < 48; i++) {
    const st = 1.0 + rnd(i, 1) * 2.4;
    const u = (tt - st) / 0.6;
    if (u < 0 || u > 1) continue;
    disc(x, W * (0.5 + rnd(i, 2) * 0.45), lerp(H * 0.52, ground, u), dot(S), 'rgba(160,210,255,0.9)');
  }
  // spill over the lip: splashing dots
  for (let i = 0; i < 16; i++) {
    const st = 3.4 + rnd(i, 3) * 0.6;
    const u = (tt - st) / 0.7;
    if (u < 0 || u > 1) continue;
    const side = i % 2 === 0 ? -1 : 1;
    disc(x, bx + side * (bw + u * W * (0.04 + rnd(i, 4) * 0.05)), top - Math.sin(u * Math.PI) * H * 0.08 + u * u * (ground - top), dot(S), 'rgba(150,205,255,' + (1 - u * 0.5).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
