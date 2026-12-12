/* Volv (roll · turn) — a ~7s story scene: a tiny snowball sits at the top of a dark snowy hill, glinting; it starts to roll down, turning round and round and growing bigger with every turn, flinging off separate snow dots, until a giant snowball rolls to a stop at the bottom; then three pictograms (Evolve, Revolve, Convoluted) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, -R * 0.26, R * 0.12, R * 0.05, 'rgb(140,220,160)');
    disc(x, -R * 0.08, R * 0.06, R * 0.09, 'rgb(140,220,160)');
    disc(x, R * 0.18, -R * 0.04, R * 0.15, 'rgb(140,220,160)');
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(140,210,250)';
    x.lineWidth = Math.max(1.5, R * 0.07);
    x.beginPath();
    x.arc(0, 0, R * 0.26, 0.4, TAU - 0.4);
    x.stroke();
    x.fillStyle = 'rgb(140,210,250)';
    x.beginPath();
    x.moveTo(R * 0.24, -R * 0.2);
    x.lineTo(R * 0.36, -R * 0.06);
    x.lineTo(R * 0.16, -R * 0.04);
    x.closePath();
    x.fill();
    disc(x, 0, 0, R * 0.08, 'rgb(250,200,60)');
  } else {
    line(x, [-R * 0.3, R * 0.1, -R * 0.18, -R * 0.2, -R * 0.04, R * 0.2, R * 0.06, -R * 0.24, R * 0.16, R * 0.16, R * 0.3, -R * 0.1], 'rgb(250,170,90)', Math.max(1.5, R * 0.06));
  }
}

const LABELS = ['Evolve', 'Revolve', 'Convoluted'];

export const volv: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(20,24,48)';
  x.fillRect(0, 0, W, H);

  // the hill slopes down from left to right
  x.fillStyle = 'rgb(225,235,250)';
  x.beginPath();
  x.moveTo(0, H * 0.5);
  x.lineTo(W * 0.7, H * 0.88);
  x.lineTo(W, H * 0.88);
  x.lineTo(W, H);
  x.lineTo(0, H);
  x.closePath();
  x.fill();
  const roll = smooth((tt - 0.8) / 2.6);
  const bx = lerp(W * 0.06, W * 0.82, roll);
  const r = H * lerp(0.03, 0.14, roll);
  const groundY = bx < W * 0.7 ? H * 0.5 + (bx / (W * 0.7)) * H * 0.38 : H * 0.88;
  const by = groundY - r;
  disc(x, bx, by, r, 'rgb(250,252,255)');
  const spin = roll * 18;
  for (let i = 0; i < 3; i++) {
    const a = spin + (i / 3) * TAU;
    disc(x, bx + Math.cos(a) * r * 0.55, by + Math.sin(a) * r * 0.55, Math.max(1, r * 0.12), 'rgb(200,215,235)');
  }
  if (tt < 0.8) disc(x, bx, by - H * 0.05, H * 0.014, 'rgba(255,240,180,' + (0.5 + 0.5 * Math.sin(tt * 9)).toFixed(3) + ')');
  // separate snow dots fling off as it rolls
  if (tt > 0.9 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 0.9) * 1.4 + rnd(i, 1)) % 1;
      const a = -Math.PI * (0.55 + 0.4 * rnd(i, 2));
      disc(x, bx - r * 0.6 + Math.cos(a) * W * 0.1 * k, by + Math.sin(a) * H * 0.2 * k + k * k * H * 0.12, dot(S), 'rgba(250,252,255,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
