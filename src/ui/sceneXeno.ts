/* Xeno (stranger) — a ~7s story scene: on a sunny tropical island with palm trees a big white furry bear washes ashore on a little ice floe; it steps onto the hot sand, sweat drops fly, it fans itself while curious little crabs scuttle up and stare, then slowly wave their claws hello while separate sand sparkles glint; then three pictograms (Xenophobia, Xenophile, Xenon) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, -R * 0.12, R * 0.04, R * 0.14, 'rgb(180,200,240)');
    line(x, [R * 0.06, -R * 0.2, R * 0.3, R * 0.04], 'rgb(240,90,80)', Math.max(2, R * 0.07));
    line(x, [R * 0.06, 0, R * 0.3, -R * 0.24], 'rgb(240,90,80)', Math.max(2, R * 0.07));
  } else if (kind === 1) {
    disc(x, -R * 0.12, R * 0.04, R * 0.12, 'rgb(250,200,160)');
    disc(x, R * 0.14, R * 0.04, R * 0.12, 'rgb(180,140,240)');
    disc(x, 0, -R * 0.2, R * 0.08, 'rgb(250,120,150)');
  } else {
    disc(x, 0, 0, R * 0.3, 'rgba(190,140,255,0.4)');
    disc(x, 0, 0, R * 0.16, 'rgb(210,170,255)');
  }
}

const LABELS = ['Xenophobia', 'Xenophile', 'Xenon'];

export const xeno: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(60, 90, smooth((tt - 1) / 2))) + ',' + Math.round(lerp(140, 170, smooth((tt - 1) / 2))) + ',' + Math.round(lerp(200, 220, smooth((tt - 1) / 2))) + ')';
  x.fillRect(0, 0, W, H);

  disc(x, W * 0.88, H * 0.45, H * 0.09, 'rgb(255,220,110)');
  x.fillStyle = 'rgb(50,120,180)';
  x.fillRect(0, H * 0.74, W, H * 0.26);
  ell(x, W * 0.62, H * 0.84, W * 0.4, H * 0.12, 'rgb(240,210,150)');
  // palm tree
  const px = W * 0.85;
  line(x, [px, H * 0.82, px - W * 0.01, H * 0.6, px - W * 0.03, H * 0.48], 'rgb(140,100,60)', Math.max(3, H * 0.03));
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * (1.05 + i * 0.22) + Math.sin(tt * 1.5 + i) * 0.05;
    line(x, [px - W * 0.03, H * 0.48, px - W * 0.03 + Math.cos(a) * H * 0.16, H * 0.48 + Math.sin(a) * H * 0.1 + H * 0.06], 'rgb(60,160,80)', Math.max(3, H * 0.03));
  }
  // ice floe drifts in, bear steps off
  const arrive = smooth(tt / 1.2);
  const step = smooth((tt - 1.2) / 0.6);
  const fx = lerp(-W * 0.1, W * 0.2, arrive);
  ell(x, fx, H * 0.8, H * 0.16, H * 0.035, 'rgb(220,240,255)');
  const bx = lerp(fx, W * 0.42, step);
  const by = lerp(H * 0.68, H * 0.72, step);
  const c = 'rgb(245,245,240)';
  ell(x, bx, by, H * 0.14, H * 0.08, c);
  disc(x, bx + H * 0.13, by - H * 0.05, H * 0.06, c);
  disc(x, bx + H * 0.1, by - H * 0.1, H * 0.022, c);
  disc(x, bx + H * 0.15, by - H * 0.06, Math.max(1, H * 0.01), 'rgb(20,20,20)');
  disc(x, bx + H * 0.19, by - H * 0.04, Math.max(1, H * 0.012), 'rgb(20,20,20)');
  x.fillStyle = c;
  for (const lx of [-0.09, -0.03, 0.04, 0.09]) x.fillRect(bx + H * lx - H * 0.015, by + H * 0.04, H * 0.03, H * 0.06);
  // fanning paw
  const fan = step > 0.9 && tt < 4.2 ? Math.sin(tt * 14) * 0.5 : 0;
  line(x, [bx + H * 0.08, by - H * 0.01, bx + H * 0.12 + Math.cos(fan) * H * 0.02, by - H * 0.08 + Math.sin(fan) * H * 0.02], c, Math.max(4, H * 0.045));
  // sweat drops
  if (step > 0.5 && tt < 4.4) for (let i = 0; i < 3; i++) {
    const k = (tt * 1.4 + i / 3) % 1;
    disc(x, bx + H * (0.08 + 0.06 * i) - k * H * 0.04, by - H * 0.14 - Math.sin(Math.PI * k) * H * 0.06, Math.max(1.5, H * 0.012), 'rgba(150,210,255,' + (1 - k).toFixed(3) + ')');
  }
  // crabs scuttle up, stare, then wave
  const come = smooth((tt - 1.8) / 1.0);
  const wave = tt > 3.0 ? Math.sin(tt * 8) * H * 0.02 : 0;
  for (let i = 0; i < 2; i++) {
    const cx = lerp(W * 0.95, W * (0.62 + i * 0.1), come);
    const cy = H * 0.84;
    ell(x, cx, cy, H * 0.04, H * 0.025, 'rgb(230,90,70)');
    disc(x, cx - H * 0.04, cy - H * 0.04 - (i === 0 ? wave : -wave), H * 0.016, 'rgb(230,90,70)');
    disc(x, cx + H * 0.04, cy - H * 0.04 + (i === 0 ? wave : -wave), H * 0.016, 'rgb(230,90,70)');
    disc(x, cx - H * 0.01, cy - H * 0.03, Math.max(1, H * 0.008), 'rgb(20,20,20)');
    disc(x, cx + H * 0.01, cy - H * 0.03, Math.max(1, H * 0.008), 'rgb(20,20,20)');
  }
  // sand sparkles, separate dots
  for (let i = 0; i < 16; i++) {
    const tw = 0.5 + 0.5 * Math.sin(tt * 5 + i * 2.7);
    disc(x, W * (0.3 + 0.65 * rnd(i, 1)), H * (0.8 + 0.08 * rnd(i, 2)), dot(S), 'rgba(255,250,220,' + (tw * 0.9).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
