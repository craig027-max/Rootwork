/* Carn (flesh / meat) — a ~7s story scene: a lion cub naps beside an empty bowl; a meaty drumstick drops into the bowl with a thunk, the cub's nose twitches, it wakes and chomps, crumbs flying as separate dots, then licks its lips; then three pictograms (Carnivore, Carnival, Reincarnate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function drumstick(x: CanvasRenderingContext2D, px: number, py: number, s: number, rot: number): void {
  x.save();
  x.translate(px, py);
  x.rotate(rot);
  x.fillStyle = 'rgb(190,110,60)';
  x.beginPath();
  x.ellipse(-s * 0.15, 0, s * 0.35, s * 0.25, 0, 0, Math.PI * 2);
  x.fill();
  x.fillStyle = 'rgb(245,240,230)';
  x.fillRect(s * 0.15, -s * 0.06, s * 0.3, s * 0.12);
  disc(x, s * 0.48, -s * 0.07, s * 0.08, 'rgb(245,240,230)');
  disc(x, s * 0.48, s * 0.07, s * 0.08, 'rgb(245,240,230)');
  x.restore();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    drumstick(x, -R * 0.05, 0, R * 0.8, -0.5);
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(220,200,240)';
    x.lineWidth = Math.max(1.5, R * 0.07);
    x.beginPath();
    x.arc(0, -R * 0.08, R * 0.34, 0, Math.PI * 2);
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      x.moveTo(0, -R * 0.08);
      x.lineTo(Math.cos(a) * R * 0.34, -R * 0.08 + Math.sin(a) * R * 0.34);
    }
    x.moveTo(-R * 0.25, R * 0.48);
    x.lineTo(0, -R * 0.08);
    x.lineTo(R * 0.25, R * 0.48);
    x.stroke();
    const cols = ['rgb(240,100,110)', 'rgb(250,210,90)', 'rgb(120,190,250)'];
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      disc(x, Math.cos(a) * R * 0.34, -R * 0.08 + Math.sin(a) * R * 0.34, R * 0.07, cols[k % 3] ?? 'rgb(250,210,90)');
    }
  } else {
    x.fillStyle = 'rgb(180,140,240)';
    x.beginPath();
    x.ellipse(-R * 0.2, -R * 0.12, R * 0.22, R * 0.3, -0.5, 0, Math.PI * 2);
    x.ellipse(R * 0.2, -R * 0.12, R * 0.22, R * 0.3, 0.5, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = 'rgb(250,170,200)';
    x.beginPath();
    x.ellipse(-R * 0.16, R * 0.22, R * 0.14, R * 0.18, 0.4, 0, Math.PI * 2);
    x.ellipse(R * 0.16, R * 0.22, R * 0.14, R * 0.18, -0.4, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = 'rgb(60,50,60)';
    x.fillRect(-R * 0.04, -R * 0.35, R * 0.08, R * 0.7);
  }
}

const LABELS = ['Carnivore', 'Carnival', 'Reincarnate'];

export const carn: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(22,18,24)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.92;
  x.fillStyle = 'rgb(150,120,80)';
  x.fillRect(0, floor, W, H - floor);
  // the cub
  const wake = smooth((tt - 1.8) / 0.4);
  const chomp = still ? 0 : Math.max(0, Math.sin(tt * 12)) * smooth((tt - 2.2) / 0.2) * (1 - smooth((tt - 3.6) / 0.2));
  const cx = W * 0.36;
  const cy = floor - H * 0.2;
  x.fillStyle = 'rgb(230,160,70)';
  x.beginPath();
  x.ellipse(cx - W * 0.06, floor - H * 0.1, W * 0.1, H * 0.1, 0, 0, Math.PI * 2);
  x.fill();
  disc(x, cx, cy, H * 0.17, 'rgb(180,100,40)');
  disc(x, cx, cy, H * 0.12, 'rgb(240,180,90)');
  if (wake > 0.5) {
    disc(x, cx - H * 0.045, cy - H * 0.03, H * 0.018, 'rgb(40,30,20)');
    disc(x, cx + H * 0.045, cy - H * 0.03, H * 0.018, 'rgb(40,30,20)');
  } else {
    x.fillStyle = 'rgb(60,40,30)';
    x.fillRect(cx - H * 0.065, cy - H * 0.035, H * 0.04, H * 0.01);
    x.fillRect(cx + H * 0.025, cy - H * 0.035, H * 0.04, H * 0.01);
  }
  disc(x, cx, cy + H * 0.02, H * 0.02, 'rgb(90,50,40)');
  x.fillStyle = 'rgb(90,40,40)';
  x.fillRect(cx - H * 0.03, cy + H * 0.05, H * 0.06, H * (0.01 + 0.03 * chomp));
  // the bowl and the drumstick that drops into it
  const bx = W * 0.58;
  const drop = easeBack((tt - 0.8) / 0.6);
  const eaten = smooth((tt - 3.4) / 0.4);
  if (eaten < 1) drumstick(x, bx, lerp(H * 0.35, floor - H * 0.12, Math.min(1, Math.max(0, drop))), H * 0.22 * (1 - eaten * 0.6), -0.3);
  x.fillStyle = 'rgb(90,140,220)';
  x.beginPath();
  x.moveTo(bx - W * 0.08, floor - H * 0.1);
  x.lineTo(bx + W * 0.08, floor - H * 0.1);
  x.lineTo(bx + W * 0.06, floor);
  x.lineTo(bx - W * 0.06, floor);
  x.closePath();
  x.fill();
  // crumbs: separate dots flying while it chomps
  for (let i = 0; i < 50; i++) {
    const st = 2.2 + rnd(i, 1) * 1.4;
    const u = (tt - st) / 0.7;
    if (u < 0 || u > 1) continue;
    const dx = (rnd(i, 2) - 0.3) * W * 0.25;
    disc(x, (cx + bx) / 2 + dx * u, floor - H * 0.14 - Math.sin(u * Math.PI) * H * (0.08 + rnd(i, 3) * 0.1), dot(S), 'rgb(210,140,80)');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
