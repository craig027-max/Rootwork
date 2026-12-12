/* Ut (use) — a ~7s story scene: a black bird hops around a fallen log, pecking at a hole it can't reach into; it picks up a twig, pokes it into the hole, wiggles it and fishes out a juicy grub, then gobbles it with a happy flap as separate wood-chip dots fly; then three pictograms (Reuse, Utility, Usurp) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.lineJoin = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(140,220,160)';
    x.lineWidth = Math.max(2, R * 0.08);
    x.beginPath();
    x.arc(0, 0, R * 0.24, 0.3, Math.PI * 1.7);
    x.stroke();
    line(x, [R * 0.14, -R * 0.26, R * 0.22, -R * 0.12, R * 0.06, -R * 0.1], 'rgb(140,220,160)', Math.max(2, R * 0.08));
  } else if (kind === 1) {
    line(x, [-R * 0.24, R * 0.24, R * 0.1, -R * 0.1], 'rgb(200,160,110)', Math.max(2, R * 0.1));
    x.strokeStyle = 'rgb(180,185,200)';
    x.lineWidth = Math.max(2, R * 0.1);
    x.beginPath();
    x.arc(R * 0.16, -R * 0.16, R * 0.12, Math.PI * 0.75, Math.PI * 2.25);
    x.stroke();
  } else {
    x.fillStyle = 'rgb(140,140,160)';
    x.fillRect(-R * 0.3, R * 0.06, R * 0.6, R * 0.16);
    disc(x, R * 0.0, -R * 0.08, R * 0.1, 'rgb(240,120,110)');
    line(x, [-R * 0.28, -R * 0.26, -R * 0.08, -R * 0.1], 'rgb(250,200,90)', Math.max(1.5, R * 0.06));
  }
}

const LABELS = ['Reuse', 'Utility', 'Usurp'];

export const ut: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(70, 90, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(90, 110, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(120, 130, smooth((tt - 3) / 1.2))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(60,90,50)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  // log with a hole
  ell(x, W * 0.62, H * 0.78, W * 0.2, H * 0.1, 'rgb(130,90,60)');
  ell(x, W * 0.82, H * 0.78, W * 0.03, H * 0.1, 'rgb(170,130,90)');
  const holeX = W * 0.55;
  const holeY = H * 0.74;
  ell(x, holeX, holeY, W * 0.022, H * 0.035, 'rgb(40,25,20)');
  // bird
  const hopIn = smooth((tt - 0.2) / 0.8);
  const bx = lerp(W * 0.2, holeX - W * 0.09, hopIn);
  const by = H * 0.62 - (hopIn < 1 ? Math.abs(Math.sin(tt * 9)) * H * 0.05 : 0);
  const pick = tt > 1.0 && tt < 1.4;
  const poke = tt > 1.6 && tt < 2.8;
  const peck = tt < 1.0 ? Math.abs(Math.sin(tt * 12)) : 0;
  const gulp = smooth((tt - 2.8) / 0.4);
  const flap = tt > 3.2 && tt < 3.9 ? Math.sin(tt * 20) * H * 0.05 : 0;
  ell(x, bx, by, W * 0.04, H * 0.07, 'rgb(30,30,40)');
  line(x, [bx - W * 0.04, by, bx - W * 0.07, by + H * 0.04], 'rgb(30,30,40)', Math.max(3, H * 0.035));
  line(x, [bx - W * 0.01, by - H * 0.02, bx - W * 0.035, by - H * 0.02 - flap], 'rgb(50,50,65)', Math.max(3, H * 0.04));
  for (const lx of [-0.01, 0.01]) line(x, [bx + W * lx, by + H * 0.06, bx + W * lx, H * 0.7], 'rgb(60,60,70)', Math.max(1, H * 0.012));
  const hx = bx + W * 0.035;
  const hy = by - H * 0.06 + peck * H * 0.03;
  disc(x, hx, hy, H * 0.04, 'rgb(30,30,40)');
  disc(x, hx + W * 0.008, hy - H * 0.01, Math.max(1, H * 0.01), 'rgb(240,240,250)');
  const beakX = hx + W * 0.03;
  const beakY = hy + H * 0.005;
  line(x, [hx + W * 0.012, hy, beakX, beakY], 'rgb(120,110,100)', Math.max(2, H * 0.02));
  // twig: on ground → in beak → poking in the hole
  if (!pick && tt < 1.0) line(x, [W * 0.36, H * 0.86, W * 0.44, H * 0.84], 'rgb(150,110,70)', Math.max(2, H * 0.018));
  if (tt >= 1.0 && tt < 2.9) {
    const wig = poke ? Math.sin(tt * 18) * H * 0.012 : 0;
    const endX = poke ? holeX + W * 0.005 : beakX + W * 0.07;
    const endY = poke ? holeY + wig : beakY + H * 0.03;
    line(x, [beakX, beakY, endX, endY], 'rgb(150,110,70)', Math.max(2, H * 0.018));
  }
  // grub pulled out and gobbled
  const out = smooth((tt - 2.4) / 0.4);
  if (out > 0 && gulp < 1) {
    const gx = lerp(holeX, beakX, out);
    const gy = lerp(holeY, beakY + H * 0.02, out);
    for (let i = 0; i < 4; i++) disc(x, gx + i * W * 0.008 * (1 - gulp), gy + Math.sin(tt * 10 + i) * H * 0.006, H * 0.016 * (1 - gulp), 'rgb(250,230,170)');
  }
  // wood-chip dots flying from the hole
  if (tt > 0.4 && tt < 4.4) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 0.4) * 1.3 + rnd(i, 1)) % 1;
      const a = -Math.PI * (0.2 + 0.6 * rnd(i, 2));
      disc(x, holeX + Math.cos(a) * W * 0.12 * k, holeY + Math.sin(a) * H * 0.28 * k + k * k * H * 0.25, dot(S), 'rgba(200,160,110,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
