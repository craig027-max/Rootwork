/* Ten (hold) — a ~7s story scene: a kid stands on a windy hill holding a kite string while the kite tugs; big gusts blow in as streaks of separate wind dots, the kite yanks and swoops and the kid leans back and holds on tight, never letting go, until the wind calms; then three pictograms (Tenacious, Tenant, Retain) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, storyScale } from './sceneStory';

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
    line(x, [0, -R * 0.36, 0, R * 0.36], 'rgb(220,190,130)', Math.max(2, R * 0.08));
    ell(x, 0, 0, R * 0.2, R * 0.14, 'rgb(240,200,160)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(240,180,120)';
    x.fillRect(-R * 0.24, -R * 0.02, R * 0.3, R * 0.28);
    x.fillStyle = 'rgb(210,80,70)';
    x.beginPath();
    x.moveTo(-R * 0.3, 0);
    x.lineTo(-R * 0.09, -R * 0.22);
    x.lineTo(R * 0.12, 0);
    x.closePath();
    x.fill();
    disc(x, R * 0.22, R * 0.06, R * 0.06, 'rgb(250,200,60)');
    x.fillStyle = 'rgb(250,200,60)';
    x.fillRect(R * 0.2, R * 0.1, R * 0.04, R * 0.18);
  } else {
    x.fillStyle = 'rgba(200,225,250,0.8)';
    x.fillRect(-R * 0.18, -R * 0.18, R * 0.36, R * 0.44);
    x.fillStyle = 'rgb(200,140,90)';
    x.fillRect(-R * 0.22, -R * 0.28, R * 0.44, R * 0.1);
    for (let i = 0; i < 4; i++) disc(x, -R * 0.08 + (i % 2) * R * 0.16, R * 0.0 + Math.floor(i / 2) * R * 0.14, R * 0.05, 'rgb(250,150,90)');
  }
}

const LABELS = ['Tenacious', 'Tenant', 'Retain'];

export const tenac: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(26,34,58)';
  x.fillRect(0, 0, W, H);

  ell(x, W * 0.25, H * 1.02, W * 0.4, H * 0.24, 'rgb(70,120,70)');
  const gust = tt > 1.0 && tt < 3.6 ? 1 : 0;
  const pull = gust * (0.6 + 0.4 * Math.sin(tt * 5));
  const kx = W * 0.2;
  const lean = pull * W * 0.025;
  // kid leaning back, holding on
  x.fillStyle = 'rgb(110,170,240)';
  x.save();
  x.translate(kx - lean, H * 0.84);
  x.rotate(-0.3 * pull);
  x.fillRect(-W * 0.02, -H * 0.18, W * 0.04, H * 0.14);
  disc(x, 0, -H * 0.23, H * 0.05, 'rgb(240,200,160)');
  x.restore();
  line(x, [kx - lean, H * 0.84, kx - W * 0.015 - lean, H * 0.9], 'rgb(60,70,100)', Math.max(2, H * 0.025));
  const hx = kx + W * 0.04;
  const hy = H * 0.68;
  line(x, [kx - lean + W * 0.01, H * 0.72, hx, hy], 'rgb(240,200,160)', Math.max(2, H * 0.022));
  // kite tugging in the wind
  const kiteX = W * (0.62 + 0.06 * Math.sin(tt * 2)) + pull * W * 0.12;
  const kiteY = H * (0.5 + 0.06 * Math.sin(tt * 3.3)) + Math.sin(tt * 9) * H * 0.03 * pull;
  line(x, [hx, hy, (hx + kiteX) / 2, (hy + kiteY) / 2 + H * 0.08 * (1 - pull), kiteX, kiteY], 'rgba(240,240,250,0.8)', 1);
  x.save();
  x.translate(kiteX, kiteY);
  x.rotate(0.4 * Math.sin(tt * 4) * pull);
  x.fillStyle = 'rgb(240,90,90)';
  x.beginPath();
  x.moveTo(0, -H * 0.09);
  x.lineTo(H * 0.06, 0);
  x.lineTo(0, H * 0.09);
  x.lineTo(-H * 0.06, 0);
  x.closePath();
  x.fill();
  line(x, [0, H * 0.09, -H * 0.04, H * 0.15, H * 0.02, H * 0.2], 'rgb(250,200,60)', Math.max(1.5, H * 0.012));
  x.restore();
  if (tt < 1.0) disc(x, hx, hy - H * 0.04, H * 0.014, 'rgba(255,240,180,' + (0.5 + 0.5 * Math.sin(tt * 9)).toFixed(3) + ')');
  // streaks of separate wind dots
  if (tt > 0.9 && tt < 4.2) {
    for (let i = 0; i < 18; i++) {
      const k = ((tt - 0.9) * 1.3 + rnd(i, 1)) % 1;
      disc(x, W * (k * 1.1 - 0.05), H * (0.42 + 0.4 * rnd(i, 2)) + Math.sin(k * 6 + i) * H * 0.02, dot(S), 'rgba(210,230,255,' + (0.8 * Math.sin(k * Math.PI)).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
