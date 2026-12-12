/* Rub (red) — a ~7s story scene: under leaves on a dark garden bed hang three small pale-green berries; the sun climbs and warms them, and they swell and blush from green to pink to bright glossy red, dotted with seeds, while separate warm sun motes float down; then three pictograms (Ruby, Rubicund, Rubric) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.lineJoin = 'round';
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
    x.fillStyle = 'rgb(230,50,80)';
    x.beginPath();
    x.moveTo(-R * 0.26, -R * 0.08);
    x.lineTo(-R * 0.14, -R * 0.24);
    x.lineTo(R * 0.14, -R * 0.24);
    x.lineTo(R * 0.26, -R * 0.08);
    x.lineTo(0, R * 0.3);
    x.closePath();
    x.fill();
    line(x, [-R * 0.26, -R * 0.08, R * 0.26, -R * 0.08], 'rgb(255,160,180)', Math.max(1, R * 0.04));
  } else if (kind === 1) {
    disc(x, 0, 0, R * 0.28, 'rgb(250,210,170)');
    disc(x, -R * 0.14, R * 0.06, R * 0.07, 'rgba(240,90,90,0.8)');
    disc(x, R * 0.14, R * 0.06, R * 0.07, 'rgba(240,90,90,0.8)');
    disc(x, -R * 0.08, -R * 0.06, R * 0.03, 'rgb(40,40,50)');
    disc(x, R * 0.08, -R * 0.06, R * 0.03, 'rgb(40,40,50)');
  } else {
    x.fillStyle = 'rgb(240,235,220)';
    x.fillRect(-R * 0.24, -R * 0.3, R * 0.48, R * 0.6);
    for (let i = 0; i < 3; i++) line(x, [-R * 0.14, -R * 0.14 + i * R * 0.14, R * 0.14, -R * 0.14 + i * R * 0.14], i === 0 ? 'rgb(220,50,60)' : 'rgb(150,150,160)', Math.max(1.5, R * 0.05));
  }
}

const LABELS = ['Ruby', 'Rubicund', 'Rubric'];

export const rub: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(18, 50, smooth((tt - 0.6) / 2.4))) + ',' + Math.round(lerp(22, 70, smooth((tt - 0.6) / 2.4))) + ',' + Math.round(lerp(36, 110, smooth((tt - 0.6) / 2.4))) + ')';
  x.fillRect(0, 0, W, H);

  const sun = smooth((tt - 0.6) / 2.4);
  disc(x, W * 0.1, lerp(H * 1.0, H * 0.55, sun), H * 0.1, 'rgb(250,200,90)');
  x.fillStyle = 'rgb(90,60,45)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  // stems and leaves
  line(x, [W * 0.3, H * 0.45, W * 0.7, H * 0.45], 'rgb(70,140,60)', Math.max(2, H * 0.025));
  for (let i = 0; i < 4; i++) ell(x, W * (0.32 + i * 0.12), H * 0.43, W * 0.05, H * 0.05, 'rgb(80,160,70)');
  const ripe = smooth((tt - 1.0) / 2.4);
  for (let i = 0; i < 3; i++) {
    const bx = W * (0.38 + i * 0.12);
    const sz = H * lerp(0.07, 0.12, ripe) * (i === 1 ? 1.1 : 1);
    const swing = Math.sin(tt * 1.5 + i) * W * 0.006;
    const by = H * 0.52 + sz;
    line(x, [bx, H * 0.46, bx + swing, by - sz], 'rgb(70,140,60)', Math.max(1.5, H * 0.015));
    const r = Math.round(lerp(170, 230, ripe));
    const gC = Math.round(lerp(220, 40, ripe));
    const bC = Math.round(lerp(140, 60, ripe));
    x.fillStyle = 'rgb(' + r + ',' + gC + ',' + bC + ')';
    x.beginPath();
    x.moveTo(bx + swing - sz * 0.8, by - sz * 0.7);
    x.quadraticCurveTo(bx + swing, by - sz * 1.2, bx + swing + sz * 0.8, by - sz * 0.7);
    x.quadraticCurveTo(bx + swing + sz * 0.7, by + sz * 0.3, bx + swing, by + sz * 0.9);
    x.quadraticCurveTo(bx + swing - sz * 0.7, by + sz * 0.3, bx + swing - sz * 0.8, by - sz * 0.7);
    x.fill();
    for (let k = 0; k < 6; k++) disc(x, bx + swing + (rnd(k + i * 6, 3) - 0.5) * sz, by - sz * 0.3 + rnd(k + i * 6, 4) * sz * 0.9, Math.max(1, H * 0.008), 'rgb(250,230,140)');
    x.fillStyle = 'rgb(80,160,70)';
    for (const s of [-1, 0, 1]) {
      x.beginPath();
      x.moveTo(bx + swing, by - sz * 0.95);
      x.lineTo(bx + swing + s * sz * 0.5, by - sz * 0.75);
      x.lineTo(bx + swing + s * sz * 0.2, by - sz * 0.6);
      x.closePath();
      x.fill();
    }
    if (ripe > 0.9) disc(x, bx + swing - sz * 0.3, by - sz * 0.4, sz * 0.12, 'rgba(255,255,255,0.6)');
  }
  // warm sun motes floating down
  if (tt < 4.6) {
    for (let i = 0; i < 16; i++) {
      const k = (tt * 0.3 + rnd(i, 1)) % 1;
      disc(x, W * (0.05 + 0.9 * rnd(i, 2)) + Math.sin(k * 5 + i) * W * 0.02, H * 0.38 + k * H * 0.5, dot(S), 'rgba(255,220,140,' + ((0.3 + 0.7 * sun) * (1 - k)).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
