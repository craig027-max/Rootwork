/* Onym (name) — a ~7s story scene: three round, identical spiky little hedgehogs snooze in a row on the grass at dusk; a big parent hedgehog at the side calls out with soft sound arcs, and only the middle one wakes, its nose pops out, it trots over and nuzzles the big one as a small heart rises while separate pollen dots drift; then three pictograms (Pseudonym, Anonymous, Eponym) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.lineJoin = 'round';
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
    x.fillStyle = 'rgb(140,120,220)';
    x.beginPath();
    x.ellipse(0, 0, R * 0.32, R * 0.14, 0, 0, TAU);
    x.fill();
    disc(x, -R * 0.13, 0, R * 0.06, 'rgb(30,20,40)');
    disc(x, R * 0.13, 0, R * 0.06, 'rgb(30,20,40)');
  } else if (kind === 1) {
    disc(x, 0, -R * 0.06, R * 0.14, 'rgb(130,130,150)');
    ell(x, 0, R * 0.24, R * 0.22, R * 0.1, 'rgb(130,130,150)');
    disc(x, -R * 0.05, -R * 0.08, R * 0.025, 'rgb(230,230,240)');
    disc(x, R * 0.05, -R * 0.08, R * 0.025, 'rgb(230,230,240)');
  } else {
    disc(x, -R * 0.18, R * 0.04, R * 0.1, 'rgb(240,200,170)');
    line(x, [-R * 0.04, R * 0.04, R * 0.12, R * 0.04], 'rgb(250,220,90)', Math.max(2, R * 0.06));
    x.fillStyle = 'rgb(170,190,230)';
    x.fillRect(R * 0.14, -R * 0.14, R * 0.18, R * 0.36);
  }
}

const LABELS = ['Pseudonym', 'Anonymous', 'Eponym'];

function hog(x: CanvasRenderingContext2D, hx: number, hy: number, s: number, awake: number): void {
  x.fillStyle = 'rgb(110,80,60)';
  x.beginPath();
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI + (i / 14) * Math.PI;
    const r = s * (i % 2 === 0 ? 1.15 : 0.95);
    x.lineTo(hx + Math.cos(a) * r * 1.2, hy + Math.sin(a) * r);
  }
  x.closePath();
  x.fill();
  if (awake > 0) {
    ell(x, hx + s * 1.1, hy - s * 0.25, s * 0.45 * awake, s * 0.3, 'rgb(220,190,160)');
    disc(x, hx + s * 1.1 + s * 0.4 * awake, hy - s * 0.25, s * 0.08, 'rgb(30,20,20)');
    disc(x, hx + s * 1.05, hy - s * 0.38, s * 0.06, 'rgb(30,20,20)');
  }
}

export const onym: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(46, 70, smooth((tt - 2.6) / 1.4))) + ',' + Math.round(lerp(38, 60, smooth((tt - 2.6) / 1.4))) + ',' + Math.round(lerp(70, 90, smooth((tt - 2.6) / 1.4))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(70,110,70)';
  x.fillRect(0, H * 0.84, W, H * 0.16);
  const g = H * 0.84;
  const s = H * 0.09;
  const call = tt > 0.8 && tt < 2.0;
  const wake = smooth((tt - 1.6) / 0.4);
  const trot = smooth((tt - 2.1) / 1.1);
  for (let i = 0; i < 3; i++) {
    if (i === 1) continue;
    hog(x, W * (0.22 + i * 0.16), g, s, 0);
  }
  const hop = trot > 0 && trot < 1 ? Math.abs(Math.sin(tt * 14)) * H * 0.02 : 0;
  hog(x, lerp(W * 0.38, W * 0.68, trot), g - hop, s, wake);
  // big parent on the right, facing left
  x.save();
  x.translate(W * 0.84, 0);
  x.scale(-1, 1);
  hog(x, 0, g, s * 1.6, 1);
  x.restore();
  if (call) {
    x.strokeStyle = 'rgba(250,230,200,0.8)';
    x.lineWidth = Math.max(1.5, H * 0.012);
    for (let i = 1; i < 4; i++) {
      const k = ((tt * 2 + i / 3) % 1);
      x.beginPath();
      x.arc(W * 0.84 - s * 2.2, g - s * 0.5, H * 0.03 + k * H * 0.12, Math.PI * 0.8, Math.PI * 1.2);
      x.stroke();
    }
  }
  // heart rises when they meet
  const heart = smooth((tt - 3.2) / 0.5);
  if (heart > 0 && tt < 4.6) {
    const hx = W * 0.76;
    const hy = g - H * 0.18 - heart * H * 0.08;
    disc(x, hx - H * 0.015, hy, H * 0.02, 'rgb(250,120,150)');
    disc(x, hx + H * 0.015, hy, H * 0.02, 'rgb(250,120,150)');
    x.fillStyle = 'rgb(250,120,150)';
    x.beginPath();
    x.moveTo(hx - H * 0.035, hy + H * 0.005);
    x.lineTo(hx + H * 0.035, hy + H * 0.005);
    x.lineTo(hx, hy + H * 0.045);
    x.closePath();
    x.fill();
  }
  for (let i = 0; i < 14; i++) {
    const k = (tt * 0.2 + rnd(i, 1)) % 1;
    disc(x, W * (0.05 + 0.9 * rnd(i, 2)), H * (0.82 - 0.4 * k), dot(S), 'rgba(250,240,200,' + (0.7 * (1 - k)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
