/* Hap (chance) — a ~7s story scene: a little rabbit nibbles its way through a dark patch of ordinary three-leaf clovers; by pure luck it nudges one aside and finds a single four-leaf clover, which glows green and gold while separate lucky sparkles swirl up; then three pictograms (Happen, Hapless, Haphazard) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, 0, 0, R * 0.12, 'rgb(250,200,90)');
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU;
      line(x, [Math.cos(a) * R * 0.18, Math.sin(a) * R * 0.18, Math.cos(a) * R * 0.32, Math.sin(a) * R * 0.32], 'rgb(250,200,90)', Math.max(1.5, R * 0.06));
    }
  } else if (kind === 1) {
    ell(x, 0, -R * 0.08, R * 0.3, R * 0.16, 'rgb(150,160,180)');
    for (let i = 0; i < 4; i++) line(x, [-R * 0.18 + i * R * 0.12, R * 0.1, -R * 0.22 + i * R * 0.12, R * 0.3], 'rgb(140,190,250)', Math.max(1.5, R * 0.05));
  } else {
    const cols = ['rgb(240,120,110)', 'rgb(140,200,250)', 'rgb(250,200,90)', 'rgb(140,220,140)'];
    for (let i = 0; i < 6; i++) {
      x.save();
      x.translate(Math.cos(i * 2.3) * R * 0.2, Math.sin(i * 1.7) * R * 0.2);
      x.rotate(i);
      x.fillStyle = cols[i % 4] ?? 'rgb(240,120,110)';
      x.fillRect(-R * 0.07, -R * 0.07, R * 0.14, R * 0.14);
      x.restore();
    }
  }
}

const LABELS = ['Happen', 'Hapless', 'Haphazard'];

function clover(x: CanvasRenderingContext2D, cx: number, cy: number, r: number, n: number, c: string): void {
  line(x, [cx, cy, cx, cy + r * 2.2], 'rgb(60,120,60)', Math.max(1.5, r * 0.3));
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU - Math.PI / 2;
    disc(x, cx + Math.cos(a) * r * 0.7, cy + Math.sin(a) * r * 0.7, r * 0.6, c);
  }
}

export const hap: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(16, 30, smooth((tt - 2.4) / 1))) + ',' + Math.round(lerp(24, 50, smooth((tt - 2.4) / 1))) + ',' + Math.round(lerp(30, 50, smooth((tt - 2.4) / 1))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(40,80,45)';
  x.fillRect(0, H * 0.82, W, H * 0.18);
  for (let i = 0; i < 14; i++) {
    const sw = Math.sin(tt * 2 + i) * W * 0.004;
    clover(x, W * (0.04 + i * 0.07) + sw, H * (0.74 + 0.06 * rnd(i, 1)), H * 0.035, 3, 'rgb(70,150,70)');
  }
  // the lucky one
  const found = smooth((tt - 2.4) / 0.6);
  const lx = W * 0.62;
  const ly = H * lerp(0.76, 0.6, found);
  if (found > 0) disc(x, lx, ly, H * 0.16 * found, 'rgba(250,230,120,0.22)');
  clover(x, lx, ly, H * lerp(0.035, 0.06, found), 4, found > 0.5 ? 'rgb(120,220,100)' : 'rgb(70,150,70)');
  // rabbit nibbles along, then sits up surprised
  const hop = smooth((tt - 0.2) / 2.0);
  const rx = lerp(W * 0.18, W * 0.5, hop);
  const sit = found;
  const ry = H * 0.8 - (hop < 1 ? Math.abs(Math.sin(tt * 7)) * H * 0.04 : 0);
  const c = 'rgb(200,180,160)';
  ell(x, rx, ry - H * 0.05 - sit * H * 0.04, W * 0.045, H * lerp(0.07, 0.1, sit), c);
  const hx = rx + W * 0.04;
  const hy = ry - H * lerp(0.1, 0.2, sit);
  disc(x, hx, hy, H * 0.05, c);
  ell(x, hx - W * 0.008, hy - H * 0.1, W * 0.008, H * 0.055, c);
  ell(x, hx + W * 0.008, hy - H * 0.1, W * 0.008, H * 0.055, c);
  disc(x, hx + W * 0.012, hy - H * 0.005, Math.max(1, H * 0.012 * (1 + sit * 0.5)), 'rgb(20,20,30)');
  disc(x, rx - W * 0.045, ry - H * 0.05, H * 0.025, 'rgb(250,250,250)');
  // lucky sparkles swirl up as separate dots
  if (tt > 1.0 && tt < 4.6) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 1.0) * 0.6 + rnd(i, 2)) % 1;
      const a = k * 8 + i;
      disc(x, lx + Math.cos(a) * W * 0.06 * (0.3 + k) + (rnd(i, 3) - 0.5) * W * 0.3 * (1 - found), H * 0.7 - k * H * 0.3, dot(S), i % 2 === 0 ? 'rgba(250,220,90,' + (1 - k).toFixed(3) + ')' : 'rgba(150,240,130,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
