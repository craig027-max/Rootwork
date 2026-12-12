/* Mon (warn) — a ~7s story scene: a little boat bobs across a dark sea toward hidden rocks; a lighthouse flashes its beam and rings out rings of separate light dots, the boat sees it, turns away just in time and sails safely past; then three pictograms (Monitor, Admonish, Monument) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(200,205,220)';
    x.fillRect(-R * 0.32, -R * 0.28, R * 0.64, R * 0.42);
    x.fillStyle = 'rgb(90,170,240)';
    x.fillRect(-R * 0.27, -R * 0.23, R * 0.54, R * 0.32);
    x.fillStyle = 'rgb(200,205,220)';
    x.fillRect(-R * 0.05, R * 0.14, R * 0.1, R * 0.12);
    x.fillRect(-R * 0.18, R * 0.26, R * 0.36, R * 0.05);
  } else if (kind === 1) {
    ell(x, 0, R * 0.14, R * 0.16, R * 0.14, 'rgb(240,200,160)');
    x.fillStyle = 'rgb(240,200,160)';
    x.fillRect(-R * 0.04, -R * 0.34, R * 0.09, R * 0.42);
    line(x, [R * 0.2, -R * 0.3, R * 0.3, -R * 0.36], 'rgb(250,200,60)', Math.max(1.5, R * 0.05));
    line(x, [R * 0.22, -R * 0.18, R * 0.34, -R * 0.18], 'rgb(250,200,60)', Math.max(1.5, R * 0.05));
  } else {
    x.fillStyle = 'rgb(225,220,205)';
    x.beginPath();
    x.moveTo(-R * 0.1, R * 0.24);
    x.lineTo(-R * 0.07, -R * 0.24);
    x.lineTo(0, -R * 0.36);
    x.lineTo(R * 0.07, -R * 0.24);
    x.lineTo(R * 0.1, R * 0.24);
    x.closePath();
    x.fill();
    x.fillRect(-R * 0.26, R * 0.24, R * 0.52, R * 0.1);
  }
}

const LABELS = ['Monitor', 'Admonish', 'Monument'];

export const mon: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,20,40)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(20,50,90)';
  x.fillRect(0, H * 0.7, W, H * 0.3);
  // lighthouse on the right
  const lx = W * 0.84;
  x.fillStyle = 'rgb(240,240,245)';
  x.fillRect(lx - W * 0.025, H * 0.42, W * 0.05, H * 0.3);
  x.fillStyle = 'rgb(220,70,70)';
  x.fillRect(lx - W * 0.025, H * 0.5, W * 0.05, H * 0.05);
  x.fillRect(lx - W * 0.025, H * 0.62, W * 0.05, H * 0.05);
  const on = smooth((tt - 1.2) / 0.3);
  disc(x, lx, H * 0.4, H * 0.035, on > 0.5 ? 'rgb(255,230,120)' : 'rgb(90,90,100)');
  ell(x, lx, H * 0.72, W * 0.08, H * 0.04, 'rgb(80,80,90)');
  // hidden rocks
  for (let i = 0; i < 3; i++) ell(x, W * (0.6 + i * 0.05), H * 0.74, W * 0.03, H * 0.04, 'rgb(70,70,80)');
  if (on > 0) {
    const sweep = Math.sin(tt * 2.2) * 0.25 + Math.PI;
    x.fillStyle = 'rgba(255,240,150,' + (0.25 * on * (1 - smooth((tt - 3.6) / 0.6))).toFixed(3) + ')';
    x.beginPath();
    x.moveTo(lx, H * 0.4);
    x.lineTo(lx + Math.cos(sweep - 0.12) * W * 0.6, H * 0.4 + Math.sin(sweep - 0.12) * W * 0.6 + H * 0.4);
    x.lineTo(lx + Math.cos(sweep + 0.12) * W * 0.6, H * 0.4 + Math.sin(sweep + 0.12) * W * 0.6 + H * 0.4);
    x.closePath();
    x.fill();
  }
  // the boat heads in, then turns away
  const turn = smooth((tt - 1.9) / 0.9);
  const head = Math.min(tt, 1.9) / 1.9;
  const bx = lerp(W * 0.12, W * 0.48, head) - turn * W * 0.06 + smooth((tt - 2.8) / 1.4) * W * -0.1;
  const by = H * 0.74 + Math.sin(tt * 3) * H * 0.01 + turn * H * 0.08;
  const dir = turn > 0.5 ? -1 : 1;
  x.fillStyle = 'rgb(200,120,70)';
  x.beginPath();
  x.moveTo(bx - W * 0.05, by);
  x.lineTo(bx + W * 0.05, by);
  x.lineTo(bx + W * 0.035 * dir, by + H * 0.05);
  x.lineTo(bx - W * 0.035 * dir, by + H * 0.05);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgb(240,240,245)';
  x.beginPath();
  x.moveTo(bx, by - H * 0.16);
  x.lineTo(bx, by - H * 0.01);
  x.lineTo(bx + W * 0.04 * dir, by - H * 0.01);
  x.closePath();
  x.fill();
  // separate light-dot rings
  if (tt > 1.3 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 1.3) * 0.9 + (i % 2) * 0.5) % 1;
      const a = Math.PI * (0.55 + 0.9 * (i / 16));
      disc(x, lx + Math.cos(a) * W * 0.2 * k, H * 0.4 + Math.sin(a) * H * 0.3 * k * 0.5 + rnd(i, 1) * H * 0.04, dot(S), 'rgba(255,235,140,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
