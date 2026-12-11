/* Mut (shift) — a ~7s story scene: a still cocoon hangs from a twig in the dark; it wiggles, splits, and a butterfly unfolds and flutters off, trailing separate sparkles; then three pictograms (Mutate, Commute, Mutual) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function wing(x: CanvasRenderingContext2D, px: number, py: number, s: number, open: number, col: string): void {
  for (const side of [-1, 1]) {
    x.fillStyle = col;
    x.beginPath();
    x.ellipse(px + side * s * 0.35 * open, py - s * 0.15, s * 0.38 * open + 1, s * 0.3, side * 0.4, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = 'rgb(250,200,90)';
    x.beginPath();
    x.ellipse(px + side * s * 0.25 * open, py + s * 0.2, s * 0.24 * open + 1, s * 0.2, -side * 0.4, 0, Math.PI * 2);
    x.fill();
  }
  x.fillStyle = 'rgb(50,40,60)';
  x.fillRect(px - s * 0.05, py - s * 0.35, s * 0.1, s * 0.7);
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.lineWidth = Math.max(1.6, R * 0.1);
    for (const [ph, col] of [[0, 'rgb(130,220,160)'], [Math.PI, 'rgb(200,150,250)']] as const) {
      x.strokeStyle = col;
      x.beginPath();
      for (let i = 0; i <= 20; i++) {
        const yy = -R * 0.55 + i * R * 0.055;
        const xx = Math.sin(i * 0.5 + ph) * R * 0.3;
        if (i === 0) x.moveTo(xx, yy);
        else x.lineTo(xx, yy);
      }
      x.stroke();
    }
  } else if (kind === 1) {
    x.fillStyle = 'rgb(120,180,240)';
    x.fillRect(-R * 0.45, -R * 0.45, R * 0.9, R * 0.75);
    x.fillStyle = 'rgb(220,240,255)';
    x.fillRect(-R * 0.35, -R * 0.35, R * 0.7, R * 0.3);
    disc(x, -R * 0.25, R * 0.42, R * 0.1, 'rgb(220,220,230)');
    disc(x, R * 0.25, R * 0.42, R * 0.1, 'rgb(220,220,230)');
  } else {
    x.strokeStyle = 'rgb(250,190,110)';
    x.lineWidth = Math.max(1.8, R * 0.11);
    x.beginPath();
    x.moveTo(-R * 0.5, -R * 0.2);
    x.lineTo(R * 0.5, -R * 0.2);
    x.lineTo(R * 0.3, -R * 0.4);
    x.moveTo(R * 0.5, R * 0.2);
    x.lineTo(-R * 0.5, R * 0.2);
    x.lineTo(-R * 0.3, R * 0.4);
    x.stroke();
  }
}

const LABELS = ['Mutate', 'Commute', 'Mutual'];

export const mut: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,10,28)';
  x.fillRect(0, 0, W, H);

  const twigY = H * 0.42;
  x.strokeStyle = 'rgb(120,85,60)';
  x.lineWidth = Math.max(3, H * 0.04);
  x.beginPath();
  x.moveTo(0, twigY);
  x.lineTo(W * 0.3, twigY + H * 0.03);
  x.stroke();
  x.fillStyle = 'rgb(90,170,90)';
  x.beginPath();
  x.ellipse(W * 0.14, twigY - H * 0.06, W * 0.04, H * 0.05, -0.5, 0, Math.PI * 2);
  x.fill();
  const hx = W * 0.24;
  const wig = tt > 0.8 && tt < 1.8 && !still ? Math.sin(tt * 30) * 0.15 : 0;
  const split = smooth((tt - 1.8) / 0.4);
  // the cocoon shell, splitting and fading
  x.save();
  x.translate(hx, twigY + H * 0.03);
  x.rotate(wig);
  x.fillStyle = 'rgba(170,140,90,' + (1 - split * 0.7).toFixed(3) + ')';
  x.beginPath();
  x.ellipse(-split * W * 0.015, H * 0.24, W * 0.03, H * 0.22, 0, 0, Math.PI * 2);
  x.fill();
  x.restore();
  // the butterfly opens, then flutters off to the right
  const open = easeBack((tt - 2.0) / 0.7);
  const fly = smooth((tt - 2.9) / 1.5);
  if (open > 0.01) {
    const bx = lerp(hx, W * 0.78, fly);
    const by = lerp(twigY + H * 0.27, H * 0.68, fly) - Math.sin(fly * Math.PI) * H * 0.12;
    const flap = still ? 1 : 0.55 + 0.45 * Math.abs(Math.cos(tt * (fly > 0 && fly < 1 ? 14 : 4)));
    wing(x, bx, by, H * 0.3, Math.min(1.1, open) * flap, 'rgb(200,120,250)');
  }
  // sparkles as it changes: separate dots
  for (let i = 0; i < 36; i++) {
    const st = 1.9 + rnd(i, 1) * 2.4;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const f = smooth((st - 2.9) / 1.5);
    const ox = lerp(hx, W * 0.78, f) + (rnd(i, 2) - 0.5) * W * 0.14;
    const oy = lerp(twigY + H * 0.27, H * 0.68, f) + (rnd(i, 3) - 0.5) * H * 0.4 + u * H * 0.05;
    disc(x, ox, oy, dot(S), 'rgba(' + (i % 2 ? '250,220,120' : '220,170,250') + ',' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
