/* Jud (judge) — a ~7s story scene: three pies sit in a row on a contest table under covers; a kid in a big hat lifts each cover, tastes, thinks, and pins a blue ribbon on the middle pie as confetti pops as separate dots; then three pictograms (Judge, Judicial, Prejudice) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function kid(x: CanvasRenderingContext2D, px: number, foot: number, s: number, col: string, smile: number): void {
  disc(x, px, foot - s * 0.85, s * 0.17, 'rgb(250,200,150)');
  x.fillStyle = col;
  x.fillRect(px - s * 0.15, foot - s * 0.66, s * 0.3, s * 0.42);
  x.fillStyle = 'rgb(60,60,90)';
  x.fillRect(px - s * 0.13, foot - s * 0.26, s * 0.1, s * 0.26);
  x.fillRect(px + s * 0.03, foot - s * 0.26, s * 0.1, s * 0.26);
  x.strokeStyle = 'rgb(80,50,40)';
  x.lineWidth = 1.4;
  x.beginPath();
  x.arc(px, foot - s * 0.84, s * 0.08, 0.3 - smile * 0.2, Math.PI - 0.3 + smile * 0.2);
  x.stroke();
}

function scales(x: CanvasRenderingContext2D, R: number, tilt: number): void {
  x.strokeStyle = 'rgb(240,210,110)';
  x.lineWidth = Math.max(1.6, R * 0.08);
  x.beginPath();
  x.moveTo(0, -R * 0.42);
  x.lineTo(0, R * 0.4);
  x.moveTo(-R * 0.25, R * 0.4);
  x.lineTo(R * 0.25, R * 0.4);
  x.moveTo(-R * 0.4, -R * 0.3 + tilt);
  x.lineTo(R * 0.4, -R * 0.3 - tilt);
  x.stroke();
  x.fillStyle = 'rgb(240,210,110)';
  x.beginPath();
  x.arc(-R * 0.4, -R * 0.05 + tilt, R * 0.16, 0, Math.PI);
  x.arc(R * 0.4, -R * 0.05 - tilt, R * 0.16, 0, Math.PI);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.save();
    x.rotate(-0.6);
    x.fillStyle = 'rgb(170,110,70)';
    x.fillRect(-R * 0.35, -R * 0.14, R * 0.4, R * 0.28);
    x.fillStyle = 'rgb(140,90,60)';
    x.fillRect(0, -R * 0.04, R * 0.5, R * 0.08);
    x.restore();
    x.fillStyle = 'rgb(140,90,60)';
    x.fillRect(-R * 0.45, R * 0.35, R * 0.5, R * 0.1);
  } else if (kind === 1) {
    scales(x, R, 0);
  } else {
    scales(x, R, R * 0.14);
    disc(x, -R * 0.4, R * 0.0, R * 0.08, 'rgb(240,100,100)');
  }
}

const LABELS = ['Judge', 'Judicial', 'Prejudice'];

export const jud: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(20,18,28)';
  x.fillRect(0, 0, W, H);

  const table = H * 0.8;
  x.fillStyle = 'rgb(240,240,245)';
  x.fillRect(W * 0.3, table, W * 0.6, H * 0.05);
  x.fillStyle = 'rgb(130,90,60)';
  x.fillRect(W * 0.33, table + H * 0.05, W * 0.02, H * 0.15);
  x.fillRect(W * 0.85, table + H * 0.05, W * 0.02, H * 0.15);
  const pies = [0.42, 0.6, 0.78];
  pies.forEach((px, k) => {
    const lift = smooth((tt - 0.8 - k * 0.7) / 0.3);
    x.fillStyle = 'rgb(220,160,90)';
    x.beginPath();
    x.ellipse(W * px, table - H * 0.03, W * 0.06, H * 0.05, 0, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = k === 0 ? 'rgb(200,60,80)' : k === 1 ? 'rgb(120,80,180)' : 'rgb(250,200,80)';
    x.beginPath();
    x.ellipse(W * px, table - H * 0.05, W * 0.045, H * 0.03, 0, 0, Math.PI * 2);
    x.fill();
    if (lift < 1) {
      x.fillStyle = 'rgb(190,195,210)';
      x.beginPath();
      x.arc(W * px, table - H * 0.02 - lift * H * 0.12, W * 0.065, Math.PI, 0);
      x.fill();
    }
  });
  // the judge walks along the table, tasting
  const step = Math.min(2, Math.floor(Math.max(0, tt - 0.8) / 0.7));
  const kx = lerp(W * 0.18, W * (pies[step] ?? 0.6) - W * 0.06, smooth((tt - 0.5) / 0.4));
  const kxx = tt < 0.9 ? kx : W * (pies[step] ?? 0.6) - W * 0.06;
  const ribbon = smooth((tt - 3.1) / 0.3);
  const fx = tt > 3.0 ? W * 0.54 : kxx;
  kid(x, fx, H * 0.95, H * 0.48, 'rgb(240,140,90)', ribbon);
  x.fillStyle = 'rgb(245,245,250)';
  x.fillRect(fx - H * 0.07, H * 0.95 - H * 0.55, H * 0.14, H * 0.06);
  if (ribbon > 0) {
    disc(x, W * 0.6, table - H * 0.16, H * 0.04 * ribbon, 'rgb(70,130,230)');
    x.fillStyle = 'rgb(70,130,230)';
    x.fillRect(W * 0.6 - H * 0.03, table - H * 0.14, H * 0.02, H * 0.06 * ribbon);
    x.fillRect(W * 0.6 + H * 0.01, table - H * 0.14, H * 0.02, H * 0.06 * ribbon);
  }
  // confetti: separate dots popping up once the ribbon is pinned
  for (let i = 0; i < 56; i++) {
    const st = 3.1 + rnd(i, 1) * 1.4;
    const u = (tt - st) / 1.0;
    if (u < 0 || u > 1) continue;
    const cx = W * 0.6 + (rnd(i, 2) - 0.5) * W * 0.4 * u;
    const cy = table - H * 0.2 - Math.sin(u * Math.PI) * H * (0.08 + rnd(i, 3) * 0.12) + u * H * 0.12;
    const col = ['250,120,120', '250,220,110', '130,200,250', '150,230,150'][i % 4] ?? '250,220,110';
    disc(x, cx, cy, dot(S), 'rgba(' + col + ',' + (1 - u * 0.6).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
