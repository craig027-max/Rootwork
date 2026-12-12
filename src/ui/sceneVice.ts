/* Vice (in place of) — a ~7s story scene: a tired runner puffs along a track holding a glowing baton; a friend waits ready, the baton is passed with a burst of separate dots, the tired runner slows to rest and the friend dashes on in their place; then three pictograms (Vicarious, Viceroy, Vicegerent) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function runner(x: CanvasRenderingContext2D, cx: number, cy: number, s: number, c: string, pace: number, t: number): void {
  const st = Math.sin(t * (4 + 10 * pace)) * pace;
  x.fillStyle = c;
  x.fillRect(cx - s * 0.25, cy - s * 1.5, s * 0.5, s * 0.9);
  disc(x, cx + s * 0.1 * pace, cy - s * 1.8, s * 0.35, 'rgb(240,200,160)');
  line(x, [cx, cy - s * 0.6, cx - st * s * 0.5, cy], 'rgb(60,70,100)', Math.max(2, s * 0.18));
  line(x, [cx, cy - s * 0.6, cx + st * s * 0.5, cy], 'rgb(60,70,100)', Math.max(2, s * 0.18));
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(90,100,130)';
    x.fillRect(-R * 0.3, -R * 0.3, R * 0.6, R * 0.38);
    x.fillStyle = 'rgb(140,210,250)';
    x.fillRect(-R * 0.25, -R * 0.25, R * 0.5, R * 0.28);
    disc(x, 0, R * 0.22, R * 0.08, 'rgb(240,200,160)');
    x.fillStyle = 'rgb(240,120,90)';
    x.fillRect(-R * 0.08, R * 0.28, R * 0.16, R * 0.08);
  } else if (kind === 1) {
    for (const [ox, s] of [[-R * 0.14, 1], [R * 0.18, 0.6]] as const) {
      x.fillStyle = 'rgb(250,200,50)';
      x.beginPath();
      x.moveTo(ox - R * 0.16 * s, R * 0.14);
      x.lineTo(ox - R * 0.16 * s, -R * 0.12 * s);
      x.lineTo(ox, R * 0.0);
      x.lineTo(ox + R * 0.16 * s, -R * 0.12 * s);
      x.lineTo(ox + R * 0.16 * s, R * 0.14);
      x.closePath();
      x.fill();
    }
  } else {
    disc(x, -R * 0.14, -R * 0.04, R * 0.1, 'rgb(250,200,60)');
    disc(x, -R * 0.14, -R * 0.04, R * 0.04, 'rgb(40,40,55)');
    x.fillStyle = 'rgb(250,200,60)';
    x.fillRect(-R * 0.06, -R * 0.07, R * 0.36, R * 0.06);
    x.fillRect(R * 0.2, -R * 0.02, R * 0.05, R * 0.1);
    ell(x, R * 0.0, R * 0.2, R * 0.2, R * 0.08, 'rgb(240,200,160)');
  }
}

const LABELS = ['Vicarious', 'Viceroy', 'Vicegerent'];

export const vice: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(26,30,44)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(190,90,70)';
  x.fillRect(0, H * 0.8, W, H * 0.12);
  line(x, [0, H * 0.86, W, H * 0.86], 'rgba(255,255,255,0.5)', 1);
  x.fillStyle = 'rgb(70,120,70)';
  x.fillRect(0, H * 0.92, W, H * 0.08);
  const pass = 1.8;
  const ax = tt < pass ? lerp(W * 0.05, W * 0.45, tt / pass) : W * 0.45 + smooth((tt - pass) / 1.0) * W * 0.06;
  const aPace = tt < pass ? 0.5 : 1 - smooth((tt - pass) / 0.8);
  const b0 = W * 0.52;
  const bx = tt < pass ? b0 : b0 + (tt - pass) * W * 0.18;
  const bPace = tt < pass ? 0.1 : 1;
  runner(x, ax, H * 0.84, H * 0.12, 'rgb(240,120,90)', Math.max(0.05, aPace), tt);
  runner(x, Math.min(bx, W * 0.92), H * 0.84, H * 0.12, 'rgb(110,170,240)', bPace, tt);
  // the glowing baton
  const holder = tt < pass ? ax + W * 0.03 : Math.min(bx, W * 0.92) + W * 0.03;
  x.fillStyle = 'rgb(250,210,70)';
  x.fillRect(holder - W * 0.012, H * 0.72, W * 0.024, H * 0.04);
  // sweat dots on the tired runner, then a burst at the pass
  if (tt > 0.6 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 0.6) * 1.1 + rnd(i, 1)) % 1;
      const a = rnd(i, 2) * TAU;
      const ox = i % 2 ? ax : W * 0.5;
      disc(x, ox + Math.cos(a) * W * 0.08 * k, H * 0.66 + Math.sin(a) * H * 0.16 * k, dot(S), i % 2 ? 'rgba(160,215,255,' + (1 - k).toFixed(3) + ')' : 'rgba(255,230,140,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
