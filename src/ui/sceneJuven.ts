/* Juven (young) — a ~7s story scene: a speckled egg rocks in the dark, cracks, and a fluffy chick
   pops out among separate shell bits, then a tiny sprout uncurls beside it; then three
   pictograms (juvenile, rejuvenate, juvenility) snap together. No words unless opts.reveal;
   reduced motion is one calm frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { easeBack, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function chick(x: CanvasRenderingContext2D, px: number, py: number, s: number): void {
  disc(x, px, py, s * 0.36, 'rgb(255,220,80)');
  disc(x, px + s * 0.12, py - s * 0.4, s * 0.24, 'rgb(255,220,80)');
  disc(x, px + s * 0.2, py - s * 0.44, s * 0.05, 'rgb(30,30,40)');
  x.fillStyle = 'rgb(250,140,40)';
  x.beginPath();
  x.moveTo(px + s * 0.33, py - s * 0.4);
  x.lineTo(px + s * 0.5, py - s * 0.34);
  x.lineTo(px + s * 0.33, py - s * 0.28);
  x.fill();
}

function sprout(x: CanvasRenderingContext2D, px: number, py: number, s: number, g: number): void {
  x.strokeStyle = 'rgb(120,200,110)';
  x.lineWidth = Math.max(2, s * 0.08);
  x.beginPath();
  x.moveTo(px, py);
  x.lineTo(px, py - s * 0.6 * g);
  x.stroke();
  x.fillStyle = 'rgb(140,220,120)';
  for (const sx of [-1, 1]) {
    x.beginPath();
    x.ellipse(px + sx * s * 0.18 * g, py - s * 0.6 * g, s * 0.2 * g + 0.1, s * 0.09 * g + 0.1, sx * -0.5, 0, TAU);
    x.fill();
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) chick(x, -R * 0.1, R * 0.3, R * 1.1);
  else if (kind === 1) {
    disc(x, 0, -R * 0.1, R * 0.32, 'rgb(250,130,170)');
    disc(x, 0, -R * 0.1, R * 0.12, 'rgb(255,220,90)');
    x.strokeStyle = 'rgb(120,200,110)';
    x.lineWidth = R * 0.08;
    x.beginPath();
    x.moveTo(0, R * 0.2);
    x.lineTo(0, R * 0.6);
    x.stroke();
    disc(x, R * 0.45, -R * 0.45, R * 0.07, 'rgb(255,255,255)');
    disc(x, -R * 0.45, -R * 0.3, R * 0.05, 'rgb(255,255,255)');
  } else sprout(x, 0, R * 0.55, R * 1.4, 1);
}

const LABELS = ['Juvenile', 'Rejuvenate', 'Juvenility'];

export const juven: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,18,12)';
  x.fillRect(0, 0, W, H);
  const ex = W * 0.45;
  const ey = H * 0.68;
  const s = H * 0.55;
  x.fillStyle = 'rgb(40,50,30)';
  x.fillRect(0, H * 0.9, W, H * 0.1);
  const hatch = tt > 1.8;
  if (!hatch) {
    const rock = tt > 0.6 ? Math.sin(tt * 16) * 0.15 * Math.min(1, tt - 0.6) : 0;
    if (tt < 0.8) glow(x, ex, ey, s * 0.6, '250,240,210', 0.4);
    x.save();
    x.translate(ex, ey + s * 0.38);
    x.rotate(rock);
    x.fillStyle = 'rgb(245,235,210)';
    x.beginPath();
    x.ellipse(0, -s * 0.38, s * 0.3, s * 0.4, 0, 0, TAU);
    x.fill();
    for (let k = 0; k < 5; k++) disc(x, (rnd(k, 7) - 0.5) * s * 0.35, -s * (0.2 + rnd(k, 8) * 0.4), s * 0.03, 'rgb(190,170,140)');
    if (tt > 1.3) {
      x.strokeStyle = 'rgb(120,100,80)';
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(-s * 0.3, -s * 0.45);
      for (let k = 1; k <= 6; k++) x.lineTo(-s * 0.3 + k * s * 0.1, -s * (k % 2 ? 0.52 : 0.42));
      x.stroke();
    }
    x.restore();
  } else {
    x.fillStyle = 'rgb(245,235,210)';
    x.beginPath();
    x.arc(ex, ey + s * 0.2, s * 0.3, 0, Math.PI);
    x.fill();
    chick(x, ex, ey - s * 0.05 * easeBack((tt - 1.8) / 0.4), s * Math.min(1, easeBack((tt - 1.8) / 0.4)));
    const u = (tt - 1.8) / 1.1;
    if (u < 1) {
      for (let i = 0; i < 12; i++) {
        const a = -Math.PI * (0.1 + rnd(i, 1) * 0.8);
        const r = s * (0.2 + u * (0.5 + rnd(i, 2) * 0.3));
        disc(x, ex + Math.cos(a) * r, ey + Math.sin(a) * r + u * u * s * 0.6, dot(S), 'rgba(245,235,210,' + (1 - u).toFixed(3) + ')');
      }
    }
  }
  const sg = smooth((tt - 2.8) / 0.9);
  if (sg > 0.01) sprout(x, W * 0.72, H * 0.9, H * 0.6, sg);

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
