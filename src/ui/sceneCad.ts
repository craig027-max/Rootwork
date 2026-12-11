/* Cad (fall) — a ~7s story scene: a pebble teeters on the top ledge of a dark rocky stair, tips
   over, and a shower of separate water drops tumbles after it from ledge to ledge into a pool, with
   leaves spinning down beside it; then three pictograms (Cascade, Cadence, Accident) snap together.
   No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(140,130,150)';
    x.fillRect(-R * 0.6, -R * 0.5, R * 0.4, R * 1.0);
    x.fillRect(-R * 0.2, -R * 0.1, R * 0.4, R * 0.6);
    x.fillRect(R * 0.2, R * 0.25, R * 0.4, R * 0.25);
    x.fillStyle = 'rgb(120,200,250)';
    x.fillRect(-R * 0.25, -R * 0.5, R * 0.1, R * 0.4);
    x.fillRect(R * 0.15, -R * 0.1, R * 0.1, R * 0.35);
    x.fillRect(R * 0.5, R * 0.25, R * 0.1, R * 0.25);
  } else if (kind === 1) {
    // a metronome
    x.fillStyle = 'rgb(200,140,80)';
    x.beginPath();
    x.moveTo(-R * 0.35, R * 0.55);
    x.lineTo(-R * 0.15, -R * 0.55);
    x.lineTo(R * 0.15, -R * 0.55);
    x.lineTo(R * 0.35, R * 0.55);
    x.closePath();
    x.fill();
    x.strokeStyle = 'rgb(250,250,255)';
    x.lineWidth = Math.max(1.4, R * 0.09);
    x.beginPath();
    x.moveTo(0, R * 0.4);
    x.lineTo(R * 0.25, -R * 0.45);
    x.stroke();
    disc(x, R * 0.15, -R * 0.1, R * 0.09, 'rgb(250,250,255)');
  } else {
    // a tipped-over cup and a spill
    x.fillStyle = 'rgb(120,190,250)';
    x.beginPath();
    x.ellipse(R * 0.15, R * 0.38, R * 0.45, R * 0.12, 0, 0, Math.PI * 2);
    x.fill();
    x.save();
    x.rotate(-1.3);
    x.fillStyle = 'rgb(245,245,250)';
    x.fillRect(-R * 0.55, -R * 0.55, R * 0.45, R * 0.55);
    x.restore();
    disc(x, R * 0.45, R * 0.1, R * 0.07, 'rgb(120,190,250)');
  }
}

const LABELS = ['Cascade', 'Cadence', 'Accident'];
const STEPS = 3;

export const cad: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(8,10,22)';
  x.fillRect(0, 0, W, H);

  const x0 = W * 0.1;
  const top = H * 0.4;
  const stepW = W * 0.12;
  const stepH = H * 0.16;
  const edge = (k: number): [number, number] => [x0 + (k + 1) * stepW, top + k * stepH];
  // the rocky stair
  x.fillStyle = 'rgb(90,85,105)';
  x.beginPath();
  x.moveTo(0, H);
  x.lineTo(0, top);
  for (let k = 0; k < STEPS; k++) {
    const [ex, ey] = edge(k);
    x.lineTo(ex, ey);
    x.lineTo(ex, ey + stepH);
  }
  x.lineTo(x0 + STEPS * stepW, H);
  x.closePath();
  x.fill();
  // the pool
  const pool = H * 0.9;
  x.fillStyle = 'rgb(25,70,110)';
  x.fillRect(x0 + STEPS * stepW, pool, W - (x0 + STEPS * stepW), H - pool);
  // the pebble teeters, tips and bounces down
  const tip = smooth((tt - 1.1) / 1.4);
  const wob = tt < 1.1 ? Math.sin(tt * 12) * 0.15 * smooth((tt - 0.4) / 0.3) : 0;
  const pk = Math.min(STEPS, tip * STEPS);
  const k = Math.min(STEPS - 1, Math.floor(pk));
  const fr = pk - k;
  const [ax, ay] = edge(k);
  const [bx, by] = k + 1 < STEPS ? edge(k + 1) : [x0 + STEPS * stepW + W * 0.06, pool - top + top - stepH];
  const prx = lerp(ax - stepW * 0.2, bx - stepW * 0.2, fr) + wob * stepW;
  const pry = lerp(ay, by, fr * fr) - Math.sin(fr * Math.PI) * stepH * 0.4 - H * 0.04;
  if (tip < 1) disc(x, prx, pry, H * 0.045, 'rgb(190,180,170)');
  // water drops tumble ledge to ledge: separate dots
  for (let i = 0; i < 40; i++) {
    const st = 1.6 + rnd(i, 1) * 2.2;
    const u = (tt - st) / 1.1;
    if (u < 0 || u > 1) continue;
    const seg = Math.min(STEPS - 1, Math.floor(u * STEPS));
    const su = u * STEPS - seg;
    const [sx, sy] = edge(seg);
    disc(x, sx + su * stepW * 0.5 + (rnd(i, 2) - 0.5) * stepW * 0.25, sy + su * su * stepH + (rnd(i, 3) - 0.5) * 4, dot(S), 'rgba(170,220,255,' + (0.6 + 0.4 * rnd(i, 4)).toFixed(3) + ')');
  }
  // leaves spin down beside it
  for (let i = 0; i < 6; i++) {
    const u = (tt - 2.0 - i * 0.35) / 2.0;
    if (u < 0 || u > 1) continue;
    x.save();
    x.translate(W * (0.62 + rnd(i, 5) * 0.3) + Math.sin(u * 6 + i) * W * 0.03, lerp(H * 0.35, pool, u));
    x.rotate(u * 8 + i);
    x.fillStyle = i % 2 === 0 ? 'rgb(240,150,60)' : 'rgb(230,90,60)';
    x.beginPath();
    x.ellipse(0, 0, H * 0.05, H * 0.025, 0, 0, Math.PI * 2);
    x.fill();
    x.restore();
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
