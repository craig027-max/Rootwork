/* Quer (search) — a ~7s story scene: a dark attic full of boxes; a flashlight beam sweeps left and right, dust motes glitter in it as separate specks, and it lands on a lost teddy bear peeking from a box; then three pictograms (Query, Querulous, Conquer) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
function bubble(x: CanvasRenderingContext2D, px: number, py: number, r: number, col: string, tail: number): void {
  x.fillStyle = col;
  x.beginPath();
  x.ellipse(px, py, r, r * 0.7, 0, 0, Math.PI * 2);
  x.fill();
  x.beginPath();
  x.moveTo(px + tail * r * 0.3, py + r * 0.4);
  x.lineTo(px + tail * r * 0.7, py + r * 1.0);
  x.lineTo(px + tail * r * 0.6, py + r * 0.3);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    bubble(x, 0, -R * 0.1, R * 0.5, 'rgb(150,210,250)', -1);
    x.strokeStyle = 'rgb(20,40,70)';
    x.lineWidth = Math.max(1.6, R * 0.1);
    x.beginPath();
    x.arc(0, -R * 0.2, R * 0.15, Math.PI, Math.PI * 2.4);
    x.lineTo(0, R * 0.02);
    x.stroke();
    disc(x, 0, R * 0.14, R * 0.05, 'rgb(20,40,70)');
  } else if (kind === 1) {
    face(x, R, 'rgb(250,190,120)', -1, 1);
  } else {
    x.fillStyle = 'rgb(90,170,100)';
    x.beginPath();
    x.ellipse(0, R * 0.55, R * 0.6, R * 0.35, 0, Math.PI, 0);
    x.fill();
    x.fillStyle = 'rgb(220,220,230)';
    x.fillRect(-R * 0.04, -R * 0.55, R * 0.08, R * 0.8);
    x.fillStyle = 'rgb(240,90,90)';
    x.beginPath();
    x.moveTo(R * 0.04, -R * 0.55);
    x.lineTo(R * 0.5, -R * 0.4);
    x.lineTo(R * 0.04, -R * 0.25);
    x.fill();
  }
}

const LABELS = ['Query', 'Querulous', 'Conquer'];

export const quer: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,8,10)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  x.fillStyle = 'rgb(55,40,30)';
  x.fillRect(0, floor - H * 0.05, W, H * 0.05);
  // boxes
  const boxes = [[0.08, 0.3], [0.2, 0.22], [0.36, 0.34], [0.56, 0.26], [0.72, 0.3], [0.88, 0.24]] as const;
  for (const [bx, bh] of boxes) {
    x.fillStyle = 'rgb(120,90,60)';
    x.fillRect(W * bx - W * 0.055, floor - H * 0.05 - H * bh, W * 0.11, H * bh);
    x.fillStyle = 'rgb(150,115,80)';
    x.fillRect(W * bx - W * 0.055, floor - H * 0.05 - H * bh, W * 0.11, H * 0.04);
  }
  // the teddy peeks from the box at 0.72
  const tx = W * 0.72;
  const ty = floor - H * 0.35 - H * 0.07;
  disc(x, tx - H * 0.08, ty - H * 0.06, H * 0.04, 'rgb(170,110,70)');
  disc(x, tx + H * 0.08, ty - H * 0.06, H * 0.04, 'rgb(170,110,70)');
  disc(x, tx, ty, H * 0.09, 'rgb(170,110,70)');
  disc(x, tx - H * 0.03, ty - H * 0.01, H * 0.015, 'rgb(20,15,15)');
  disc(x, tx + H * 0.03, ty - H * 0.01, H * 0.015, 'rgb(20,15,15)');
  disc(x, tx, ty + H * 0.03, H * 0.025, 'rgb(220,180,140)');
  // darkness, with the flashlight beam cut out as a bright cone
  const sweep = tt < 2.6 ? Math.sin((tt - 0.5) * 2.6) : 1;
  const on = smooth((tt - 0.4) / 0.2);
  const aim = lerp(W * 0.5, tt < 2.6 ? W * 0.5 + sweep * W * 0.3 : tx, tt < 2.6 ? 1 : smooth((tt - 2.6) / 0.4));
  const lx = W * 0.5;
  const ly = floor;
  x.fillStyle = 'rgba(5,5,10,0.78)';
  x.beginPath();
  x.rect(0, H * 0.34, W, H * 0.66);
  x.moveTo(lx, ly);
  x.lineTo(aim + W * 0.08, ty - H * 0.12);
  x.lineTo(aim - W * 0.08, ty - H * 0.12);
  x.closePath();
  if (on > 0.5) x.fill('evenodd');
  else x.fill();
  x.fillStyle = 'rgb(200,200,210)';
  x.fillRect(lx - W * 0.015, floor - H * 0.1, W * 0.03, H * 0.1);
  // dust motes inside the beam: separate dots
  for (let i = 0; i < 46; i++) {
    const v = rnd(i, 1);
    const w = (rnd(i, 2) - 0.5) * 2;
    const bx = lerp(lx, aim + w * W * 0.08, v);
    const by = lerp(ly, ty - H * 0.12, v) + Math.sin(tt * 2 + i) * H * 0.02;
    const tw = 0.5 + 0.5 * Math.sin(tt * 4 + i * 1.7);
    if (on < 0.5 || tt > 4.3) continue;
    disc(x, bx, by, dot(S), 'rgba(255,240,200,' + (0.8 * tw).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
