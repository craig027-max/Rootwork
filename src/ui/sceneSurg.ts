/* Surg (rise) — a ~7s story scene: a flat lump of dough sits in a bowl on a warm kitchen counter; tiny bubbles pop up as separate dots, and the dough swells up and up until it puffs over the bowl's rim in a big round dome; then three pictograms (Surge, Resurrection, Insurgent) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    const pts: number[] = [];
    for (let i = 0; i <= 10; i++) pts.push(-R * 0.45 + i * R * 0.09, R * 0.2 - Math.max(0, Math.sin((i / 10) * Math.PI)) * R * 0.5 * (i / 10));
    line(x, pts, 'rgb(120,200,250)', Math.max(1.6, R * 0.08));
  } else if (kind === 1) {
    x.fillStyle = 'rgb(250,200,90)';
    x.beginPath();
    x.arc(0, R * 0.2, R * 0.32, Math.PI, 0);
    x.closePath();
    x.fill();
    line(x, [-R * 0.45, R * 0.2, R * 0.45, R * 0.2], 'rgb(200,210,230)', Math.max(1.4, R * 0.06));
    line(x, [0, -R * 0.2, 0, -R * 0.42], 'rgb(250,220,140)', Math.max(1.4, R * 0.06));
  } else {
    x.fillStyle = 'rgb(240,90,90)';
    x.fillRect(-R * 0.02, -R * 0.4, R * 0.32, R * 0.2);
    line(x, [-R * 0.04, -R * 0.42, -R * 0.04, R * 0.4], 'rgb(200,210,230)', Math.max(1.6, R * 0.07));
  }
}

const LABELS = ['Surge', 'Resurrection', 'Insurgent'];

export const surg: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(40,30,28)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(150,110,80)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  const cx = W * 0.5;
  const rim = H * 0.66;
  const rise = smooth((tt - 0.8) / 3.0);
  const bw = W * 0.18;
  // dough dome grows above the rim
  const dh = lerp(H * 0.02, H * 0.26, rise);
  const dw = lerp(bw * 0.8, bw * 1.15, rise);
  ell(x, cx, rim, dw, dh, 'rgb(245,225,180)');
  ell(x, cx - dw * 0.3, rim - dh * 0.5, dw * 0.25, dh * 0.2, 'rgb(250,238,205)');
  // the bowl
  x.fillStyle = 'rgb(90,150,200)';
  x.beginPath();
  x.moveTo(cx - bw, rim);
  x.lineTo(cx + bw, rim);
  x.quadraticCurveTo(cx + bw * 0.9, H * 0.88, cx, H * 0.88);
  x.quadraticCurveTo(cx - bw * 0.9, H * 0.88, cx - bw, rim);
  x.fill();
  x.fillStyle = 'rgb(120,180,225)';
  x.fillRect(cx - bw * 1.05, rim - H * 0.015, bw * 2.1, H * 0.03);
  // bubbles pop up from the dough as separate dots
  for (let i = 0; i < 28; i++) {
    const k = ((still ? 0.4 : tt * 0.7) + rnd(i, 1)) % 1;
    if (tt < 0.6) continue;
    const a = Math.PI + rnd(i, 2) * Math.PI;
    const bx = cx + Math.cos(a) * dw * 0.85;
    const by = rim + Math.sin(a) * dh * 0.85 - k * H * 0.1;
    if (by < H * 0.36) continue;
    disc(x, bx, by, dot(S), 'rgba(255,250,235,' + (0.85 * (1 - k)).toFixed(3) + ')');
  }
  // warm glow lines from the stove below
  for (let i = 0; i < 3; i++) {
    const w = Math.sin(tt * 3 + i) * W * 0.01;
    line(x, [W * (0.2 + i * 0.3) + w, H * 0.86, W * (0.2 + i * 0.3) - w, H * 0.78], 'rgba(250,170,90,0.35)', Math.max(1, H * 0.012));
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
