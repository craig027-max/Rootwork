/* Bibl (book) — a ~7s story scene: a tall wobbly stack of closed books sits on a library table; the top one flips open and its pages flutter up and out like little paper birds (showing only squiggle lines) while separate dust-glow dots float, then settle back into the book; then three pictograms (Bibliography, Bible, Bibliophile) snap together. No written letters are drawn. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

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

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    for (let i = 0; i < 4; i++) {
      x.fillStyle = 'rgb(240,240,245)';
      x.fillRect(-R * 0.34, -R * 0.36 + i * R * 0.2, R * 0.08, R * 0.08);
      line(x, [-R * 0.18, -R * 0.32 + i * R * 0.2, R * 0.34, -R * 0.32 + i * R * 0.2], 'rgb(160,170,190)', Math.max(1.2, R * 0.05));
    }
  } else if (kind === 1) {
    x.fillStyle = 'rgb(120,80,60)';
    x.fillRect(-R * 0.26, -R * 0.36, R * 0.52, R * 0.72);
    x.fillStyle = 'rgb(240,230,200)';
    x.fillRect(R * 0.2, -R * 0.32, R * 0.06, R * 0.64);
    disc(x, 0, -R * 0.05, R * 0.08, 'rgb(250,210,90)');
  } else {
    x.fillStyle = 'rgb(120,170,240)';
    x.fillRect(-R * 0.4, -R * 0.06, R * 0.36, R * 0.4);
    x.fillStyle = 'rgb(240,140,120)';
    x.fillRect(R * 0.04, -R * 0.06, R * 0.36, R * 0.4);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      const hx = 16 * Math.pow(Math.sin(a), 3);
      const hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
      disc(x, hx * R * 0.01, -R * 0.26 + hy * R * 0.01, R * 0.03, 'rgb(250,120,150)');
    }
  }
}

const LABELS = ['Bibliography', 'Bible', 'Bibliophile'];
const SPINES = ['rgb(200,70,70)', 'rgb(70,130,200)', 'rgb(90,170,100)', 'rgb(220,170,60)'];

export const bibl: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(36,28,26)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(130,90,60)';
  x.fillRect(W * 0.1, H * 0.88, W * 0.8, H * 0.05);
  const cx = W * 0.5;
  for (let i = 0; i < 4; i++) {
    const off = Math.sin(i * 2.1) * W * 0.012;
    x.fillStyle = SPINES[i] ?? 'rgb(200,70,70)';
    x.fillRect(cx - W * 0.1 + off, H * 0.88 - (i + 1) * H * 0.06, W * 0.2, H * 0.055);
    x.fillStyle = 'rgb(240,232,210)';
    x.fillRect(cx + W * 0.08 + off, H * 0.88 - (i + 1) * H * 0.06 + H * 0.008, W * 0.015, H * 0.04);
  }
  // the top book opens
  const op = smooth((tt - 0.8) / 0.5) * (1 - smooth((tt - 3.6) / 0.4));
  const ty = H * 0.88 - 4 * H * 0.06;
  x.fillStyle = 'rgb(240,232,210)';
  x.fillRect(cx - W * 0.1 * op, ty - H * 0.03, W * 0.1 * op, H * 0.03);
  x.fillRect(cx, ty - H * 0.03, W * 0.1, H * 0.03);
  x.fillStyle = 'rgb(150,60,120)';
  x.fillRect(cx - W * 0.1 * op - W * 0.004, ty, W * 0.1 * (1 + op) + W * 0.008, H * 0.012);
  // pages flutter up like paper birds, then return
  const fly = smooth((tt - 1.2) / 0.8) * (1 - smooth((tt - 2.9) / 0.7));
  for (let i = 0; i < 5; i++) {
    if (fly <= 0) break;
    const a = -Math.PI * (0.15 + 0.17 * i);
    const d = fly * H * (0.25 + 0.06 * (i % 2));
    const px = cx + Math.cos(a) * d * 1.8;
    const py = ty - H * 0.04 + Math.sin(a) * d;
    const flap = Math.sin(tt * 14 + i) * H * 0.025;
    x.fillStyle = 'rgb(245,240,228)';
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(px - W * 0.03, py - flap);
    x.lineTo(px - W * 0.03, py + H * 0.03 - flap);
    x.lineTo(px, py + H * 0.03);
    x.lineTo(px + W * 0.03, py + H * 0.03 - flap);
    x.lineTo(px + W * 0.03, py - flap);
    x.closePath();
    x.fill();
    line(x, [px - W * 0.022, py + H * 0.01 - flap * 0.6, px - W * 0.008, py + H * 0.012], 'rgb(120,130,160)', Math.max(1, H * 0.008));
  }
  for (let i = 0; i < 24; i++) {
    const ph = ((still ? 0.4 : tt * 0.3) + rnd(i, 1)) % 1;
    if (op <= 0.2) continue;
    disc(x, cx + (rnd(i, 2) - 0.5) * W * 0.4, ty - ph * H * 0.25, dot(S), 'rgba(255,230,160,' + (0.7 * op * (1 - ph)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
