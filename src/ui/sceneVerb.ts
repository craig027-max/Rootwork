/* Verb (word) — a ~7s story scene: a parrot sits quietly on a perch; it bobs, puffs up and squawks, and a speech bubble pops out holding only wavy squiggle lines while separate note dots bounce out; then three pictograms (Verbal, Adverb, Verbose) snap together. No written letters are drawn. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    ell(x, 0, -R * 0.05, R * 0.4, R * 0.28, 'rgb(230,235,245)');
    x.fillStyle = 'rgb(230,235,245)';
    x.beginPath();
    x.moveTo(-R * 0.15, R * 0.18);
    x.lineTo(-R * 0.3, R * 0.4);
    x.lineTo(R * 0.02, R * 0.2);
    x.fill();
  } else if (kind === 1) {
    line(x, [-R * 0.4, R * 0.1, -R * 0.1, R * 0.1], 'rgb(250,200,90)', Math.max(2, R * 0.1));
    line(x, [R * 0.02, R * 0.25, R * 0.4, -R * 0.25], 'rgb(120,200,250)', Math.max(2, R * 0.1));
  } else {
    for (let i = 0; i < 3; i++) ell(x, -R * 0.1 + i * R * 0.12, -R * 0.15 + i * R * 0.12, R * 0.26, R * 0.16, i === 2 ? 'rgb(230,235,245)' : 'rgb(150,160,180)');
  }
}

const LABELS = ['Verbal', 'Adverb', 'Verbose'];

export const verb: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(20,34,30)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(40,90,60)';
  for (let i = 0; i < 5; i++) ell(x, W * (0.1 + i * 0.2), H * 0.96, W * 0.12, H * 0.1, 'rgb(40,90,60)');
  x.fillStyle = 'rgb(120,85,55)';
  x.fillRect(W * 0.18, H * 0.8, W * 0.3, H * 0.03);
  const px = W * 0.3;
  const talk = smooth((tt - 1.4) / 0.3);
  const bob = tt > 0.8 && tt < 1.4 ? Math.sin((tt - 0.8) * 20) * H * 0.02 : 0;
  const py = H * 0.68 + bob;
  const puff = 1 + 0.1 * talk;
  line(x, [px + W * 0.02, py + H * 0.1, px + W * 0.07, H * 0.94], 'rgb(60,120,220)', Math.max(3, H * 0.04));
  ell(x, px, py, W * 0.045 * puff, H * 0.12 * puff, 'rgb(230,60,50)');
  ell(x, px + W * 0.02, py + H * 0.02, W * 0.022, H * 0.08, 'rgb(250,200,60)');
  disc(x, px - W * 0.005, py - H * 0.13, H * 0.06, 'rgb(230,60,50)');
  disc(x, px - W * 0.015, py - H * 0.15, H * 0.016, 'rgb(250,250,250)');
  disc(x, px - W * 0.015, py - H * 0.15, H * 0.008, 'rgb(20,20,20)');
  const beak = talk * H * 0.02;
  x.fillStyle = 'rgb(240,220,180)';
  x.beginPath();
  x.moveTo(px + W * 0.02, py - H * 0.15 - beak);
  x.lineTo(px + W * 0.05, py - H * 0.11);
  x.lineTo(px + W * 0.02, py - H * 0.09 + beak);
  x.closePath();
  x.fill();
  // the bubble holds only squiggles
  const bub = smooth((tt - 1.6) / 0.4);
  if (bub > 0) {
    const bx = W * 0.62;
    const by = H * 0.56;
    ell(x, bx, by, W * 0.16 * bub, H * 0.15 * bub, 'rgb(245,245,250)');
    x.fillStyle = 'rgb(245,245,250)';
    x.beginPath();
    x.moveTo(bx - W * 0.1 * bub, by + H * 0.06);
    x.lineTo(px + W * 0.06, py - H * 0.1);
    x.lineTo(bx - W * 0.06 * bub, by + H * 0.1);
    x.fill();
    for (let r = 0; r < 3; r++) {
      const pts: number[] = [];
      const n = Math.max(2, Math.floor(10 * smooth((tt - 1.9 - r * 0.3) / 0.5)));
      for (let i = 0; i < n; i++) pts.push(bx - W * 0.1 + (i * W * 0.2) / 9, by - H * 0.06 + r * H * 0.06 + Math.sin(i * 1.6 + r) * H * 0.015);
      if (n > 2) line(x, pts, 'rgb(90,110,160)', Math.max(1.4, H * 0.014));
    }
  }
  for (let i = 0; i < 34; i++) {
    const k = tt - 1.5 - rnd(i, 1) * 0.6;
    if (k < 0 || k > 1.6) continue;
    disc(x, px + W * 0.06 + k * W * (0.1 + 0.25 * rnd(i, 2)), Math.max(H * 0.36, py - H * 0.12 - Math.abs(Math.sin(k * 6)) * H * 0.1 - k * H * 0.06), dot(S), 'rgba(250,210,110,' + (1 - k / 1.6).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
