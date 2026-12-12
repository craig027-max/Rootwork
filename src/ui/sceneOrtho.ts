/* Ortho (straight) — a ~7s story scene: a crooked little sapling leans and wobbles in the wind beside a stake; a string loops round it, it pulls upright and grows tall and straight, separate leaf dots fluttering; then three pictograms (Orthodox, Orthopedic, Orthography) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    for (let i = 0; i < 4; i++) {
      x.fillStyle = 'rgb(120,190,240)';
      x.fillRect(-R * 0.34 + i * R * 0.18, -R * 0.2, R * 0.12, R * 0.4);
    }
  } else if (kind === 1) {
    x.fillStyle = 'rgb(240,236,225)';
    x.fillRect(-R * 0.22, -R * 0.06, R * 0.44, R * 0.12);
    for (const ex of [-R * 0.24, R * 0.24]) {
      disc(x, ex, -R * 0.08, R * 0.08, 'rgb(240,236,225)');
      disc(x, ex, R * 0.08, R * 0.08, 'rgb(240,236,225)');
    }
  } else {
    line(x, [-R * 0.3, R * 0.2, R * 0.16, R * 0.2], 'rgb(120,220,140)', Math.max(1.5, R * 0.06));
    x.save();
    x.translate(R * 0.18, R * 0.04);
    x.rotate(-0.6);
    x.fillStyle = 'rgb(250,200,60)';
    x.fillRect(-R * 0.05, -R * 0.32, R * 0.1, R * 0.32);
    x.fillStyle = 'rgb(240,200,160)';
    x.beginPath();
    x.moveTo(-R * 0.05, 0);
    x.lineTo(R * 0.05, 0);
    x.lineTo(0, R * 0.1);
    x.closePath();
    x.fill();
    x.restore();
  }
}

const LABELS = ['Orthodox', 'Orthopedic', 'Orthography'];

export const ortho: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(22,30,40)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(110,80,55)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  const tx = W * 0.5;
  const fix = smooth((tt - 1.6) / 1.2);
  const grow = smooth((tt - 2.4) / 1.4);
  const sway = Math.sin(tt * 4) * (1 - fix) * 0.25;
  const lean = lerp(0.55, 0, fix) + sway;
  const top = H * lerp(0.46, 0.56, 1 - grow);
  const len = H * 0.86 - top;
  // the stake
  x.fillStyle = 'rgb(170,130,80)';
  x.fillRect(tx + W * 0.04, H * 0.5, W * 0.015, H * 0.36);
  // the trunk bends from crooked to straight
  const mx = tx + Math.sin(lean) * len * 0.5 - lean * W * 0.02;
  const ex = tx + Math.sin(lean * 1.6) * len;
  const ey = H * 0.86 - Math.cos(lean * 1.6) * len;
  line(x, [tx, H * 0.86, mx, H * 0.86 - len * 0.5, ex, ey], 'rgb(130,90,50)', Math.max(3, H * 0.04));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + 0.3;
    ell(x, ex + Math.cos(a) * H * 0.07, ey + Math.sin(a) * H * 0.05, H * (0.06 + 0.02 * grow), H * (0.05 + 0.02 * grow), i % 2 ? 'rgb(80,170,80)' : 'rgb(100,190,90)');
  }
  // string ties it to the stake
  if (fix > 0.05) line(x, [tx + W * 0.047, H * 0.62, lerp(mx, tx, 0.5), H * 0.62], 'rgba(250,240,200,' + Math.min(1, fix * 2).toFixed(3) + ')', Math.max(1.5, H * 0.012));
  // separate leaf dots flutter
  if (tt > 0.5 && tt < 4.2) {
    for (let i = 0; i < 14; i++) {
      const k = ((tt - 0.5) * 0.7 + rnd(i, 1)) % 1;
      disc(x, W * (0.25 + 0.55 * rnd(i, 2)) + k * W * 0.12, H * (0.45 + 0.4 * k) + Math.sin(k * 8 + i) * H * 0.04, dot(S), 'rgba(140,220,110,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
