/* Mater (mother) — a ~7s story scene: three fluffy chicks sit in a nest on a branch, beaks shut and waiting; a mother bird swoops in with a berry, the chicks pop up with beaks wide, she feeds them one by one and then spreads a wing over them while little feathers drift as separate dots; then three pictograms (Maternal, Maternity, Matriarch) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function heart(x: CanvasRenderingContext2D, cx: number, cy: number, r: number, col: string): void {
  disc(x, cx - r * 0.5, cy - r * 0.2, r * 0.55, col);
  disc(x, cx + r * 0.5, cy - r * 0.2, r * 0.55, col);
  x.fillStyle = col;
  x.beginPath();
  x.moveTo(cx - r * 1.02, cy - r * 0.05);
  x.lineTo(cx + r * 1.02, cy - r * 0.05);
  x.lineTo(cx, cy + r);
  x.closePath();
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    heart(x, -R * 0.08, -R * 0.05, R * 0.36, 'rgb(240,110,140)');
    heart(x, R * 0.28, R * 0.22, R * 0.16, 'rgb(250,180,200)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(130,180,240)';
    x.beginPath();
    x.arc(0, 0, R * 0.34, 0, Math.PI);
    x.closePath();
    x.fill();
    x.beginPath();
    x.moveTo(-R * 0.34, 0);
    x.arc(-R * 0.1, 0, R * 0.24, Math.PI, Math.PI * 1.5);
    x.lineTo(-R * 0.1, 0);
    x.closePath();
    x.fill();
    disc(x, -R * 0.2, R * 0.42, R * 0.09, 'rgb(60,60,70)');
    disc(x, R * 0.2, R * 0.42, R * 0.09, 'rgb(60,60,70)');
    x.strokeStyle = 'rgb(200,200,215)';
    x.lineWidth = Math.max(1.5, R * 0.06);
    x.beginPath();
    x.moveTo(R * 0.34, 0);
    x.lineTo(R * 0.5, -R * 0.25);
    x.stroke();
  } else {
    disc(x, 0, R * 0.05, R * 0.24, 'rgb(250,200,150)');
    disc(x, 0, -R * 0.2, R * 0.12, 'rgb(210,210,220)');
    x.fillStyle = 'rgb(250,200,70)';
    x.beginPath();
    x.moveTo(-R * 0.26, -R * 0.18);
    x.lineTo(-R * 0.26, -R * 0.45);
    x.lineTo(-R * 0.13, -R * 0.3);
    x.lineTo(0, -R * 0.5);
    x.lineTo(R * 0.13, -R * 0.3);
    x.lineTo(R * 0.26, -R * 0.45);
    x.lineTo(R * 0.26, -R * 0.18);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(150,100,180)';
    x.fillRect(-R * 0.28, R * 0.28, R * 0.56, R * 0.2);
  }
}

const LABELS = ['Maternal', 'Maternity', 'Matriarch'];

export const mater: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,20,30)';
  x.fillRect(0, 0, W, H);

  // branch and nest
  x.fillStyle = 'rgb(110,75,50)';
  x.fillRect(0, H * 0.82, W * 0.75, H * 0.05);
  const nx = W * 0.45;
  const ny = H * 0.8;
  // chicks pop up when she arrives, beaks wide when fed
  const arrive = smooth((tt - 0.8) / 1.4);
  const pop = smooth((tt - 2.0) / 0.3);
  for (let k = 0; k < 3; k++) {
    const cx = nx + (k - 1) * W * 0.05;
    const cy = ny - H * 0.06 - pop * H * 0.04;
    disc(x, cx, cy, H * 0.05, 'rgb(250,225,110)');
    disc(x, cx + H * 0.015, cy - H * 0.015, H * 0.008, 'rgb(30,30,40)');
    const feed = smooth((tt - 2.4 - k * 0.4) / 0.2) * (1 - smooth((tt - 2.7 - k * 0.4) / 0.2));
    const open = pop * (0.4 + 0.6 * (still ? 0 : feed));
    x.fillStyle = 'rgb(250,140,60)';
    x.beginPath();
    x.moveTo(cx + H * 0.03, cy - open * H * 0.025);
    x.lineTo(cx + H * 0.07, cy);
    x.lineTo(cx + H * 0.03, cy + open * H * 0.025);
    x.closePath();
    x.fill();
  }
  x.fillStyle = 'rgb(150,110,70)';
  x.beginPath();
  x.ellipse(nx, ny, W * 0.1, H * 0.06, 0, 0, Math.PI);
  x.fill();
  // the mother bird swoops in and settles beside them, wing over the nest
  const mx = lerp(W * 1.05, nx + W * 0.13, arrive);
  const my = lerp(H * 0.5, ny - H * 0.1, arrive);
  const flap = still || arrive >= 1 ? 0 : 0.5 + 0.5 * Math.sin(tt * 14);
  x.fillStyle = 'rgb(120,150,220)';
  x.beginPath();
  x.ellipse(mx, my, H * 0.11, H * 0.07, 0, 0, Math.PI * 2);
  x.fill();
  disc(x, mx - H * 0.08, my - H * 0.05, H * 0.05, 'rgb(120,150,220)');
  disc(x, mx - H * 0.095, my - H * 0.06, H * 0.01, 'rgb(30,30,40)');
  x.fillStyle = 'rgb(250,170,60)';
  x.fillRect(mx - H * 0.16, my - H * 0.055, H * 0.04, H * 0.018);
  const cover = smooth((tt - 3.6) / 0.5);
  x.fillStyle = 'rgb(100,130,200)';
  x.beginPath();
  x.ellipse(mx - cover * W * 0.06, my - H * 0.02 - flap * H * 0.06, H * 0.08 + cover * W * 0.06, H * 0.035, -0.2 + cover * 0.2, 0, Math.PI * 2);
  x.fill();
  if (arrive < 1 || tt < 2.4) disc(x, mx - H * 0.15, my - H * 0.04, H * 0.022, 'rgb(200,50,90)');
  // feathers: separate dots drifting down around the nest
  for (let i = 0; i < 44; i++) {
    const st = 1.0 + rnd(i, 1) * 3.4;
    const u = (tt - st) / 1.3;
    if (u < 0 || u > 1) continue;
    disc(x, W * (0.3 + rnd(i, 2) * 0.45) + Math.sin(u * 6 + i) * W * 0.015, lerp(H * 0.45, H * 0.95, u), dot(S), 'rgba(200,215,250,' + (1 - u * 0.5).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
