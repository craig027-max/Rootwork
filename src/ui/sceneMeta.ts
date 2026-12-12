/* Meta (change) — a ~7s story scene: something wriggles in a dark pond; a tadpole swims round, sprouts back legs, then front legs, its tail shrinks away and a frog pops up and hops onto a rock, separate bubble dots fizzing; then three pictograms (Metamorphosis, Metaphor, Metadata) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, -R * 0.24, R * 0.04, R * 0.08, 'rgb(90,150,90)');
    line(x, [-R * 0.3, R * 0.04, -R * 0.4, R * 0.1], 'rgb(90,150,90)', Math.max(1.5, R * 0.05));
    line(x, [-R * 0.08, R * 0.04, R * 0.04, R * 0.04], 'rgb(220,225,240)', Math.max(1.5, R * 0.05));
    disc(x, R * 0.22, R * 0.06, R * 0.14, 'rgb(110,200,90)');
    disc(x, R * 0.16, -R * 0.08, R * 0.05, 'rgb(110,200,90)');
    disc(x, R * 0.28, -R * 0.08, R * 0.05, 'rgb(110,200,90)');
  } else if (kind === 1) {
    disc(x, -R * 0.14, 0, R * 0.16, 'rgb(250,200,60)');
    line(x, [R * 0.06, 0, R * 0.14, 0], 'rgb(220,225,240)', Math.max(1.5, R * 0.05));
    disc(x, R * 0.24, 0, R * 0.08, 'rgb(240,120,90)');
    disc(x, R * 0.24, -R * 0.12, R * 0.05, 'rgb(240,120,90)');
  } else {
    x.fillStyle = 'rgb(250,200,110)';
    x.beginPath();
    x.moveTo(-R * 0.3, -R * 0.16);
    x.lineTo(R * 0.14, -R * 0.16);
    x.lineTo(R * 0.32, 0);
    x.lineTo(R * 0.14, R * 0.16);
    x.lineTo(-R * 0.3, R * 0.16);
    x.closePath();
    x.fill();
    disc(x, R * 0.12, 0, R * 0.05, 'rgb(40,40,55)');
  }
}

const LABELS = ['Metamorphosis', 'Metaphor', 'Metadata'];

export const meta: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(18,34,40)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(30,80,90)';
  x.fillRect(0, H * 0.5, W, H * 0.5);
  ell(x, W * 0.8, H * 0.82, W * 0.12, H * 0.1, 'rgb(110,110,120)');
  const legs = smooth((tt - 1.3) / 0.6);
  const front = smooth((tt - 2.0) / 0.5);
  const tail = 1 - smooth((tt - 2.4) / 0.6);
  const hop = smooth((tt - 3.0) / 0.8);
  const swim = Math.min(tt, 3.0);
  let fx = W * (0.25 + 0.25 * Math.sin(swim * 1.4)) ;
  let fy = H * (0.74 + 0.06 * Math.cos(swim * 2));
  if (tt > 3.0) {
    fx = lerp(fx, W * 0.8, hop);
    fy = lerp(fy, H * 0.66, hop) - Math.sin(Math.PI * hop) * H * 0.2;
  }
  const grow = lerp(1, 1.5, front);
  const r = H * 0.05 * grow;
  const wig = Math.sin(tt * 14) * H * 0.03 * tail;
  if (tail > 0.02) line(x, [fx - r * 0.8, fy, fx - r * 0.8 - W * 0.06 * tail, fy + wig], 'rgb(90,150,90)', Math.max(2, H * 0.03 * tail));
  if (legs > 0) {
    line(x, [fx - r * 0.4, fy + r * 0.5, fx - r * 0.9, fy + r * (0.5 + legs)], 'rgb(110,190,90)', Math.max(2, H * 0.02));
    line(x, [fx + r * 0.1, fy + r * 0.6, fx - r * 0.2, fy + r * (0.6 + legs)], 'rgb(110,190,90)', Math.max(2, H * 0.02));
  }
  if (front > 0) line(x, [fx + r * 0.6, fy + r * 0.4, fx + r * 0.9, fy + r * (0.4 + 0.8 * front)], 'rgb(110,190,90)', Math.max(2, H * 0.02));
  ell(x, fx, fy, r * 1.1, r * 0.85, front > 0.5 ? 'rgb(110,200,90)' : 'rgb(90,150,90)');
  if (front > 0.5) {
    disc(x, fx + r * 0.3, fy - r * 0.8, r * 0.3, 'rgb(110,200,90)');
    disc(x, fx + r * 0.3, fy - r * 0.85, r * 0.12, 'rgb(20,20,30)');
  } else disc(x, fx + r * 0.5, fy - r * 0.2, r * 0.15, 'rgb(20,20,30)');
  // separate bubble dots fizz
  if (tt > 0.4 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 0.4) * 0.9 + rnd(i, 1)) % 1;
      disc(x, W * (0.08 + 0.8 * rnd(i, 2)), lerp(H * 0.96, H * 0.52, k), dot(S), 'rgba(190,240,230,' + (0.9 - 0.6 * k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
