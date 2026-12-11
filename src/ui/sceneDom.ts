/* Dom (house) — a ~7s story scene: a dark shape on a hill at night, then its windows light up
   one by one, separate puffs rise from the chimney and little figures arrive at the door; then
   three pictograms (domestic, domicile, dome) snap together. No words unless opts.reveal;
   reduced motion is one calm frame. */

import { disc, glow, rr, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function fig(x: CanvasRenderingContext2D, px: number, py: number, s: number, c: string): void {
  disc(x, px, py - s * 0.55, s * 0.26, 'rgb(' + c + ')');
  x.fillStyle = 'rgb(' + c + ')';
  rr(x, px - s * 0.28, py - s * 0.24, s * 0.56, s * 0.6, s * 0.2);
  x.fill();
}

function hut(x: CanvasRenderingContext2D, px: number, py: number, s: number, body: string, roof: string): void {
  x.fillStyle = body;
  x.fillRect(px - s * 0.45, py - s * 0.5, s * 0.9, s * 0.5);
  x.fillStyle = roof;
  x.beginPath();
  x.moveTo(px - s * 0.58, py - s * 0.48);
  x.lineTo(px, py - s * 0.95);
  x.lineTo(px + s * 0.58, py - s * 0.48);
  x.closePath();
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    hut(x, 0, R * 0.5, R * 1.0, 'rgb(240,200,140)', 'rgb(200,80,70)');
    x.fillStyle = 'rgb(120,80,50)';
    x.fillRect(-R * 0.1, R * 0.2, R * 0.2, R * 0.3);
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(255,200,60)';
    x.lineWidth = R * 0.1;
    x.beginPath();
    x.arc(-R * 0.25, 0, R * 0.22, 0, Math.PI * 2);
    x.moveTo(-R * 0.03, 0);
    x.lineTo(R * 0.55, 0);
    x.moveTo(R * 0.35, 0);
    x.lineTo(R * 0.35, R * 0.18);
    x.moveTo(R * 0.5, 0);
    x.lineTo(R * 0.5, R * 0.15);
    x.stroke();
  } else {
    x.fillStyle = 'rgb(200,210,235)';
    x.beginPath();
    x.arc(0, R * 0.3, R * 0.55, Math.PI, 0);
    x.fill();
    x.fillRect(-R * 0.65, R * 0.3, R * 1.3, R * 0.1);
    disc(x, 0, -R * 0.3, R * 0.07, 'rgb(255,200,60)');
  }
}

const LABELS = ['Domestic', 'Domicile', 'Dome'];
const WINS: [number, number][] = [[-0.25, -0.36], [0.25, -0.36], [-0.25, -0.16], [0.25, -0.16]];

export const dom: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,12,28)';
  x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgb(20,34,30)';
  x.beginPath();
  x.ellipse(W * 0.5, H * 1.15, W * 0.7, H * 0.3, 0, 0, Math.PI * 2);
  x.fill();
  const hx = W * 0.5;
  const hy = H * 0.92;
  const s = H * 0.62;
  hut(x, hx, hy, s, 'rgb(60,50,60)', 'rgb(80,40,50)');
  x.fillStyle = 'rgb(60,50,60)';
  x.fillRect(hx + s * 0.22, hy - s * 0.92, s * 0.1, s * 0.25);
  WINS.forEach(([wx, wy], k) => {
    const on = smooth((tt - (0.6 + k * 0.4)) / 0.3);
    x.fillStyle = 'rgb(' + Math.round(lerp(30, 255, on)) + ',' + Math.round(lerp(30, 210, on)) + ',' + Math.round(lerp(40, 110, on)) + ')';
    x.fillRect(hx + wx * s - s * 0.07, hy + wy * s - s * 0.06, s * 0.14, s * 0.12);
    if (on > 0.5) glow(x, hx + wx * s, hy + wy * s, s * 0.15, '255,210,110', 0.3);
  });
  x.fillStyle = 'rgb(120,80,50)';
  x.fillRect(hx - s * 0.06, hy - s * 0.2, s * 0.12, s * 0.2);
  // chimney puffs: separate dots rising
  for (let i = 0; i < 12; i++) {
    const st = 1.4 + i * 0.22;
    const u = (tt - st) / 1.2;
    if (u < 0 || u > 1) continue;
    disc(x, hx + s * 0.27 + Math.sin(u * 5 + i) * 6 + u * W * 0.08, hy - s * 0.95 - u * H * 0.35 + rnd(i, 1) * 3, dot(S), 'rgba(200,200,215,' + (1 - u).toFixed(3) + ')');
  }
  const fk = smooth((tt - 2.8) / 0.8);
  if (fk > 0.01) {
    fig(x, lerp(-W * 0.05, hx - s * 0.75, fk), H * 0.97, H * 0.3, '250,180,190');
    fig(x, lerp(W * 1.05, hx + s * 0.75, fk), H * 0.97, H * 0.26, '140,200,250');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
