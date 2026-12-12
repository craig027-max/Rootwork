/* Calli (beauty) — a ~7s story scene: a plain-looking brown bird with a long trailing tail pecks about in a shady garden; it stops, shakes, and lifts its tail into a huge shimmering fan of green and blue with glowing eye-spots, turning slowly side to side in a pool of sunlight while separate sparkle dots shimmer; then three pictograms (Calligraphy, Calliope, Callisthenics) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.strokeStyle = 'rgb(200,180,250)';
    x.lineWidth = Math.max(2, R * 0.06);
    x.beginPath();
    x.moveTo(-R * 0.3, R * 0.2);
    x.bezierCurveTo(-R * 0.1, -R * 0.3, R * 0.05, R * 0.3, R * 0.3, -R * 0.2);
    x.stroke();
    x.fillStyle = 'rgb(90,90,110)';
    x.beginPath();
    x.moveTo(R * 0.3, -R * 0.2);
    x.lineTo(R * 0.22, -R * 0.32);
    x.lineTo(R * 0.36, -R * 0.3);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    for (let i = 0; i < 5; i++) {
      const h = R * (0.2 + 0.08 * (2 - Math.abs(i - 2)));
      x.fillStyle = 'rgb(240,200,110)';
      x.fillRect(-R * 0.28 + i * R * 0.12, R * 0.26 - h * 2, R * 0.08, h * 2);
    }
  } else {
    disc(x, 0, -R * 0.2, R * 0.08, 'rgb(250,200,160)');
    line(x, [0, -R * 0.1, 0, R * 0.1], 'rgb(250,200,160)', Math.max(2, R * 0.07));
    line(x, [-R * 0.22, -R * 0.24, 0, -R * 0.06, R * 0.22, -R * 0.24], 'rgb(250,200,160)', Math.max(2, R * 0.06));
    line(x, [-R * 0.18, R * 0.3, 0, R * 0.1, R * 0.18, R * 0.3], 'rgb(250,200,160)', Math.max(2, R * 0.06));
  }
}

const LABELS = ['Calligraphy', 'Calliope', 'Callisthenics'];

export const calli: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(30, 44, smooth((tt - 1.4) / 1.2))) + ',' + Math.round(lerp(44, 66, smooth((tt - 1.4) / 1.2))) + ',' + Math.round(lerp(40, 56, smooth((tt - 1.4) / 1.2))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(60,100,60)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  const fan = smooth((tt - 1.4) / 0.8);
  const sun = smooth((tt - 1.2) / 1.0);
  const cx = W * 0.5;
  const g = H * 0.86;
  if (sun > 0) ell(x, cx, g, H * 0.5 * sun, H * 0.08 * sun, 'rgba(255,240,170,0.35)');
  const turn = fan > 0.9 ? Math.sin(tt * 1.6) * 0.15 : 0;
  const peck = tt < 1.2 ? Math.abs(Math.sin(tt * 7)) * H * 0.03 : 0;
  // fan of feathers behind the body
  if (fan > 0) {
    for (let i = 0; i < 13; i++) {
      const a = Math.PI + (i / 12) * Math.PI + turn;
      const L = H * 0.35 * fan;
      const ex = cx + Math.cos(a) * L * 1.15;
      const ey = g - H * 0.12 + Math.sin(a) * L;
      line(x, [cx, g - H * 0.12, ex, ey], 'rgb(40,140,110)', Math.max(3, H * 0.03));
      disc(x, ex, ey, H * 0.045 * fan, 'rgb(40,170,140)');
      disc(x, ex, ey, H * 0.028 * fan, 'rgb(60,110,220)');
      disc(x, ex, ey, H * 0.013 * fan, 'rgb(250,210,90)');
    }
  } else line(x, [cx - H * 0.05, g - H * 0.08, cx - H * 0.3, g - H * 0.03], 'rgb(120,100,70)', Math.max(4, H * 0.04));
  // body
  const bc = fan > 0.5 ? 'rgb(40,90,190)' : 'rgb(130,110,80)';
  ell(x, cx, g - H * 0.1, H * 0.06, H * 0.08, bc);
  line(x, [cx + H * 0.02, g - H * 0.15, cx + H * 0.05, g - H * 0.3 + peck], bc, Math.max(4, H * 0.035));
  disc(x, cx + H * 0.06, g - H * 0.31 + peck, H * 0.03, bc);
  for (let i = 0; i < 3; i++) line(x, [cx + H * 0.06, g - H * 0.34 + peck, cx + H * (0.04 + 0.02 * i), g - H * 0.4 + peck], bc, Math.max(1, H * 0.01));
  disc(x, cx + H * 0.07, g - H * 0.315 + peck, Math.max(1, H * 0.009), 'rgb(250,250,250)');
  line(x, [cx - H * 0.02, g - H * 0.03, cx - H * 0.02, g], 'rgb(160,130,90)', Math.max(1.5, H * 0.012));
  line(x, [cx + H * 0.02, g - H * 0.03, cx + H * 0.02, g], 'rgb(160,130,90)', Math.max(1.5, H * 0.012));
  // sparkle dots
  for (let i = 0; i < 16; i++) {
    const tw = 0.5 + 0.5 * Math.sin(tt * 5 + i * 2.2);
    const a = rnd(i, 1) * Math.PI + Math.PI;
    const r = H * (0.2 + 0.35 * rnd(i, 2));
    disc(x, cx + Math.cos(a) * r * 1.3, g - H * 0.1 + Math.sin(a) * r, dot(S), 'rgba(255,245,190,' + (tw * (0.15 + 0.8 * fan)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
