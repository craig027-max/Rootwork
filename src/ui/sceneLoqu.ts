/* Loqu (speak) — a ~7s story scene: a quiet parrot sits on its perch in the dark, beak shut; a kid offers a cracker, the parrot gobbles it and starts chattering, popping out empty speech bubbles faster and faster with separate dots bouncing; then three pictograms (Eloquent, Loquacious, Soliloquy) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function bubble(x: CanvasRenderingContext2D, cx: number, cy: number, r: number, c: string): void {
  ell(x, cx, cy, r * 1.3, r, c);
  x.fillStyle = c;
  x.beginPath();
  x.moveTo(cx - r * 0.4, cy + r * 0.7);
  x.lineTo(cx - r * 0.9, cy + r * 1.3);
  x.lineTo(cx + r * 0.1, cy + r * 0.8);
  x.closePath();
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    bubble(x, 0, -R * 0.04, R * 0.2, 'rgb(230,235,250)');
    disc(x, R * 0.24, -R * 0.26, R * 0.05, 'rgb(250,210,80)');
  } else if (kind === 1) {
    bubble(x, -R * 0.12, -R * 0.12, R * 0.14, 'rgb(200,220,250)');
    bubble(x, R * 0.14, -R * 0.02, R * 0.14, 'rgb(230,235,250)');
    bubble(x, -R * 0.04, R * 0.16, R * 0.11, 'rgb(250,220,180)');
  } else {
    x.fillStyle = 'rgba(255,240,170,0.3)';
    x.beginPath();
    x.moveTo(-R * 0.06, -R * 0.36);
    x.lineTo(R * 0.06, -R * 0.36);
    x.lineTo(R * 0.24, R * 0.32);
    x.lineTo(-R * 0.24, R * 0.32);
    x.closePath();
    x.fill();
    disc(x, 0, R * 0.02, R * 0.08, 'rgb(240,200,160)');
    x.fillStyle = 'rgb(150,110,220)';
    x.fillRect(-R * 0.07, R * 0.1, R * 0.14, R * 0.2);
    bubble(x, R * 0.2, -R * 0.16, R * 0.08, 'rgb(230,235,250)');
  }
}

const LABELS = ['Eloquent', 'Loquacious', 'Soliloquy'];
const BC = ['rgb(230,235,250)', 'rgb(250,225,170)', 'rgb(200,230,250)', 'rgb(250,200,220)'];

export const loqu: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(22,30,40)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(70,100,70)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  // perch and parrot
  const px = W * 0.42;
  line(x, [W * 0.3, H * 0.74, W * 0.56, H * 0.74], 'rgb(150,100,60)', Math.max(3, H * 0.03));
  line(x, [W * 0.43, H * 0.74, W * 0.43, H * 0.86], 'rgb(150,100,60)', Math.max(2, H * 0.02));
  const talk = tt > 1.8 ? Math.abs(Math.sin(tt * (8 + 6 * smooth((tt - 1.8) / 1.6)))) : 0;
  ell(x, px, H * 0.62, H * 0.06, H * 0.11, 'rgb(60,190,90)');
  disc(x, px, H * 0.47, H * 0.055, 'rgb(240,80,70)');
  disc(x, px + H * 0.015, H * 0.46, H * 0.012, 'rgb(250,250,250)');
  disc(x, px + H * 0.018, H * 0.46, H * 0.006, 'rgb(20,20,30)');
  x.fillStyle = 'rgb(250,200,60)';
  x.beginPath();
  x.moveTo(px + H * 0.045, H * 0.46);
  x.lineTo(px + H * 0.09, H * 0.48);
  x.lineTo(px + H * 0.045, H * 0.5 + talk * H * 0.02);
  x.closePath();
  x.fill();
  ell(x, px - H * 0.02, H * 0.76, H * 0.02, H * 0.06, 'rgb(40,120,200)');
  // kid offers a cracker
  const kx = W * 0.82;
  x.fillStyle = 'rgb(250,170,60)';
  x.fillRect(kx - W * 0.02, H * 0.64, W * 0.04, H * 0.14);
  disc(x, kx, H * 0.59, H * 0.05, 'rgb(240,200,160)');
  const reach = smooth((tt - 0.6) / 0.6) * (1 - smooth((tt - 1.6) / 0.3));
  line(x, [kx - W * 0.02, H * 0.68, kx - W * (0.04 + 0.18 * reach), H * 0.56], 'rgb(240,200,160)', Math.max(2, H * 0.02));
  if (tt < 1.7) {
    x.fillStyle = 'rgb(220,180,110)';
    x.fillRect(kx - W * (0.06 + 0.18 * reach), H * 0.53, W * 0.03, H * 0.04);
  }
  // speech bubbles pop out faster and faster
  for (let i = 0; i < 6; i++) {
    const t0 = 1.9 + 1.8 * Math.sqrt(i / 6);
    const k = smooth((tt - t0) / 0.4);
    if (k <= 0 || tt > 4.3) continue;
    const bx = W * (0.5 + 0.06 * i) - (i % 2) * W * 0.25;
    const by = H * (0.52 - 0.03 * (i % 3));
    bubble(x, lerp(px + H * 0.08, bx, k), lerp(H * 0.48, by, k), H * 0.05 * k, BC[i % 4] ?? 'rgb(230,235,250)');
  }
  // separate bouncing dots
  if (tt > 1.8 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 1.8) * 1.2 + rnd(i, 1)) % 1;
      disc(x, W * (0.1 + 0.8 * rnd(i, 2)), H * (0.84 - 0.3 * Math.abs(Math.sin(k * Math.PI * 2))), dot(S), 'rgba(255,230,150,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
