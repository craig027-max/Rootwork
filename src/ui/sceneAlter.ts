/* Alter (other) — a ~7s story scene: a green chameleon sits on a green leaf; it creeps onto a big pink flower and its whole body shifts to pink to match, with separate sparkle dots shimmering as the color changes; then three pictograms (Alteration, Alternative, Alternate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.fillStyle = 'rgb(120,200,250)';
    x.fillRect(-R * 0.36, -R * 0.36, R * 0.4, R * 0.72);
    x.fillStyle = 'rgb(240,140,170)';
    x.fillRect(R * 0.04, -R * 0.36, R * 0.32, R * 0.72);
    line(x, [-R * 0.05, R * 0.4, R * 0.15, -R * 0.4], 'rgb(250,240,200)', Math.max(1.4, R * 0.06));
  } else if (kind === 1) {
    line(x, [-R * 0.4, R * 0.2, 0, R * 0.2, R * 0.3, -R * 0.2], 'rgb(230,235,245)', Math.max(1.6, R * 0.07));
    line(x, [0, R * 0.2, R * 0.38, R * 0.2], 'rgb(250,200,90)', Math.max(1.6, R * 0.07));
  } else {
    for (let i = 0; i < 4; i++) disc(x, -R * 0.36 + i * R * 0.24, 0, R * 0.1, i % 2 ? 'rgb(240,140,170)' : 'rgb(120,200,120)');
  }
}

const LABELS = ['Alteration', 'Alternative', 'Alternate'];

export const alter: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(18,30,28)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(40,80,50)';
  x.fillRect(0, H * 0.9, W, H * 0.1);
  line(x, [W * 0.1, H * 0.9, W * 0.3, H * 0.66, W * 0.62, H * 0.66, W * 0.78, H * 0.9], 'rgb(90,70,50)', Math.max(3, H * 0.03));
  ell(x, W * 0.3, H * 0.62, W * 0.12, H * 0.06, 'rgb(70,170,70)');
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    disc(x, W * 0.66 + Math.cos(a) * H * 0.09, H * 0.58 + Math.sin(a) * H * 0.07, H * 0.07, 'rgb(240,110,160)');
  }
  disc(x, W * 0.66, H * 0.58, H * 0.05, 'rgb(250,200,80)');
  const go = smooth((tt - 0.9) / 1.6);
  const shift = smooth((tt - 2.4) / 0.8);
  const cx = lerp(W * 0.28, W * 0.64, go);
  const cy = H * 0.55 - Math.sin(go * Math.PI) * H * 0.03;
  const r = Math.round(lerp(90, 240, shift));
  const g = Math.round(lerp(200, 110, shift));
  const b = Math.round(lerp(80, 160, shift));
  const col = 'rgb(' + r + ',' + g + ',' + b + ')';
  x.strokeStyle = col;
  x.lineWidth = Math.max(2, H * 0.025);
  x.beginPath();
  x.arc(cx + W * 0.07, cy + H * 0.02, H * 0.04, -Math.PI / 2, Math.PI * 1.2);
  x.stroke();
  ell(x, cx, cy, W * 0.06, H * 0.05, col);
  disc(x, cx - W * 0.06, cy - H * 0.01, H * 0.04, col);
  disc(x, cx - W * 0.065, cy - H * 0.02, H * 0.016, 'rgb(250,250,240)');
  disc(x, cx - W * 0.068, cy - H * 0.02, H * 0.007, 'rgb(20,20,20)');
  for (let i = 0; i < 24; i++) {
    const k = tt - 2.3 - rnd(i, 1) * 0.6;
    if (k < 0 || k > 1.2) continue;
    const a = rnd(i, 2) * TAU;
    const d = H * 0.06 + k * H * 0.1;
    disc(x, cx + Math.cos(a) * d * 1.6, Math.max(H * 0.36, cy + Math.sin(a) * d), dot(S), 'rgba(255,230,240,' + (1 - k / 1.2).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
