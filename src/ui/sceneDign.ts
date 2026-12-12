/* Dign (esteem) — a ~7s story scene: a plain, droopy bird shuffles into a clearing with its long tail dragging; it straightens up, lifts its head high, and fans out a magnificent tail of glowing eye-spots, standing tall and proud while separate sparkles shimmer around it; then three pictograms (Dignity, Dignify, Indignant) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, 0, -R * 0.2, R * 0.1, 'rgb(140,200,250)');
    x.fillStyle = 'rgb(140,200,250)';
    x.fillRect(-R * 0.09, -R * 0.08, R * 0.18, R * 0.36);
    line(x, [-R * 0.26, R * 0.3, R * 0.26, R * 0.3], 'rgb(250,200,90)', Math.max(1.5, R * 0.06));
  } else if (kind === 1) {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const a = Math.PI / 2 + s * (0.4 + i * 0.4);
        ell(x, Math.cos(a) * R * 0.26, Math.sin(a) * R * 0.26 - R * 0.02, R * 0.06, R * 0.04, 'rgb(140,220,120)');
      }
    }
  } else {
    disc(x, 0, R * 0.08, R * 0.2, 'rgb(240,100,90)');
    for (const s of [-1, 1]) {
      const pts: number[] = [];
      for (let i = 0; i <= 6; i++) pts.push(s * R * 0.14 + Math.sin(i * 1.4) * R * 0.04, -R * 0.14 - i * R * 0.03);
      line(x, pts, 'rgb(220,225,240)', Math.max(1.5, R * 0.05));
    }
  }
}

const LABELS = ['Dignity', 'Dignify', 'Indignant'];

export const dign: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(18, 26, smooth((tt - 1.6) / 1.4))) + ',' + Math.round(lerp(22, 46, smooth((tt - 1.6) / 1.4))) + ',' + Math.round(lerp(40, 50, smooth((tt - 1.6) / 1.4))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(60,100,60)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  const walk = smooth(tt / 1.2);
  const px = lerp(W * 0.25, W * 0.5, walk);
  const g = H * 0.88;
  const fan = smooth((tt - 1.8) / 1.0);
  const proud = smooth((tt - 1.3) / 0.6);
  // fanned tail behind body
  if (fan > 0.01) {
    const rr = H * 0.24 * fan;
    for (let i = 0; i < 13; i++) {
      const a = Math.PI + (i / 12) * Math.PI;
      const ex = px - W * 0.01 + Math.cos(a) * rr * 1.4;
      const ey = g - H * 0.18 + Math.sin(a) * rr;
      line(x, [px, g - H * 0.2, ex, ey], 'rgb(40,130,110)', Math.max(2, H * 0.03));
      disc(x, ex, ey, H * 0.05 * fan, 'rgb(50,160,130)');
      disc(x, ex, ey, H * 0.03 * fan, 'rgb(240,200,80)');
      disc(x, ex, ey, H * 0.016 * fan, 'rgb(40,70,160)');
    }
  } else {
    line(x, [px - W * 0.02, g - H * 0.16, px - W * 0.2, g - H * 0.02], 'rgb(60,110,95)', Math.max(4, H * 0.06));
  }
  // legs, body, neck, head with crest
  const step = walk < 1 ? Math.sin(tt * 12) * W * 0.008 : 0;
  line(x, [px - W * 0.01, g - H * 0.12, px - W * 0.01 + step, g], 'rgb(150,140,130)', Math.max(1.5, H * 0.015));
  line(x, [px + W * 0.01, g - H * 0.12, px + W * 0.01 - step, g], 'rgb(150,140,130)', Math.max(1.5, H * 0.015));
  ell(x, px, g - H * 0.18, W * 0.035, H * 0.08, 'rgb(40,90,190)');
  const hx = px + W * lerp(0.035, 0.012, proud);
  const hy = g - H * lerp(0.22, 0.4, proud);
  line(x, [px + W * 0.01, g - H * 0.22, hx, hy], 'rgb(40,90,190)', Math.max(3, H * 0.035));
  disc(x, hx, hy, H * 0.03, 'rgb(40,90,190)');
  for (let i = -1; i <= 1; i++) {
    line(x, [hx, hy - H * 0.02, hx + i * W * 0.01, hy - H * 0.07], 'rgb(40,90,190)', Math.max(1, H * 0.01));
    disc(x, hx + i * W * 0.01, hy - H * 0.07, Math.max(1, H * 0.012), 'rgb(240,200,80)');
  }
  line(x, [hx + W * 0.008, hy, hx + W * 0.02, hy + H * 0.005], 'rgb(230,200,140)', Math.max(1.5, H * 0.012));
  disc(x, hx + W * 0.003, hy - H * 0.005, Math.max(1, H * 0.008), 'rgb(250,250,250)');
  // shimmer sparkles as separate dots
  if (tt > 1.2 && tt < 4.6) {
    for (let i = 0; i < 18; i++) {
      const a = rnd(i, 1) * Math.PI + Math.PI;
      const r = H * (0.3 + 0.2 * rnd(i, 2));
      const tw = 0.5 + 0.5 * Math.sin(tt * 6 + i * 1.7);
      disc(x, px + Math.cos(a) * r * 1.5, g - H * 0.2 + Math.sin(a) * r * 0.9 + H * 0.05, dot(S), 'rgba(255,240,170,' + tw.toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
