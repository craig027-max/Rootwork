/* Dia (across) — a ~7s story scene: a frog sits on one bank of a pond; it hops pad to pad over the water, each landing sending out a ring of separate ripple dots, until it reaches the far bank and puffs up proud; then three pictograms (Diameter, Dialogue, Diagram) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.strokeStyle = 'rgb(120,220,230)';
    x.lineWidth = Math.max(1.6, R * 0.07);
    x.beginPath();
    x.arc(0, 0, R * 0.42, 0, TAU);
    x.stroke();
    line(x, [-R * 0.42, 0, R * 0.42, 0], 'rgb(250,200,90)', Math.max(1.6, R * 0.07));
  } else if (kind === 1) {
    ell(x, -R * 0.16, -R * 0.12, R * 0.26, R * 0.18, 'rgb(230,235,245)');
    ell(x, R * 0.18, R * 0.14, R * 0.26, R * 0.18, 'rgb(120,220,230)');
  } else {
    line(x, [-R * 0.3, -R * 0.2, R * 0.3, -R * 0.2, 0, R * 0.25, -R * 0.3, -R * 0.2], 'rgb(160,170,190)', Math.max(1.2, R * 0.05));
    x.fillStyle = 'rgb(120,220,230)';
    x.fillRect(-R * 0.42, -R * 0.32, R * 0.24, R * 0.22);
    x.fillStyle = 'rgb(250,200,90)';
    x.fillRect(R * 0.18, -R * 0.32, R * 0.24, R * 0.22);
    x.fillStyle = 'rgb(240,130,150)';
    x.fillRect(-R * 0.12, R * 0.16, R * 0.24, R * 0.22);
  }
}

const LABELS = ['Diameter', 'Dialogue', 'Diagram'];
const HOPS = [0.8, 1.5, 2.2, 2.9];

export const dia: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(18,32,44)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(40,100,150)';
  x.fillRect(0, H * 0.7, W, H * 0.3);
  x.fillStyle = 'rgb(70,130,60)';
  x.fillRect(0, H * 0.66, W * 0.16, H * 0.34);
  x.fillRect(W * 0.84, H * 0.66, W * 0.16, H * 0.34);
  const spots = [W * 0.08, W * 0.31, W * 0.5, W * 0.69, W * 0.92];
  for (let i = 1; i <= 3; i++) ell(x, spots[i] ?? 0, H * 0.8, W * 0.06, H * 0.05, 'rgb(80,170,90)');
  // the frog: hop index and arc
  let fx = spots[0] ?? 0;
  let lift = 0;
  for (let i = 0; i < HOPS.length; i++) {
    const k = (tt - (HOPS[i] ?? 0)) / 0.5;
    if (k >= 1) fx = spots[i + 1] ?? fx;
    else if (k > 0) {
      fx = lerp(spots[i] ?? 0, spots[i + 1] ?? 0, smooth(k));
      lift = Math.sin(Math.PI * k) * H * 0.16;
    }
    const age = tt - (HOPS[i] ?? 0) - 0.5;
    if (age > 0 && age < 0.9 && i < 3) {
      for (let j = 0; j < 16; j++) {
        const a = (j / 16) * TAU;
        const rr = W * 0.04 + age * W * 0.08;
        disc(x, (spots[i + 1] ?? 0) + Math.cos(a) * rr, H * 0.8 + Math.sin(a) * rr * 0.35, dot(S), 'rgba(200,235,255,' + (0.9 * (1 - age / 0.9)).toFixed(3) + ')');
      }
    }
  }
  for (let i = 0; i < 14; i++) {
    const tw = 0.5 + 0.5 * Math.sin(tt * 3 + i * 1.7);
    disc(x, W * (0.18 + 0.64 * rnd(i, 4)), H * (0.88 + 0.08 * rnd(i, 5)), dot(S) * 0.8, 'rgba(180,220,250,' + (0.5 * tw).toFixed(3) + ')');
  }
  const puff = tt > 3.4 ? 1 + 0.12 * smooth((tt - 3.4) / 0.3) : 1;
  const fy = H * 0.74 - lift;
  ell(x, fx, fy, W * 0.045 * puff, H * 0.07 * puff, 'rgb(110,200,90)');
  disc(x, fx - W * 0.02, fy - H * 0.07, H * 0.03, 'rgb(240,250,240)');
  disc(x, fx + W * 0.02, fy - H * 0.07, H * 0.03, 'rgb(240,250,240)');
  disc(x, fx - W * 0.02, fy - H * 0.07, H * 0.013, 'rgb(20,30,20)');
  disc(x, fx + W * 0.02, fy - H * 0.07, H * 0.013, 'rgb(20,30,20)');

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
