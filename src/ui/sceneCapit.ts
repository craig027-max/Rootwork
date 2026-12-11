/* Capit (head) — a ~7s story scene: a gold glint wanders in the dark, then a crown drops and
   lands on a round figure's head with a burst of separate gold sparkles; then three pictograms
   (capital, capitol, recapitulate) snap together. No words unless opts.reveal; reduced motion is
   one calm frame. */

import { TAU, disc, glow, rr, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function crown(x: CanvasRenderingContext2D, px: number, py: number, s: number): void {
  x.fillStyle = 'rgb(255,200,60)';
  x.beginPath();
  x.moveTo(px - s * 0.5, py + s * 0.25);
  x.lineTo(px - s * 0.5, py - s * 0.2);
  x.lineTo(px - s * 0.25, py + s * 0.02);
  x.lineTo(px, py - s * 0.32);
  x.lineTo(px + s * 0.25, py + s * 0.02);
  x.lineTo(px + s * 0.5, py - s * 0.2);
  x.lineTo(px + s * 0.5, py + s * 0.25);
  x.closePath();
  x.fill();
  disc(x, px, py + s * 0.08, s * 0.07, 'rgb(230,70,90)');
}

function figure(x: CanvasRenderingContext2D, px: number, py: number, s: number, c: string): void {
  disc(x, px, py - s * 0.55, s * 0.28, 'rgb(' + c + ')');
  x.fillStyle = 'rgb(' + c + ')';
  rr(x, px - s * 0.3, py - s * 0.22, s * 0.6, s * 0.6, s * 0.2);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    figure(x, 0, R * 0.55, R * 0.9, '250,200,170');
    crown(x, 0, -R * 0.35, R * 0.6);
  } else if (kind === 1) {
    // a domed building
    x.fillStyle = 'rgb(235,235,245)';
    x.beginPath();
    x.arc(0, -R * 0.05, R * 0.32, Math.PI, 0);
    x.fill();
    x.fillRect(-R * 0.55, -R * 0.05, R * 1.1, R * 0.12);
    for (let k = 0; k < 4; k++) x.fillRect(-R * 0.48 + k * R * 0.3, R * 0.1, R * 0.1, R * 0.32);
    x.fillRect(-R * 0.6, R * 0.42, R * 1.2, R * 0.1);
    disc(x, 0, -R * 0.42, R * 0.06, 'rgb(255,200,60)');
  } else {
    // a list with a star at the top: the main points again
    x.fillStyle = 'rgb(255,200,60)';
    for (let k = 0; k < 3; k++) {
      disc(x, -R * 0.35, -R * 0.3 + k * R * 0.3, R * 0.08, 'rgb(255,200,60)');
      rr(x, -R * 0.2, -R * 0.35 + k * R * 0.3, R * 0.6, R * 0.1, R * 0.05);
      x.fill();
    }
    x.strokeStyle = 'rgb(255,200,60)';
    x.lineWidth = R * 0.08;
    x.beginPath();
    x.arc(0, 0, R * 0.68, -2.2, 1.2);
    x.stroke();
  }
}

const LABELS = ['Capital', 'Capitol', 'Recapitulate'];
const FIGS: [number, string][] = [[0.22, '120,180,240'], [0.5, '250,200,170'], [0.78, '140,210,150']];

export const capit: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,12,24)';
  x.fillRect(0, 0, W, H);
  const fs = H * 0.5;
  const fy = H * 0.98;
  FIGS.forEach(([fx, c]) => figure(x, W * fx, fy, fs, c));
  // the glint wanders, then becomes a crown that drops onto the middle head
  const hx = W * 0.5;
  const hy = fy - fs * 0.55 - fs * 0.38;
  if (tt < 1.0) {
    const gx = lerp(W * 0.15, hx, smooth(tt / 1.0));
    glow(x, gx, H * 0.3, 10 * S, '255,210,90', 0.7);
    disc(x, gx, H * 0.3, dot(S), 'rgb(255,230,150)');
  } else {
    const d = easeBack((tt - 1.0) / 0.7);
    crown(x, hx, lerp(H * 0.25, hy, Math.min(1, d)), fs * 0.6);
  }
  // sparkle burst when it lands: separate gold specks
  const u = (tt - 1.7) / 1.4;
  if (u > 0 && u < 1) {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU + rnd(i, 1) * 0.3;
      const r = fs * (0.3 + u * (0.5 + rnd(i, 2) * 0.4));
      disc(x, hx + Math.cos(a) * r, hy + Math.sin(a) * r * 0.8, dot(S), 'rgba(255,215,90,' + (1 - u).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
