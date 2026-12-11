/* Sed (sit) — a ~7s story scene: a cosy armchair waits under a lamp in the dark, a sleepy puppy
   trots in, hops up and plops down on the cushion with a puff of separate dust specks, then settles
   with a wagging tail; then three pictograms (Sedentary, Sediment, Sedate) snap together. No words
   unless opts.reveal; reduced motion is one calm frame. */

import { disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function chair(x: CanvasRenderingContext2D, px: number, py: number, s: number, col: string): void {
  x.fillStyle = col;
  x.fillRect(px - s * 0.5, py - s * 0.9, s * 1.0, s * 0.55);
  x.fillRect(px - s * 0.62, py - s * 0.45, s * 1.24, s * 0.3);
  x.fillRect(px - s * 0.62, py - s * 0.7, s * 0.18, s * 0.5);
  x.fillRect(px + s * 0.44, py - s * 0.7, s * 0.18, s * 0.5);
  x.fillStyle = 'rgb(90,60,40)';
  x.fillRect(px - s * 0.55, py - s * 0.15, s * 0.1, s * 0.15);
  x.fillRect(px + s * 0.45, py - s * 0.15, s * 0.1, s * 0.15);
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) chair(x, 0, R * 0.55, R * 0.9, 'rgb(120,170,240)');
  else if (kind === 1) {
    // a jar with settled layers
    x.fillStyle = 'rgba(200,230,250,0.35)';
    x.fillRect(-R * 0.4, -R * 0.55, R * 0.8, R * 1.1);
    const cols = ['rgb(200,150,90)', 'rgb(160,110,70)', 'rgb(120,85,60)'];
    for (let k = 0; k < 3; k++) {
      x.fillStyle = cols[k]!;
      x.fillRect(-R * 0.4, R * (0.55 - (k + 1) * 0.2), R * 0.8, R * 0.2);
    }
  } else {
    // a calm sleeping face
    disc(x, 0, 0, R * 0.55, 'rgb(250,215,120)');
    x.strokeStyle = 'rgb(80,60,40)';
    x.lineWidth = Math.max(1.4, R * 0.08);
    x.lineCap = 'round';
    x.beginPath();
    x.arc(-R * 0.2, -R * 0.05, R * 0.1, 0, Math.PI);
    x.moveTo(R * 0.3, -R * 0.05);
    x.arc(R * 0.2, -R * 0.05, R * 0.1, 0, Math.PI);
    x.moveTo(R * 0.15, R * 0.22);
    x.arc(0, R * 0.17, R * 0.15, 0.3, Math.PI - 0.3);
    x.stroke();
  }
}

function pup(x: CanvasRenderingContext2D, px: number, py: number, s: number, sit: number, ph: number): void {
  x.fillStyle = 'rgb(220,170,110)';
  x.beginPath();
  x.ellipse(px, py - s * (0.35 + sit * 0.12), s * (0.45 - sit * 0.15), s * (0.22 + sit * 0.1), -sit * 0.6, 0, Math.PI * 2);
  x.fill();
  disc(x, px + s * (0.45 - sit * 0.15), py - s * (0.6 + sit * 0.25), s * 0.22, 'rgb(220,170,110)');
  x.fillStyle = 'rgb(150,100,60)';
  x.beginPath();
  x.ellipse(px + s * (0.36 - sit * 0.15), py - s * (0.62 + sit * 0.25), s * 0.08, s * 0.16, 0.3, 0, Math.PI * 2);
  x.fill();
  disc(x, px + s * (0.55 - sit * 0.15), py - s * (0.64 + sit * 0.25), s * 0.035, 'rgb(20,20,20)');
  x.strokeStyle = 'rgb(220,170,110)';
  x.lineWidth = Math.max(2, s * 0.1);
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(px - s * 0.4, py - s * 0.4);
  x.lineTo(px - s * 0.62, py - s * 0.6 + Math.sin(ph * 2) * s * 0.12);
  x.stroke();
  if (sit < 0.5) {
    const a = Math.sin(ph) * s * 0.12;
    x.beginPath();
    x.moveTo(px + s * 0.25, py - s * 0.2);
    x.lineTo(px + s * 0.25 + a, py);
    x.moveTo(px - s * 0.25, py - s * 0.2);
    x.lineTo(px - s * 0.25 - a, py);
    x.stroke();
  }
}

const LABELS = ['Sedentary', 'Sediment', 'Sedate'];

export const sed: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,10,22)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.94;
  x.fillStyle = 'rgb(70,50,60)';
  x.fillRect(0, floor, W, H - floor);
  const cx = W * 0.68;
  const lamp = smooth((tt - 0.3) / 0.6);
  glow(x, cx + H * 0.5, H * 0.45, H * 0.7, '255,200,120', 0.35 * lamp);
  x.fillStyle = 'rgb(90,80,100)';
  x.fillRect(cx + H * 0.5, H * 0.45, 3, floor - H * 0.45);
  disc(x, cx + H * 0.5, H * 0.45, H * 0.07, 'rgba(255,215,130,' + lamp.toFixed(3) + ')');
  const s = H * 0.62;
  chair(x, cx, floor, s, 'rgb(170,80,90)');
  // the pup trots in, hops up and sits
  const s2 = H * 0.36;
  const trot = smooth((tt - 0.9) / 1.2);
  const hop = smooth((tt - 2.1) / 0.35);
  const sit = smooth((tt - 2.4) / 0.3);
  const px = lerp(lerp(-W * 0.05, cx - s * 0.75, trot), cx, hop);
  const py = lerp(floor, floor - s * 0.45, hop) - Math.sin(hop * Math.PI) * H * 0.15;
  if (tt > 0.9) pup(x, px, py, s2, sit, tt * 9);
  // the plop: a puff of separate dust specks
  for (let i = 0; i < 26; i++) {
    const st = 2.4 + rnd(i, 1) * 0.3;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const a = Math.PI * (1 + rnd(i, 2));
    const d = u * H * (0.12 + rnd(i, 3) * 0.2);
    disc(x, cx + Math.cos(a) * d * 1.6, floor - s * 0.42 + Math.sin(a) * d, dot(S), 'rgba(240,225,200,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
