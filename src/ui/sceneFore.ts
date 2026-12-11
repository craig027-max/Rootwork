/* Fore (before) — a ~7s story scene: a kid on a hill raises a telescope toward the horizon and spots a dark rain cloud rolling in from far away; they pop open an umbrella just before the first drops arrive as separate specks; then three pictograms (Forecast, Foresee, Foreword) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, -R * 0.15, -R * 0.15, R * 0.28, 'rgb(250,200,70)');
    disc(x, R * 0.1, R * 0.1, R * 0.26, 'rgb(210,215,235)');
    disc(x, -R * 0.2, R * 0.15, R * 0.2, 'rgb(210,215,235)');
    disc(x, R * 0.35, R * 0.18, R * 0.18, 'rgb(210,215,235)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(240,245,255)';
    x.beginPath();
    x.ellipse(0, 0, R * 0.6, R * 0.32, 0, 0, Math.PI * 2);
    x.fill();
    disc(x, 0, 0, R * 0.24, 'rgb(90,170,110)');
    disc(x, 0, 0, R * 0.11, 'rgb(20,20,40)');
  } else {
    x.fillStyle = 'rgb(240,235,215)';
    x.fillRect(-R * 0.5, -R * 0.45, R * 0.48, R * 0.9);
    x.fillRect(R * 0.02, -R * 0.45, R * 0.48, R * 0.9);
    x.fillStyle = 'rgb(200,80,90)';
    x.fillRect(-R * 0.42, -R * 0.33, R * 0.32, R * 0.1);
    x.fillStyle = 'rgb(150,140,130)';
    for (let k = 0; k < 3; k++) x.fillRect(-R * 0.42, -R * 0.12 + k * R * 0.17, R * 0.32, R * 0.06);
  }
}

const LABELS = ['Forecast', 'Foresee', 'Foreword'];

export const forePre: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,18,30)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  x.fillStyle = 'rgb(40,70,50)';
  x.beginPath();
  x.ellipse(W * 0.15, floor + H * 0.1, W * 0.22, H * 0.28, 0, Math.PI, 0);
  x.fill();
  const kx = W * 0.08;
  const kf = floor - H * 0.1;
  kid(x, kx, kf, H * 0.44, 'rgb(240,140,90)', 0.4);
  // telescope raised toward the horizon, then lowered
  const scope = smooth((tt - 0.4) / 0.4) * (1 - smooth((tt - 2.4) / 0.3));
  if (scope > 0.01) {
    x.save();
    x.translate(kx + H * 0.06, kf - H * 0.36);
    x.rotate(-0.15);
    x.fillStyle = 'rgb(200,170,90)';
    x.fillRect(0, -H * 0.025, W * 0.09 * scope, H * 0.05);
    x.restore();
  }
  // the umbrella pops just before the drops
  const umb = smooth((tt - 2.6) / 0.3);
  if (umb > 0.01) {
    x.strokeStyle = 'rgb(210,210,220)';
    x.lineWidth = Math.max(1.6, H * 0.018);
    x.beginPath();
    x.moveTo(kx + H * 0.06, kf - H * 0.25);
    x.lineTo(kx + H * 0.06, kf - H * 0.42);
    x.stroke();
    x.fillStyle = 'rgb(90,170,240)';
    x.beginPath();
    x.arc(kx + H * 0.06, kf - H * 0.42, H * 0.14 * umb, Math.PI, 0);
    x.fill();
  }
  // the rain cloud rolls in from the far right, low under the badge row
  const roll = smooth((tt - 0.6) / 2.6);
  const cx = lerp(W * 1.05, W * 0.3, roll);
  const cy = H * 0.5;
  disc(x, cx - W * 0.05, cy + H * 0.02, H * 0.09, 'rgb(90,95,115)');
  disc(x, cx, cy - H * 0.02, H * 0.12, 'rgb(100,105,125)');
  disc(x, cx + W * 0.06, cy + H * 0.02, H * 0.09, 'rgb(90,95,115)');
  // raindrops: separate dots, falling once the cloud is close
  for (let i = 0; i < 46; i++) {
    const st = 2.4 + rnd(i, 1) * 2.0;
    const u = (tt - st) / 0.7;
    if (u < 0 || u > 1) continue;
    const g0 = smooth((st - 0.6) / 2.6);
    const rx = lerp(W * 1.05, W * 0.3, g0) + (rnd(i, 2) - 0.5) * W * 0.16;
    disc(x, rx, cy + H * 0.08 + u * (floor - cy - H * 0.1), dot(S), 'rgba(140,190,250,' + (1 - u * 0.5).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
