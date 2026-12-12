/* Osteo (bone) — a ~7s story scene: a puppy sniffs at a mound in the garden at dusk, then digs furiously, flinging separate dirt dots, until it pulls out a huge bone and proudly holds it up, tail wagging; then three pictograms (Osteoporosis, Osteology, Osteoarthritis) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function bone(x: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, r: number, c: string): void {
  line(x, [x0, y0, x1, y1], c, r * 1.2);
  for (const [px, py] of [[x0, y0], [x1, y1]] as const) {
    const a = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2;
    disc(x, px + Math.cos(a) * r * 0.55, py + Math.sin(a) * r * 0.55, r * 0.7, c);
    disc(x, px - Math.cos(a) * r * 0.55, py - Math.sin(a) * r * 0.55, r * 0.7, c);
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    bone(x, -R * 0.26, R * 0.1, R * 0.26, -R * 0.1, R * 0.12, 'rgb(240,235,220)');
    for (let i = 0; i < 3; i++) disc(x, -R * 0.1 + i * R * 0.1, R * 0.04 - i * R * 0.04, R * 0.025, 'rgb(120,110,100)');
  } else if (kind === 1) {
    bone(x, -R * 0.28, R * 0.16, R * 0.08, R * 0.16, R * 0.08, 'rgb(240,235,220)');
    x.strokeStyle = 'rgb(140,200,250)';
    x.lineWidth = Math.max(2, R * 0.06);
    x.beginPath();
    x.arc(R * 0.08, -R * 0.08, R * 0.15, 0, TAU);
    x.stroke();
    line(x, [R * 0.19, R * 0.03, R * 0.32, R * 0.16], 'rgb(140,200,250)', Math.max(2, R * 0.08));
  } else {
    bone(x, -R * 0.3, -R * 0.24, -R * 0.02, -R * 0.02, R * 0.08, 'rgb(240,235,220)');
    bone(x, R * 0.02, R * 0.02, R * 0.3, R * 0.24, R * 0.08, 'rgb(240,235,220)');
    disc(x, 0, 0, R * 0.1, 'rgba(240,90,80,0.8)');
  }
}

const LABELS = ['Osteoporosis', 'Osteology', 'Osteoarthritis'];

export const osteo: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(22, 44, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(20, 36, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(40, 70, smooth((tt - 3) / 1.2))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(70,110,60)';
  x.fillRect(0, H * 0.84, W, H * 0.16);
  const mx = W * 0.58;
  const dig = smooth((tt - 0.9) / 1.6);
  // mound shrinking into a hole
  x.fillStyle = 'rgb(130,90,60)';
  x.beginPath();
  x.ellipse(mx, H * 0.85, W * 0.09, H * lerp(0.08, 0.02, dig), 0, Math.PI, TAU);
  x.fill();
  if (dig > 0.2) ell(x, mx, H * 0.88, W * 0.06 * dig, H * 0.03, 'rgb(50,35,25)');
  // puppy
  const px = W * 0.4;
  const py = H * 0.74;
  const s = H * 0.1;
  const pull = smooth((tt - 2.5) / 0.6);
  const proud = pull;
  const wag = Math.sin(tt * (tt > 2.5 ? 20 : 6)) * s * 0.4;
  line(x, [px - s * 1.0, py - s * 0.2, px - s * 1.5, py - s * 0.6 + wag * 0.3], 'rgb(210,160,100)', Math.max(2, s * 0.22));
  ell(x, px, py, s * 1.1, s * 0.55, 'rgb(210,160,100)');
  for (const lx of [-0.7, -0.3, 0.4, 0.8]) {
    const kick = tt > 0.9 && tt < 2.5 && lx > 0 ? Math.sin(tt * 30 + lx * 5) * s * 0.3 : 0;
    line(x, [px + lx * s, py + s * 0.3, px + lx * s + kick, py + s * 1.0], 'rgb(210,160,100)', Math.max(2, s * 0.22));
  }
  const hx = px + s * 1.15;
  const hy = lerp(py + s * 0.1, py - s * 0.7, proud) + (tt < 0.9 ? Math.sin(tt * 8) * s * 0.1 : 0);
  disc(x, hx, hy, s * 0.5, 'rgb(220,170,110)');
  ell(x, hx - s * 0.3, hy - s * 0.1, s * 0.16, s * 0.36, 'rgb(150,100,60)');
  disc(x, hx + s * 0.45, hy + s * 0.05, s * 0.1, 'rgb(30,30,40)');
  disc(x, hx + s * 0.15, hy - s * 0.15, Math.max(1, s * 0.08), 'rgb(30,30,40)');
  // the bone, pulled from the hole up into the mouth
  if (pull > 0) {
    const bx = lerp(mx, hx + s * 1.0, pull);
    const by = lerp(H * 0.88, hy + s * 0.45, pull);
    bone(x, bx - W * 0.05, by, bx + W * 0.05, by, H * 0.04, 'rgb(245,240,225)');
  }
  // flung dirt — separate dots
  if (tt > 0.9 && tt < 4.4) {
    for (let i = 0; i < 18; i++) {
      const k = ((tt - 0.9) * 1.6 + rnd(i, 1)) % 1;
      const a = -Math.PI * (0.15 + 0.5 * rnd(i, 2));
      const fade = tt > 2.6 ? 1 - smooth((tt - 2.6) / 1.2) : 1;
      disc(x, mx + Math.cos(a) * W * 0.18 * k, H * 0.84 + Math.sin(a) * H * 0.35 * k + k * k * H * 0.3, dot(S), 'rgba(150,105,70,' + ((1 - k) * fade).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
