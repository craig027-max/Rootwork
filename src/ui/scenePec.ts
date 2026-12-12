/* Pec (money) — a ~7s story scene: an empty piggy bank sits on a dark shelf, light and wobbly; shiny coins drop from above one by one, clinking through the slot, and the piggy grows heavier, settles, glows and gives a happy wiggle as separate sparkle dots twinkle; then three pictograms (Pecuniary, Impecunious, Peculate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    for (let i = 0; i < 3; i++) ell(x, 0, R * 0.2 - i * R * 0.12, R * 0.22, R * 0.07, 'rgb(250,200,80)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(200,160,120)';
    x.beginPath();
    x.ellipse(0, R * 0.08, R * 0.26, R * 0.2, 0, 0, TAU);
    x.fill();
    x.fillStyle = 'rgb(60,40,30)';
    x.fillRect(-R * 0.14, R * 0.0, R * 0.28, R * 0.12);
    line(x, [-R * 0.06, -R * 0.24, R * 0.06, -R * 0.14], 'rgb(150,150,160)', Math.max(1.5, R * 0.05));
  } else {
    x.fillStyle = 'rgb(140,200,250)';
    x.fillRect(-R * 0.3, -R * 0.1, R * 0.36, R * 0.3);
    disc(x, R * 0.2, -R * 0.12, R * 0.09, 'rgb(250,200,80)');
    line(x, [R * 0.04, 0, R * 0.18, -R * 0.08], 'rgb(240,90,80)', Math.max(1.5, R * 0.05));
  }
}

const LABELS = ['Pecuniary', 'Impecunious', 'Peculate'];

export const pec: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(24, 46, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(20, 34, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(36, 54, smooth((tt - 3) / 1.2))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(110,75,55)';
  x.fillRect(W * 0.15, H * 0.86, W * 0.7, H * 0.05);
  const n = Math.min(5, Math.max(0, Math.floor((tt - 0.6) / 0.45)));
  const full = n / 5;
  const wob = tt < 0.6 ? Math.sin(tt * 10) * 0.12 : Math.sin(tt * 10) * 0.12 * (1 - full) * (tt < 3.4 ? 1 : 0);
  const wig = tt > 3.4 && tt < 4.0 ? Math.sin(tt * 30) * 0.08 : 0;
  const cx = W * 0.5;
  const cy = H * 0.68 + full * H * 0.02;
  const glow = smooth((tt - 3.0) / 0.6);
  if (glow > 0) disc(x, cx, cy, H * 0.2 * glow, 'rgba(255,220,130,0.2)');
  x.save();
  x.translate(cx, cy);
  x.rotate(wob + wig);
  x.scale(1.3 * Math.min(1, (H * 1.7) / W), 1.3);
  const c = 'rgb(245,160,180)';
  ell(x, 0, 0, W * 0.1, H * 0.11, c);
  for (const lx of [-0.06, 0.05]) {
    x.fillStyle = 'rgb(230,140,160)';
    x.fillRect(W * lx, H * 0.07, W * 0.02, H * 0.06);
  }
  ell(x, W * 0.095, H * 0.01, W * 0.025, H * 0.035, 'rgb(240,140,160)');
  disc(x, W * 0.09, H * 0.005, Math.max(1, H * 0.008), 'rgb(150,70,90)');
  disc(x, W * 0.1, H * 0.015, Math.max(1, H * 0.008), 'rgb(150,70,90)');
  disc(x, W * 0.06, -H * 0.04, Math.max(1, H * 0.012), 'rgb(30,20,30)');
  x.fillStyle = c;
  x.beginPath();
  x.moveTo(W * 0.04, -H * 0.08);
  x.lineTo(W * 0.06, -H * 0.14);
  x.lineTo(W * 0.075, -H * 0.07);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgb(90,40,60)';
  x.fillRect(-W * 0.02, -H * 0.115, W * 0.04, H * 0.012);
  line(x, [-W * 0.1, 0, -W * 0.12, -H * 0.02, -W * 0.11, -H * 0.04], 'rgb(230,140,160)', Math.max(1.5, H * 0.012));
  x.restore();
  // the coin currently falling
  const k = ((tt - 0.6) / 0.45) % 1;
  if (tt > 0.6 && tt < 0.6 + 0.45 * 5) {
    const coinY = lerp(H * 0.4, cy - H * 0.14, k);
    ell(x, cx, coinY, W * 0.022 * Math.abs(Math.cos(tt * 9)) + W * 0.004, H * 0.04, 'rgb(250,200,70)');
  }
  // sparkle dots, a clink burst at the slot
  for (let i = 0; i < 16; i++) {
    const a = rnd(i, 1) * TAU;
    const r = H * (0.14 + 0.12 * rnd(i, 2));
    const tw = 0.5 + 0.5 * Math.sin(tt * 6 + i * 1.9);
    disc(x, cx + Math.cos(a) * r * 1.6, cy - H * 0.04 + Math.sin(a) * r * 0.8, dot(S), 'rgba(255,230,140,' + (tw * (0.3 + 0.7 * full)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
