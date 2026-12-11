/* Reg (crown) — a ~7s story scene: a dark chest sits on a velvet step; its lid creaks open, a golden crown rises out and settles on a cushion, and jewels glint with separate sparkles; then three pictograms (Regal, Regulate, Regime) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function crown(x: CanvasRenderingContext2D, px: number, py: number, s: number): void {
  x.fillStyle = 'rgb(250,200,60)';
  x.beginPath();
  x.moveTo(px - s * 0.5, py);
  x.lineTo(px - s * 0.5, py - s * 0.45);
  x.lineTo(px - s * 0.25, py - s * 0.2);
  x.lineTo(px, py - s * 0.55);
  x.lineTo(px + s * 0.25, py - s * 0.2);
  x.lineTo(px + s * 0.5, py - s * 0.45);
  x.lineTo(px + s * 0.5, py);
  x.closePath();
  x.fill();
  disc(x, px, py - s * 0.12, s * 0.07, 'rgb(230,60,90)');
  disc(x, px - s * 0.28, py - s * 0.1, s * 0.05, 'rgb(90,170,250)');
  disc(x, px + s * 0.28, py - s * 0.1, s * 0.05, 'rgb(90,220,140)');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    crown(x, 0, R * 0.35, R * 1.1);
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(200,210,230)';
    x.lineWidth = Math.max(1.6, R * 0.1);
    x.beginPath();
    x.arc(0, R * 0.2, R * 0.5, Math.PI, 0);
    x.stroke();
    x.strokeStyle = 'rgb(250,120,90)';
    x.beginPath();
    x.moveTo(0, R * 0.2);
    x.lineTo(R * 0.25, -R * 0.15);
    x.stroke();
    disc(x, 0, R * 0.2, R * 0.08, 'rgb(250,120,90)');
  } else {
    x.fillStyle = 'rgb(170,175,195)';
    x.fillRect(-R * 0.5, -R * 0.05, R * 1.0, R * 0.55);
    x.fillRect(-R * 0.5, -R * 0.2, R * 0.2, R * 0.15);
    x.fillRect(-R * 0.1, -R * 0.2, R * 0.2, R * 0.15);
    x.fillRect(R * 0.3, -R * 0.2, R * 0.2, R * 0.15);
    x.fillStyle = 'rgb(200,205,220)';
    x.fillRect(-R * 0.02, -R * 0.65, R * 0.05, R * 0.45);
    x.fillStyle = 'rgb(240,90,110)';
    x.fillRect(R * 0.03, -R * 0.65, R * 0.3, R * 0.18);
  }
}

const LABELS = ['Regal', 'Regulate', 'Regime'];

export const reg: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,10,24)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  // velvet steps
  x.fillStyle = 'rgb(120,30,60)';
  x.fillRect(W * 0.15, floor - H * 0.1, W * 0.7, H * 0.1);
  x.fillStyle = 'rgb(150,40,75)';
  x.fillRect(W * 0.22, floor - H * 0.18, W * 0.56, H * 0.08);
  // the chest on the left
  const chx = W * 0.3;
  const base = floor - H * 0.18;
  x.fillStyle = 'rgb(120,80,45)';
  x.fillRect(chx - W * 0.08, base - H * 0.22, W * 0.16, H * 0.22);
  x.fillStyle = 'rgb(220,180,80)';
  x.fillRect(chx - W * 0.012, base - H * 0.16, W * 0.024, H * 0.06);
  const lid = smooth((tt - 0.8) / 0.6);
  x.save();
  x.translate(chx - W * 0.08, base - H * 0.22 - lid * H * 0.07);
  x.rotate(-lid * 0.3);
  x.fillStyle = 'rgb(140,95,55)';
  x.fillRect(0, -H * 0.08, W * 0.16, H * 0.08);
  x.restore();
  // glow from inside
  if (lid > 0.01) {
    x.fillStyle = 'rgba(255,220,120,' + (0.25 * lid).toFixed(3) + ')';
    x.beginPath();
    x.ellipse(chx, base - H * 0.3, W * 0.08, H * 0.12, 0, 0, Math.PI * 2);
    x.fill();
  }
  // cushion on the right
  const cux = W * 0.68;
  x.fillStyle = 'rgb(200,60,90)';
  x.beginPath();
  x.ellipse(cux, base - H * 0.04, W * 0.09, H * 0.06, 0, 0, Math.PI * 2);
  x.fill();
  // the crown rises out of the chest, arcs over, and settles on the cushion
  const rise = easeBack((tt - 1.4) / 0.6);
  const move = smooth((tt - 2.1) / 1.2);
  if (rise > 0.01) {
    const px = lerp(chx, cux, move);
    const py = lerp(base - H * 0.22 - Math.min(1.1, rise) * H * 0.18, base - H * 0.08, move) - Math.sin(move * Math.PI) * H * 0.05;
    crown(x, px, py, H * 0.3);
  }
  // jewel glints: separate dots
  for (let i = 0; i < 38; i++) {
    const st = 1.5 + rnd(i, 1) * 2.6;
    const u = (tt - st) / 0.8;
    if (u < 0 || u > 1) continue;
    const f = smooth((st - 2.1) / 1.2);
    const gx = lerp(chx, cux, f) + (rnd(i, 2) - 0.5) * W * 0.18;
    const gy = base - H * (0.15 + rnd(i, 3) * 0.3) - u * H * 0.04;
    disc(x, gx, gy, dot(S), 'rgba(' + (i % 3 === 0 ? '250,120,150' : i % 3 === 1 ? '255,230,120' : '150,210,255') + ',' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
