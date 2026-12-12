/* Her (stick) — a ~7s story scene: rain streaks down a window as separate drops; a little gecko scurries up the slippery glass and holds fast with its round toe pads while the drops slide past; then three pictograms (Adhere, Coherent, Hesitate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}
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
    x.save();
    x.rotate(0.6);
    x.fillStyle = 'rgba(240,220,150,0.95)';
    x.fillRect(-R * 0.45, -R * 0.1, R * 0.9, R * 0.2);
    x.restore();
    x.save();
    x.rotate(-0.6);
    x.fillStyle = 'rgba(240,220,150,0.95)';
    x.fillRect(-R * 0.45, -R * 0.1, R * 0.9, R * 0.2);
    x.restore();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(120,200,250)';
    x.fillRect(-R * 0.4, -R * 0.2, R * 0.4, R * 0.4);
    disc(x, 0, 0, R * 0.1, 'rgb(250,180,90)');
    x.fillStyle = 'rgb(250,180,90)';
    x.fillRect(0, -R * 0.2, R * 0.4, R * 0.4);
  } else {
    x.fillStyle = 'rgb(230,235,245)';
    x.fillRect(-R * 0.22, -R * 0.3, R * 0.14, R * 0.6);
    x.fillRect(R * 0.08, -R * 0.3, R * 0.14, R * 0.6);
  }
}

const LABELS = ['Adhere', 'Coherent', 'Hesitate'];

export const her: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(20,28,40)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(40,60,85)';
  x.fillRect(W * 0.2, H * 0.36, W * 0.6, H * 0.6);
  x.fillStyle = 'rgb(120,90,70)';
  x.fillRect(W * 0.49, H * 0.36, W * 0.02, H * 0.6);
  for (let i = 0; i < 34; i++) {
    const ph = ((still ? 0.6 : tt * (0.35 + 0.2 * rnd(i, 1))) + rnd(i, 2)) % 1;
    disc(x, W * (0.22 + 0.56 * rnd(i, 3)), H * (0.38 + 0.56 * ph), dot(S), 'rgba(190,220,250,0.75)');
  }
  // the gecko climbs then holds still
  const climb = smooth((tt - 0.8) / 2.2);
  const gx = W * 0.38;
  const gy = lerp(H * 1.05, H * 0.6, climb);
  const g = 'rgb(130,210,90)';
  const step = climb < 1 && climb > 0 ? Math.sin(tt * 14) * H * 0.02 : 0;
  line(x, [gx, gy + H * 0.12, gx + W * 0.02, gy + H * 0.24, gx - W * 0.01, gy + H * 0.3], g, Math.max(2, H * 0.03));
  ell(x, gx, gy + H * 0.04, W * 0.022, H * 0.1, g);
  disc(x, gx, gy - H * 0.08, H * 0.05, g);
  disc(x, gx - H * 0.02, gy - H * 0.1, H * 0.012, 'rgb(20,30,20)');
  disc(x, gx + H * 0.02, gy - H * 0.1, H * 0.012, 'rgb(20,30,20)');
  const feet: [number, number][] = [[-1, -0.02 + step / H], [1, -0.02 - step / H], [-1, 0.1 - step / H], [1, 0.1 + step / H]];
  for (const [s, dy] of feet) {
    const fx = gx + s * W * 0.045;
    const fy = gy + dy * H;
    line(x, [gx + s * W * 0.015, gy + dy * H + H * 0.02, fx, fy], g, Math.max(1.5, H * 0.02));
    const hold = tt > 3.0 ? 1 + 0.25 * Math.sin(Math.min(1, (tt - 3.0) / 0.3) * Math.PI) : 1;
    disc(x, fx, fy, H * 0.022 * hold, 'rgb(170,240,120)');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
