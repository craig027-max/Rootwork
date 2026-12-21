/* Cata (down) — a ~7s story scene: a little frog rides a round green leaf along a calm stream that runs to the edge of a rocky cliff; the leaf drifts closer, tips over the edge and the frog tumbles down the tall waterfall, splash! separate spray dots burst up, then the frog bobs back up on its leaf in the pool below and gives a happy little wave; then three pictograms (Catastrophe, Catalyst, Cataclysm) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.save();
    x.rotate(1.1);
    x.fillStyle = 'rgb(240,240,250)';
    x.fillRect(-R * 0.14, -R * 0.2, R * 0.28, R * 0.36);
    x.restore();
    for (let i = 0; i < 4; i++) disc(x, R * (0.04 + 0.08 * i), R * 0.24 - (i % 2) * R * 0.06, R * 0.05, 'rgb(140,200,250)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(140,220,180)';
    x.beginPath();
    x.moveTo(-R * 0.08, -R * 0.28);
    x.lineTo(R * 0.08, -R * 0.28);
    x.lineTo(R * 0.08, -R * 0.08);
    x.lineTo(R * 0.24, R * 0.26);
    x.lineTo(-R * 0.24, R * 0.26);
    x.lineTo(-R * 0.08, -R * 0.08);
    x.closePath();
    x.fill();
    line(x, [R * 0.12, -R * 0.34, R * 0.2, -R * 0.24, R * 0.3, -R * 0.3], 'rgb(255,220,90)', Math.max(1.5, R * 0.05));
  } else {
    x.fillStyle = 'rgb(80,150,230)';
    x.beginPath();
    x.moveTo(-R * 0.32, R * 0.26);
    x.quadraticCurveTo(-R * 0.2, -R * 0.36, R * 0.2, -R * 0.2);
    x.quadraticCurveTo(-R * 0.02, -R * 0.08, R * 0.32, R * 0.26);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Catastrophe', 'Catalyst', 'Cataclysm'];

export const cata: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(40, 60, smooth((tt - 2.4) / 1.4))) + ',' + Math.round(lerp(70, 100, smooth((tt - 2.4) / 1.4))) + ',' + Math.round(lerp(90, 110, smooth((tt - 2.4) / 1.4))) + ')';
  x.fillRect(0, 0, W, H);

  const cliffX = W * 0.42;
  const top = H * 0.45;
  // cliff and upper stream
  x.fillStyle = 'rgb(110,100,95)';
  x.fillRect(0, top, cliffX, H - top);
  x.fillStyle = 'rgb(70,140,200)';
  x.fillRect(0, top - H * 0.03, cliffX, H * 0.04);
  // waterfall sheet
  x.fillStyle = 'rgba(170,220,250,0.85)';
  x.fillRect(cliffX - H * 0.01, top - H * 0.02, H * 0.1, H * 0.88 - top);
  for (let i = 0; i < 4; i++) {
    const k = (tt * 1.2 + i / 4) % 1;
    line(x, [cliffX + H * (0.01 + 0.025 * i), top + k * H * 0.3, cliffX + H * (0.01 + 0.025 * i), top + k * H * 0.3 + H * 0.06], 'rgba(255,255,255,0.8)', Math.max(1, H * 0.01));
  }
  // pool
  x.fillStyle = 'rgb(60,130,190)';
  x.fillRect(cliffX - H * 0.05, H * 0.86, W, H * 0.14);
  // frog on leaf: drift, tip, fall, bob up, wave
  const drift = smooth(tt / 1.6);
  const fallK = Math.max(0, Math.min(1, (tt - 1.6) / 0.6));
  const bob = smooth((tt - 2.6) / 0.6);
  let lx = lerp(W * 0.1, cliffX, drift);
  let ly = top - H * 0.03;
  if (tt > 1.6) {
    lx = cliffX + H * 0.12 * fallK + bob * W * 0.12;
    ly = lerp(top, H * 0.88, fallK * fallK) + (tt > 2.2 ? (1 - bob) * H * 0.05 : 0);
  }
  ell(x, lx, ly, H * 0.08, H * 0.022, 'rgb(90,180,90)');
  const fy = ly - H * 0.045;
  ell(x, lx, fy, H * 0.045, H * 0.03, 'rgb(130,210,90)');
  disc(x, lx - H * 0.02, fy - H * 0.03, H * 0.016, 'rgb(130,210,90)');
  disc(x, lx + H * 0.02, fy - H * 0.03, H * 0.016, 'rgb(130,210,90)');
  disc(x, lx - H * 0.02, fy - H * 0.032, Math.max(1, H * 0.007), 'rgb(20,20,20)');
  disc(x, lx + H * 0.02, fy - H * 0.032, Math.max(1, H * 0.007), 'rgb(20,20,20)');
  if (bob > 0.9 && tt < 4.4) line(x, [lx + H * 0.04, fy, lx + H * 0.07, fy - H * 0.05 + Math.sin(tt * 12) * H * 0.012], 'rgb(130,210,90)', Math.max(2, H * 0.016));
  // splash and spray, separate dots
  const sk = (tt - 2.2) / 1.2;
  if (sk > 0 && sk < 1) {
    for (let i = 0; i < 16; i++) {
      const a = Math.PI * (1.1 + 0.8 * rnd(i, 1));
      const r = H * (0.1 + 0.2 * rnd(i, 2)) * sk;
      disc(x, cliffX + H * 0.12 + Math.cos(a) * r * 1.5, H * 0.86 + Math.sin(a) * r + sk * sk * H * 0.1, dot(S), 'rgba(220,240,255,' + (1 - sk).toFixed(3) + ')');
    }
  }
  for (let i = 0; i < 10; i++) {
    const k = (tt * 0.8 + rnd(i, 3)) % 1;
    disc(x, cliffX + H * 0.04 + (rnd(i, 4) - 0.3) * H * 0.3, H * 0.86 - k * H * 0.08, dot(S) * 0.8, 'rgba(220,240,255,' + (0.6 * (1 - k)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
