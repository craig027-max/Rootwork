/* Ob (against / in the way) — a ~7s story scene: a toy car zooms along a road toward a tall wall of blocks standing right in its path; it bumps into the wall, stops short and rocks back, the blocks wobble and dust puffs out as separate dots, and a little stop flag pops up; then three pictograms (Obstacle, Object, Obstruct) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(240,240,245)';
    x.fillRect(-R * 0.45, -R * 0.1, R * 0.9, R * 0.12);
    x.fillStyle = 'rgb(240,90,90)';
    for (let k = 0; k < 3; k++) x.fillRect(-R * 0.35 + k * R * 0.3, -R * 0.1, R * 0.12, R * 0.12);
    x.fillStyle = 'rgb(180,180,195)';
    x.fillRect(-R * 0.4, R * 0.02, R * 0.06, R * 0.4);
    x.fillRect(R * 0.34, R * 0.02, R * 0.06, R * 0.4);
  } else if (kind === 1) {
    x.fillStyle = 'rgb(120,180,250)';
    x.beginPath();
    x.moveTo(-R * 0.35, -R * 0.15);
    x.lineTo(0, -R * 0.35);
    x.lineTo(R * 0.35, -R * 0.15);
    x.lineTo(0, R * 0.05);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(80,140,220)';
    x.beginPath();
    x.moveTo(-R * 0.35, -R * 0.15);
    x.lineTo(0, R * 0.05);
    x.lineTo(0, R * 0.45);
    x.lineTo(-R * 0.35, R * 0.25);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(60,110,190)';
    x.beginPath();
    x.moveTo(R * 0.35, -R * 0.15);
    x.lineTo(0, R * 0.05);
    x.lineTo(0, R * 0.45);
    x.lineTo(R * 0.35, R * 0.25);
    x.closePath();
    x.fill();
  } else {
    x.fillStyle = 'rgb(250,150,50)';
    x.fillRect(-R * 0.5, -R * 0.2, R, R * 0.26);
    x.fillStyle = 'rgb(250,250,250)';
    for (let k = 0; k < 3; k++) {
      x.beginPath();
      x.moveTo(-R * 0.4 + k * R * 0.32, -R * 0.2);
      x.lineTo(-R * 0.28 + k * R * 0.32, -R * 0.2);
      x.lineTo(-R * 0.4 + k * R * 0.32, R * 0.06);
      x.lineTo(-R * 0.52 + k * R * 0.32, R * 0.06);
      x.closePath();
      x.fill();
    }
    x.fillStyle = 'rgb(180,180,195)';
    x.fillRect(-R * 0.4, R * 0.06, R * 0.07, R * 0.38);
    x.fillRect(R * 0.33, R * 0.06, R * 0.07, R * 0.38);
  }
}

const LABELS = ['Obstacle', 'Object', 'Obstruct'];

export const ob: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(18,18,28)';
  x.fillRect(0, 0, W, H);

  const road = H * 0.86;
  x.fillStyle = 'rgb(70,70,85)';
  x.fillRect(0, road - H * 0.02, W, H * 0.1);
  x.fillStyle = 'rgb(240,220,110)';
  for (let k = 0; k < 8; k++) x.fillRect(W * (0.03 + k * 0.12), road + H * 0.025, W * 0.05, H * 0.012);
  // the wall of blocks in the way
  const hit = 2.0;
  const wob = tt > hit && !still ? Math.sin((tt - hit) * 22) * Math.exp(-(tt - hit) * 2.5) * 0.08 : 0;
  const wx = W * 0.68;
  const cols = ['rgb(240,100,110)', 'rgb(120,190,250)', 'rgb(250,210,90)'];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 2; c++) {
      x.save();
      x.translate(wx + c * W * 0.06 + W * 0.03, road - H * 0.04 - r * H * 0.1 - H * 0.05);
      x.rotate(wob * (r + 1) * (c === 0 ? 1 : -1));
      x.fillStyle = cols[(r + c) % 3] ?? 'rgb(200,200,210)';
      x.fillRect(-W * 0.028, -H * 0.045, W * 0.056, H * 0.09);
      x.restore();
    }
  }
  // the car: zooms in, bumps, rocks back
  const drive = smooth(Math.min(1, (tt - 0.4) / 1.6));
  const rock = tt > hit ? Math.sin(Math.min(1, (tt - hit) / 0.5) * Math.PI) * W * 0.04 : 0;
  const cx = lerp(W * 0.05, wx - W * 0.08, drive) - rock;
  x.fillStyle = 'rgb(120,200,120)';
  x.fillRect(cx - W * 0.07, road - H * 0.1, W * 0.14, H * 0.07);
  x.fillRect(cx - W * 0.04, road - H * 0.16, W * 0.07, H * 0.06);
  disc(x, cx - W * 0.04, road - H * 0.02, H * 0.035, 'rgb(30,30,40)');
  disc(x, cx + W * 0.04, road - H * 0.02, H * 0.035, 'rgb(30,30,40)');
  // stop flag pops up
  const flag = smooth((tt - 2.6) / 0.3);
  if (flag > 0) {
    x.fillStyle = 'rgb(200,200,210)';
    x.fillRect(wx - W * 0.03, road - H * 0.12 - H * 0.2 * flag, W * 0.006, H * 0.2 * flag);
    x.fillStyle = 'rgb(240,80,80)';
    x.fillRect(wx - W * 0.024, road - H * 0.12 - H * 0.2 * flag, W * 0.04 * flag, H * 0.05);
  }
  // dust: separate dots puffing out at the bump
  for (let i = 0; i < 50; i++) {
    const st = hit + rnd(i, 1) * 0.6;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const a = Math.PI * (0.6 + rnd(i, 2) * 0.9);
    const rr = H * (0.05 + 0.2 * u);
    disc(x, wx - W * 0.01 + Math.cos(a) * rr * 1.4, road - H * 0.08 + Math.sin(a) * rr * 0.8, dot(S), 'rgba(200,190,170,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
