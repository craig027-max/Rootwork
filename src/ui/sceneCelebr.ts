/* Celebr (honor) — a ~7s story scene: a dark stage with an empty podium; a kid steps up, a spotlight snaps on, a gold medal lowers around their neck and a crowd of separate confetti dots rains down; then three pictograms (Celebrate, Celebrity, Celebration) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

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
function starShape(x: CanvasRenderingContext2D, px: number, py: number, r: number, col: string): void {
  x.fillStyle = col;
  x.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const d = i % 2 ? r * 0.45 : r;
    if (i === 0) x.moveTo(px + Math.cos(a) * d, py + Math.sin(a) * d);
    else x.lineTo(px + Math.cos(a) * d, py + Math.sin(a) * d);
  }
  x.closePath();
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, -R * 0.15, -R * 0.15, R * 0.3, 'rgb(240,90,120)');
    disc(x, R * 0.22, -R * 0.05, R * 0.26, 'rgb(120,200,250)');
    x.strokeStyle = 'rgb(220,220,230)';
    x.lineWidth = Math.max(1.2, R * 0.05);
    x.beginPath();
    x.moveTo(-R * 0.15, R * 0.15);
    x.lineTo(0, R * 0.6);
    x.moveTo(R * 0.22, R * 0.2);
    x.lineTo(0, R * 0.6);
    x.stroke();
  } else if (kind === 1) {
    starShape(x, 0, 0, R * 0.6, 'rgb(250,210,80)');
  } else {
    x.fillStyle = 'rgb(240,180,200)';
    x.fillRect(-R * 0.5, -R * 0.05, R, R * 0.5);
    x.fillStyle = 'rgb(250,250,250)';
    x.fillRect(-R * 0.5, -R * 0.05, R, R * 0.12);
    for (let k = -1; k <= 1; k++) {
      x.fillStyle = 'rgb(200,200,250)';
      x.fillRect(k * R * 0.3 - R * 0.04, -R * 0.35, R * 0.08, R * 0.3);
      disc(x, k * R * 0.3, -R * 0.42, R * 0.07, 'rgb(250,190,60)');
    }
  }
}

const LABELS = ['Celebrate', 'Celebrity', 'Celebration'];

export const celebr: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,10,22)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  const px = W * 0.5;
  const ptop = floor - H * 0.14;
  const spot = smooth((tt - 1.5) / 0.3);
  if (spot > 0.01) {
    x.fillStyle = 'rgba(255,240,180,' + (0.18 * spot).toFixed(3) + ')';
    x.beginPath();
    x.moveTo(px - W * 0.03, H * 0.36);
    x.lineTo(px + W * 0.03, H * 0.36);
    x.lineTo(px + W * 0.13, floor);
    x.lineTo(px - W * 0.13, floor);
    x.closePath();
    x.fill();
  }
  x.fillStyle = 'rgb(200,160,60)';
  x.fillRect(px - W * 0.08, ptop, W * 0.16, H * 0.14);
  x.fillStyle = 'rgb(150,150,165)';
  x.fillRect(px - W * 0.2, floor - H * 0.09, W * 0.12, H * 0.09);
  x.fillRect(px + W * 0.08, floor - H * 0.06, W * 0.12, H * 0.06);
  starShape(x, px, ptop + H * 0.07, H * 0.06, 'rgb(255,240,180)');
  // the kid hops up onto the top step
  const hop = smooth((tt - 0.5) / 0.8);
  const kx = lerp(W * 0.15, px, hop);
  const kf = lerp(floor, ptop, hop) - Math.sin(hop * Math.PI) * H * 0.1;
  const s = H * 0.36;
  kid(x, kx, kf, s, 'rgb(120,180,240)', smooth((tt - 2.2) / 0.4));
  // the medal lowers on
  const md = easeBack((tt - 1.9) / 0.5);
  if (md > 0.01 && hop > 0.99) {
    const my = lerp(H * 0.38, kf - s * 0.55, Math.min(1, md));
    x.strokeStyle = 'rgb(60,120,240)';
    x.lineWidth = Math.max(1.6, H * 0.016);
    x.beginPath();
    x.moveTo(kx - s * 0.12, my - s * 0.2);
    x.lineTo(kx, my);
    x.lineTo(kx + s * 0.12, my - s * 0.2);
    x.stroke();
    disc(x, kx, my + s * 0.05, s * 0.08, 'rgb(250,200,60)');
  }
  // confetti: separate dots falling on both sides
  const cols = ['250,90,110', '250,210,80', '120,200,250', '140,230,150', '220,140,250'];
  for (let i = 0; i < 50; i++) {
    const st = 2.0 + rnd(i, 1) * 1.8;
    const u = (tt - st) / 1.5;
    if (u < 0 || u > 1) continue;
    const side = i % 2 ? 1 : -1;
    const cx = px + side * W * (0.12 + rnd(i, 2) * 0.35) + Math.sin(u * 6 + i) * W * 0.01;
    const cy = H * (0.4 + rnd(i, 3) * 0.1) + u * H * 0.5;
    disc(x, cx, cy, dot(S), 'rgba(' + cols[i % 5] + ',' + (1 - u * 0.6).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
