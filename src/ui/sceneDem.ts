/* Dem (people) — a ~7s story scene: an empty town square with one ballot box; little townsfolk stream in one by one until the square is full of people, then they all raise their hands together and separate confetti dots burst; then three pictograms (Democracy, Demographic, Epidemic) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function person(x: CanvasRenderingContext2D, cx: number, base: number, h: number, shirt: string, arm: number): void {
  x.fillStyle = shirt;
  x.fillRect(cx - h * 0.14, base - h * 0.62, h * 0.28, h * 0.62);
  disc(x, cx, base - h * 0.78, h * 0.18, 'rgb(230,190,150)');
  line(x, [cx + h * 0.12, base - h * 0.55, cx + h * 0.12 + Math.cos(arm) * h * 0.4, base - h * 0.55 + Math.sin(arm) * h * 0.4], 'rgb(230,190,150)', Math.max(1.5, h * 0.09));
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(200,210,230)';
    x.fillRect(-R * 0.32, -R * 0.05, R * 0.64, R * 0.42);
    x.fillStyle = 'rgb(40,46,60)';
    x.fillRect(-R * 0.16, -R * 0.02, R * 0.32, R * 0.05);
    x.fillStyle = 'rgb(250,240,220)';
    x.fillRect(-R * 0.1, -R * 0.38, R * 0.2, R * 0.34);
    line(x, [-R * 0.05, -R * 0.24, 0, -R * 0.18, R * 0.07, -R * 0.3], 'rgb(60,160,90)', Math.max(1.2, R * 0.05));
  } else if (kind === 1) {
    x.fillStyle = 'rgb(120,200,250)';
    x.beginPath();
    x.moveTo(0, 0);
    x.arc(0, 0, R * 0.38, -Math.PI / 2, Math.PI * 0.3);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(250,180,90)';
    x.beginPath();
    x.moveTo(0, 0);
    x.arc(0, 0, R * 0.38, Math.PI * 0.3, Math.PI * 1.5);
    x.closePath();
    x.fill();
  } else {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU;
      disc(x, Math.cos(a) * R * 0.3, Math.sin(a) * R * 0.3, R * 0.08, 'rgb(240,120,120)');
    }
    disc(x, 0, 0, R * 0.1, 'rgb(240,120,120)');
  }
}

const LABELS = ['Democracy', 'Demographic', 'Epidemic'];
const SHIRTS = ['rgb(240,90,90)', 'rgb(90,160,240)', 'rgb(250,200,60)', 'rgb(120,200,120)', 'rgb(200,130,230)', 'rgb(250,150,80)'];

export const dem: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(26,28,40)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(120,110,100)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  // ballot box
  x.fillStyle = 'rgb(220,225,235)';
  x.fillRect(W * 0.46, H * 0.62, W * 0.08, H * 0.12);
  x.fillStyle = 'rgb(40,46,60)';
  x.fillRect(W * 0.48, H * 0.63, W * 0.04, H * 0.015);
  x.fillStyle = 'rgb(140,110,80)';
  x.fillRect(W * 0.49, H * 0.74, W * 0.02, H * 0.12);
  const hands = smooth((tt - 3.0) / 0.3);
  for (let i = 0; i < 12; i++) {
    const t0 = 0.4 + i * 0.2;
    const k = smooth((tt - t0) / 0.5);
    if (k <= 0) continue;
    const row = i % 2;
    const slot = W * (0.08 + (i / 11) * 0.84);
    if (Math.abs(slot - W * 0.5) < W * 0.05) continue;
    const from = slot < W * 0.5 ? -W * 0.1 : W * 1.1;
    const px = lerp(from, slot, k);
    const h = H * (row ? 0.22 : 0.26);
    const arm = lerp(0.6, -1.4, hands);
    person(x, px, H * (row ? 0.95 : 0.9), h, SHIRTS[i % SHIRTS.length] ?? 'rgb(240,90,90)', arm);
  }
  for (let i = 0; i < 30; i++) {
    const k = tt - 3.2 - rnd(i, 1) * 0.4;
    if (k < 0 || k > 1.4) continue;
    const yy = H * 0.4 + k * H * 0.4 * rnd(i, 2) + (rnd(i, 3) - 0.5) * H * 0.1;
    disc(x, W * rnd(i, 4), Math.max(H * 0.36, yy), dot(S), 'rgba(' + ['250,200,80', '120,200,250', '240,120,180'][i % 3] + ',' + (1 - k / 1.4).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
