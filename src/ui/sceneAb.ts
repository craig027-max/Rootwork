/* Ab (away) — a ~7s story scene: a kid holds a red balloon; the string slips, and the balloon floats up and away to the far side, shrinking smaller and smaller, while the kid reaches after it and separate twinkle specks mark its path; then three pictograms (Absent, Abnormal, Abduct) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
  if (smile >= 0) x.arc(px, foot - s * 0.84, s * 0.08, 0.3 - smile * 0.2, Math.PI - 0.3 + smile * 0.2);
  else x.arc(px, foot - s * 0.74, s * 0.07, Math.PI + 0.4, -0.4);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(170,120,80)';
    x.fillRect(-R * 0.35, -R * 0.55, R * 0.12, R * 1.0);
    x.fillRect(-R * 0.35, R * 0.0, R * 0.7, R * 0.12);
    x.fillRect(R * 0.23, R * 0.0, R * 0.12, R * 0.5);
    x.fillRect(-R * 0.35, R * 0.0, R * 0.12, R * 0.5);
  } else if (kind === 1) {
    x.fillStyle = 'rgb(140,220,160)';
    x.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      const d = R * (0.35 + (i % 3 === 0 ? 0.2 : i % 2 ? 0.05 : 0.12));
      if (i === 0) x.moveTo(Math.cos(a) * d, Math.sin(a) * d);
      else x.lineTo(Math.cos(a) * d, Math.sin(a) * d);
    }
    x.closePath();
    x.fill();
  } else {
    x.fillStyle = 'rgba(200,250,180,0.35)';
    x.beginPath();
    x.moveTo(-R * 0.15, -R * 0.2);
    x.lineTo(R * 0.15, -R * 0.2);
    x.lineTo(R * 0.4, R * 0.55);
    x.lineTo(-R * 0.4, R * 0.55);
    x.fill();
    x.fillStyle = 'rgb(170,180,200)';
    x.beginPath();
    x.ellipse(0, -R * 0.3, R * 0.55, R * 0.15, 0, 0, Math.PI * 2);
    x.fill();
    disc(x, 0, -R * 0.4, R * 0.18, 'rgb(150,220,250)');
    x.fillStyle = 'rgb(200,150,100)';
    x.fillRect(-R * 0.12, R * 0.15, R * 0.24, R * 0.2);
  }
}

const LABELS = ['Absent', 'Abnormal', 'Abduct'];

export const abPre: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(12,14,30)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  x.fillStyle = 'rgb(35,55,40)';
  x.fillRect(0, floor - H * 0.05, W, H * 0.05);
  const kx = W * 0.18;
  const s = H * 0.5;
  const go = smooth((tt - 1.0) / 2.6);
  kid(x, kx, floor - H * 0.03, s, 'rgb(120,180,240)', go > 0.15 ? -1 : 1);
  // the arm reaches up after the balloon
  const reach = smooth((tt - 1.2) / 0.4);
  x.strokeStyle = 'rgb(250,200,150)';
  x.lineWidth = Math.max(2, s * 0.09);
  x.beginPath();
  x.moveTo(kx + s * 0.15, floor - H * 0.03 - s * 0.6);
  x.lineTo(kx + s * 0.3 + reach * s * 0.1, floor - H * 0.03 - s * (0.75 + reach * 0.15));
  x.stroke();
  // the balloon drifts away up and to the far right, shrinking
  const bx = lerp(kx + s * 0.35, W * 0.92, go);
  const by = lerp(floor - s * 1.1, H * 0.48, go) - Math.sin(go * Math.PI) * H * 0.05;
  const br = H * 0.11 * (1 - go * 0.75);
  x.strokeStyle = 'rgb(200,200,210)';
  x.lineWidth = 1.2;
  x.beginPath();
  x.moveTo(bx, by + br);
  x.lineTo(go < 0.02 ? kx + s * 0.32 : bx - br * 0.3, go < 0.02 ? floor - s * 0.75 : by + br * 3);
  x.stroke();
  x.fillStyle = 'rgb(240,70,80)';
  x.beginPath();
  x.ellipse(bx, by, br * 0.85, br, 0, 0, Math.PI * 2);
  x.fill();
  // twinkle specks along its path: separate dots
  for (let i = 0; i < 44; i++) {
    const st = 1.2 + rnd(i, 1) * 2.6;
    const u = (tt - st) / 1.0;
    if (u < 0 || u > 1) continue;
    const g = smooth((st - 1.0) / 2.6);
    const sx = lerp(kx + s * 0.35, W * 0.92, g) + (rnd(i, 2) - 0.5) * W * 0.08;
    const sy = lerp(floor - s * 1.1, H * 0.48, g) + (rnd(i, 3) - 0.3) * H * 0.2 + u * H * 0.08;
    disc(x, sx, sy, dot(S), 'rgba(255,230,180,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
