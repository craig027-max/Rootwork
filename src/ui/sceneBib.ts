/* Bib (drink) — a ~7s story scene: a tall glass sits in the dark, a striped straw dips in and a
   little figure leans over to sip; separate bubbles rise as the level sinks, then the figure
   beams; then three pictograms (imbibe, bib, bibulous) snap together. No words unless
   opts.reveal; reduced motion is one calm frame. */

import { disc, rr, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function cup(x: CanvasRenderingContext2D, px: number, py: number, s: number, level: number, c: string): void {
  x.fillStyle = 'rgba(220,235,255,0.2)';
  x.beginPath();
  x.moveTo(px - s * 0.3, py - s);
  x.lineTo(px + s * 0.3, py - s);
  x.lineTo(px + s * 0.22, py);
  x.lineTo(px - s * 0.22, py);
  x.fill();
  const top = py - s * 0.95 * level;
  const hw = lerp(0.22, 0.29, level);
  x.fillStyle = c;
  x.beginPath();
  x.moveTo(px - s * hw, top);
  x.lineTo(px + s * hw, top);
  x.lineTo(px + s * 0.21, py - 2);
  x.lineTo(px - s * 0.21, py - 2);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    cup(x, 0, R * 0.55, R * 1.0, 0.7, 'rgb(250,150,60)');
    x.strokeStyle = 'rgb(240,90,120)';
    x.lineWidth = R * 0.08;
    x.beginPath();
    x.moveTo(R * 0.05, R * 0.3);
    x.lineTo(R * 0.2, -R * 0.55);
    x.lineTo(R * 0.4, -R * 0.6);
    x.stroke();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(140,200,250)';
    x.beginPath();
    x.moveTo(-R * 0.25, -R * 0.35);
    x.quadraticCurveTo(0, -R * 0.1, R * 0.25, -R * 0.35);
    x.quadraticCurveTo(R * 0.45, R * 0.1, R * 0.3, R * 0.4);
    x.quadraticCurveTo(0, R * 0.6, -R * 0.3, R * 0.4);
    x.quadraticCurveTo(-R * 0.45, R * 0.1, -R * 0.25, -R * 0.35);
    x.fill();
    disc(x, 0, R * 0.2, R * 0.1, 'rgb(250,250,255)');
  } else {
    x.save();
    x.rotate(-0.5);
    cup(x, 0, R * 0.45, R * 0.9, 0.6, 'rgb(170,100,200)');
    x.restore();
    for (let k = 0; k < 3; k++) disc(x, R * (0.25 + k * 0.1), R * (0.2 + k * 0.1), R * 0.06, 'rgb(170,100,200)');
  }
}

const LABELS = ['Imbibe', 'Bib', 'Bibulous'];

export const bib: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(12,12,22)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.95;
  const gx = W * 0.5;
  const s = H * 0.6;
  const level = lerp(0.85, 0.2, smooth((tt - 1.6) / 2.0));
  const dip = smooth((tt - 0.6) / 0.5);
  const sipper = smooth((tt - 1.0) / 0.6);
  // figure leans in from the right
  const fx = lerp(W * 1.1, gx + s * 0.55, sipper);
  disc(x, fx, gy - s * 1.1, s * 0.2, 'rgb(250,200,170)');
  x.fillStyle = 'rgb(140,200,250)';
  rr(x, fx - s * 0.2, gy - s * 0.9, s * 0.4, s * 0.9, s * 0.15);
  x.fill();
  const happy = smooth((tt - 3.6) / 0.3);
  x.strokeStyle = 'rgb(80,50,40)';
  x.lineWidth = Math.max(1.5, s * 0.03);
  x.beginPath();
  x.arc(fx - s * 0.05, gy - s * 1.08, s * 0.08, 0.2 + (1 - happy) * 0.8, Math.PI - 0.2 - (1 - happy) * 0.8);
  x.stroke();
  disc(x, fx - s * 0.1, gy - s * 1.15, s * 0.025, 'rgb(40,30,30)');
  cup(x, gx, gy, s, level, 'rgb(250,150,60)');
  // straw from the cup to the figure's mouth
  x.strokeStyle = 'rgb(240,90,120)';
  x.lineWidth = Math.max(2, s * 0.04);
  x.beginPath();
  x.moveTo(gx, lerp(gy - s * 1.3, gy - s * 0.15, dip));
  x.lineTo(gx + s * 0.05, gy - s * 1.25);
  x.lineTo(lerp(gx + s * 0.1, fx - s * 0.18, sipper), gy - s * 1.1);
  x.stroke();
  // bubbles rise up through the drink: separate dots
  for (let i = 0; i < 14; i++) {
    const st = 1.6 + rnd(i, 1) * 2.0;
    const u = (tt - st) / 0.7;
    if (u < 0 || u > 1) continue;
    disc(x, gx + (rnd(i, 2) - 0.5) * s * 0.3, lerp(gy - 4, gy - s * 0.95 * level, u), dot(S), 'rgba(255,230,180,' + (1 - u * 0.5).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
