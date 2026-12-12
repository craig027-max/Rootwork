/* Urb (city) — a ~7s story scene: a dark empty plain with one tiny light blinking; buildings grow up one after another, their windows switch on, and a stream of separate car-light dots zips along the road below; then three pictograms (Urban, Suburb, Urbanize) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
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
    const hs = [0.4, 0.6, 0.3, 0.5];
    for (let i = 0; i < 4; i++) {
      x.fillStyle = i % 2 ? 'rgb(120,170,230)' : 'rgb(90,130,200)';
      x.fillRect(-R * 0.36 + i * R * 0.18, R * 0.3 - R * (hs[i] ?? 0.4), R * 0.16, R * (hs[i] ?? 0.4));
    }
  } else if (kind === 1) {
    x.fillStyle = 'rgb(240,180,120)';
    x.fillRect(-R * 0.3, -R * 0.02, R * 0.32, R * 0.3);
    x.fillStyle = 'rgb(210,80,70)';
    x.beginPath();
    x.moveTo(-R * 0.36, 0);
    x.lineTo(-R * 0.14, -R * 0.22);
    x.lineTo(R * 0.08, 0);
    x.closePath();
    x.fill();
    disc(x, R * 0.22, -R * 0.02, R * 0.14, 'rgb(90,180,90)');
    x.fillStyle = 'rgb(130,90,60)';
    x.fillRect(R * 0.2, R * 0.1, R * 0.05, R * 0.18);
  } else {
    line(x, [-R * 0.2, R * 0.34, -R * 0.2, -R * 0.3, R * 0.3, -R * 0.3], 'rgb(250,200,60)', Math.max(1.5, R * 0.07));
    line(x, [R * 0.22, -R * 0.3, R * 0.22, -R * 0.1], 'rgb(220,225,240)', Math.max(1, R * 0.04));
    x.fillStyle = 'rgb(120,170,230)';
    x.fillRect(R * 0.12, -R * 0.1, R * 0.2, R * 0.14);
  }
}

const LABELS = ['Urban', 'Suburb', 'Urbanize'];
const BLD = [0.16, 0.28, 0.4, 0.62, 0.74, 0.86];
const TOP = [0.5, 0.42, 0.56, 0.44, 0.52, 0.46];

export const urb: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,18,40)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(50,50,64)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  if (tt < 1.0) disc(x, W * 0.5, H * 0.8, H * 0.015, 'rgba(255,230,120,' + (0.5 + 0.5 * Math.sin(tt * 9)).toFixed(3) + ')');
  for (let i = 0; i < BLD.length; i++) {
    const g = smooth((tt - 0.8 - i * 0.3) / 0.6);
    if (g <= 0) continue;
    const bx = W * (BLD[i] ?? 0.5);
    const top = lerp(H * 0.86, H * (TOP[i] ?? 0.5), g);
    x.fillStyle = i % 2 ? 'rgb(70,90,140)' : 'rgb(60,75,120)';
    x.fillRect(bx - W * 0.05, top, W * 0.1, H * 0.86 - top);
    const lit = smooth((tt - 1.6 - i * 0.25) / 0.4);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 2; c++) {
        const wy = top + H * 0.05 + r * H * 0.08;
        if (wy > H * 0.8) continue;
        x.fillStyle = rnd(i * 8 + r * 2 + c, 3) < 0.75 * lit ? 'rgb(255,220,110)' : 'rgb(40,50,80)';
        x.fillRect(bx - W * 0.03 + c * W * 0.035, wy, W * 0.022, H * 0.04);
      }
    }
  }
  // separate car-light dots zip along the road
  if (tt > 1.8 && tt < 4.2) {
    for (let i = 0; i < 14; i++) {
      const k = ((tt - 1.8) * 0.5 + rnd(i, 1)) % 1;
      const lane = i % 2;
      const cx = lane ? W * (1 - k) : W * k;
      disc(x, cx, H * (0.9 + lane * 0.05), dot(S), lane ? 'rgb(255,90,90)' : 'rgb(255,250,200)');
    }
    for (let i = 0; i < 8; i++) {
      const k = ((tt - 1.8) * 1.3 + rnd(i, 5)) % 1;
      disc(x, W * (0.1 + 0.8 * rnd(i, 6)), H * (0.48 + 0.3 * rnd(i, 7)), dot(S), 'rgba(255,240,170,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
