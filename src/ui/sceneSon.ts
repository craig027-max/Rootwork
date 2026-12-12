/* Son (sound) — a ~7s story scene: a big drum sits quiet; a kid raises a mallet and thumps it, and rings of separate dots ripple out wider and wider while a sleepy bird on a branch pops awake; then three pictograms (Sonic, Resonate, Unison) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    for (let i = 0; i < 3; i++) {
      x.strokeStyle = 'rgba(120,220,250,' + (1 - i * 0.25).toFixed(2) + ')';
      x.lineWidth = Math.max(1.4, R * 0.07);
      x.beginPath();
      x.arc(-R * 0.3, 0, R * (0.2 + i * 0.16), -0.7, 0.7);
      x.stroke();
    }
  } else if (kind === 1) {
    x.fillStyle = 'rgb(250,200,90)';
    x.beginPath();
    x.moveTo(-R * 0.1, -R * 0.36);
    x.quadraticCurveTo(R * 0.3, -R * 0.3, R * 0.3, R * 0.25);
    x.lineTo(-R * 0.36, R * 0.25);
    x.quadraticCurveTo(-R * 0.36, -R * 0.3, -R * 0.1, -R * 0.36);
    x.fill();
    disc(x, -R * 0.03, R * 0.33, R * 0.08, 'rgb(250,200,90)');
  } else {
    for (let i = -1; i <= 1; i++) {
      disc(x, i * R * 0.28, -R * 0.08, R * 0.1, 'rgb(240,200,160)');
      x.fillStyle = 'rgb(140,200,250)';
      x.fillRect(i * R * 0.28 - R * 0.09, R * 0.04, R * 0.18, R * 0.28);
    }
  }
}

const LABELS = ['Sonic', 'Resonate', 'Unison'];
const HITS = [1.4, 2.2, 3.0];

export const son: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(30,24,40)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(80,60,70)';
  x.fillRect(0, H * 0.9, W, H * 0.1);
  const dx = W * 0.48;
  const dy = H * 0.74;
  // sound rings: separate dots, one ring per thump
  for (let h = 0; h < HITS.length; h++) {
    const age = tt - (HITS[h] ?? 0);
    if (age < 0 || age > 1.2) continue;
    for (let i = 0; i < 18; i++) {
      const a = Math.PI + (i / 17) * Math.PI;
      const rr = W * 0.08 + age * W * 0.2;
      const yy = dy - H * 0.08 + Math.sin(a) * rr * 0.6;
      if (yy < H * 0.36) continue;
      disc(x, dx + Math.cos(a) * rr, yy, dot(S), 'rgba(140,220,250,' + (0.9 * (1 - age / 1.2)).toFixed(3) + ')');
    }
  }
  ell(x, dx, dy + H * 0.08, W * 0.1, H * 0.06, 'rgb(170,50,60)');
  x.fillStyle = 'rgb(200,60,70)';
  x.fillRect(dx - W * 0.1, dy - H * 0.08, W * 0.2, H * 0.16);
  ell(x, dx, dy - H * 0.08, W * 0.1, H * 0.05, 'rgb(240,230,210)');
  // the kid and the mallet
  const kx = W * 0.27;
  x.fillStyle = 'rgb(90,170,240)';
  x.fillRect(kx - W * 0.02, H * 0.66, W * 0.04, H * 0.24);
  disc(x, kx, H * 0.58, H * 0.07, 'rgb(240,200,160)');
  let swing = -1;
  for (const hT of HITS) {
    const k = (tt - hT + 0.3) / 0.3;
    if (k > 0 && k < 1) swing = lerp(-1, 0.3, smooth(k));
    else if (k >= 1 && k < 1.6) swing = lerp(0.3, -1, smooth((k - 1) / 0.6));
  }
  const ma = swing * 0.9;
  const sx = kx + W * 0.03;
  const sy = H * 0.68;
  const ex = sx + Math.cos(ma) * W * 0.12;
  const ey = sy + Math.sin(ma) * W * 0.12;
  line(x, [sx, sy, ex, ey], 'rgb(200,160,110)', Math.max(2, H * 0.02));
  disc(x, ex, ey, H * 0.035, 'rgb(250,240,230)');
  // a sleepy bird pops awake
  const bx = W * 0.82;
  x.fillStyle = 'rgb(120,85,55)';
  x.fillRect(W * 0.72, H * 0.5, W * 0.2, H * 0.025);
  const awake = tt > 1.5;
  const hop = awake && tt < 1.8 ? Math.sin(((tt - 1.5) / 0.3) * Math.PI) * H * 0.06 : 0;
  ell(x, bx, H * 0.45 - hop, W * 0.03, H * 0.05, 'rgb(250,200,60)');
  disc(x, bx - W * 0.02, H * 0.41 - hop, H * 0.03, 'rgb(250,200,60)');
  if (awake) disc(x, bx - W * 0.025, H * 0.405 - hop, H * 0.009, 'rgb(20,20,20)');
  else line(x, [bx - W * 0.032, H * 0.41, bx - W * 0.018, H * 0.41], 'rgb(20,20,20)', Math.max(1, H * 0.008));

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
