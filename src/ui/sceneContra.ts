/* Contra (against) — a ~7s story scene: two streams of separate dots, warm from the left and
   cool from the right, rush toward each other and bounce back where they meet; then the card
   splits into a bright half and a dark half and the dots flip colour as they cross the line,
   then three pictograms (contradict, contrary, contrast) snap together. No words unless reveal. */

import { TAU, disc, glow, line, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    // contradict: two speech bubbles facing off
    x.fillStyle = 'rgb(255,170,90)';
    x.beginPath();
    x.ellipse(-R * 0.33, -R * 0.12, R * 0.3, R * 0.22, 0, 0, TAU);
    x.fill();
    x.fillStyle = 'rgb(120,190,255)';
    x.beginPath();
    x.ellipse(R * 0.33, R * 0.18, R * 0.3, R * 0.22, 0, 0, TAU);
    x.fill();
  } else if (kind === 1) {
    // contrary: two arrows pointing opposite ways
    x.fillStyle = 'rgb(255,170,90)';
    x.beginPath();
    x.moveTo(R * 0.6, -R * 0.25);
    x.lineTo(R * 0.2, -R * 0.5);
    x.lineTo(R * 0.2, 0);
    x.fill();
    x.fillRect(-R * 0.5, -R * 0.32, R * 0.72, R * 0.14);
    x.fillStyle = 'rgb(120,190,255)';
    x.beginPath();
    x.moveTo(-R * 0.6, R * 0.25);
    x.lineTo(-R * 0.2, 0);
    x.lineTo(-R * 0.2, R * 0.5);
    x.fill();
    x.fillRect(-R * 0.22, R * 0.18, R * 0.72, R * 0.14);
  } else {
    // contrast: a disc half light, half dark
    disc(x, 0, 0, R * 0.55, 'rgb(240,240,250)');
    x.fillStyle = 'rgb(30,30,40)';
    x.beginPath();
    x.arc(0, 0, R * 0.55, -Math.PI / 2, Math.PI / 2);
    x.fill();
  }
}

const LABELS = ['Contradict', 'Contrary', 'Contrast'];
const N = 10;

export const contra: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '255,150,60';
  const split = smooth((tt - 2.6) / 0.6);
  x.fillStyle = 'rgb(14,12,20)';
  x.fillRect(0, 0, W, H);
  if (split > 0.01) {
    x.fillStyle = 'rgba(235,235,245,' + (0.9 * split).toFixed(3) + ')';
    x.fillRect(0, 0, W / 2, H);
  }
  const mid = W / 2;
  const rad = Math.min(3, Math.max(2.4, 2.1 * S));
  // Faint center line so mid-loop frames stay legible between beats.
  x.strokeStyle = `rgba(${col},0.18)`;
  x.lineWidth = 2;
  line(x, mid, H * 0.22, mid, H * 0.88);
  if (tt >= 1.4 && tt <= 3.6) {
    for (let side = 0; side < 2; side++) {
      const px = mid + (side === 0 ? -1 : 1) * W * 0.14;
      const c = side === 0 ? col : '120,190,255';
      disc(x, px, H * 0.5, rad * 1.3, 'rgb(' + c + ')');
      glow(x, px, H * 0.5, 12 * S, c, 0.22);
    }
  }
  for (let i = 0; i < N * 2; i++) {
    const left = i < N;
    const lane = H * (0.36 + 0.56 * rnd(i, 7));
    const st = 0.3 + rnd(i, 8) * 0.8;
    const u = tt - st;
    if (u < 0) continue;
    // rush in, bounce back, then drift across freely once the card splits
    const inT = 0.7;
    let px: number;
    if (u < inT) px = left ? lerp(-4, mid - 4 * S, u / inT) : lerp(W + 4, mid + 4 * S, u / inT);
    else if (tt < 2.8) px = left ? mid - 4 * S - (u - inT) * W * 0.25 : mid + 4 * S + (u - inT) * W * 0.25;
    else {
      const base = left ? mid - 4 * S - (2.8 - st - inT) * W * 0.25 : mid + 4 * S + (2.8 - st - inT) * W * 0.25;
      px = base + (left ? 1 : -1) * (tt - 2.8) * W * 0.18;
    }
    const onLight = split > 0.5 && px < mid;
    const c = onLight ? '30,30,40' : left ? col : '120,190,255';
    disc(x, px, lane, rad, 'rgb(' + c + ')');
    if (u > inT - 0.05 && u < inT + 0.12) glow(x, mid, lane, 8 * S, '255,255,255', 0.6);
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.26, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
