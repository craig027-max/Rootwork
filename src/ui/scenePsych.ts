/* Psych (mind) — a ~7s story scene: a kid sits with chin in hand, puzzled; a thought cloud puffs up over their head and swirling separate dots spin inside it faster and faster until they snap into a bright star shape, and the kid's face lights up; then three pictograms (Psychology, Psychic, Psychiatry) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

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
    ell(x, 0, 0, R * 0.36, R * 0.3, 'rgb(240,170,190)');
    line(x, [0, -R * 0.28, 0, R * 0.28], 'rgb(200,120,150)', Math.max(1.2, R * 0.05));
    line(x, [-R * 0.25, -R * 0.08, -R * 0.1, 0, -R * 0.25, R * 0.1], 'rgb(200,120,150)', Math.max(1.2, R * 0.05));
    line(x, [R * 0.25, -R * 0.08, R * 0.1, 0, R * 0.25, R * 0.1], 'rgb(200,120,150)', Math.max(1.2, R * 0.05));
  } else if (kind === 1) {
    disc(x, 0, -R * 0.06, R * 0.28, 'rgba(180,150,250,0.9)');
    disc(x, -R * 0.08, -R * 0.14, R * 0.08, 'rgba(255,255,255,0.8)');
    x.fillStyle = 'rgb(150,110,80)';
    x.fillRect(-R * 0.24, R * 0.24, R * 0.48, R * 0.12);
  } else {
    x.fillStyle = 'rgb(150,110,190)';
    x.fillRect(-R * 0.42, R * 0.02, R * 0.84, R * 0.16);
    x.fillRect(-R * 0.42, -R * 0.2, R * 0.14, R * 0.38);
    line(x, [-R * 0.38, R * 0.18, -R * 0.38, R * 0.36], 'rgb(150,110,190)', Math.max(1.4, R * 0.06));
    line(x, [R * 0.38, R * 0.18, R * 0.38, R * 0.36], 'rgb(150,110,190)', Math.max(1.4, R * 0.06));
  }
}

const LABELS = ['Psychology', 'Psychic', 'Psychiatry'];

export const psych: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(24,22,40)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(70,60,90)';
  x.fillRect(0, H * 0.9, W, H * 0.1);
  const kx = W * 0.3;
  x.fillStyle = 'rgb(90,150,230)';
  x.fillRect(kx - W * 0.03, H * 0.7, W * 0.06, H * 0.2);
  const hy = H * 0.62;
  disc(x, kx, hy, H * 0.08, 'rgb(240,200,160)');
  line(x, [kx + W * 0.03, H * 0.76, kx + W * 0.03, hy + H * 0.07], 'rgb(240,200,160)', Math.max(2, H * 0.025));
  const lit = smooth((tt - 3.2) / 0.3);
  if (lit > 0.5) {
    x.strokeStyle = 'rgb(60,30,20)';
    x.lineWidth = Math.max(1.2, H * 0.012);
    x.beginPath();
    x.arc(kx, hy + H * 0.02, H * 0.035, 0.2, Math.PI - 0.2);
    x.stroke();
  } else line(x, [kx - H * 0.03, hy + H * 0.035, kx + H * 0.03, hy + H * 0.025], 'rgb(60,30,20)', Math.max(1.2, H * 0.012));
  disc(x, kx - H * 0.03, hy - H * 0.015, H * 0.01, 'rgb(30,20,20)');
  disc(x, kx + H * 0.03, hy - H * 0.015, H * 0.01, 'rgb(30,20,20)');
  // the thought cloud
  const puff = smooth((tt - 0.8) / 0.5);
  const cx = W * 0.6;
  const cy = H * 0.6;
  if (puff > 0) {
    disc(x, kx + W * 0.08, hy - H * 0.1, H * 0.02 * puff, 'rgb(230,230,245)');
    disc(x, kx + W * 0.13, hy - H * 0.12, H * 0.03 * puff, 'rgb(230,230,245)');
    ell(x, cx, cy, W * 0.16 * puff, H * 0.2 * puff, 'rgb(230,230,245)');
    const spin = smooth((tt - 1.2) / 2.0);
    const snap = smooth((tt - 3.0) / 0.3);
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * TAU + (still ? 0 : tt * (1 + 4 * spin));
      const rr = H * 0.12 * (0.4 + 0.6 * rnd(i, 1));
      const sa = (i / 20) * TAU - Math.PI / 2;
      const sr = (i % 2 ? 0.45 : 1) * H * 0.13;
      const px = lerp(cx + Math.cos(a) * rr * 1.3, cx + Math.cos(sa) * sr, snap);
      const py = lerp(cy + Math.sin(a) * rr, cy + Math.sin(sa) * sr, snap);
      disc(x, px, py, dot(S), snap > 0.5 ? 'rgb(250,190,40)' : 'rgb(150,120,230)');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
