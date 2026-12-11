/* Semi (half) — a ~7s story scene: a full round moon glows in the dark, a shadow slides
   across and stops exactly halfway; below, a round cookie snaps into two halves that tip
   apart while separate crumbs tumble down, then three pictograms (semicircle, semifinal,
   semicolon) snap together. No words unless opts.reveal; reduced motion is one frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { easeOut, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    // semicircle
    x.fillStyle = 'rgb(190,240,120)';
    x.beginPath();
    x.arc(0, R * 0.2, R * 0.6, Math.PI, 0);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    // semifinal: a bracket of four into two
    x.strokeStyle = 'rgb(230,236,250)';
    x.lineWidth = R * 0.09;
    x.lineCap = 'round';
    x.beginPath();
    for (const y of [-0.45, -0.15, 0.15, 0.45]) {
      x.moveTo(-R * 0.6, y * R);
      x.lineTo(-R * 0.25, y * R);
    }
    x.moveTo(-R * 0.25, -R * 0.45);
    x.lineTo(-R * 0.25, -R * 0.15);
    x.moveTo(-R * 0.25, R * 0.15);
    x.lineTo(-R * 0.25, R * 0.45);
    x.moveTo(-R * 0.25, -R * 0.3);
    x.lineTo(R * 0.15, -R * 0.3);
    x.moveTo(-R * 0.25, R * 0.3);
    x.lineTo(R * 0.15, R * 0.3);
    x.stroke();
    disc(x, R * 0.42, 0, R * 0.16, 'rgb(255,214,90)');
  } else {
    // semicolon: a dot over a comma (punctuation, not a letter)
    disc(x, 0, -R * 0.3, R * 0.16, 'rgb(190,240,120)');
    disc(x, 0, R * 0.2, R * 0.16, 'rgb(190,240,120)');
    x.fillStyle = 'rgb(190,240,120)';
    x.beginPath();
    x.moveTo(R * 0.12, R * 0.25);
    x.quadraticCurveTo(R * 0.08, R * 0.5, -R * 0.15, R * 0.6);
    x.lineTo(-R * 0.05, R * 0.3);
    x.fill();
  }
}

const LABELS = ['Semicircle', 'Semifinal', 'Semicolon'];

export const semi: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '132,204,22';
  const bg = 'rgb(10,14,10)';
  x.fillStyle = bg;
  x.fillRect(0, 0, W, H);

  /* the moon: full, then a shadow slides to exactly half */
  const mx = W * 0.22;
  const my = H * 0.5;
  const mr = Math.min(H * 0.3, W * 0.13);
  glow(x, mx, my, mr * 1.7, '255,245,200', 0.35);
  disc(x, mx, my, mr, 'rgb(250,240,200)');
  const sh = easeOut((tt - 0.6) / 1.2);
  if (sh > 0.001) {
    x.save();
    x.beginPath();
    x.arc(mx, my, mr + 1, 0, TAU);
    x.clip();
    x.fillStyle = bg;
    x.fillRect(mx - mr - 2 + (mr + 2) * (2 - sh), my - mr - 2, mr * 2 + 4, mr * 2 + 4);
    x.restore();
  }

  /* the cookie: whole, then it snaps into two halves that tip apart */
  const cx = W * 0.62;
  const cy = H * 0.6;
  const cr = Math.min(H * 0.28, W * 0.12);
  const snap = smooth((tt - 2.2) / 0.35);
  const tip = easeOut((tt - 2.3) / 0.7);
  const kc = smooth((tt - 1.2) / 0.5);
  for (const side of [-1, 1]) {
    x.save();
    x.translate(cx + side * tip * cr * 0.5, cy + tip * cr * 0.15);
    x.rotate(side * tip * 0.25);
    x.globalAlpha = kc;
    x.fillStyle = 'rgb(205,150,80)';
    x.beginPath();
    x.arc(0, 0, cr, side < 0 ? Math.PI / 2 : -Math.PI / 2, side < 0 ? Math.PI * 1.5 : Math.PI / 2);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(90,50,30)';
    for (let k = 0; k < 3; k++) {
      x.beginPath();
      x.arc(side * cr * (0.25 + 0.2 * k), (k - 1) * cr * 0.4, cr * 0.09, 0, TAU);
      x.fill();
    }
    x.restore();
  }
  x.globalAlpha = 1;
  // crumbs tumble from the break
  if (snap > 0) {
    for (let i = 0; i < 14; i++) {
      const u = tt - 2.25 - rnd(i, 1) * 0.3;
      if (u < 0) continue;
      const px = cx + (rnd(i, 2) - 0.5) * cr * 0.5 + (rnd(i, 3) - 0.5) * u * W * 0.08;
      const py = Math.min(H * 0.94, cy - cr * 0.6 + rnd(i, 4) * cr * 1.2 + u * u * H * 1.4);
      disc(x, px, py, 1.8 * S, 'rgb(225,175,100)');
    }
  }
  void col;

  payoff(x, tt, { cx: W * 0.55, cy: H * 0.2, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.2, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
