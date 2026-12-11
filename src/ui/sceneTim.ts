/* Tim (alarm) — a ~7s story scene: a little mouse peeks out of a hole in the wall; a huge cat shadow slides across, the mouse trembles with separate sweat specks and darts back inside; then three pictograms (Timid, Intimidate, Timorous) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function face(x: CanvasRenderingContext2D, R: number, col: string, mouth: number, brow: number): void {
  disc(x, 0, 0, R * 0.55, col);
  disc(x, -R * 0.18, -R * 0.1, R * 0.07, 'rgb(30,25,35)');
  disc(x, R * 0.18, -R * 0.1, R * 0.07, 'rgb(30,25,35)');
  x.strokeStyle = 'rgb(30,25,35)';
  x.lineWidth = Math.max(1.4, R * 0.08);
  x.beginPath();
  if (mouth >= 0) x.arc(0, R * 0.08, R * 0.25, 0.3, Math.PI - 0.3);
  else x.arc(0, R * 0.38, R * 0.22, Math.PI + 0.4, -0.4);
  if (brow !== 0) {
    x.moveTo(-R * 0.32, -R * 0.3 - brow * R * 0.08);
    x.lineTo(-R * 0.08, -R * 0.22 + brow * R * 0.06);
    x.moveTo(R * 0.32, -R * 0.3 - brow * R * 0.08);
    x.lineTo(R * 0.08, -R * 0.22 + brow * R * 0.06);
  }
  x.stroke();
}

function mouse(x: CanvasRenderingContext2D, px: number, py: number, s: number): void {
  x.fillStyle = 'rgb(170,170,185)';
  x.beginPath();
  x.ellipse(px, py, s * 0.5, s * 0.32, 0, 0, Math.PI * 2);
  x.fill();
  disc(x, px - s * 0.2, py - s * 0.35, s * 0.18, 'rgb(220,170,180)');
  disc(x, px + s * 0.2, py - s * 0.35, s * 0.18, 'rgb(220,170,180)');
  disc(x, px - s * 0.15, py - s * 0.05, s * 0.07, 'rgb(20,20,30)');
  disc(x, px + s * 0.15, py - s * 0.05, s * 0.07, 'rgb(20,20,30)');
  disc(x, px, py + s * 0.1, s * 0.07, 'rgb(240,140,160)');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(60,40,30)';
    x.beginPath();
    x.arc(0, R * 0.5, R * 0.55, Math.PI, 0);
    x.fill();
    mouse(x, 0, R * 0.25, R * 0.6);
  } else if (kind === 1) {
    disc(x, -R * 0.1, -R * 0.05, R * 0.5, 'rgb(90,80,110)');
    disc(x, -R * 0.25, -R * 0.15, R * 0.08, 'rgb(250,220,90)');
    disc(x, R * 0.05, -R * 0.15, R * 0.08, 'rgb(250,220,90)');
    disc(x, R * 0.42, R * 0.4, R * 0.15, 'rgb(250,200,150)');
  } else {
    x.save();
    x.scale(0.9, 0.9);
    face(x, R, 'rgb(170,210,250)', -1, -1);
    x.restore();
    disc(x, R * 0.42, -R * 0.35, R * 0.08, 'rgb(150,200,250)');
  }
}

const LABELS = ['Timid', 'Intimidate', 'Timorous'];

export const tim: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(26,18,16)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  // wall baseboard and mouse hole on the left
  x.fillStyle = 'rgb(90,60,45)';
  x.fillRect(0, floor - H * 0.08, W, H * 0.08);
  const hx = W * 0.2;
  x.fillStyle = 'rgb(8,6,6)';
  x.beginPath();
  x.arc(hx, floor, H * 0.26, Math.PI, 0);
  x.fill();
  // the mouse peeks out, trembles, then darts back
  const peek = smooth((tt - 0.4) / 0.5) * (1 - smooth((tt - 3.0) / 0.3));
  const shake = tt > 2.2 && tt < 3.0 && !still ? Math.sin(tt * 60) * H * 0.01 : 0;
  if (peek > 0.01) mouse(x, hx + peek * W * 0.06 + shake, floor - H * 0.12, H * 0.3);
  // the cat shadow slides in from the right
  const cs = smooth((tt - 1.2) / 1.2) * (1 - smooth((tt - 3.6) / 0.6));
  if (cs > 0.01) {
    const cx = lerp(W * 1.15, W * 0.68, cs);
    x.fillStyle = 'rgba(0,0,0,0.65)';
    x.beginPath();
    x.ellipse(cx, floor - H * 0.3, W * 0.13, H * 0.3, 0, 0, Math.PI * 2);
    x.fill();
    x.beginPath();
    x.moveTo(cx - W * 0.09, floor - H * 0.5);
    x.lineTo(cx - W * 0.06, floor - H * 0.68);
    x.lineTo(cx - W * 0.02, floor - H * 0.56);
    x.moveTo(cx + W * 0.09, floor - H * 0.5);
    x.lineTo(cx + W * 0.06, floor - H * 0.68);
    x.lineTo(cx + W * 0.02, floor - H * 0.56);
    x.fill();
    disc(x, cx - W * 0.04, floor - H * 0.4, H * 0.035, 'rgba(250,220,90,' + cs.toFixed(3) + ')');
    disc(x, cx + W * 0.04, floor - H * 0.4, H * 0.035, 'rgba(250,220,90,' + cs.toFixed(3) + ')');
  }
  // sweat specks fly off the trembling mouse: separate dots
  for (let i = 0; i < 40; i++) {
    const st = 2.0 + rnd(i, 1) * 1.1;
    const u = (tt - st) / 0.6;
    if (u < 0 || u > 1) continue;
    const a = -Math.PI * (0.1 + rnd(i, 2) * 0.8);
    const d = u * H * (0.12 + rnd(i, 3) * 0.2);
    disc(x, hx + W * 0.06 + Math.cos(a) * d * 1.4, floor - H * 0.22 + Math.sin(a) * d, dot(S), 'rgba(160,210,250,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
