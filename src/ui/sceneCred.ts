/* Cred (believe) — a ~7s story scene: a kid stands with folded arms, not believing, beside a magician's top hat that glints; the hat wobbles, a fluffy rabbit pops out with a puff of separate star dots, and the kid's eyes go wide and arms fly up in amazement; then three pictograms (Credible, Credit, Incredible) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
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
    disc(x, 0, 0, R * 0.28, 'rgb(110,200,130)');
    line(x, [-R * 0.12, 0, -R * 0.02, R * 0.1, R * 0.14, -R * 0.1], 'rgb(250,250,250)', Math.max(2, R * 0.08));
  } else if (kind === 1) {
    x.fillStyle = 'rgb(110,150,230)';
    x.fillRect(-R * 0.32, -R * 0.2, R * 0.64, R * 0.4);
    x.fillStyle = 'rgb(40,40,60)';
    x.fillRect(-R * 0.32, -R * 0.1, R * 0.64, R * 0.08);
    x.fillStyle = 'rgb(250,200,80)';
    x.fillRect(-R * 0.24, R * 0.04, R * 0.12, R * 0.08);
  } else {
    disc(x, 0, 0, R * 0.28, 'rgb(250,200,80)');
    disc(x, -R * 0.1, -R * 0.06, R * 0.05, 'rgb(40,30,30)');
    disc(x, R * 0.1, -R * 0.06, R * 0.05, 'rgb(40,30,30)');
    ell(x, 0, R * 0.12, R * 0.06, R * 0.08, 'rgb(120,50,50)');
  }
}

const LABELS = ['Credible', 'Credit', 'Incredible'];

export const cred: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(30,20,44)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(120,40,60)';
  x.fillRect(0, H * 0.84, W, H * 0.16);
  // the top hat on a little table
  const hx = W * 0.62;
  x.fillStyle = 'rgb(150,100,70)';
  x.fillRect(hx - W * 0.08, H * 0.74, W * 0.16, H * 0.04);
  x.fillRect(hx - W * 0.01, H * 0.78, W * 0.02, H * 0.06);
  const wob = tt > 1.0 && tt < 1.6 ? Math.sin(tt * 30) * 0.1 : 0;
  const pop = smooth((tt - 1.6) / 0.5);
  // rabbit rises out of the hat
  const ry = lerp(H * 0.68, H * 0.5, pop);
  if (pop > 0) {
    ell(x, hx - W * 0.012, ry - H * 0.1, W * 0.01, H * 0.05, 'rgb(250,250,250)');
    ell(x, hx + W * 0.012, ry - H * 0.1, W * 0.01, H * 0.05, 'rgb(250,250,250)');
    disc(x, hx, ry, H * 0.05, 'rgb(250,250,250)');
    disc(x, hx - H * 0.018, ry - H * 0.005, H * 0.008, 'rgb(40,30,30)');
    disc(x, hx + H * 0.018, ry - H * 0.005, H * 0.008, 'rgb(40,30,30)');
    disc(x, hx, ry + H * 0.015, H * 0.008, 'rgb(250,150,170)');
  }
  x.save();
  x.translate(hx, H * 0.74);
  x.rotate(wob);
  x.fillStyle = 'rgb(30,30,40)';
  x.fillRect(-W * 0.05, -H * 0.1, W * 0.1, H * 0.1);
  x.fillRect(-W * 0.07, -H * 0.012, W * 0.14, H * 0.02);
  x.fillStyle = 'rgb(200,50,70)';
  x.fillRect(-W * 0.05, -H * 0.035, W * 0.1, H * 0.02);
  x.restore();
  // the doubtful kid, then amazed
  const kx = W * 0.3;
  const wow = smooth((tt - 2.1) / 0.3);
  x.fillStyle = 'rgb(110,200,170)';
  x.fillRect(kx - W * 0.025, H * 0.6, W * 0.05, H * 0.16);
  disc(x, kx, H * 0.54, H * 0.06, 'rgb(240,200,160)');
  disc(x, kx - H * 0.02, H * 0.53, H * (0.007 + 0.008 * wow), 'rgb(40,30,30)');
  disc(x, kx + H * 0.02, H * 0.53, H * (0.007 + 0.008 * wow), 'rgb(40,30,30)');
  if (wow > 0.5) ell(x, kx, H * 0.565, H * 0.012, H * 0.016, 'rgb(120,50,50)');
  for (const s of [-1, 1]) {
    const ex = kx + s * W * lerp(0.0, 0.06, wow);
    const ey = lerp(H * 0.66, H * 0.48, wow);
    line(x, [kx + s * W * 0.025, H * 0.63, ex, ey], 'rgb(240,200,160)', Math.max(2, H * 0.022));
  }
  line(x, [kx - W * 0.012, H * 0.76, kx - W * 0.012, H * 0.84], 'rgb(60,70,100)', Math.max(2, H * 0.025));
  line(x, [kx + W * 0.012, H * 0.76, kx + W * 0.012, H * 0.84], 'rgb(60,70,100)', Math.max(2, H * 0.025));
  if (tt < 1.0) disc(x, hx, H * 0.62, H * 0.014, 'rgba(255,240,180,' + (0.5 + 0.5 * Math.sin(tt * 9)).toFixed(3) + ')');
  // separate star dots puff out
  if (tt > 1.6 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 1.6) * 0.9 + rnd(i, 1)) % 1;
      const a = -Math.PI * (0.1 + 0.8 * rnd(i, 2));
      disc(x, hx + Math.cos(a) * W * 0.16 * k, H * 0.64 + Math.sin(a) * H * 0.24 * k, dot(S), 'rgba(255,230,140,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
