/* Grav (heavy) — a ~7s story scene: a little ball rests on one end of a seesaw in the dark; a huge
   iron weight is lowered from a crane hook, drops on the other end with a thud and a puff of separate
   dust specks, and the ball is flung high into the air; then three pictograms (Aggravate,
   Aggravation, Grievous) snap together. No words unless opts.reveal; reduced motion is one calm
   frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    // a grumpy storm cloud with a bolt
    disc(x, -R * 0.2, -R * 0.15, R * 0.3, 'rgb(150,150,170)');
    disc(x, R * 0.2, -R * 0.2, R * 0.33, 'rgb(150,150,170)');
    x.fillStyle = 'rgb(150,150,170)';
    x.fillRect(-R * 0.5, -R * 0.15, R * 1.0, R * 0.25);
    x.fillStyle = 'rgb(250,210,70)';
    x.beginPath();
    x.moveTo(R * 0.05, R * 0.1);
    x.lineTo(-R * 0.15, R * 0.4);
    x.lineTo(0, R * 0.38);
    x.lineTo(-R * 0.08, R * 0.6);
    x.lineTo(R * 0.2, R * 0.28);
    x.lineTo(R * 0.05, R * 0.3);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    // a tangled scribble
    x.strokeStyle = 'rgb(240,110,100)';
    x.lineWidth = Math.max(1.4, R * 0.09);
    x.beginPath();
    for (let k = 0; k <= 40; k++) {
      const a = k * 0.6;
      const r = R * (0.2 + 0.3 * Math.abs(Math.sin(k * 0.37)));
      const px = Math.cos(a) * r;
      const py = Math.sin(a * 1.3) * r;
      if (k === 0) x.moveTo(px, py);
      else x.lineTo(px, py);
    }
    x.stroke();
  } else {
    // a cracked heart
    x.fillStyle = 'rgb(230,80,100)';
    x.beginPath();
    x.moveTo(0, R * 0.5);
    x.bezierCurveTo(-R * 0.8, 0, -R * 0.4, -R * 0.65, 0, -R * 0.25);
    x.bezierCurveTo(R * 0.4, -R * 0.65, R * 0.8, 0, 0, R * 0.5);
    x.fill();
    x.strokeStyle = 'rgb(20,28,40)';
    x.lineWidth = Math.max(1.6, R * 0.1);
    x.beginPath();
    x.moveTo(0, -R * 0.25);
    x.lineTo(-R * 0.1, 0);
    x.lineTo(R * 0.08, R * 0.15);
    x.lineTo(0, R * 0.45);
    x.stroke();
  }
}

const LABELS = ['Aggravate', 'Aggravation', 'Grievous'];

export const grav: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,10,22)';
  x.fillRect(0, 0, W, H);

  const ground = H * 0.94;
  x.fillStyle = 'rgb(60,60,75)';
  x.fillRect(0, ground, W, H - ground);
  const px = W * 0.5;
  const pivotY = ground - H * 0.14;
  const half = W * 0.22;
  const thud = 2.3;
  const drop = smooth((tt - 0.8) / 1.0);
  const fall = Math.min(1, Math.max(0, (tt - 1.9) / 0.4));
  const tilt = smooth((tt - thud) / 0.15) * 0.28;
  // the pivot
  x.fillStyle = 'rgb(130,130,150)';
  x.beginPath();
  x.moveTo(px - H * 0.08, ground);
  x.lineTo(px, pivotY);
  x.lineTo(px + H * 0.08, ground);
  x.fill();
  // the plank
  x.save();
  x.translate(px, pivotY);
  x.rotate(tilt);
  x.fillStyle = 'rgb(190,140,90)';
  x.fillRect(-half, -H * 0.03, half * 2, H * 0.05);
  x.restore();
  const endY = (side: number): number => pivotY + Math.sin(tilt) * half * side;
  // the weight is lowered on a rope, then drops
  const wx = px + half * 0.8;
  const ws = H * 0.26;
  const hangY = lerp(-ws, H * 0.18, drop);
  const wy = fall > 0 ? lerp(hangY, endY(0.8) - H * 0.03 - ws, fall * fall) : hangY;
  if (fall <= 0) {
    x.strokeStyle = 'rgb(180,180,190)';
    x.lineWidth = 1.5;
    x.beginPath();
    x.moveTo(wx, 0);
    x.lineTo(wx, hangY);
    x.stroke();
  }
  x.fillStyle = 'rgb(70,75,90)';
  x.beginPath();
  x.moveTo(wx - ws * 0.35, wy);
  x.lineTo(wx + ws * 0.35, wy);
  x.lineTo(wx + ws * 0.55, wy + ws);
  x.lineTo(wx - ws * 0.55, wy + ws);
  x.closePath();
  x.fill();
  disc(x, wx, wy - ws * 0.05, ws * 0.12, 'rgb(70,75,90)');
  // the ball is flung up and comes back down beyond the plank
  const bx0 = px - half * 0.8;
  const fling = (tt - thud) / 1.6;
  let bx = bx0;
  let by = endY(-0.8) - H * 0.09;
  if (fling > 0) {
    const u = Math.min(1, fling);
    bx = lerp(bx0, W * 0.08, u);
    by = lerp(endY(-0.8) - H * 0.09, ground - H * 0.09, u) - Math.sin(u * Math.PI) * H * 0.55;
  }
  disc(x, bx, by, H * 0.09, 'rgb(240,90,90)');
  // the thud: a puff of separate dust specks
  for (let i = 0; i < 28; i++) {
    const st = thud + rnd(i, 1) * 0.25;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const dir = (rnd(i, 2) - 0.5) * 2;
    disc(x, wx + dir * (ws * 0.5 + u * W * 0.1), ground - Math.sin(u * Math.PI) * H * (0.05 + rnd(i, 3) * 0.15) - H * 0.02, dot(S), 'rgba(200,190,180,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
