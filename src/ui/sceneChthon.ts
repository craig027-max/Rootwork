/* Chthon (earth) — a ~7s story scene: a cutaway of the ground shows green grass on top and layers of brown soil, pebbles and roots below; a little velvety mole digs through the dark, leaving a winding tunnel behind, passes a curled-up worm and a buried acorn, then pushes upward and pops its pink nose out of a fresh molehill into the daylight as separate soil crumbs fly; then three pictograms (Chthonic, Autochthonous, Chthonian) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    const cs = ['rgb(110,180,90)', 'rgb(150,100,60)', 'rgb(110,70,45)'];
    for (let i = 0; i < 3; i++) {
      x.fillStyle = cs[i] ?? 'rgb(150,100,60)';
      x.fillRect(-R * 0.3, -R * 0.24 + i * R * 0.16, R * 0.6, R * 0.16);
    }
    disc(x, R * 0.1, R * 0.16, R * 0.06, 'rgb(150,220,250)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(150,100,60)';
    x.fillRect(-R * 0.3, R * 0.06, R * 0.6, R * 0.22);
    line(x, [0, R * 0.06, 0, -R * 0.2], 'rgb(110,190,90)', Math.max(2, R * 0.06));
    line(x, [0, R * 0.06, -R * 0.08, R * 0.22, 0, R * 0.12, R * 0.08, R * 0.24], 'rgb(220,190,140)', Math.max(1.5, R * 0.04));
    ell(x, R * 0.08, -R * 0.18, R * 0.08, R * 0.04, 'rgb(110,190,90)');
  } else {
    x.fillStyle = 'rgb(120,100,90)';
    x.beginPath();
    x.arc(0, R * 0.2, R * 0.3, Math.PI, 0);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(40,30,30)';
    x.beginPath();
    x.arc(0, R * 0.2, R * 0.16, Math.PI, 0);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Chthonic', 'Autochthonous', 'Chthonian'];

export const chthon: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(70, 110, smooth((tt - 2.6) / 0.8))) + ',' + Math.round(lerp(110, 160, smooth((tt - 2.6) / 0.8))) + ',' + Math.round(lerp(150, 200, smooth((tt - 2.6) / 0.8))) + ')';
  x.fillRect(0, 0, W, H);

  const gy = H * 0.5;
  x.fillStyle = 'rgb(90,160,80)';
  x.fillRect(0, gy - H * 0.04, W, H * 0.04);
  x.fillStyle = 'rgb(130,90,55)';
  x.fillRect(0, gy, W, H * 0.22);
  x.fillStyle = 'rgb(105,70,45)';
  x.fillRect(0, gy + H * 0.22, W, H * 0.28);
  // roots and pebbles
  for (let i = 0; i < 4; i++) line(x, [W * (0.15 + i * 0.25), gy, W * (0.13 + i * 0.25), gy + H * 0.1, W * (0.17 + i * 0.25), gy + H * 0.18], 'rgb(200,170,120)', Math.max(1.5, H * 0.012));
  for (let i = 0; i < 10; i++) ell(x, W * (0.05 + 0.9 * rnd(i, 7)), gy + H * (0.05 + 0.4 * rnd(i, 8)), H * 0.02, H * 0.014, 'rgb(150,140,130)');
  // worm and acorn
  line(x, [W * 0.36, gy + H * 0.36, W * 0.38, gy + H * 0.33, W * 0.4, gy + H * 0.36, W * 0.42, gy + H * 0.33], 'rgb(230,140,150)', Math.max(2.5, H * 0.025));
  ell(x, W * 0.62, gy + H * 0.32, H * 0.025, H * 0.032, 'rgb(170,110,60)');
  // mole path: across underground, then up
  const k = smooth(tt / 2.6);
  const px = lerp(W * 0.05, W * 0.75, Math.min(1, k * 1.15));
  const up = smooth((tt - 2.2) / 0.6);
  const py = lerp(gy + H * 0.28 + Math.sin(k * 9) * H * 0.04, gy - H * 0.02, up);
  // tunnel trail
  const pts: number[] = [];
  for (let i = 0; i <= 20; i++) {
    const v = (i / 20) * Math.min(1, k * 1.15);
    pts.push(lerp(W * 0.05, W * 0.75, v), gy + H * 0.28 + Math.sin(v / 1.15 * 9) * H * 0.04);
  }
  line(x, pts, 'rgb(60,40,30)', Math.max(4, H * 0.05));
  if (up > 0) line(x, [W * 0.75, gy + H * 0.28, W * 0.75, py], 'rgb(60,40,30)', Math.max(4, H * 0.05));
  // molehill
  const hill = smooth((tt - 2.4) / 0.5);
  if (hill > 0) {
    x.fillStyle = 'rgb(120,80,50)';
    x.beginPath();
    x.arc(W * 0.75, gy - H * 0.035, H * 0.08 * hill, Math.PI, 0);
    x.closePath();
    x.fill();
  }
  // mole
  const mx = up > 0 ? W * 0.75 : px;
  const my = up > 0 ? py - H * 0.05 * hill : py;
  ell(x, mx, my, H * 0.055, H * 0.045, 'rgb(70,60,70)');
  disc(x, mx + (up > 0 ? 0 : H * 0.05), my - (up > 0 ? H * 0.05 : 0), H * 0.018, 'rgb(240,150,170)');
  // soil crumbs fly when it pops out
  for (let i = 0; i < 16; i++) {
    const q = Math.max(0, Math.min(1, (tt - 2.6) / 1.2 + rnd(i, 1) * 0.15));
    const vis = tt > 2.6 && tt < 4.4 ? 1 - q : 0;
    const a = Math.PI * (1.1 + 0.8 * rnd(i, 2));
    disc(x, W * 0.75 + Math.cos(a) * q * H * 0.4, gy - H * 0.06 + Math.sin(a) * q * H * 0.25 + q * q * H * 0.15, dot(S), 'rgba(140,95,60,' + vis.toFixed(3) + ')');
  }
  for (let i = 0; i < 12; i++) disc(x, W * (0.05 + 0.9 * rnd(i, 5)), gy + H * (0.04 + 0.42 * rnd(i, 6)), dot(S) * 0.8, 'rgba(180,140,100,0.5)');

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
