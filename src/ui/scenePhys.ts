/* Phys (nature) — a ~7s story scene: a kid naps under an apple tree with one big red apple hanging overhead; the apple drops, bonks the kid on the head, little separate star dots circle round, and the kid sits up wide-eyed holding the apple; then three pictograms (Physics, Physical, Physician) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, 0, 0, R * 0.1, 'rgb(250,200,90)');
    for (let i = 0; i < 3; i++) {
      x.strokeStyle = 'rgb(120,200,250)';
      x.lineWidth = Math.max(1.2, R * 0.05);
      x.beginPath();
      x.ellipse(0, 0, R * 0.42, R * 0.14, (i * Math.PI) / 3, 0, TAU);
      x.stroke();
    }
  } else if (kind === 1) {
    x.fillStyle = 'rgb(170,175,190)';
    x.fillRect(-R * 0.3, -R * 0.06, R * 0.6, R * 0.12);
    x.fillRect(-R * 0.42, -R * 0.2, R * 0.12, R * 0.4);
    x.fillRect(R * 0.3, -R * 0.2, R * 0.12, R * 0.4);
  } else {
    x.strokeStyle = 'rgb(200,210,230)';
    x.lineWidth = Math.max(1.4, R * 0.06);
    x.beginPath();
    x.arc(-R * 0.1, -R * 0.08, R * 0.22, 0, Math.PI);
    x.stroke();
    line(x, [-R * 0.1, R * 0.14, -R * 0.1, R * 0.3, R * 0.2, R * 0.3, R * 0.2, R * 0.1], 'rgb(200,210,230)', Math.max(1.4, R * 0.06));
    disc(x, R * 0.2, R * 0.06, R * 0.07, 'rgb(240,120,120)');
  }
}

const LABELS = ['Physics', 'Physical', 'Physician'];

export const phys: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(24,34,40)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(70,140,70)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  // tree
  const tx = W * 0.62;
  x.fillStyle = 'rgb(120,85,55)';
  x.fillRect(tx - W * 0.025, H * 0.5, W * 0.05, H * 0.38);
  ell(x, tx, H * 0.46, W * 0.16, H * 0.1, 'rgb(60,140,70)');
  // kid leaning on the trunk
  const kx = tx - W * 0.09;
  const awake = tt > 2.2;
  const sit = smooth((tt - 2.4) / 0.4);
  x.fillStyle = 'rgb(240,160,80)';
  x.fillRect(kx - W * 0.03, H * 0.74, W * 0.06, H * 0.14);
  const hx = kx - (1 - sit) * W * 0.015;
  const hy = H * 0.68 - sit * H * 0.02;
  disc(x, hx, hy, H * 0.07, 'rgb(240,200,160)');
  if (awake) {
    disc(x, hx - H * 0.025, hy - H * 0.01, H * 0.013, 'rgb(20,20,20)');
    disc(x, hx + H * 0.025, hy - H * 0.01, H * 0.013, 'rgb(20,20,20)');
  } else {
    line(x, [hx - H * 0.04, hy - H * 0.005, hx - H * 0.012, hy - H * 0.005], 'rgb(20,20,20)', Math.max(1, H * 0.01));
    line(x, [hx + H * 0.012, hy - H * 0.005, hx + H * 0.04, hy - H * 0.005], 'rgb(20,20,20)', Math.max(1, H * 0.01));
  }
  // the apple falls, bonks, then is held up
  const fall = Math.min(1, Math.max(0, (tt - 1.2) / 0.9));
  let ax = kx + W * 0.005;
  let ay = lerp(H * 0.5, hy - H * 0.08, fall * fall);
  if (tt > 2.1) {
    const k = smooth((tt - 2.1) / 0.3);
    ay = hy - H * 0.08 - Math.sin(k * Math.PI) * H * 0.06;
    ax = kx + W * 0.005 + k * W * 0.05;
  }
  if (tt > 2.6) {
    ax = kx + W * 0.06;
    ay = H * 0.7 - sit * H * 0.08;
    line(x, [kx + W * 0.025, H * 0.78, ax, ay + H * 0.03], 'rgb(240,200,160)', Math.max(2, H * 0.025));
  }
  disc(x, ax, ay, H * 0.045, 'rgb(220,40,40)');
  line(x, [ax, ay - H * 0.045, ax + W * 0.005, ay - H * 0.07], 'rgb(100,70,40)', Math.max(1, H * 0.012));
  // bonk stars circle as separate dots
  if (tt > 2.1 && tt < 3.8) {
    const g = 1 - smooth((tt - 3.4) / 0.4);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU + tt * 4;
      disc(x, hx + Math.cos(a) * H * 0.11, hy - H * 0.1 + Math.sin(a) * H * 0.03, dot(S), 'rgba(255,230,110,' + g.toFixed(3) + ')');
    }
  }
  for (let i = 0; i < 12; i++) {
    const ph = ((still ? 0.3 : tt * 0.15) + rnd(i, 1)) % 1;
    disc(x, W * rnd(i, 2), H * (0.4 + 0.45 * ph), dot(S) * 0.8, 'rgba(200,240,170,' + (0.5 * (1 - ph)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
