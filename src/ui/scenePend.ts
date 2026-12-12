/* Pend (hang) — a ~7s story scene: something long dangles from a branch in the dark jungle; it's a monkey hanging by its tail, and it starts to swing to and fro like a pendulum, higher and higher, separate leaf dots shaking loose, then grabs a banana mid-swing and hangs there munching; then three pictograms (Pendulum, Suspend, Impending) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    line(x, [-R * 0.2, -R * 0.34, R * 0.2, -R * 0.34], 'rgb(200,205,220)', Math.max(1.5, R * 0.06));
    line(x, [0, -R * 0.34, R * 0.12, R * 0.14], 'rgb(200,205,220)', Math.max(1, R * 0.04));
    disc(x, R * 0.12, R * 0.18, R * 0.1, 'rgb(250,200,60)');
  } else if (kind === 1) {
    line(x, [-R * 0.36, R * 0.16, R * 0.36, R * 0.16], 'rgb(200,140,90)', Math.max(2, R * 0.07));
    line(x, [-R * 0.24, -R * 0.3, -R * 0.24, R * 0.3], 'rgb(200,205,220)', Math.max(1.5, R * 0.05));
    line(x, [R * 0.24, -R * 0.3, R * 0.24, R * 0.3], 'rgb(200,205,220)', Math.max(1.5, R * 0.05));
    line(x, [-R * 0.24, -R * 0.3, 0, R * 0.1, R * 0.24, -R * 0.3], 'rgb(200,205,220)', Math.max(1, R * 0.04));
  } else {
    ell(x, -R * 0.06, -R * 0.12, R * 0.26, R * 0.14, 'rgb(120,130,160)');
    ell(x, R * 0.12, -R * 0.16, R * 0.16, R * 0.12, 'rgb(140,150,180)');
    disc(x, 0, R * 0.16, R * 0.05, 'rgb(140,200,250)');
    disc(x, R * 0.14, R * 0.26, R * 0.04, 'rgb(140,200,250)');
  }
}

const LABELS = ['Pendulum', 'Suspend', 'Impending'];

export const pend: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,30,26)';
  x.fillRect(0, 0, W, H);

  line(x, [0, H * 0.4, W, H * 0.44], 'rgb(100,70,45)', Math.max(4, H * 0.05));
  for (let i = 0; i < 5; i++) ell(x, W * (0.1 + i * 0.2), H * 0.38, W * 0.06, H * 0.05, 'rgb(50,120,60)');
  const px = W * 0.48;
  const py = H * 0.42;
  const amp = smooth((tt - 0.8) / 2.0) * 0.7 * (1 - smooth((tt - 3.2) / 0.6) * 0.8);
  const ang = Math.sin(tt * 2.6) * amp;
  const L = H * 0.3;
  const mx = px + Math.sin(ang) * L;
  const my = py + Math.cos(ang) * L;
  // tail from the branch
  line(x, [px, py, px + Math.sin(ang) * L * 0.5 + W * 0.01, py + Math.cos(ang) * L * 0.5, mx, my - H * 0.06], 'rgb(150,100,60)', Math.max(2, H * 0.02));
  // monkey hanging upside down
  ell(x, mx, my, H * 0.05, H * 0.07, 'rgb(160,110,70)');
  disc(x, mx, my + H * 0.09, H * 0.055, 'rgb(170,120,80)');
  ell(x, mx, my + H * 0.1, H * 0.035, H * 0.03, 'rgb(230,200,160)');
  disc(x, mx - H * 0.015, my + H * 0.085, H * 0.007, 'rgb(30,20,20)');
  disc(x, mx + H * 0.015, my + H * 0.085, H * 0.007, 'rgb(30,20,20)');
  const grab = tt > 2.9;
  line(x, [mx - H * 0.03, my + H * 0.02, mx - H * 0.08, my + (grab ? H * 0.06 : H * 0.12)], 'rgb(160,110,70)', Math.max(2, H * 0.018));
  line(x, [mx + H * 0.03, my + H * 0.02, mx + H * 0.08, my + H * 0.12], 'rgb(160,110,70)', Math.max(2, H * 0.018));
  // banana: on a lower branch, then in the monkey's hand
  const bxp = grab ? mx - H * 0.08 : W * 0.72;
  const byp = grab ? my + H * 0.06 : H * 0.8;
  x.strokeStyle = 'rgb(250,220,60)';
  x.lineWidth = Math.max(3, H * 0.03);
  x.beginPath();
  x.arc(bxp, byp - H * 0.03, H * 0.04, 0.2, Math.PI - 0.2);
  x.stroke();
  if (tt < 0.8) disc(x, mx, my + H * 0.09, H * 0.014, 'rgba(255,240,180,' + (0.5 + 0.5 * Math.sin(tt * 9)).toFixed(3) + ')');
  // separate leaf dots shake loose
  if (tt > 1.0 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 1.0) * 0.7 + rnd(i, 1)) % 1;
      disc(x, W * (0.1 + 0.8 * rnd(i, 2)) + Math.sin(k * 7 + i) * W * 0.02, H * (0.44 + 0.46 * k), dot(S), 'rgba(110,200,110,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
