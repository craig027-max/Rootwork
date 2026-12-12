/* Nat (born) — a ~7s story scene: a speckled egg sits alone in a nest under the moon; it wobbles, a crack zig-zags across, and a fluffy chick pops out as shell bits fly off as separate dots, then it peeps with its beak open; then three pictograms (Native, Innate, Prenatal) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, 0, -R * 0.1, R * 0.2, 'rgb(110,200,110)');
    line(x, [0, -R * 0.02, 0, R * 0.2], 'rgb(150,110,70)', Math.max(2, R * 0.08));
    line(x, [0, R * 0.2, -R * 0.16, R * 0.32], 'rgb(150,110,70)', Math.max(1.5, R * 0.05));
    line(x, [0, R * 0.2, R * 0.16, R * 0.32], 'rgb(150,110,70)', Math.max(1.5, R * 0.05));
    line(x, [-R * 0.34, R * 0.2, R * 0.34, R * 0.2], 'rgb(90,160,80)', Math.max(1.5, R * 0.05));
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(140,200,250)';
    x.lineWidth = Math.max(1.5, R * 0.06);
    x.beginPath();
    x.arc(0, 0, R * 0.32, 0, TAU);
    x.stroke();
    x.fillStyle = 'rgb(250,120,140)';
    x.beginPath();
    x.moveTo(0, R * 0.16);
    x.bezierCurveTo(-R * 0.26, -R * 0.02, -R * 0.12, -R * 0.2, 0, -R * 0.06);
    x.bezierCurveTo(R * 0.12, -R * 0.2, R * 0.26, -R * 0.02, 0, R * 0.16);
    x.fill();
  } else {
    ell(x, 0, 0, R * 0.24, R * 0.32, 'rgb(250,235,200)');
    disc(x, 0, R * 0.04, R * 0.1, 'rgb(250,190,120)');
    disc(x, R * 0.05, -R * 0.06, R * 0.05, 'rgb(250,190,120)');
  }
}

const LABELS = ['Native', 'Innate', 'Prenatal'];

export const nat: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(18, 40, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(22, 44, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(44, 70, smooth((tt - 3) / 1.2))) + ')';
  x.fillRect(0, 0, W, H);

  disc(x, W * 0.9, H * 0.48, H * 0.08, 'rgb(240,235,200)');
  const ex = W * 0.5;
  const ey = H * 0.64;
  const wob = tt > 0.6 && tt < 2.4 ? Math.sin(tt * 18) * 0.18 * Math.sin(Math.PI * (tt - 0.6) / 1.8) : 0;
  const hatch = smooth((tt - 2.4) / 0.5);
  // chick rises out
  if (hatch > 0) {
    const cy = lerp(ey + H * 0.05, ey - H * 0.08, hatch);
    disc(x, ex, cy, H * 0.12, 'rgb(250,220,80)');
    disc(x, ex - W * 0.015, cy - H * 0.04, H * 0.018, 'rgb(30,30,40)');
    disc(x, ex + W * 0.025, cy - H * 0.04, H * 0.018, 'rgb(30,30,40)');
    const peep = tt > 3.2 ? Math.max(0, Math.sin((tt - 3.2) * 8)) : 0;
    x.fillStyle = 'rgb(250,150,50)';
    x.beginPath();
    x.moveTo(ex + W * 0.0, cy);
    x.lineTo(ex + W * 0.03, cy - H * 0.01 - peep * H * 0.02);
    x.lineTo(ex + W * 0.03, cy + H * 0.01 + peep * H * 0.02);
    x.closePath();
    x.fill();
  }
  // egg (whole, then bottom half cup)
  x.save();
  x.translate(ex, ey);
  x.rotate(wob);
  if (hatch <= 0) {
    ell(x, 0, 0, H * 0.11, H * 0.15, 'rgb(250,240,215)');
    for (let i = 0; i < 6; i++) disc(x, (rnd(i, 7) - 0.5) * H * 0.14, (rnd(i, 8) - 0.5) * H * 0.2, H * 0.012, 'rgb(190,160,120)');
    const crack = smooth((tt - 1.4) / 0.9);
    if (crack > 0) line(x, [-H * 0.11, 0, -H * 0.11 + H * 0.22 * crack * 0.25, -H * 0.03, -H * 0.11 + H * 0.22 * crack * 0.5, H * 0.02, -H * 0.11 + H * 0.22 * crack * 0.75, -H * 0.03, -H * 0.11 + H * 0.22 * crack, 0], 'rgb(90,70,50)', Math.max(1.5, H * 0.015));
  } else {
    x.fillStyle = 'rgb(250,240,215)';
    x.beginPath();
    x.ellipse(0, 0, H * 0.11, H * 0.15, 0, 0, Math.PI);
    x.closePath();
    x.fill();
  }
  x.restore();
  // nest
  ell(x, ex, ey + H * 0.14, W * 0.16, H * 0.08, 'rgb(140,100,60)');
  for (let i = 0; i < 5; i++) line(x, [ex - W * 0.15 + i * W * 0.07, ey + H * 0.1, ex - W * 0.11 + i * W * 0.07, ey + H * 0.18], 'rgb(110,75,45)', Math.max(1.5, H * 0.015));
  // twinkling stars (separate dots), then shell bits fly off
  if (tt < 4.4) {
    for (let i = 0; i < 14; i++) {
      const a = 0.4 + 0.6 * Math.abs(Math.sin(tt * 2 + i));
      disc(x, W * (0.05 + 0.9 * rnd(i, 1)), H * (0.4 + 0.35 * rnd(i, 2)), dot(S) * 0.8, 'rgba(255,250,220,' + (a * 0.6).toFixed(3) + ')');
    }
  }
  if (tt > 2.4 && tt < 4.4) {
    for (let i = 0; i < 12; i++) {
      const k = Math.min(1, (tt - 2.4) / 1.4 + rnd(i, 3) * 0.2);
      const a = -Math.PI * (0.1 + 0.8 * rnd(i, 4));
      disc(x, ex + Math.cos(a) * W * 0.18 * k, ey - H * 0.05 + Math.sin(a) * H * 0.3 * k + k * k * H * 0.3, dot(S), 'rgba(250,240,215,' + (1 - k * 0.8).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
