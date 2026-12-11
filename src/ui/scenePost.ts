/* Post (after) — a ~7s story scene: a storm lashes the dark with separate raindrops and a
   lightning flash; then it passes, the sky clears to dawn, puddles shine and flowers pop up
   in the wet ground — what comes after — then three pictograms (postpone, postscript,
   postwar) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { TAU, cloud, disc, glow, rr, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    // postpone: a calendar page with an arrow pushing forward
    x.fillStyle = 'rgb(240,240,250)';
    rr(x, -R * 0.55, -R * 0.45, R * 0.75, R * 0.9, R * 0.08);
    x.fill();
    x.fillStyle = 'rgb(255,110,90)';
    x.fillRect(-R * 0.55, -R * 0.45, R * 0.75, R * 0.2);
    x.fillStyle = 'rgb(255,214,90)';
    x.fillRect(R * 0.05, -R * 0.02, R * 0.35, R * 0.14);
    x.beginPath();
    x.moveTo(R * 0.62, R * 0.05);
    x.lineTo(R * 0.36, -R * 0.15);
    x.lineTo(R * 0.36, R * 0.25);
    x.fill();
  } else if (kind === 1) {
    // postscript: a letter with a small extra note tucked under it
    x.fillStyle = 'rgb(240,240,250)';
    x.fillRect(-R * 0.45, -R * 0.55, R * 0.9, R * 0.75);
    x.fillStyle = 'rgb(150,160,190)';
    for (let k = 0; k < 3; k++) x.fillRect(-R * 0.35, -R * 0.42 + k * R * 0.17, R * 0.7, R * 0.06);
    x.fillStyle = 'rgb(255,214,90)';
    x.fillRect(-R * 0.25, R * 0.28, R * 0.6, R * 0.28);
  } else {
    // postwar: a dove with a sprig
    x.fillStyle = 'rgb(245,245,255)';
    x.beginPath();
    x.ellipse(0, 0, R * 0.38, R * 0.2, -0.2, 0, TAU);
    x.fill();
    disc(x, R * 0.35, -R * 0.15, R * 0.13, 'rgb(245,245,255)');
    x.beginPath();
    x.moveTo(-R * 0.1, -R * 0.05);
    x.lineTo(-R * 0.45, -R * 0.5);
    x.lineTo(R * 0.15, -R * 0.12);
    x.fill();
    x.fillStyle = 'rgb(110,200,110)';
    x.beginPath();
    x.ellipse(R * 0.58, -R * 0.1, R * 0.1, R * 0.05, 0.4, 0, TAU);
    x.fill();
  }
}

const LABELS = ['Postpone', 'Postscript', 'Postwar'];

export const post: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '255,140,80';
  const clear = smooth((tt - 2.0) / 1.0);
  x.fillStyle = 'rgb(' + Math.round(lerp(14, 60, clear)) + ',' + Math.round(lerp(16, 50, clear)) + ',' + Math.round(lerp(28, 80, clear)) + ')';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.86;
  // dawn glow after the storm
  if (clear > 0.01) glow(x, W * 0.8, gY, H * 0.9, col, 0.5 * clear);
  // storm clouds drift off to the left
  for (let k = 0; k < 4; k++) cloud(x, W * (0.15 + 0.25 * k) - clear * W * 0.9, H * 0.2, H * 0.22, 'rgba(70,74,90,' + (1 - clear * 0.6).toFixed(3) + ')');
  // lightning flash
  if (tt > 0.8 && tt < 0.95) {
    x.fillStyle = 'rgba(255,255,255,0.35)';
    x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgb(255,250,200)';
    x.lineWidth = Math.max(2, 3 * S);
    x.beginPath();
    x.moveTo(W * 0.5, H * 0.25);
    x.lineTo(W * 0.46, H * 0.5);
    x.lineTo(W * 0.53, H * 0.5);
    x.lineTo(W * 0.48, gY);
    x.stroke();
  }
  // rain: separate drops, thinning as the storm passes
  for (let i = 0; i < 30; i++) {
    if (rnd(i, 9) < clear) continue;
    const u = (tt * 1.8 + rnd(i, 1)) % 1;
    const px = W * rnd(i, 2) - u * 8 * S;
    disc(x, px, H * 0.25 + u * (gY - H * 0.25), Math.min(2.6, Math.max(1.8, 1.6 * S)), 'rgba(150,190,255,0.9)');
  }
  x.fillStyle = 'rgb(40,50,40)';
  x.fillRect(0, gY, W, H - gY);
  // puddles shine
  for (let k = 0; k < 3; k++) {
    x.fillStyle = 'rgba(160,200,255,' + (0.2 + 0.5 * clear).toFixed(3) + ')';
    x.beginPath();
    x.ellipse(W * (0.2 + 0.3 * k), gY + (H - gY) * 0.5, W * 0.06, (H - gY) * 0.25, 0, 0, TAU);
    x.fill();
  }
  // flowers pop up after
  const FL = ['255,120,150', '255,214,90', '170,140,255', '255,150,80', '120,200,255'];
  for (let k = 0; k < 5; k++) {
    const p = easeBack(Math.min(1, Math.max(0, (tt - (2.8 + k * 0.2)) / 0.4)));
    if (p <= 0.01) continue;
    const fx = W * (0.1 + 0.2 * k);
    const fh = H * 0.22 * p;
    x.strokeStyle = 'rgb(110,190,100)';
    x.lineWidth = Math.max(1.5, 2 * S);
    x.beginPath();
    x.moveTo(fx, gY);
    x.lineTo(fx, gY - fh);
    x.stroke();
    for (let j = 0; j < 5; j++) {
      const a = (j / 5) * TAU;
      disc(x, fx + Math.cos(a) * 4 * S * p, gY - fh + Math.sin(a) * 4 * S * p, 3 * S * p, 'rgb(' + (FL[k] ?? col) + ')');
    }
    disc(x, fx, gY - fh, 2.2 * S * p, 'rgb(255,240,160)');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.28, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
