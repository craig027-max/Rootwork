/* Mania (madness) — a ~7s story scene: a quiet pot sits on a little stove, steaming in the dark; one kernel pops, then another, then faster and faster until popcorn goes wild and flies everywhere in a frenzy, the lid rattling and separate steam dots swirling, and it all lands in heaps; then three pictograms (Maniac, Kleptomania, Megalomania) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function puff(x: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  disc(x, cx - r * 0.5, cy, r * 0.7, 'rgb(255,248,225)');
  disc(x, cx + r * 0.5, cy, r * 0.7, 'rgb(255,248,225)');
  disc(x, cx, cy - r * 0.45, r * 0.75, 'rgb(255,252,236)');
  disc(x, cx, cy + r * 0.2, r * 0.4, 'rgb(250,210,110)');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, 0, 0, R * 0.36, 'rgb(250,205,90)');
    for (const ex of [-R * 0.14, R * 0.14]) {
      x.strokeStyle = 'rgb(40,30,60)';
      x.lineWidth = Math.max(1, R * 0.04);
      for (let k = 1; k <= 2; k++) {
        x.beginPath();
        x.arc(ex, -R * 0.06, R * 0.05 * k, 0, TAU);
        x.stroke();
      }
    }
    line(x, [-R * 0.14, R * 0.16, -R * 0.05, R * 0.2, R * 0.05, R * 0.14, R * 0.14, R * 0.2], 'rgb(40,30,60)', Math.max(1.5, R * 0.05));
  } else if (kind === 1) {
    x.fillStyle = 'rgb(120,220,240)';
    x.beginPath();
    x.moveTo(R * 0.1, -R * 0.36);
    x.lineTo(R * 0.3, -R * 0.18);
    x.lineTo(R * 0.1, R * 0.04);
    x.lineTo(-R * 0.1, -R * 0.18);
    x.closePath();
    x.fill();
    ell(x, -R * 0.06, R * 0.18, R * 0.2, R * 0.14, 'rgb(240,200,160)');
    for (let i = 0; i < 3; i++) line(x, [-R * 0.16 + i * R * 0.1, R * 0.1, -R * 0.1 + i * R * 0.12, -R * 0.06], 'rgb(240,200,160)', Math.max(2, R * 0.08));
  } else {
    disc(x, 0, R * 0.14, R * 0.08, 'rgb(240,200,160)');
    x.fillStyle = 'rgb(150,90,200)';
    x.fillRect(-R * 0.07, R * 0.22, R * 0.14, R * 0.14);
    x.fillStyle = 'rgb(250,200,50)';
    x.beginPath();
    x.moveTo(-R * 0.3, R * 0.06);
    x.lineTo(-R * 0.3, -R * 0.3);
    x.lineTo(-R * 0.15, -R * 0.12);
    x.lineTo(0, -R * 0.36);
    x.lineTo(R * 0.15, -R * 0.12);
    x.lineTo(R * 0.3, -R * 0.3);
    x.lineTo(R * 0.3, R * 0.06);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Maniac', 'Kleptomania', 'Megalomania'];
const N = 30;

export const mania: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(34,24,36)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(90,60,60)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  const px = W * 0.38;
  const wild = smooth((tt - 1.2) / 2.2) * (1 - smooth((tt - 3.7) / 0.3));
  const jig = Math.sin(tt * 47) * W * 0.006 * wild;
  // stove and pot
  x.fillStyle = 'rgb(110,110,125)';
  x.fillRect(px - W * 0.1, H * 0.8, W * 0.2, H * 0.08);
  x.fillStyle = 'rgb(200,70,60)';
  x.fillRect(px - W * 0.08 + jig, H * 0.62, W * 0.16, H * 0.18);
  const lid = Math.abs(Math.sin(tt * (8 + 26 * wild))) * H * 0.07 * Math.max(wild, tt > 1.2 && tt < 1.5 ? 1 : 0);
  x.fillStyle = 'rgb(170,170,185)';
  x.fillRect(px - W * 0.09 + jig, H * 0.59 - lid, W * 0.18, H * 0.035);
  disc(x, px + jig, H * 0.58 - lid, H * 0.02, 'rgb(170,170,185)');
  // popcorn: one pop, then faster and faster
  for (let i = 0; i < N; i++) {
    const t0 = 1.2 + 2.4 * Math.sqrt(i / N);
    const k = (tt - t0) / 0.7;
    if (k < 0) continue;
    const u = Math.min(1, k);
    const lx = W * (0.06 + 0.88 * rnd(i, 1));
    const ly = H * (0.84 - 0.05 * rnd(i, 2));
    const fx = lerp(px, lx, u);
    const fy = lerp(H * 0.6, ly, u) - Math.sin(Math.PI * u) * H * (0.3 + 0.18 * rnd(i, 3));
    puff(x, fx, fy, H * 0.03);
  }
  // separate steam dots swirl up
  for (let i = 0; i < 16; i++) {
    const k = (tt * (0.5 + wild * 0.9) + rnd(i, 4)) % 1;
    const sx = px + (rnd(i, 5) - 0.5) * W * 0.16 + Math.sin(k * 6 + i) * W * 0.02 * (1 + 2 * wild);
    disc(x, sx, H * 0.58 - k * H * 0.2, dot(S), 'rgba(230,230,240,' + (0.8 * (1 - k)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
