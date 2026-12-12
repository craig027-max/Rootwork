/* Hypo (under) — a ~7s story scene: a still pond surface with a lily pad and a frog, and a shadow sliding about underneath; the view sinks below the waterline where a turtle glides under the pad, separate bubble dots rising up from beneath; then three pictograms (Hypothesis, Hypothermia, Hypodermic) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    ell(x, 0, -R * 0.08, R * 0.3, R * 0.2, 'rgb(230,235,250)');
    disc(x, -R * 0.2, R * 0.2, R * 0.06, 'rgb(230,235,250)');
    disc(x, -R * 0.3, R * 0.32, R * 0.04, 'rgb(230,235,250)');
    for (let i = 0; i < 3; i++) disc(x, -R * 0.12 + i * R * 0.12, -R * 0.08, R * 0.035, 'rgb(90,110,190)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(230,235,250)';
    x.fillRect(-R * 0.06, -R * 0.32, R * 0.12, R * 0.46);
    disc(x, 0, R * 0.2, R * 0.12, 'rgb(90,170,240)');
    x.fillStyle = 'rgb(90,170,240)';
    x.fillRect(-R * 0.03, R * 0.0, R * 0.06, R * 0.16);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI;
      line(x, [R * 0.24 - Math.cos(a) * R * 0.12, -R * 0.1 - Math.sin(a) * R * 0.12, R * 0.24 + Math.cos(a) * R * 0.12, -R * 0.1 + Math.sin(a) * R * 0.12], 'rgb(200,230,255)', Math.max(1, R * 0.04));
    }
  } else {
    x.save();
    x.rotate(-0.7);
    x.fillStyle = 'rgb(220,230,245)';
    x.fillRect(-R * 0.08, -R * 0.24, R * 0.16, R * 0.36);
    x.fillStyle = 'rgb(130,200,240)';
    x.fillRect(-R * 0.06, -R * 0.04, R * 0.12, R * 0.14);
    line(x, [0, R * 0.12, 0, R * 0.36], 'rgb(200,205,215)', Math.max(1, R * 0.03));
    line(x, [-R * 0.1, -R * 0.26, R * 0.1, -R * 0.26], 'rgb(220,230,245)', Math.max(1.5, R * 0.05));
    x.restore();
  }
}

const LABELS = ['Hypothesis', 'Hypothermia', 'Hypodermic'];

export const hypo: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(20,40,60)';
  x.fillRect(0, 0, W, H);

  const sink = smooth((tt - 1.0) / 1.0);
  const wl = lerp(H * 0.64, H * 0.5, sink);
  x.fillStyle = 'rgb(30,90,130)';
  x.fillRect(0, wl, W, H - wl);
  line(x, [0, wl, W * 0.25, wl + Math.sin(tt * 3) * H * 0.01, W * 0.5, wl, W * 0.75, wl - Math.sin(tt * 3) * H * 0.01, W, wl], 'rgba(170,220,250,0.8)', Math.max(1.5, H * 0.012));
  // lily pad and frog on top
  const px = W * 0.5;
  ell(x, px, wl, W * 0.1, H * 0.035, 'rgb(80,170,80)');
  disc(x, px, wl - H * 0.05, H * 0.045, 'rgb(110,200,90)');
  disc(x, px - H * 0.025, wl - H * 0.09, H * 0.02, 'rgb(110,200,90)');
  disc(x, px + H * 0.025, wl - H * 0.09, H * 0.02, 'rgb(110,200,90)');
  // turtle glides beneath the pad
  const tx = lerp(-W * 0.1, W * 1.05, smooth((tt - 0.4) / 3.6));
  const ty = wl + lerp(H * 0.06, H * 0.26, sink);
  const alpha = lerp(0.35, 1, sink);
  ell(x, tx, ty, W * 0.08, H * 0.07, 'rgba(110,150,80,' + alpha.toFixed(3) + ')');
  ell(x, tx, ty, W * 0.06, H * 0.05, 'rgba(150,190,100,' + alpha.toFixed(3) + ')');
  disc(x, tx + W * 0.09, ty, H * 0.035, 'rgba(160,200,120,' + alpha.toFixed(3) + ')');
  for (const s of [-1, 1]) ell(x, tx + s * W * 0.05, ty + H * 0.06, W * 0.02, H * 0.02, 'rgba(160,200,120,' + alpha.toFixed(3) + ')');
  // separate bubble dots rise from beneath
  if (tt > 1.2 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 1.2) * 0.8 + rnd(i, 1)) % 1;
      const by = lerp(H * 0.96, wl + H * 0.02, k);
      disc(x, W * (0.08 + 0.84 * rnd(i, 2)) + Math.sin(k * 8 + i) * W * 0.01, by, dot(S), 'rgba(200,235,255,' + (0.9 - 0.5 * k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
