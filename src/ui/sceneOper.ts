/* Oper (work) — a ~7s story scene: a big crumb lies far from an anthill; a line of ants marches out, they lift it together and carry it home step by step, little dust dots kicking up behind; then three pictograms (Operate, Cooperate, Opera) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, 0, 0, R * 0.26, 'rgb(170,180,200)');
    disc(x, 0, 0, R * 0.1, 'rgb(40,46,60)');
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      x.fillStyle = 'rgb(170,180,200)';
      x.fillRect(Math.cos(a) * R * 0.32 - R * 0.06, Math.sin(a) * R * 0.32 - R * 0.06, R * 0.12, R * 0.12);
    }
  } else if (kind === 1) {
    for (const s of [-1, 1]) {
      disc(x, s * R * 0.22, -R * 0.2, R * 0.1, 'rgb(240,200,160)');
      line(x, [s * R * 0.22, -R * 0.1, s * R * 0.22, R * 0.3], s < 0 ? 'rgb(120,200,250)' : 'rgb(250,150,120)', Math.max(2, R * 0.12));
    }
    line(x, [-R * 0.18, 0, R * 0.18, 0], 'rgb(240,200,160)', Math.max(1.6, R * 0.07));
  } else {
    x.fillStyle = 'rgb(200,50,70)';
    x.fillRect(-R * 0.45, -R * 0.36, R * 0.18, R * 0.72);
    x.fillRect(R * 0.27, -R * 0.36, R * 0.18, R * 0.72);
    disc(x, 0, 0, R * 0.12, 'rgb(250,220,120)');
  }
}

const LABELS = ['Operate', 'Cooperate', 'Opera'];

export const oper: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(30,30,22)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(120,95,60)';
  x.fillRect(0, H * 0.84, W, H * 0.16);
  const hillX = W * 0.18;
  ell(x, hillX, H * 0.86, W * 0.12, H * 0.14, 'rgb(150,110,70)');
  ell(x, hillX, H * 0.75, W * 0.02, H * 0.025, 'rgb(40,30,20)');
  const out = smooth((tt - 0.6) / 1.0);
  const back = smooth((tt - 1.8) / 2.2);
  const crumbX = lerp(W * 0.78, hillX + W * 0.08, back);
  const ground = H * 0.86;
  // ants: march out to the crumb, then carry it home
  for (let i = 0; i < 4; i++) {
    const tx = tt < 1.8 ? lerp(hillX, W * 0.72 + i * W * 0.035, out) - (3 - i) * W * 0.01 * (1 - out) : crumbX - W * 0.05 + i * W * 0.035;
    const step = Math.sin(tt * 16 + i) * H * 0.008;
    const lifted = tt > 1.8;
    ell(x, tx, ground - H * 0.03, W * 0.012, H * 0.022, 'rgb(30,20,15)');
    disc(x, tx - W * 0.014, ground - H * 0.035, H * 0.018, 'rgb(30,20,15)');
    line(x, [tx - W * 0.01, ground - H * 0.02, tx - W * 0.014, ground + step], 'rgb(30,20,15)', Math.max(1, H * 0.008));
    line(x, [tx + W * 0.01, ground - H * 0.02, tx + W * 0.014, ground - step], 'rgb(30,20,15)', Math.max(1, H * 0.008));
    if (lifted) line(x, [tx, ground - H * 0.05, tx, ground - H * 0.08], 'rgb(30,20,15)', Math.max(1, H * 0.008));
  }
  const cy = tt > 1.8 ? ground - H * 0.13 : ground - H * 0.05;
  if (back < 0.98) ell(x, crumbX + W * 0.002, cy, W * 0.08, H * 0.06, 'rgb(230,190,110)');
  for (let i = 0; i < 26; i++) {
    const k = ((still ? 0.4 : tt * 1.4) + rnd(i, 1)) % 1;
    if (tt < 0.6 || back >= 1) continue;
    const ox = (tt < 1.8 ? lerp(hillX, W * 0.72, out) : crumbX) + W * 0.06 + rnd(i, 2) * W * 0.06;
    disc(x, ox + k * W * 0.03, ground - k * H * 0.08 * rnd(i, 3), dot(S), 'rgba(210,180,130,' + (0.8 * (1 - k)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
