/* Sign (mark / token) — a ~7s story scene: a kid walking a trail reaches a fork with a blank wooden post; they dip a brush and paint a bold arrow on a board, a few paint flecks fly as separate dots, nail it up pointing the way, and stride off down that path; then three pictograms (Signal, Signature, Significant) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function kid(x: CanvasRenderingContext2D, px: number, foot: number, s: number, col: string, smile: number): void {
  disc(x, px, foot - s * 0.85, s * 0.17, 'rgb(250,200,150)');
  x.fillStyle = col;
  x.fillRect(px - s * 0.15, foot - s * 0.66, s * 0.3, s * 0.42);
  x.fillStyle = 'rgb(60,60,90)';
  x.fillRect(px - s * 0.13, foot - s * 0.26, s * 0.1, s * 0.26);
  x.fillRect(px + s * 0.03, foot - s * 0.26, s * 0.1, s * 0.26);
  x.strokeStyle = 'rgb(80,50,40)';
  x.lineWidth = 1.4;
  x.beginPath();
  x.arc(px, foot - s * 0.84, s * 0.08, 0.3 - smile * 0.2, Math.PI - 0.3 + smile * 0.2);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(50,50,60)';
    x.fillRect(-R * 0.18, -R * 0.5, R * 0.36, R * 0.9);
    disc(x, 0, -R * 0.3, R * 0.11, 'rgb(240,90,90)');
    disc(x, 0, -R * 0.05, R * 0.11, 'rgb(250,200,70)');
    disc(x, 0, R * 0.2, R * 0.11, 'rgb(110,210,120)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(240,235,215)';
    x.fillRect(-R * 0.5, -R * 0.2, R, R * 0.5);
    x.strokeStyle = 'rgb(60,70,160)';
    x.lineWidth = Math.max(1.5, R * 0.07);
    x.beginPath();
    x.moveTo(-R * 0.4, R * 0.15);
    x.bezierCurveTo(-R * 0.2, -R * 0.2, -R * 0.1, R * 0.3, R * 0.05, 0);
    x.bezierCurveTo(R * 0.15, -R * 0.15, R * 0.25, R * 0.2, R * 0.4, R * 0.05);
    x.stroke();
    x.fillStyle = 'rgb(240,240,250)';
    x.save();
    x.translate(R * 0.3, -R * 0.3);
    x.rotate(0.7);
    x.beginPath();
    x.ellipse(0, 0, R * 0.08, R * 0.26, 0, 0, Math.PI * 2);
    x.fill();
    x.restore();
  } else {
    x.fillStyle = 'rgb(90,150,230)';
    x.beginPath();
    x.moveTo(-R * 0.2, R * 0.05);
    x.lineTo(-R * 0.3, R * 0.5);
    x.lineTo(-R * 0.08, R * 0.38);
    x.lineTo(0, R * 0.1);
    x.closePath();
    x.moveTo(R * 0.2, R * 0.05);
    x.lineTo(R * 0.3, R * 0.5);
    x.lineTo(R * 0.08, R * 0.38);
    x.lineTo(0, R * 0.1);
    x.closePath();
    x.fill();
    disc(x, 0, -R * 0.12, R * 0.3, 'rgb(250,200,70)');
    disc(x, 0, -R * 0.12, R * 0.18, 'rgb(250,225,130)');
  }
}

const LABELS = ['Signal', 'Signature', 'Significant'];

export const sign: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,22,30)';
  x.fillRect(0, 0, W, H);

  const ground = H * 0.92;
  x.fillStyle = 'rgb(55,95,60)';
  x.fillRect(0, H * 0.55, W, H * 0.45);
  // the forked trail
  x.fillStyle = 'rgb(170,145,105)';
  x.beginPath();
  x.moveTo(0, ground);
  x.lineTo(W * 0.45, ground - H * 0.05);
  x.lineTo(W, H * 0.62);
  x.lineTo(W, H * 0.7);
  x.lineTo(W * 0.5, ground);
  x.lineTo(W, ground + H * 0.02);
  x.lineTo(W, H);
  x.lineTo(0, H);
  x.closePath();
  x.fill();
  // the post and the board
  const px = W * 0.55;
  x.fillStyle = 'rgb(130,90,60)';
  x.fillRect(px - W * 0.012, H * 0.5, W * 0.024, ground - H * 0.5);
  const up = smooth((tt - 2.4) / 0.4);
  const boardY = lerp(ground - H * 0.08, H * 0.5, up);
  const boardX = lerp(W * 0.46, px, up);
  x.fillStyle = 'rgb(200,160,110)';
  x.fillRect(boardX - W * 0.08, boardY - H * 0.06, W * 0.16, H * 0.12);
  // the arrow painted on stroke by stroke
  const paint = smooth((tt - 1.0) / 1.2);
  if (paint > 0) {
    x.fillStyle = 'rgb(240,90,80)';
    x.fillRect(boardX - W * 0.06, boardY - H * 0.015, W * 0.09 * paint, H * 0.03);
    if (paint > 0.7) {
      x.beginPath();
      x.moveTo(boardX + W * 0.03, boardY - H * 0.045);
      x.lineTo(boardX + W * 0.07, boardY);
      x.lineTo(boardX + W * 0.03, boardY + H * 0.045);
      x.closePath();
      x.fill();
    }
  }
  // the kid: walks up, paints, then strides off along the upper path
  const walkIn = smooth(tt / 0.9);
  const off = smooth((tt - 3.0) / 1.4);
  const kx = lerp(lerp(W * 0.05, W * 0.36, walkIn), W * 0.9, off);
  const ky = lerp(ground, H * 0.66, off);
  kid(x, kx, ky, H * lerp(0.44, 0.32, off), 'rgb(120,170,240)', paint);
  // paint flecks: separate dots flicked off the brush
  for (let i = 0; i < 44; i++) {
    const st = 1.0 + rnd(i, 1) * 1.3;
    const u = (tt - st) / 0.6;
    if (u < 0 || u > 1) continue;
    const fx = W * 0.42 + (rnd(i, 2) - 0.3) * W * 0.2 * u;
    disc(x, fx, ground - H * 0.12 - Math.sin(u * Math.PI) * H * (0.08 + rnd(i, 3) * 0.08), dot(S), 'rgba(240,90,80,' + (1 - u * 0.5).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
