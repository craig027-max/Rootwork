/* Chrom (color) — a ~7s story scene: a dull grey hill with a grey house and tree under a grey sky; a paintbrush swoops across and stripes of a rainbow arc appear one by one, then color floods the scene as separate paint-drop dots splash; then three pictograms (Chromatic, Monochrome, Chromosome) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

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

const RB = ['rgb(240,70,70)', 'rgb(250,150,50)', 'rgb(250,220,60)', 'rgb(90,190,90)', 'rgb(70,140,240)', 'rgb(150,90,220)'];

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    for (let i = 0; i < 6; i++) {
      x.fillStyle = RB[i] ?? 'rgb(240,70,70)';
      x.fillRect(-R * 0.42 + i * R * 0.14, -R * 0.3, R * 0.14, R * 0.6);
    }
  } else if (kind === 1) {
    for (let i = 0; i < 4; i++) {
      const v = 60 + i * 55;
      x.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
      x.fillRect(-R * 0.4 + i * R * 0.2, -R * 0.3, R * 0.2, R * 0.6);
    }
  } else {
    line(x, [-R * 0.3, -R * 0.36, R * 0.3, R * 0.36], 'rgb(240,120,170)', Math.max(2, R * 0.14));
    line(x, [R * 0.3, -R * 0.36, -R * 0.3, R * 0.36], 'rgb(120,170,240)', Math.max(2, R * 0.14));
  }
}

const LABELS = ['Chromatic', 'Monochrome', 'Chromosome'];

export const chrom: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(60,62,68)';
  x.fillRect(0, 0, W, H);

  const flood = smooth((tt - 2.6) / 0.8);
  const mix = (g: number, c: [number, number, number]): string => 'rgb(' + Math.round(lerp(g, c[0], flood)) + ',' + Math.round(lerp(g, c[1], flood)) + ',' + Math.round(lerp(g, c[2], flood)) + ')';
  x.fillStyle = mix(62, [80, 140, 210]);
  x.fillRect(0, H * 0.36, W, H * 0.64);
  // rainbow stripes appear one by one along the brush path
  const cx = W * 0.5;
  const cy = H * 0.98;
  for (let i = 0; i < 6; i++) {
    const k = smooth((tt - 0.8 - i * 0.25) / 0.5);
    if (k <= 0) continue;
    x.strokeStyle = RB[i] ?? 'rgb(240,70,70)';
    x.lineWidth = Math.max(2, H * 0.035);
    x.beginPath();
    x.arc(cx, cy, H * 0.58 - i * H * 0.035, Math.PI, Math.PI + Math.PI * k);
    x.stroke();
  }
  const bk = smooth((tt - 0.8) / 1.8);
  if (bk > 0 && bk < 1) {
    const a = Math.PI + Math.PI * bk;
    const bx = cx + Math.cos(a) * H * 0.5;
    const by = cy + Math.sin(a) * H * 0.5;
    line(x, [bx, by, bx + W * 0.05, by - H * 0.1], 'rgb(160,110,70)', Math.max(2, H * 0.025));
    disc(x, bx, by, H * 0.025, 'rgb(250,250,250)');
  }
  ell(x, W * 0.5, H * 1.05, W * 0.6, H * 0.22, mix(110, [80, 170, 80]));
  x.fillStyle = mix(150, [240, 220, 180]);
  x.fillRect(W * 0.22, H * 0.7, W * 0.12, H * 0.14);
  x.fillStyle = mix(90, [210, 70, 60]);
  x.beginPath();
  x.moveTo(W * 0.2, H * 0.7);
  x.lineTo(W * 0.28, H * 0.6);
  x.lineTo(W * 0.36, H * 0.7);
  x.closePath();
  x.fill();
  x.fillStyle = mix(80, [120, 85, 55]);
  x.fillRect(W * 0.73, H * 0.66, W * 0.025, H * 0.18);
  ell(x, W * 0.742, H * 0.62, W * 0.06, H * 0.08, mix(120, [60, 150, 70]));
  for (let i = 0; i < 30; i++) {
    const k = tt - 2.4 - rnd(i, 1) * 0.6;
    if (k < 0 || k > 1.0) continue;
    const a = rnd(i, 2) * TAU;
    disc(x, W * (0.2 + 0.6 * rnd(i, 3)) + Math.cos(a) * k * W * 0.05, Math.max(H * 0.36, H * (0.5 + 0.3 * rnd(i, 4)) + k * k * H * 0.2), dot(S), RB[i % 6] ?? 'rgb(240,70,70)');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
