/* Ichthy (fish) — a ~7s story scene: a bright coral reef sways in blue water; a shadowy shape glides in and the little striped reef fish dart into the coral to hide; it is a small, smiling, friendly grey shark who just swims slow loops and wiggles its fins, so one by one the little fish peek out and swim along beside it while separate bubble dots rise; then three pictograms (Ichthyology, Ichthyosaur, Ichthyophobia) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function fishPic(x: CanvasRenderingContext2D, px: number, py: number, r: number, c: string): void {
  ell(x, px, py, r, r * 0.55, c);
  x.fillStyle = c;
  x.beginPath();
  x.moveTo(px - r * 0.8, py);
  x.lineTo(px - r * 1.4, py - r * 0.5);
  x.lineTo(px - r * 1.4, py + r * 0.5);
  x.closePath();
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    fishPic(x, R * 0.04, R * 0.04, R * 0.14, 'rgb(250,170,90)');
    x.strokeStyle = 'rgb(220,230,250)';
    x.lineWidth = Math.max(2, R * 0.06);
    x.beginPath();
    x.arc(0, 0, R * 0.24, 0, TAU);
    x.stroke();
    line(x, [R * 0.17, R * 0.17, R * 0.32, R * 0.32], 'rgb(220,230,250)', Math.max(2, R * 0.08));
  } else if (kind === 1) {
    ell(x, 0, R * 0.04, R * 0.26, R * 0.1, 'rgb(120,170,200)');
    line(x, [R * 0.2, 0, R * 0.36, -R * 0.02], 'rgb(120,170,200)', Math.max(2, R * 0.06));
    x.fillStyle = 'rgb(120,170,200)';
    x.beginPath();
    x.moveTo(-R * 0.02, -R * 0.04);
    x.lineTo(-R * 0.1, -R * 0.24);
    x.lineTo(-R * 0.16, -R * 0.04);
    x.closePath();
    x.fill();
  } else {
    fishPic(x, R * 0.1, 0, R * 0.14, 'rgb(150,200,250)');
    for (let i = 0; i < 3; i++) line(x, [-R * 0.3, -R * 0.16 + i * R * 0.16, -R * 0.2, -R * 0.12 + i * R * 0.16], 'rgb(250,220,120)', Math.max(1.5, R * 0.05));
  }
}

const LABELS = ['Ichthyology', 'Ichthyosaur', 'Ichthyophobia'];

export const ichthy: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(20, 30, smooth((tt - 2.4) / 1.4))) + ',' + Math.round(lerp(60, 90, smooth((tt - 2.4) / 1.4))) + ',' + Math.round(lerp(110, 140, smooth((tt - 2.4) / 1.4))) + ')';
  x.fillRect(0, 0, W, H);

  // coral
  const cols = ['rgb(240,110,120)', 'rgb(250,170,80)', 'rgb(190,120,230)'];
  for (let i = 0; i < 5; i++) {
    const cx = W * (0.12 + i * 0.19);
    const c = cols[i % 3] ?? 'rgb(240,110,120)';
    for (let j = -1; j <= 1; j++) line(x, [cx, H, cx + j * H * 0.06 + Math.sin(tt * 1.5 + i + j) * H * 0.01, H * 0.8], c, Math.max(3, H * 0.035));
    disc(x, cx, H * 0.97, H * 0.06, c);
  }
  const sharkIn = smooth((tt - 0.4) / 1.2);
  const hide = smooth((tt - 0.8) / 0.4) * (1 - smooth((tt - 2.2) / 1.0));
  // shark
  const sx = lerp(-W * 0.2, W * 0.45, sharkIn) + Math.sin(tt * 1.2) * W * 0.03;
  const sy = H * 0.55 + Math.sin(tt * 1.8) * H * 0.02;
  const sc = 'rgb(150,165,180)';
  ell(x, sx, sy, H * 0.2, H * 0.07, sc);
  x.fillStyle = sc;
  x.beginPath();
  x.moveTo(sx - H * 0.04, sy - H * 0.05);
  x.lineTo(sx - H * 0.01, sy - H * 0.15);
  x.lineTo(sx + H * 0.06, sy - H * 0.05);
  x.closePath();
  x.fill();
  x.beginPath();
  x.moveTo(sx - H * 0.17, sy);
  x.lineTo(sx - H * 0.27, sy - H * 0.07 + Math.sin(tt * 6) * H * 0.02);
  x.lineTo(sx - H * 0.27, sy + H * 0.07 + Math.sin(tt * 6) * H * 0.02);
  x.closePath();
  x.fill();
  ell(x, sx + H * 0.04, sy + H * 0.03, H * 0.12, H * 0.035, 'rgb(220,225,230)');
  disc(x, sx + H * 0.13, sy - H * 0.02, Math.max(1, H * 0.012), 'rgb(20,20,30)');
  x.strokeStyle = 'rgb(60,60,70)';
  x.lineWidth = Math.max(1, H * 0.01);
  x.beginPath();
  x.arc(sx + H * 0.13, sy + H * 0.0, H * 0.035, 0.3, 1.4);
  x.stroke();
  // reef fish: hide, then swim alongside
  for (let i = 0; i < 4; i++) {
    const home = W * (0.12 + i * 0.25);
    const along = smooth((tt - (2.6 + i * 0.25)) / 0.8);
    const fx = lerp(home + Math.sin(tt * 2 + i) * W * 0.04, sx + H * (0.05 + 0.1 * i) - H * 0.15, along);
    const fy = lerp(H * (0.7 + 0.2 * hide), sy + H * (i % 2 === 0 ? -0.18 : 0.15), along);
    fishPic(x, fx, fy, H * 0.05, i % 2 === 0 ? 'rgb(250,160,60)' : 'rgb(250,230,90)');
  }
  // bubbles
  for (let i = 0; i < 16; i++) {
    const k = (tt * 0.3 + rnd(i, 1)) % 1;
    disc(x, W * (0.05 + 0.9 * rnd(i, 2)) + Math.sin(k * 6 + i) * W * 0.01, H * (0.95 - 0.6 * k), dot(S), 'rgba(210,240,255,' + (0.7 * (1 - k)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
