/* Retro (back) — a ~7s story scene: a kid stands on a hill holding something curved; they throw it, a boomerang swings out in a big loop leaving a trail of separate dots, and it comes all the way home to their hand; then three pictograms (Retrospect, Retrogress, Retrofire) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function boom(x: CanvasRenderingContext2D, cx: number, cy: number, r: number, a: number, c: string): void {
  x.save();
  x.translate(cx, cy);
  x.rotate(a);
  line(x, [-r, r * 0.5, 0, -r * 0.3, r, r * 0.5], c, Math.max(2, r * 0.4));
  x.restore();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    ell(x, 0, 0, R * 0.42, R * 0.24, 'rgb(240,240,250)');
    disc(x, 0, 0, R * 0.15, 'rgb(120,90,200)');
    x.strokeStyle = 'rgb(250,200,90)';
    x.lineWidth = Math.max(1.4, R * 0.07);
    x.beginPath();
    x.arc(0, 0, R * 0.48, Math.PI * 1.15, Math.PI * 1.85);
    x.stroke();
  } else if (kind === 1) {
    line(x, [R * 0.42, -R * 0.36, R * 0.42, -R * 0.12, R * 0.14, -R * 0.12, R * 0.14, R * 0.12, -R * 0.14, R * 0.12, -R * 0.14, R * 0.36, -R * 0.42, R * 0.36], 'rgb(200,180,250)', Math.max(1.6, R * 0.08));
    line(x, [R * 0.3, -R * 0.42, -R * 0.36, R * 0.2], 'rgb(250,200,90)', Math.max(1.4, R * 0.06));
  } else {
    ell(x, 0, 0, R * 0.36, R * 0.13, 'rgb(220,225,240)');
    x.fillStyle = 'rgb(250,140,60)';
    x.beginPath();
    x.moveTo(R * 0.36, -R * 0.1);
    x.lineTo(R * 0.6, 0);
    x.lineTo(R * 0.36, R * 0.1);
    x.closePath();
    x.fill();
    disc(x, -R * 0.1, 0, R * 0.06, 'rgb(90,160,240)');
  }
}

const LABELS = ['Retrospect', 'Retrogress', 'Retrofire'];

export const retro: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(30,22,52)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(60,110,70)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  ell(x, W * 0.2, H * 0.9, W * 0.16, H * 0.08, 'rgb(70,125,80)');
  // the kid
  const kx = W * 0.2;
  x.fillStyle = 'rgb(240,120,90)';
  x.fillRect(kx - W * 0.018, H * 0.62, W * 0.036, H * 0.2);
  disc(x, kx, H * 0.56, H * 0.065, 'rgb(240,200,160)');
  const p = smooth((tt - 0.8) / 3.2);
  const flying = p > 0 && p < 1;
  const hand = [kx + W * 0.03, H * 0.64];
  const pos = (q: number): [number, number] => {
    const cx = W * 0.5;
    return [lerp(hand[0] ?? 0, cx - W * 0.27 * Math.cos(TAU * q), Math.sin(Math.PI * q)), H * 0.64 - H * 0.2 * Math.sin(TAU * q) * (q < 0.5 ? 1 : 0.6)];
  };
  line(x, [kx + W * 0.012, H * 0.66, hand[0] ?? 0, hand[1] ?? 0], 'rgb(240,200,160)', Math.max(2, W * 0.012));
  if (flying) {
    for (let i = 1; i <= 30; i++) {
      const q = p - i * 0.012;
      if (q <= 0) break;
      const [tx, ty] = pos(q);
      disc(x, tx, ty + (rnd(i, 1) - 0.5) * H * 0.02, dot(S), 'rgba(250,210,120,' + (0.9 - i * 0.025).toFixed(3) + ')');
    }
  }
  const [bx, by] = flying ? pos(p) : [hand[0] ?? 0, (hand[1] ?? 0) - H * 0.02];
  boom(x, bx, by, H * 0.06, flying ? tt * 9 : -0.4, 'rgb(250,170,60)');
  if (p >= 1 && tt < 4.4) {
    const g = 1 - smooth((tt - 4) / 0.4);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      disc(x, bx + Math.cos(a) * H * 0.1, by + Math.sin(a) * H * 0.1, dot(S), 'rgba(255,240,180,' + (0.8 * g).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
