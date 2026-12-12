/* Sequ (follow) — a ~7s story scene: a single ant finds a sugar cube glinting in the dark; it marches home and one after another more ants follow it in a neat line, each carrying a separate sugar-crumb dot back along the same path; then three pictograms (Sequence, Consecutive, Sequel) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function ant(x: CanvasRenderingContext2D, cx: number, cy: number, s: number, step: number): void {
  for (let i = 0; i < 3; i++) {
    const lx = cx - s * 0.6 + i * s * 0.6;
    line(x, [lx, cy, lx - s * 0.3 + step * s * 0.3 * (i % 2 ? 1 : -1), cy + s * 0.7], 'rgb(60,40,40)', Math.max(1, s * 0.15));
  }
  disc(x, cx - s * 0.7, cy, s * 0.45, 'rgb(110,60,50)');
  disc(x, cx, cy, s * 0.35, 'rgb(110,60,50)');
  disc(x, cx + s * 0.6, cy - s * 0.1, s * 0.32, 'rgb(110,60,50)');
  line(x, [cx + s * 0.75, cy - s * 0.3, cx + s * 1.0, cy - s * 0.7], 'rgb(60,40,40)', Math.max(1, s * 0.12));
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    for (let i = 0; i < 3; i++) disc(x, -R * 0.22 + i * R * 0.22, 0, R * (0.06 + i * 0.04), 'rgb(140,220,160)');
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(200,205,220)';
    x.lineWidth = Math.max(1.5, R * 0.06);
    for (let i = 0; i < 3; i++) {
      x.beginPath();
      x.ellipse(-R * 0.2 + i * R * 0.2, 0, R * 0.12, R * 0.08, 0, 0, TAU);
      x.stroke();
    }
  } else {
    x.fillStyle = 'rgb(110,150,230)';
    x.fillRect(-R * 0.3, -R * 0.2, R * 0.24, R * 0.32);
    x.fillStyle = 'rgb(150,110,220)';
    x.fillRect(R * 0.06, -R * 0.2, R * 0.24, R * 0.32);
    line(x, [-R * 0.04, R * 0.26, R * 0.04, R * 0.26], 'rgb(250,200,60)', Math.max(1.5, R * 0.06));
  }
}

const LABELS = ['Sequence', 'Consecutive', 'Sequel'];

export const sequ: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(30,26,24)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(140,110,70)';
  x.fillRect(0, H * 0.8, W, H * 0.2);
  // ant hill on the left, sugar cube on the right
  ell(x, W * 0.1, H * 0.82, W * 0.1, H * 0.1, 'rgb(170,130,80)');
  ell(x, W * 0.1, H * 0.76, W * 0.02, H * 0.02, 'rgb(60,40,30)');
  const cube = 1 - smooth((tt - 2.0) / 2.0) * 0.6;
  x.fillStyle = 'rgb(250,250,245)';
  x.fillRect(W * 0.84 - H * 0.07 * cube, H * 0.8 - H * 0.14 * cube, H * 0.14 * cube, H * 0.14 * cube);
  // the line of ants: each follows the one before
  for (let i = 0; i < 6; i++) {
    const start = 0.4 + i * 0.35;
    const k = Math.max(0, tt - start) / 2.6;
    if (tt < start) continue;
    const loop = k % 1;
    const there = loop < 0.5;
    const u = there ? loop * 2 : (loop - 0.5) * 2;
    const ax = there ? lerp(W * 0.16, W * 0.78, u) : lerp(W * 0.78, W * 0.16, u);
    const ay = H * 0.78 - Math.sin(u * Math.PI * 4) * H * 0.006;
    x.save();
    x.translate(ax, ay);
    if (!there) x.scale(-1, 1);
    ant(x, 0, 0, H * 0.06, Math.sin(tt * 20 + i));
    if (!there) disc(x, H * 0.09, -H * 0.07, dot(S), 'rgb(250,250,245)');
    x.restore();
  }
  if (tt < 0.8) disc(x, W * 0.84, H * 0.62, H * 0.014, 'rgba(255,240,180,' + (0.5 + 0.5 * Math.sin(tt * 9)).toFixed(3) + ')');
  // separate sugar-crumb dots scatter by the cube
  if (tt > 1.0 && tt < 4.2) {
    for (let i = 0; i < 12; i++) {
      const k = ((tt - 1.0) * 0.8 + rnd(i, 1)) % 1;
      disc(x, W * (0.7 + 0.24 * rnd(i, 2)), H * (0.66 + 0.12 * k) - Math.sin(k * Math.PI) * H * 0.1, dot(S), 'rgba(250,250,240,' + (1 - k * 0.5).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
