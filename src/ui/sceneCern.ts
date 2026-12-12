/* Cern (separate) — a ~7s story scene: a jumbled heap of big and little beads sits in a sieve, glinting; the sieve shakes, the little beads trickle through as separate falling dots into a bowl below while the big ones stay on top, and the two piles end up neatly apart; then three pictograms (Discern, Certain, Certificate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    ell(x, -R * 0.06, 0, R * 0.28, R * 0.16, 'rgb(230,235,250)');
    disc(x, -R * 0.06, 0, R * 0.1, 'rgb(90,150,220)');
    disc(x, -R * 0.06, 0, R * 0.04, 'rgb(20,20,30)');
    line(x, [R * 0.18, R * 0.12, R * 0.34, R * 0.3], 'rgb(250,200,60)', Math.max(2, R * 0.08));
  } else if (kind === 1) {
    line(x, [-R * 0.26, 0, -R * 0.06, R * 0.22, R * 0.3, -R * 0.24], 'rgb(120,220,130)', Math.max(2.5, R * 0.12));
  } else {
    x.fillStyle = 'rgb(240,232,210)';
    x.fillRect(-R * 0.3, -R * 0.24, R * 0.6, R * 0.4);
    for (let i = 0; i < 2; i++) line(x, [-R * 0.2, -R * 0.12 + i * R * 0.1, R * 0.16, -R * 0.12 + i * R * 0.1], 'rgb(170,160,140)', Math.max(1, R * 0.03));
    disc(x, R * 0.16, R * 0.14, R * 0.1, 'rgb(220,70,70)');
    line(x, [R * 0.12, R * 0.22, R * 0.08, R * 0.34], 'rgb(220,70,70)', Math.max(1.5, R * 0.05));
  }
}

const LABELS = ['Discern', 'Certain', 'Certificate'];
const BIG = ['rgb(240,110,100)', 'rgb(110,170,240)', 'rgb(250,200,70)', 'rgb(150,110,220)', 'rgb(120,200,120)'];

export const cern: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(30,28,40)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(110,80,60)';
  x.fillRect(0, H * 0.9, W, H * 0.1);
  const cx = W * 0.5;
  const shake = tt > 1.0 && tt < 3.4 ? Math.sin(tt * 40) * W * 0.012 : 0;
  // bowl below
  x.fillStyle = 'rgb(200,140,90)';
  x.beginPath();
  x.arc(cx, H * 0.8, W * 0.11, 0, Math.PI);
  x.closePath();
  x.fill();
  // little beads pile in the bowl
  const fill = smooth((tt - 1.2) / 2.2);
  for (let i = 0; i < 9; i++) if (fill > i / 9) disc(x, cx + (i - 4) * W * 0.018, H * (0.84 - (i % 2) * 0.03), H * 0.022, 'rgb(240,240,250)');
  // the sieve with a mesh
  const sy = H * 0.52;
  x.fillStyle = 'rgb(150,150,165)';
  x.fillRect(cx - W * 0.14 + shake, sy, W * 0.28, H * 0.03);
  for (let i = 0; i < 9; i++) line(x, [cx - W * 0.13 + i * W * 0.032 + shake, sy + H * 0.03, cx - W * 0.12 + i * W * 0.03 + shake, sy + H * 0.1], 'rgba(170,170,190,0.7)', 1);
  line(x, [cx + W * 0.14 + shake, sy + H * 0.015, cx + W * 0.24 + shake, sy - H * 0.02], 'rgb(150,110,70)', Math.max(2, H * 0.03));
  // big beads stay on top, settling into a row
  const sort = smooth((tt - 3.0) / 0.8);
  for (let i = 0; i < 5; i++) {
    const jx = cx + (rnd(i, 1) - 0.5) * W * 0.16;
    const tx = cx - W * 0.1 + i * W * 0.05;
    disc(x, lerp(jx, tx, sort) + shake, sy - H * 0.045 - (1 - sort) * rnd(i, 2) * H * 0.06, H * 0.045, BIG[i] ?? 'rgb(240,110,100)');
  }
  if (tt < 1.0) disc(x, cx + W * 0.04, sy - H * 0.1, H * 0.014, 'rgba(255,240,180,' + (0.5 + 0.5 * Math.sin(tt * 9)).toFixed(3) + ')');
  // separate little dots trickle through
  if (tt > 1.0 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 1.0) * 1.2 + rnd(i, 3)) % 1;
      disc(x, cx + (rnd(i, 4) - 0.5) * W * 0.22 * (1 - k * 0.5) + shake * (1 - k), lerp(sy + H * 0.1, H * 0.8, k), dot(S), 'rgba(240,240,250,' + (1 - k * 0.4).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
