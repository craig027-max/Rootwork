/* Pet (seek) — a ~7s story scene: a puppy wanders into a yard, nose down, sniffing here and there; it stops, digs hard, separate dirt dots flying, and pulls up a hidden bone with a happy tail wag; then three pictograms (Petition, Compete, Appetite) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.fillStyle = 'rgb(240,235,220)';
    x.fillRect(-R * 0.3, -R * 0.4, R * 0.6, R * 0.8);
    for (let i = 0; i < 4; i++) line(x, [-R * 0.18, -R * 0.24 + i * R * 0.13, R * 0.18, -R * 0.24 + i * R * 0.13], 'rgb(150,150,170)', Math.max(1, R * 0.04));
    line(x, [-R * 0.18, R * 0.28, R * 0.1, R * 0.24], 'rgb(60,90,200)', Math.max(1.2, R * 0.05));
  } else if (kind === 1) {
    for (let i = 0; i < 3; i++) {
      x.fillStyle = ['rgb(200,200,210)', 'rgb(250,200,60)', 'rgb(210,140,80)'][i] ?? 'rgb(200,200,210)';
      const hh = [0.36, 0.5, 0.26][i] ?? 0.3;
      x.fillRect(-R * 0.42 + i * R * 0.28, R * 0.38 - R * hh, R * 0.26, R * hh);
    }
  } else {
    x.fillStyle = 'rgb(230,235,245)';
    x.beginPath();
    x.arc(0, -R * 0.02, R * 0.36, 0, Math.PI);
    x.closePath();
    x.fill();
    line(x, [-R * 0.42, -R * 0.02, R * 0.42, -R * 0.02], 'rgb(230,235,245)', Math.max(1.4, R * 0.06));
    disc(x, 0, -R * 0.14, R * 0.1, 'rgb(240,140,80)');
  }
}

const LABELS = ['Petition', 'Compete', 'Appetite'];

export const pet: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(24,32,26)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(80,140,70)';
  x.fillRect(0, H * 0.82, W, H * 0.18);
  const spot = W * 0.62;
  const roam = Math.min(1, tt / 2.0);
  const px = tt < 2.0 ? lerp(W * 0.12, spot - W * 0.06, roam) + Math.sin(roam * 9) * W * 0.04 : spot - W * 0.06;
  const dig = tt > 2.0 && tt < 3.2;
  const found = tt >= 3.2;
  const col = 'rgb(220,170,110)';
  const py = H * 0.76;
  // the hole and the bone
  if (tt > 2.0) ell(x, spot, H * 0.84, W * 0.05 * smooth((tt - 2.0) / 0.6), H * 0.03, 'rgb(90,60,40)');
  if (found) {
    const up = smooth((tt - 3.2) / 0.3);
    const bx = lerp(spot, px - W * 0.075, up);
    const by = lerp(H * 0.84, py - H * 0.02, up);
    line(x, [bx - W * 0.03, by, bx + W * 0.03, by], 'rgb(250,250,240)', Math.max(2, H * 0.03));
    for (const s of [-1, 1]) for (const d of [-1, 1]) disc(x, bx + s * W * 0.03, by + d * H * 0.015, H * 0.02, 'rgb(250,250,240)');
  }
  // the puppy
  const wag = found ? Math.sin(tt * 30) * 0.6 : Math.sin(tt * 6) * 0.2;
  line(x, [px + W * 0.05, py - H * 0.02, px + W * 0.05 + Math.cos(-1 + wag) * W * 0.04, py - H * 0.02 + Math.sin(-1 + wag) * H * 0.1], col, Math.max(2, H * 0.025));
  ell(x, px, py, W * 0.055, H * 0.06, col);
  for (const s of [-1, 1]) line(x, [px + s * W * 0.035, py, px + s * W * 0.035 + (dig && s < 0 ? Math.sin(tt * 30) * W * 0.012 : 0), H * 0.84], col, Math.max(2, H * 0.025));
  const nose = found ? -H * 0.06 : -Math.abs(Math.sin(tt * 5)) * H * 0.02 + H * 0.02;
  const hx = px - W * 0.06;
  const hy = py + nose;
  disc(x, hx, hy, H * 0.05, col);
  ell(x, hx + W * 0.006, hy - H * 0.01, W * 0.012, H * 0.04, 'rgb(150,100,60)');
  disc(x, hx - W * 0.02, hy + H * 0.01, H * 0.012, 'rgb(30,20,20)');
  disc(x, hx - W * 0.008, hy - H * 0.015, H * 0.008, 'rgb(30,20,20)');
  // dirt flying as separate dots
  for (let i = 0; i < 44; i++) {
    const k = tt - 2.0 - rnd(i, 1) * 1.0;
    if (k < 0 || k > 1.1) continue;
    const vx = W * (0.08 + 0.12 * rnd(i, 2));
    const yy = H * 0.82 - k * H * 0.5 * rnd(i, 3) + k * k * H * 0.4;
    disc(x, spot + vx * k, Math.max(H * 0.36, yy), dot(S), 'rgba(130,90,55,' + (1 - k / 1.1).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
