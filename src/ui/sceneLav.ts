/* Lav (wash) — a ~7s story scene: a masked raccoon creeps to a moonlit stream holding a muddy apple; it dunks the apple and scrubs it round and round with its little paws as separate water drops fly, then holds up the clean, shiny red apple; then three pictograms (Lavatory, Lavish, Ablution) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    ell(x, 0, R * 0.06, R * 0.3, R * 0.14, 'rgb(230,235,245)');
    line(x, [R * 0.0, -R * 0.08, R * 0.0, -R * 0.26, R * 0.16, -R * 0.26], 'rgb(170,180,200)', Math.max(2, R * 0.07));
    for (let i = 0; i < 3; i++) disc(x, R * 0.16, -R * 0.16 + i * R * 0.08, R * 0.03, 'rgb(140,200,250)');
  } else if (kind === 1) {
    for (let i = 0; i < 6; i++) disc(x, -R * 0.2 + (i % 3) * R * 0.2, R * 0.12 - Math.floor(i / 3) * R * 0.18, R * 0.1, i % 2 === 0 ? 'rgb(250,200,90)' : 'rgb(240,130,160)');
    disc(x, 0, -R * 0.26, R * 0.08, 'rgb(140,220,160)');
  } else {
    disc(x, 0, -R * 0.04, R * 0.18, 'rgb(250,210,170)');
    for (let i = 0; i < 5; i++) disc(x, -R * 0.24 + i * R * 0.12, -R * 0.3 + (i % 2) * R * 0.04, R * 0.035, 'rgb(140,200,250)');
    line(x, [-R * 0.3, R * 0.26, R * 0.3, R * 0.26], 'rgb(140,200,250)', Math.max(2, R * 0.07));
  }
}

const LABELS = ['Lavatory', 'Lavish', 'Ablution'];

export const lav: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(14, 30, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(18, 40, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(36, 66, smooth((tt - 3) / 1.2))) + ')';
  x.fillRect(0, 0, W, H);

  disc(x, W * 0.88, H * 0.48, H * 0.08, 'rgb(240,240,220)');
  x.fillStyle = 'rgb(50,80,50)';
  x.fillRect(0, H * 0.78, W, H * 0.22);
  x.fillStyle = 'rgb(50,100,150)';
  x.fillRect(W * 0.5, H * 0.82, W * 0.5, H * 0.18);
  const walk = smooth(tt / 1.0);
  const rx = lerp(W * 0.12, W * 0.42, walk);
  const ry = H * 0.8;
  const scrub = tt > 1.2 && tt < 3.2;
  const lift = smooth((tt - 3.2) / 0.5);
  const c = 'rgb(130,130,140)';
  // tail with rings
  for (let i = 0; i < 4; i++) disc(x, rx - W * 0.06 - i * W * 0.02, ry - H * 0.08 - i * H * 0.02, H * 0.035, i % 2 === 0 ? 'rgb(90,90,100)' : 'rgb(170,170,180)');
  ell(x, rx, ry - H * 0.1, W * 0.05, H * 0.09, c);
  const hx = rx + W * 0.03;
  const hy = ry - H * 0.24;
  disc(x, hx, hy, H * 0.065, c);
  for (const s of [-1, 1]) disc(x, hx + s * W * 0.018, hy - H * 0.06, H * 0.022, c);
  ell(x, hx, hy - H * 0.005, W * 0.03, H * 0.025, 'rgb(40,40,50)');
  disc(x, hx - W * 0.012, hy - H * 0.005, Math.max(1, H * 0.012), 'rgb(250,250,250)');
  disc(x, hx + W * 0.012, hy - H * 0.005, Math.max(1, H * 0.012), 'rgb(250,250,250)');
  disc(x, hx + W * 0.02, hy + H * 0.03, Math.max(1, H * 0.012), 'rgb(30,30,40)');
  // apple: muddy → clean, scrubbed in the stream, then held up
  const a = scrub ? tt * 10 : 0;
  const ax = lerp(rx + W * 0.07, W * 0.56, scrub ? 1 : 0) * (1 - lift) + (hx + W * 0.04) * lift + (scrub ? Math.cos(a) * W * 0.012 : 0);
  const ay = lerp(ry - H * 0.12, H * 0.84, scrub ? 1 : 0) * (1 - lift) + (hy + H * 0.02) * lift + (scrub ? Math.sin(a) * H * 0.02 : 0);
  const clean = smooth((tt - 1.4) / 1.6);
  line(x, [rx + W * 0.03, ry - H * 0.14, ax, ay], c, Math.max(2, H * 0.025));
  disc(x, ax, ay, H * 0.05, 'rgb(' + Math.round(lerp(110, 230, clean)) + ',' + Math.round(lerp(80, 50, clean)) + ',' + Math.round(lerp(50, 50, clean)) + ')');
  if (clean > 0.8) disc(x, ax - H * 0.015, ay - H * 0.015, H * 0.012, 'rgba(255,255,255,0.8)');
  line(x, [ax, ay - H * 0.045, ax + W * 0.005, ay - H * 0.07], 'rgb(110,80,50)', Math.max(1.5, H * 0.012));
  // flying water drops — separate dots
  if (tt > 1.2 && tt < 4.6) {
    for (let i = 0; i < 18; i++) {
      const k = ((tt - 1.2) * 1.5 + rnd(i, 1)) % 1;
      const an = -Math.PI * (0.1 + 0.8 * rnd(i, 2));
      const fade = tt > 3.2 ? 1 - smooth((tt - 3.2) / 1.0) : 1;
      disc(x, W * 0.56 + Math.cos(an) * W * 0.12 * k, H * 0.84 + Math.sin(an) * H * 0.3 * k + k * k * H * 0.2, dot(S), 'rgba(170,215,255,' + ((1 - k) * fade).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
