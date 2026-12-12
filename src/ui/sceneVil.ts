/* Vil (base / mean / low) — a ~7s story scene: in a dark garden a little striped animal stomps its feet and turns its back on a picnic of friends; it lifts its fluffy tail and puffs out a big murky green stink cloud, the friends scatter holding their noses and separate stinky dots drift everywhere; then three pictograms (Vilify, Vile, Revile) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, -R * 0.12, 0, R * 0.16, 'rgb(250,210,170)');
    line(x, [R * 0.06, 0, R * 0.32, 0], 'rgb(240,90,80)', Math.max(2, R * 0.08));
    line(x, [R * 0.2, -R * 0.1, R * 0.3, 0, R * 0.2, R * 0.1], 'rgb(240,90,80)', Math.max(2, R * 0.08));
  } else if (kind === 1) {
    x.fillStyle = 'rgb(120,160,70)';
    x.beginPath();
    x.ellipse(0, R * 0.04, R * 0.28, R * 0.2, 0, 0, TAU);
    x.fill();
    for (let i = 0; i < 3; i++) disc(x, -R * 0.12 + i * R * 0.12, -R * 0.24 - (i % 2) * R * 0.06, R * 0.04, 'rgb(40,40,50)');
  } else {
    disc(x, 0, 0, R * 0.28, 'rgb(240,110,100)');
    line(x, [-R * 0.16, -R * 0.12, -R * 0.04, -R * 0.06], 'rgb(60,30,30)', Math.max(1.5, R * 0.05));
    line(x, [R * 0.16, -R * 0.12, R * 0.04, -R * 0.06], 'rgb(60,30,30)', Math.max(1.5, R * 0.05));
    x.strokeStyle = 'rgb(60,30,30)';
    x.lineWidth = Math.max(1.5, R * 0.05);
    x.beginPath();
    x.arc(0, R * 0.18, R * 0.1, Math.PI * 1.15, Math.PI * 1.85);
    x.stroke();
  }
}

const LABELS = ['Vilify', 'Vile', 'Revile'];

export const vil: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(50, 60, smooth((tt - 1.6) / 1.4))) + ',' + Math.round(lerp(60, 80, smooth((tt - 1.6) / 1.4))) + ',' + Math.round(lerp(95, 60, smooth((tt - 1.6) / 1.4))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(50,80,50)';
  x.fillRect(0, H * 0.84, W, H * 0.16);
  // picnic blanket and friends on the right
  x.fillStyle = 'rgb(200,80,80)';
  x.fillRect(W * 0.6, H * 0.84, W * 0.3, H * 0.04);
  const flee = smooth((tt - 2.2) / 1.0);
  for (let i = 0; i < 2; i++) {
    const fx = W * (0.66 + i * 0.14) + flee * W * 0.35;
    const fy = H * 0.78 - (flee > 0 && flee < 1 ? Math.abs(Math.sin(tt * 14 + i)) * H * 0.05 : 0);
    ell(x, fx, fy, W * 0.025, H * 0.06, i === 0 ? 'rgb(200,180,160)' : 'rgb(240,170,90)');
    disc(x, fx, fy - H * 0.08, H * 0.04, i === 0 ? 'rgb(200,180,160)' : 'rgb(240,170,90)');
    if (flee > 0) line(x, [fx - W * 0.012, fy - H * 0.04, fx - W * 0.012, fy - H * 0.08], 'rgb(250,220,190)', Math.max(1.5, H * 0.015));
  }
  // striped stinker: stomps, turns, lifts tail
  const sx = W * 0.36;
  const sy = H * 0.76;
  x.save();
  x.translate(sx, sy);
  x.scale(1.7 * Math.min(1, (H * 1.6) / W), 1.7);
  x.translate(-sx, -sy);
  const stomp = tt < 1.2 ? Math.abs(Math.sin(tt * 10)) * H * 0.02 : 0;
  const lift = smooth((tt - 1.2) / 0.5);
  ell(x, sx, sy - stomp, W * 0.06, H * 0.07, 'rgb(30,30,40)');
  line(x, [sx - W * 0.05, sy - H * 0.05 - stomp, sx + W * 0.05, sy - H * 0.05 - stomp], 'rgb(240,240,245)', Math.max(2, H * 0.025));
  disc(x, sx - W * 0.06, sy - H * 0.03 - stomp, H * 0.045, 'rgb(30,30,40)');
  disc(x, sx - W * 0.075, sy - H * 0.04 - stomp, Math.max(1, H * 0.01), 'rgb(250,250,250)');
  // tail: bushy curve, lifting up and over
  const tbx = sx + W * 0.05;
  const tby = sy - H * 0.03;
  const tex = tbx + W * lerp(0.07, 0.02, lift);
  const tey = tby - H * lerp(0.0, 0.2, lift);
  line(x, [tbx, tby, tbx + W * 0.06, lerp(tby, tby - H * 0.12, lift), tex, tey], 'rgb(30,30,40)', Math.max(5, H * 0.07));
  line(x, [tbx, tby, tbx + W * 0.06, lerp(tby, tby - H * 0.12, lift), tex, tey], 'rgb(240,240,245)', Math.max(1.5, H * 0.015));
  x.restore();
  // stink cloud puffs and separate stink dots
  const puff = smooth((tt - 1.8) / 0.8) * (1 - smooth((tt - 3.8) / 0.6));
  if (puff > 0) {
    for (let i = 0; i < 4; i++) ell(x, sx + W * (0.12 + i * 0.07), sy - H * (0.12 + 0.05 * (i % 2)), W * 0.06 * puff, H * 0.08 * puff, 'rgba(140,170,70,0.45)');
  }
  if (tt > 1.8 && tt < 4.6) {
    for (let i = 0; i < 18; i++) {
      const k = ((tt - 1.8) * 0.6 + rnd(i, 1)) % 1;
      disc(x, sx + W * 0.08 + k * W * 0.5 * rnd(i, 2) + Math.sin(k * 8 + i) * W * 0.02, sy - H * 0.1 - k * H * 0.35 * rnd(i, 3), dot(S), 'rgba(170,200,80,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
