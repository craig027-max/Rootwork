/* Lith (stone) — a ~7s story scene: a scatter of smooth pebbles lies on a riverbank; one by one big stones float up and settle into a balanced tower, each landing with a tap of separate grit dots, and the tower wobbles then stands firm; then three pictograms (Monolith, Lithosphere, Neolithic) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.fillStyle = 'rgb(150,150,165)';
    x.fillRect(-R * 0.14, -R * 0.42, R * 0.28, R * 0.76);
    x.fillStyle = 'rgb(90,150,90)';
    x.fillRect(-R * 0.44, R * 0.32, R * 0.88, R * 0.1);
  } else if (kind === 1) {
    disc(x, 0, 0, R * 0.38, 'rgb(90,160,240)');
    x.fillStyle = 'rgb(120,200,110)';
    x.beginPath();
    x.arc(0, 0, R * 0.38, Math.PI * 0.9, Math.PI * 1.6);
    x.lineTo(0, 0);
    x.closePath();
    x.fill();
    disc(x, 0, 0, R * 0.16, 'rgb(250,150,60)');
  } else {
    line(x, [-R * 0.3, R * 0.36, R * 0.2, -R * 0.3], 'rgb(160,120,80)', Math.max(2, R * 0.1));
    x.fillStyle = 'rgb(150,150,165)';
    x.beginPath();
    x.moveTo(R * 0.06, -R * 0.42);
    x.lineTo(R * 0.4, -R * 0.24);
    x.lineTo(R * 0.14, -R * 0.08);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Monolith', 'Lithosphere', 'Neolithic'];
const STONES: [number, number, string][] = [[0.13, 0.07, 'rgb(130,130,145)'], [0.11, 0.06, 'rgb(160,150,140)'], [0.09, 0.055, 'rgb(120,125,140)'], [0.07, 0.05, 'rgb(170,165,155)'], [0.05, 0.045, 'rgb(140,140,150)']];

export const lith: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(24,32,40)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(60,110,160)';
  x.fillRect(0, H * 0.88, W * 0.45, H * 0.12);
  x.fillStyle = 'rgb(160,140,110)';
  x.fillRect(W * 0.45, H * 0.88, W * 0.55, H * 0.12);
  for (let i = 0; i < 6; i++) ell(x, W * (0.5 + i * 0.08), H * 0.9, W * 0.02, H * 0.015, 'rgb(150,150,160)');
  const cx = W * 0.62;
  let y = H * 0.88;
  const settled = tt > 3.4;
  const wob = tt > 3.0 && tt < 3.6 ? Math.sin(tt * 30) * W * 0.004 : 0;
  for (let i = 0; i < STONES.length; i++) {
    const s = STONES[i];
    if (!s) continue;
    const t0 = 0.6 + i * 0.5;
    const k = smooth((tt - t0) / 0.4);
    const sw = W * s[0];
    const sh = H * s[1];
    const ty = y - sh;
    if (k > 0) {
      const fx = lerp(W * (0.15 + i * 0.05), cx, k);
      const fy = lerp(H * 0.92, ty, k) - Math.sin(k * Math.PI) * H * 0.12;
      ell(x, fx + wob * i * (settled ? 0 : 1), fy, sw, sh, s[2]);
      ell(x, fx - sw * 0.3 + wob * i, fy - sh * 0.35, sw * 0.3, sh * 0.25, 'rgba(255,255,255,0.15)');
    }
    const age = tt - t0 - 0.4;
    if (age > 0 && age < 0.6) {
      for (let j = 0; j < 8; j++) {
        const sd = j % 2 ? 1 : -1;
        disc(x, cx + sd * (sw + age * W * 0.05 * (1 + rnd(i * 8 + j, 1))), Math.max(H * 0.36, y - age * H * 0.08 * rnd(i * 8 + j, 2)), dot(S), 'rgba(210,200,180,' + (1 - age / 0.6).toFixed(3) + ')');
      }
    }
    y = ty - sh;
  }
  for (let i = 0; i < 10; i++) {
    const tw = 0.5 + 0.5 * Math.sin(tt * 3 + i * 1.7);
    disc(x, W * (0.05 + 0.35 * rnd(i, 7)), H * (0.9 + 0.08 * rnd(i, 8)), dot(S) * 0.8, 'rgba(200,230,255,' + (0.6 * tw).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
