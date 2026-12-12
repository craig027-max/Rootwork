/* Ult (last) — a ~7s story scene: a bare autumn branch sways in the dusk wind with just one red leaf still clinging on; gusts tug at it, it flutters and holds, and at the very end it lets go and spins slowly down to land on a soft pile of fallen leaves while separate wind dots stream by; then three pictograms (Ultimate, Penultimate, Ulterior) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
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

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(160,160,180)';
    x.fillRect(-R * 0.3, R * 0.14, R * 0.6, R * 0.14);
    x.fillRect(-R * 0.2, -R * 0.02, R * 0.4, R * 0.14);
    disc(x, 0, -R * 0.18, R * 0.12, 'rgb(250,200,90)');
  } else if (kind === 1) {
    for (let i = 0; i < 4; i++) disc(x, -R * 0.27 + i * R * 0.18, 0, R * 0.07, i === 2 ? 'rgb(250,200,90)' : 'rgb(140,200,250)');
  } else {
    x.fillStyle = 'rgb(140,220,160)';
    x.fillRect(-R * 0.3, -R * 0.24, R * 0.32, R * 0.48);
    disc(x, R * 0.2, 0, R * 0.09, 'rgb(240,120,110)');
    line(x, [-R * 0.04, 0, R * 0.08, 0], 'rgb(240,240,250)', Math.max(1.5, R * 0.05));
  }
}

const LABELS = ['Ultimate', 'Penultimate', 'Ulterior'];

function leaf(x: CanvasRenderingContext2D, lx: number, ly: number, s: number, rot: number, c: string): void {
  x.save();
  x.translate(lx, ly);
  x.rotate(rot);
  x.fillStyle = c;
  x.beginPath();
  x.moveTo(0, -s);
  x.quadraticCurveTo(s * 0.8, 0, 0, s);
  x.quadraticCurveTo(-s * 0.8, 0, 0, -s);
  x.fill();
  x.restore();
}

export const ult: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(50, 26, smooth((tt - 1) / 3))) + ',' + Math.round(lerp(36, 22, smooth((tt - 1) / 3))) + ',' + Math.round(lerp(50, 40, smooth((tt - 1) / 3))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(70,55,45)';
  x.fillRect(0, H * 0.9, W, H * 0.1);
  // pile of fallen leaves
  for (let i = 0; i < 14; i++) leaf(x, W * (0.42 + (rnd(i, 5) - 0.5) * 0.25), H * (0.88 + rnd(i, 6) * 0.05), H * 0.04, rnd(i, 7) * 3, i % 2 === 0 ? 'rgb(200,110,50)' : 'rgb(220,160,60)');
  // bare branch from the right
  const sway = Math.sin(tt * 2.4) * H * 0.02;
  const tipX = W * 0.36;
  const tipY = H * 0.5 + sway;
  line(x, [W * 1.0, H * 0.4, W * 0.62, H * 0.46, tipX, tipY], 'rgb(90,65,50)', Math.max(3, H * 0.035));
  line(x, [W * 0.62, H * 0.46, W * 0.55, H * 0.38], 'rgb(90,65,50)', Math.max(2, H * 0.02));
  // last leaf: clings, flutters, lets go
  const go = smooth((tt - 2.6) / 1.6);
  const flutter = tt < 2.6 ? Math.sin(tt * 14) * 0.5 * (tt > 1 ? 1 : 0.3) : 0;
  const lx = lerp(tipX, W * 0.44, go) + Math.sin(go * 9) * W * 0.06 * (1 - go);
  const ly = lerp(tipY + H * 0.04, H * 0.86, go);
  leaf(x, lx, ly, H * 0.1, flutter + go * 6, 'rgb(220,60,50)');
  // wind dots streaming
  if (tt < 4.4) {
    for (let i = 0; i < 18; i++) {
      const k = (tt * 0.7 + rnd(i, 1)) % 1;
      disc(x, W * 1.05 - k * W * 1.1, H * (0.4 + 0.45 * rnd(i, 2)) + Math.sin(k * 6 + i) * H * 0.03, dot(S), 'rgba(220,220,240,' + ((1 - k) * 0.6).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
