/* Lud (play) — a ~7s story scene: a wet, muddy riverbank glistens under the moon; a sleek otter pops up at the top, belly-flops and zooms down the slippery bank, splashes into the water with a spray of separate drops, then pops up floating on its back and juggles a pebble; then three pictograms (Prelude, Interlude, Ludicrous) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.fillStyle = 'rgb(200,60,70)';
    x.fillRect(-R * 0.34, -R * 0.3, R * 0.16, R * 0.6);
    x.fillRect(R * 0.18, -R * 0.3, R * 0.16, R * 0.6);
    x.fillStyle = 'rgb(250,220,120)';
    x.fillRect(-R * 0.18, -R * 0.3, R * 0.36, R * 0.06);
    disc(x, 0, R * 0.08, R * 0.09, 'rgb(250,240,220)');
  } else if (kind === 1) {
    for (const s of [-1, 1]) {
      x.fillStyle = 'rgb(140,200,250)';
      x.fillRect(s * R * 0.2 - R * 0.1, -R * 0.2, R * 0.2, R * 0.4);
    }
    disc(x, 0, 0, R * 0.06, 'rgb(250,200,90)');
  } else {
    disc(x, 0, 0, R * 0.28, 'rgb(250,200,90)');
    disc(x, -R * 0.12, -R * 0.06, R * 0.07, 'rgb(250,250,250)');
    disc(x, R * 0.1, -R * 0.1, R * 0.05, 'rgb(250,250,250)');
    disc(x, -R * 0.1, -R * 0.06, R * 0.03, 'rgb(30,30,40)');
    disc(x, R * 0.11, -R * 0.08, R * 0.025, 'rgb(30,30,40)');
    x.fillStyle = 'rgb(240,100,120)';
    x.beginPath();
    x.ellipse(R * 0.04, R * 0.14, R * 0.06, R * 0.1, 0.3, 0, TAU);
    x.fill();
  }
}

const LABELS = ['Prelude', 'Interlude', 'Ludicrous'];

export const lud: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(16, 30, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(20, 44, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(38, 70, smooth((tt - 3) / 1.2))) + ')';
  x.fillRect(0, 0, W, H);

  // sloped muddy bank on the left, water on the right
  x.fillStyle = 'rgb(110,80,55)';
  x.beginPath();
  x.moveTo(0, H * 0.5);
  x.lineTo(W * 0.1, H * 0.5);
  x.lineTo(W * 0.5, H * 0.86);
  x.lineTo(0, H);
  x.lineTo(0, H);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgb(50,100,150)';
  x.fillRect(W * 0.45, H * 0.84, W * 0.55, H * 0.16);
  const slide = smooth((tt - 0.8) / 1.0);
  const pre = tt < 0.8 ? smooth(tt / 0.5) : 1;
  const float = smooth((tt - 2.6) / 0.6);
  let ox = lerp(W * 0.08, W * 0.5, slide);
  let oy = lerp(H * 0.48, H * 0.84, slide) - (1 - pre) * -H * 0.06;
  let ang = slide > 0 && slide < 1 ? 0.7 : 0;
  if (tt > 1.8) {
    const k = smooth((tt - 1.8) / 0.8);
    ox = lerp(W * 0.5, W * 0.66, k);
    oy = H * 0.84 + Math.sin(k * Math.PI) * H * 0.06 - float * H * 0.02;
    ang = lerp(0.7, Math.PI, float);
  }
  const c = 'rgb(140,95,60)';
  x.save();
  x.translate(ox, oy - H * 0.04);
  x.rotate(ang);
  ell(x, 0, 0, W * 0.07, H * 0.05, c);
  line(x, [-W * 0.065, 0, -W * 0.11, H * 0.02], c, Math.max(3, H * 0.035));
  disc(x, W * 0.07, -H * 0.01, H * 0.045, c);
  disc(x, W * 0.08, -H * 0.02, Math.max(1, H * 0.01), 'rgb(20,20,30)');
  disc(x, W * 0.105, -H * 0.005, Math.max(1, H * 0.012), 'rgb(30,20,20)');
  x.restore();
  // juggled pebble when floating
  if (float > 0.5) {
    const j = Math.abs(Math.sin((tt - 3.0) * 4));
    disc(x, ox + W * 0.01, oy - H * 0.1 - j * H * 0.16, H * 0.025, 'rgb(190,190,200)');
  }
  // splash spray — separate dots; mud sparkle on the bank before
  if (tt > 1.7 && tt < 4.4) {
    for (let i = 0; i < 18; i++) {
      const k = Math.min(1, (tt - 1.7) / 1.3 + rnd(i, 1) * 0.2);
      const a = -Math.PI * (0.1 + 0.8 * rnd(i, 2));
      disc(x, W * 0.52 + Math.cos(a) * W * 0.16 * k, H * 0.84 + Math.sin(a) * H * 0.38 * k + k * k * H * 0.38, dot(S), 'rgba(180,220,255,' + (1 - k * 0.9).toFixed(3) + ')');
    }
  }
  if (tt < 2.0) {
    for (let i = 0; i < 12; i++) {
      const u = rnd(i, 3);
      disc(x, W * (0.1 + 0.38 * u), H * (0.52 + 0.33 * u) + H * 0.03, dot(S) * 0.8, 'rgba(250,240,200,' + (0.3 + 0.4 * Math.abs(Math.sin(tt * 3 + i))).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
