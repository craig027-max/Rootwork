/* Micro (small) — a ~7s story scene: a giant boot hangs in the air over a garden path; it stomps down with a puff of separate dust dots, then lifts away to show a teeny snail sitting safe in the gap of the tread, which pokes out its eyes; then three pictograms (Microscope, Microbe, Microchip) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    line(x, [-R * 0.1, -R * 0.4, R * 0.1, R * 0.05], 'rgb(200,210,230)', Math.max(2, R * 0.14));
    x.fillStyle = 'rgb(200,210,230)';
    x.fillRect(-R * 0.36, R * 0.3, R * 0.72, R * 0.1);
    line(x, [R * 0.2, R * 0.3, R * 0.2, -R * 0.05, R * 0.05, -R * 0.15], 'rgb(160,170,190)', Math.max(1.6, R * 0.07));
  } else if (kind === 1) {
    ell(x, 0, 0, R * 0.34, R * 0.22, 'rgb(130,220,140)');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      line(x, [Math.cos(a) * R * 0.34, Math.sin(a) * R * 0.22, Math.cos(a) * R * 0.44, Math.sin(a) * R * 0.32], 'rgb(130,220,140)', Math.max(1, R * 0.04));
    }
    disc(x, R * 0.08, 0, R * 0.08, 'rgb(40,100,60)');
  } else {
    x.fillStyle = 'rgb(60,70,90)';
    x.fillRect(-R * 0.26, -R * 0.26, R * 0.52, R * 0.52);
    for (let i = -1; i <= 1; i++) {
      for (const s of [-1, 1]) {
        line(x, [s * R * 0.26, i * R * 0.14, s * R * 0.4, i * R * 0.14], 'rgb(200,180,100)', Math.max(1, R * 0.05));
        line(x, [i * R * 0.14, s * R * 0.26, i * R * 0.14, s * R * 0.4], 'rgb(200,180,100)', Math.max(1, R * 0.05));
      }
    }
  }
}

const LABELS = ['Microscope', 'Microbe', 'Microchip'];

export const micro: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(26,34,30)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(90,140,70)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  x.fillStyle = 'rgb(180,160,120)';
  x.fillRect(W * 0.2, H * 0.86, W * 0.6, H * 0.04);
  const cx = W * 0.5;
  const ground = H * 0.88;
  const down = smooth((tt - 0.6) / 0.4);
  const up = smooth((tt - 1.8) / 0.8);
  const bootY = lerp(lerp(H * 0.5, ground, down), -H * 0.1, up);
  // the snail: tiny, with eyes popping out after the boot lifts
  const sx = cx + W * 0.01;
  const peek = smooth((tt - 2.8) / 0.4);
  if (up > 0.3) {
    ell(x, sx, ground - H * 0.02, W * 0.025, H * 0.02, 'rgb(220,205,170)');
    disc(x, sx + W * 0.006, ground - H * 0.05, H * 0.035, 'rgb(220,120,50)');
    if (peek > 0) {
      line(x, [sx - W * 0.02, ground - H * 0.03, sx - W * 0.028, ground - H * 0.03 - H * 0.05 * peek], 'rgb(220,205,170)', Math.max(1.2, H * 0.01));
      disc(x, sx - W * 0.028, ground - H * 0.03 - H * 0.05 * peek, H * 0.01, 'rgb(20,20,20)');
    }
  }
  // the boot (sole has a gap in the middle)
  if (bootY - H * 0.36 > -H * 0.5) {
    x.fillStyle = 'rgb(120,70,40)';
    x.fillRect(cx - W * 0.16, bootY - H * 0.36, W * 0.12, H * 0.3);
    x.fillRect(cx - W * 0.16, bootY - H * 0.1, W * 0.32, H * 0.08);
    x.fillStyle = 'rgb(60,40,30)';
    x.fillRect(cx - W * 0.17, bootY - H * 0.03, W * 0.13, H * 0.03);
    x.fillRect(cx + W * 0.05, bootY - H * 0.03, W * 0.12, H * 0.03);
  }
  // dust puff as separate dots
  for (let i = 0; i < 28; i++) {
    const k = tt - 1.0 - rnd(i, 1) * 0.3;
    if (k < 0 || k > 1.2) continue;
    const s = i % 2 ? 1 : -1;
    disc(x, cx + s * (W * 0.18 + k * W * 0.15 * rnd(i, 2)), ground - H * 0.02 - k * H * 0.15 * rnd(i, 3), dot(S), 'rgba(210,190,150,' + (0.9 * (1 - k / 1.2)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
