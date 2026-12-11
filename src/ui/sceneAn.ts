/* An- (not) — a ~7s story scene: a row of round balloons bobs in the dark, all alike; one by one they light up in colours, then an odd square, grey balloon drifts in among them that is not like the rest, with separate sparkle specks around it; then three pictograms (Atypical, Anaerobic, Achromatic) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function balloon(x: CanvasRenderingContext2D, px: number, py: number, s: number, col: string, square: boolean): void {
  x.strokeStyle = 'rgb(200,200,210)';
  x.lineWidth = 1.2;
  x.beginPath();
  x.moveTo(px, py + s * 0.5);
  x.quadraticCurveTo(px + s * 0.15, py + s * 0.9, px, py + s * 1.3);
  x.stroke();
  x.fillStyle = col;
  if (square) x.fillRect(px - s * 0.4, py - s * 0.4, s * 0.8, s * 0.85);
  else {
    x.beginPath();
    x.ellipse(px, py, s * 0.4, s * 0.5, 0, 0, Math.PI * 2);
    x.fill();
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, -R * 0.35, -R * 0.2, R * 0.16, 'rgb(120,200,250)');
    disc(x, R * 0.05, -R * 0.2, R * 0.16, 'rgb(120,200,250)');
    disc(x, -R * 0.35, R * 0.25, R * 0.16, 'rgb(120,200,250)');
    x.fillStyle = 'rgb(250,150,80)';
    x.fillRect(R * 0.2 - R * 0.05, R * 0.1, R * 0.32, R * 0.32);
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(150,210,250)';
    x.lineWidth = Math.max(1.6, R * 0.09);
    x.beginPath();
    x.arc(0, 0, R * 0.42, 0, Math.PI * 2);
    x.stroke();
    disc(x, -R * 0.1, -R * 0.08, R * 0.1, 'rgb(150,210,250)');
    disc(x, R * 0.12, R * 0.1, R * 0.07, 'rgb(150,210,250)');
    x.strokeStyle = 'rgb(240,90,90)';
    x.lineWidth = Math.max(2, R * 0.12);
    x.beginPath();
    x.moveTo(-R * 0.4, R * 0.4);
    x.lineTo(R * 0.4, -R * 0.4);
    x.stroke();
  } else {
    const greys = ['rgb(240,240,245)', 'rgb(180,180,190)', 'rgb(120,120,130)', 'rgb(70,70,80)'];
    for (let k = 0; k < 4; k++) disc(x, Math.cos(k * Math.PI / 2 + 0.8) * R * 0.3, Math.sin(k * Math.PI / 2 + 0.8) * R * 0.3, R * 0.2, greys[k] ?? 'rgb(128,128,128)');
  }
}

const LABELS = ['Atypical', 'Anaerobic', 'Achromatic'];

export const anPre: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(12,12,26)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  const cols = ['240,90,110', '250,190,70', '120,200,250', '140,220,140', '220,140,250'];
  const xs = [0.1, 0.24, 0.62, 0.76, 0.9];
  for (let k = 0; k < 5; k++) {
    const lit = smooth((tt - 0.5 - k * 0.25) / 0.3);
    const bob = Math.sin(tt * 2 + k) * H * 0.02;
    const g = Math.round(lerp(80, 255, lit));
    const col = lit < 0.02 ? 'rgb(80,80,95)' : 'rgba(' + (cols[k] ?? '200,200,200') + ',' + Math.max(0.4, lit).toFixed(3) + ')';
    void g;
    balloon(x, W * (xs[k] ?? 0.5), floor - H * 0.4 + bob, H * 0.3, col, false);
  }
  // the odd one drifts down into the gap
  const come = smooth((tt - 1.9) / 1.2);
  if (come > 0.01) {
    const ox = W * 0.43;
    const oy = lerp(floor + H * 0.2, floor - H * 0.36, come) + Math.sin(tt * 2) * H * 0.02;
    balloon(x, ox, oy, H * 0.3, 'rgb(150,150,160)', true);
  }
  // sparkles around the odd one: separate dots
  for (let i = 0; i < 44; i++) {
    const st = 2.8 + rnd(i, 1) * 1.4;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const a = rnd(i, 2) * Math.PI * 2;
    const d = H * (0.16 + rnd(i, 3) * 0.14) * (0.6 + u * 0.6);
    disc(x, W * 0.43 + Math.cos(a) * d * 1.3, floor - H * 0.36 + Math.sin(a) * d * 0.9, dot(S), 'rgba(255,235,160,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
