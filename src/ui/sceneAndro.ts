/* Andro (man · human) — a ~7s story scene: a still wooden toy figure stands in a dark workshop under one glint; a spark runs through it, its joints click, it lifts its head, takes a few wobbly human steps and waves like a person, separate spark dots fizzing; then three pictograms (Android, Androcracy, Androgynous) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(140,210,130)';
    x.fillRect(-R * 0.22, -R * 0.18, R * 0.44, R * 0.34);
    disc(x, -R * 0.09, -R * 0.02, R * 0.05, 'rgb(30,40,30)');
    disc(x, R * 0.09, -R * 0.02, R * 0.05, 'rgb(30,40,30)');
    line(x, [-R * 0.12, -R * 0.18, -R * 0.2, -R * 0.34], 'rgb(140,210,130)', Math.max(1.5, R * 0.05));
    line(x, [R * 0.12, -R * 0.18, R * 0.2, -R * 0.34], 'rgb(140,210,130)', Math.max(1.5, R * 0.05));
  } else if (kind === 1) {
    disc(x, 0, -R * 0.04, R * 0.12, 'rgb(240,200,160)');
    x.fillStyle = 'rgb(90,140,220)';
    x.fillRect(-R * 0.14, R * 0.1, R * 0.28, R * 0.24);
    x.fillStyle = 'rgb(250,200,50)';
    x.beginPath();
    x.moveTo(-R * 0.14, -R * 0.16);
    x.lineTo(-R * 0.14, -R * 0.34);
    x.lineTo(-R * 0.05, -R * 0.24);
    x.lineTo(0, -R * 0.36);
    x.lineTo(R * 0.05, -R * 0.24);
    x.lineTo(R * 0.14, -R * 0.34);
    x.lineTo(R * 0.14, -R * 0.16);
    x.closePath();
    x.fill();
  } else {
    x.fillStyle = 'rgb(110,170,240)';
    x.beginPath();
    x.arc(0, 0, R * 0.3, Math.PI / 2, Math.PI * 1.5);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(240,140,180)';
    x.beginPath();
    x.arc(0, 0, R * 0.3, -Math.PI / 2, Math.PI / 2);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Android', 'Androcracy', 'Androgynous'];

export const andro: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(28,24,34)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(100,75,55)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  const alive = smooth((tt - 1.0) / 0.4);
  const walk = smooth((tt - 1.8) / 1.4);
  const fx = lerp(W * 0.3, W * 0.62, walk);
  const step = walk > 0 && walk < 1 ? Math.sin(tt * 10) : 0;
  const bob = Math.abs(step) * H * 0.015;
  const wood = 'rgb(210,160,100)';
  const top = H * 0.5 - bob;
  // body
  x.fillStyle = wood;
  x.fillRect(fx - W * 0.025, top + H * 0.06, W * 0.05, H * 0.16);
  disc(x, fx, top + H * (0.02 - 0.03 * alive), H * 0.05, wood);
  // legs and arms
  line(x, [fx - W * 0.012, top + H * 0.22, fx - W * 0.012 - step * W * 0.02, H * 0.86], wood, Math.max(2, H * 0.025));
  line(x, [fx + W * 0.012, top + H * 0.22, fx + W * 0.012 + step * W * 0.02, H * 0.86], wood, Math.max(2, H * 0.025));
  const wave = tt > 3.2 ? Math.sin(tt * 9) * 0.4 : 0;
  const armUp = smooth((tt - 3.1) / 0.3);
  line(x, [fx + W * 0.025, top + H * 0.08, fx + W * (0.05 + 0.02 * wave), top + H * lerp(0.2, -0.04, armUp)], wood, Math.max(2, H * 0.022));
  line(x, [fx - W * 0.025, top + H * 0.08, fx - W * 0.045, top + H * 0.2], wood, Math.max(2, H * 0.022));
  for (const jy of [0.08, 0.22]) disc(x, fx, top + H * jy, H * 0.012, 'rgb(150,110,70)');
  if (alive > 0.5) {
    disc(x, fx - H * 0.018, top + H * (0.01 - 0.03 * alive), H * 0.008, 'rgb(40,30,30)');
    disc(x, fx + H * 0.018, top + H * (0.01 - 0.03 * alive), H * 0.008, 'rgb(40,30,30)');
  }
  if (tt < 1.0) disc(x, fx, top - H * 0.08, H * 0.014, 'rgba(255,240,180,' + (0.5 + 0.5 * Math.sin(tt * 9)).toFixed(3) + ')');
  // separate spark dots fizz
  if (tt > 0.9 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 0.9) * 1.2 + rnd(i, 1)) % 1;
      const a = rnd(i, 2) * TAU;
      disc(x, fx + Math.cos(a) * W * 0.1 * k, top + H * 0.14 + Math.sin(a) * H * 0.22 * k, dot(S), 'rgba(140,220,255,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
