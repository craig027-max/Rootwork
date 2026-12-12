/* Act (do) — a ~7s story scene: a long wobbly row of dominoes stands still; a kid's finger taps the first one and they topple one after another down the line, each knock puffing separate dust dots, until the last one rings a little bell; then three pictograms (Action, React, Agent) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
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
    x.fillStyle = 'rgb(250,200,90)';
    x.beginPath();
    x.moveTo(R * 0.1, -R * 0.42);
    x.lineTo(-R * 0.22, R * 0.04);
    x.lineTo(0, R * 0.04);
    x.lineTo(-R * 0.1, R * 0.42);
    x.lineTo(R * 0.24, -R * 0.08);
    x.lineTo(R * 0.02, -R * 0.08);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    disc(x, -R * 0.22, 0, R * 0.14, 'rgb(240,120,120)');
    disc(x, R * 0.22, 0, R * 0.14, 'rgb(120,200,250)');
    line(x, [-R * 0.04, -R * 0.16, R * 0.04, -R * 0.24], 'rgb(230,235,245)', Math.max(1.2, R * 0.05));
    line(x, [-R * 0.04, R * 0.16, R * 0.04, R * 0.24], 'rgb(230,235,245)', Math.max(1.2, R * 0.05));
  } else {
    disc(x, 0, -R * 0.16, R * 0.15, 'rgb(240,200,160)');
    x.fillStyle = 'rgb(60,70,90)';
    x.fillRect(-R * 0.22, R * 0.02, R * 0.44, R * 0.36);
    x.fillStyle = 'rgb(30,30,40)';
    x.fillRect(-R * 0.17, -R * 0.2, R * 0.34, R * 0.07);
  }
}

const LABELS = ['Action', 'React', 'Agent'];
const N = 9;

export const act: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(28,24,36)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(130,95,70)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  const base = H * 0.88;
  const dh = H * 0.2;
  const dw = W * 0.018;
  const x0 = W * 0.16;
  const gap = W * 0.07;
  const start = 1.2;
  const per = 0.22;
  for (let i = 0; i < N; i++) {
    const k = smooth((tt - start - i * per) / 0.25);
    const a = k * 1.25;
    const dx = x0 + i * gap;
    x.save();
    x.translate(dx + dw, base);
    x.rotate(a);
    x.fillStyle = 'rgb(245,240,230)';
    x.fillRect(-dw, -dh, dw, dh);
    disc(x, -dw / 2, -dh * 0.7, dw * 0.25, 'rgb(30,30,40)');
    disc(x, -dw / 2, -dh * 0.3, dw * 0.25, 'rgb(30,30,40)');
    x.restore();
    const age = tt - start - i * per - 0.25;
    if (age > 0 && age < 0.8) {
      for (let j = 0; j < 5; j++) disc(x, dx + gap * 0.6 + (rnd(i * 5 + j, 1) - 0.3) * gap, base - H * 0.02 - age * H * 0.12 * rnd(i * 5 + j, 2), dot(S), 'rgba(220,200,170,' + (0.85 * (1 - age / 0.8)).toFixed(3) + ')');
    }
  }
  // the finger taps the first one
  const tap = tt < start ? smooth((tt - 0.4) / 0.8) : 1 - smooth((tt - start) / 0.5);
  const fx = lerp(W * 0.02, x0 - W * 0.01, tap);
  x.fillStyle = 'rgb(240,200,160)';
  x.fillRect(fx - W * 0.08, H * 0.66, W * 0.08, H * 0.06);
  disc(x, fx, H * 0.69, H * 0.03, 'rgb(240,200,160)');
  // the bell at the end
  const bx = x0 + N * gap + W * 0.03;
  const ring = tt > start + N * per ? Math.sin((tt - start - N * per) * 30) * Math.max(0, 1 - (tt - start - N * per) / 1.2) : 0;
  x.save();
  x.translate(bx, H * 0.72);
  x.rotate(ring * 0.4);
  x.fillStyle = 'rgb(250,200,60)';
  x.beginPath();
  x.moveTo(-W * 0.03, H * 0.08);
  x.quadraticCurveTo(-W * 0.03, -H * 0.06, 0, -H * 0.06);
  x.quadraticCurveTo(W * 0.03, -H * 0.06, W * 0.03, H * 0.08);
  x.closePath();
  x.fill();
  x.restore();
  x.fillStyle = 'rgb(120,85,55)';
  x.fillRect(bx - W * 0.005, H * 0.8, W * 0.01, H * 0.08);

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
