/* Luna (moon) — a ~7s story scene: a thin silver curve appears over dark water and grows,
   night by night, from crescent to half to full, while separate shimmer specks dance on the
   water below it, then three pictograms (lunar, lunate, lunation) snap together.
   No words unless opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale, twinkle } from './sceneStory';

/** Moon lit fraction f (0 new, 1 full), lit from the right. */
function moon(x: CanvasRenderingContext2D, px: number, py: number, r: number, f: number, bg: string): void {
  disc(x, px, py, r, 'rgb(240,236,215)');
  if (f >= 0.999) return;
  // shadow: a disc offset to the left, shrinking away as it waxes
  x.save();
  x.beginPath();
  x.arc(px, py, r + 0.5, 0, TAU);
  x.clip();
  disc(x, px - f * r * 2.05, py, r * 1.02, bg);
  x.restore();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, 0, 0, R * 0.55, 'rgb(230,230,215)');
    disc(x, -R * 0.18, -R * 0.12, R * 0.12, 'rgb(190,190,175)');
    disc(x, R * 0.2, R * 0.15, R * 0.09, 'rgb(190,190,175)');
    disc(x, R * 0.1, -R * 0.28, R * 0.06, 'rgb(190,190,175)');
  } else if (kind === 1) {
    // lunate: a crescent
    moon(x, 0, 0, R * 0.55, 0.3, 'rgb(30,32,48)');
  } else {
    // lunation: a row of phases
    for (let k = 0; k < 4; k++) moon(x, -R * 0.54 + k * R * 0.36, 0, R * 0.15, 0.25 + k * 0.25, 'rgb(30,32,48)');
  }
}

const LABELS = ['Lunar', 'Lunate', 'Lunation'];

export const luna: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '129,140,248';
  const bg = 'rgb(8,10,26)';
  x.fillStyle = bg;
  x.fillRect(0, 0, W, H);
  const wY = H * 0.72;
  for (let i = 0; i < 18; i++) disc(x, W * rnd(i, 1), wY * 0.9 * rnd(i, 2), 1.1 * S, 'rgba(230,230,255,' + (0.3 + 0.7 * twinkle(tt * 2 + i, 2)).toFixed(3) + ')');
  const f = smooth((tt - 0.4) / 3.0);
  const mx = W * 0.72;
  const my = lerp(H * 0.62, H * 0.42, smooth(tt / 1.5));
  const mr = H * 0.2;
  glow(x, mx, my, mr * 2.2, '240,236,215', 0.15 + 0.35 * f);
  moon(x, mx, my, mr, Math.max(0.12, f), bg);
  x.fillStyle = 'rgb(14,20,44)';
  x.fillRect(0, wY, W, H - wY);
  // shimmer: separate specks on the water under the moon, brighter as it fills
  for (let i = 0; i < 16; i++) {
    const v = rnd(i, 3);
    const px = mx + (rnd(i, 4) - 0.5) * W * 0.25 * (0.4 + v) + Math.sin(tt * 2 + i) * 3 * S;
    const py = wY + 4 * S + v * (H - wY - 6 * S);
    const a = (0.25 + 0.75 * f) * (0.4 + 0.6 * twinkle(tt * 3 + i * 1.7, 2));
    disc(x, px, py, Math.min(3, Math.max(2.2, 1.8 * S)), 'rgba(240,236,215,' + a.toFixed(3) + ')');
  }
  void col;

  payoff(x, tt, { cx: W * 0.36, cy: H * 0.2, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.2, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
