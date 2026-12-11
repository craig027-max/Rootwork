/* Sept (seven) — a ~7s story scene: separate raindrops patter down in the dark, then the
   rain thins and a rainbow paints itself in band by band, seven colours, with a sparkle at
   each end, then three pictograms (September, septet, septuple) snap together.
   No numerals or words unless opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, rr, type SceneFn } from './sceneUtil';
import { easeOut, loopVeil, payoff, rnd, smooth, star, storyScale, twinkle } from './sceneStory';

const BANDS = ['239,68,68', '249,115,22', '250,204,21', '34,197,94', '59,130,246', '79,70,229', '168,85,247'];

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    // September: a calendar page with a falling leaf
    x.fillStyle = 'rgb(240,240,250)';
    rr(x, -R * 0.5, -R * 0.45, R * 1.0, R * 0.95, R * 0.08);
    x.fill();
    x.fillStyle = 'rgb(255,110,90)';
    x.fillRect(-R * 0.5, -R * 0.45, R * 1.0, R * 0.22);
    x.fillStyle = 'rgb(230,140,40)';
    x.beginPath();
    x.ellipse(0, R * 0.15, R * 0.22, R * 0.12, -0.6, 0, TAU);
    x.fill();
  } else if (kind === 1) {
    // septet: a row of singers' heads
    for (let k = 0; k < 7; k++) disc(x, -R * 0.6 + k * R * 0.2, (k % 2 ? -R * 0.1 : R * 0.1), R * 0.1, 'rgb(' + (BANDS[k] ?? '255,255,255') + ')');
  } else {
    // septuple: a tall stack of blocks
    for (let k = 0; k < 7; k++) {
      x.fillStyle = 'rgb(' + (BANDS[k] ?? '255,255,255') + ')';
      x.fillRect(-R * 0.25, R * 0.55 - (k + 1) * R * 0.155, R * 0.5, R * 0.13);
    }
  }
}

const LABELS = ['September', 'Septet', 'Septuple'];

export const sept: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(12,12,24)';
  x.fillRect(0, 0, W, H);
  /* rain: separate drops, thinning out as the bow appears */
  const rain = 1 - smooth((tt - 2.0) / 1.2);
  for (let i = 0; i < 26; i++) {
    if (rnd(i, 9) > rain) continue;
    const u = (tt * 1.4 + rnd(i, 1)) % 1;
    const px = W * rnd(i, 2);
    disc(x, px, u * H, Math.min(2.6, Math.max(1.8, 1.6 * S)), 'rgba(150,190,255,0.85)');
  }
  /* the rainbow paints itself in, band by band */
  const cx = W * 0.5;
  const cy = H * 1.05;
  const R0 = Math.min(W * 0.42, H * 0.8);
  const bw = R0 * 0.07;
  BANDS.forEach((c, k) => {
    const p = easeOut((tt - (1.4 + k * 0.22)) / 0.5);
    if (p <= 0.01) return;
    x.strokeStyle = 'rgb(' + c + ')';
    x.lineWidth = bw;
    x.beginPath();
    x.arc(cx, cy, R0 - k * bw, Math.PI, Math.PI + Math.PI * p);
    x.stroke();
  });
  if (tt > 3.2) {
    star(x, cx - R0 + bw * 3, cy - 8 * S, 7 * S, twinkle((tt - 3.2) * 4, 6));
    star(x, cx + R0 - bw * 3, cy - 8 * S, 7 * S, twinkle((tt - 3.2) * 4 + 1.5, 6));
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.28, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
