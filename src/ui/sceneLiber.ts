/* Liber (liberty) — a ~7s story scene: a little bird sits in a shut cage; a key turns the lock, the door swings open, and the bird flies out and away, shedding separate feather specks; then three pictograms (Liberty, Liberate, Liberal) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(200,170,110)';
    x.beginPath();
    x.moveTo(-R * 0.15, -R * 0.1);
    x.lineTo(R * 0.15, -R * 0.1);
    x.lineTo(R * 0.06, R * 0.6);
    x.lineTo(-R * 0.06, R * 0.6);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(250,170,60)';
    x.beginPath();
    x.moveTo(-R * 0.22, -R * 0.12);
    x.quadraticCurveTo(-R * 0.25, -R * 0.45, 0, -R * 0.65);
    x.quadraticCurveTo(R * 0.25, -R * 0.45, R * 0.22, -R * 0.12);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(250,200,80)';
    x.fillRect(-R * 0.4, -R * 0.05, R * 0.8, R * 0.6);
    x.strokeStyle = 'rgb(200,210,230)';
    x.lineWidth = Math.max(1.8, R * 0.13);
    x.beginPath();
    x.arc(-R * 0.45, -R * 0.1, R * 0.28, Math.PI, Math.PI * 2);
    x.stroke();
  } else {
    disc(x, 0, R * 0.25, R * 0.38, 'rgb(250,200,150)');
    x.fillStyle = 'rgb(14,20,34)';
    x.fillRect(-R * 0.45, -R * 0.2, R * 0.9, R * 0.35);
    x.fillStyle = 'rgb(240,90,120)';
    x.beginPath();
    x.moveTo(0, R * 0.1);
    x.bezierCurveTo(-R * 0.45, -R * 0.2, -R * 0.2, -R * 0.55, 0, -R * 0.3);
    x.bezierCurveTo(R * 0.2, -R * 0.55, R * 0.45, -R * 0.2, 0, R * 0.1);
    x.fill();
  }
}

function bird(x: CanvasRenderingContext2D, px: number, py: number, s: number, flap: number): void {
  disc(x, px, py, s * 0.4, 'rgb(250,200,70)');
  disc(x, px + s * 0.35, py - s * 0.2, s * 0.25, 'rgb(250,200,70)');
  disc(x, px + s * 0.42, py - s * 0.24, s * 0.06, 'rgb(30,30,40)');
  x.fillStyle = 'rgb(240,130,60)';
  x.beginPath();
  x.moveTo(px + s * 0.58, py - s * 0.22);
  x.lineTo(px + s * 0.75, py - s * 0.15);
  x.lineTo(px + s * 0.56, py - s * 0.1);
  x.fill();
  x.fillStyle = 'rgb(230,170,50)';
  x.beginPath();
  x.ellipse(px - s * 0.05, py - s * 0.2 * flap, s * 0.35, s * 0.15, -0.6 * flap, 0, Math.PI * 2);
  x.fill();
}

const LABELS = ['Liberty', 'Liberate', 'Liberal'];

export const liber: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,16,30)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  const cx = W * 0.2;
  const cw = W * 0.18;
  const ch = H * 0.44;
  const top = floor - ch;
  const door = smooth((tt - 1.6) / 0.6);
  const fly = smooth((tt - 2.2) / 1.8);
  // bird inside, then flying out to the right
  const bx = lerp(cx, W * 0.82, fly);
  const by = lerp(floor - ch * 0.35, H * 0.6, fly) - Math.sin(fly * Math.PI) * H * 0.15;
  bird(x, bx, by, H * 0.22, fly > 0 && !still ? Math.sin(tt * 16) : 0.3);
  // the cage
  x.strokeStyle = 'rgb(200,200,215)';
  x.lineWidth = Math.max(1.8, H * 0.02);
  x.beginPath();
  for (let k = 0; k <= 6; k++) {
    const bxk = cx - cw / 2 + k * cw / 6;
    if (k === 6 && door > 0) continue;
    x.moveTo(bxk, top);
    x.lineTo(bxk, floor);
  }
  x.moveTo(cx - cw / 2, top);
  x.lineTo(cx + cw / 2, top);
  x.moveTo(cx - cw / 2, floor);
  x.lineTo(cx + cw / 2, floor);
  x.stroke();
  x.beginPath();
  x.ellipse(cx, top, cw * 0.5, H * 0.08, 0, Math.PI, 0);
  x.stroke();
  // the door swings out on the right side
  const dx = cx + cw / 2;
  const dw = cw * 0.45 * Math.cos(door * 1.3);
  x.fillStyle = 'rgba(200,200,215,0.25)';
  x.fillRect(dx - (door > 0 ? 0 : cw * 0.45), floor - ch * 0.7, door > 0 ? dw : cw * 0.45, ch * 0.5);
  // the key turns in the lock
  const kv = smooth((tt - 0.6) / 0.6) * (1 - smooth((tt - 1.8) / 0.4));
  if (kv > 0.01) {
    x.save();
    x.translate(dx + W * 0.04, floor - ch * 0.45);
    x.rotate(smooth((tt - 1.1) / 0.4) * Math.PI / 2);
    x.globalAlpha = kv;
    disc(x, W * 0.03, 0, H * 0.05, 'rgb(250,200,80)');
    x.fillStyle = 'rgb(250,200,80)';
    x.fillRect(-W * 0.02, -H * 0.012, W * 0.05, H * 0.024);
    x.globalAlpha = 1;
    x.restore();
  }
  // feather specks behind the bird: separate dots
  for (let i = 0; i < 36; i++) {
    const st = 2.2 + rnd(i, 1) * 1.8;
    const u = (tt - st) / 1.0;
    if (u < 0 || u > 1) continue;
    const f = smooth((st - 2.2) / 1.8);
    const fx = lerp(cx, W * 0.82, f) + (rnd(i, 2) - 0.5) * W * 0.1;
    const fy = lerp(floor - ch * 0.35, H * 0.6, f) - Math.sin(f * Math.PI) * H * 0.15 + (rnd(i, 3) - 0.3) * H * 0.2 + u * H * 0.15;
    disc(x, fx, fy, dot(S), 'rgba(' + (i % 2 ? '250,220,120' : '250,250,230') + ',' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
