/* Lev (lift) — a ~7s story scene: a ladybug sits on a flower in a dim garden; a big shiny soap bubble floats down and wraps around it, then gently lifts the ladybug up into the air while tiny separate bubbles drift by, and it floats high and happy; then three pictograms (Elevate, Levity, Alleviate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(140,200,250)';
    x.fillRect(-R * 0.24, R * 0.06, R * 0.48, R * 0.08);
    line(x, [0, R * 0.0, 0, -R * 0.28], 'rgb(250,200,90)', Math.max(2, R * 0.08));
    line(x, [-R * 0.12, -R * 0.16, 0, -R * 0.3, R * 0.12, -R * 0.16], 'rgb(250,200,90)', Math.max(2, R * 0.08));
  } else if (kind === 1) {
    for (let i = 0; i < 3; i++) {
      x.strokeStyle = 'rgb(220,225,250)';
      x.lineWidth = Math.max(1.5, R * 0.05);
      x.beginPath();
      x.arc(-R * 0.14 + i * R * 0.14, R * 0.12 - i * R * 0.16, R * (0.1 + i * 0.03), 0, TAU);
      x.stroke();
    }
  } else {
    x.fillStyle = 'rgb(140,220,160)';
    x.beginPath();
    x.moveTo(-R * 0.3, -R * 0.1);
    x.quadraticCurveTo(0, -R * 0.36, R * 0.3, -R * 0.1);
    x.lineTo(R * 0.3, R * 0.14);
    x.quadraticCurveTo(0, -R * 0.1, -R * 0.3, R * 0.14);
    x.closePath();
    x.fill();
    disc(x, 0, R * 0.2, R * 0.08, 'rgb(250,200,90)');
  }
}

const LABELS = ['Elevate', 'Levity', 'Alleviate'];

export const lev: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(16, 50, smooth((tt - 1.6) / 2))) + ',' + Math.round(lerp(22, 80, smooth((tt - 1.6) / 2))) + ',' + Math.round(lerp(40, 120, smooth((tt - 1.6) / 2))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(60,110,60)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  const fx = W * 0.3;
  line(x, [fx, H * 0.9, fx, H * 0.74], 'rgb(90,170,80)', Math.max(2, H * 0.03));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    disc(x, fx + Math.cos(a) * H * 0.05, H * 0.72 + Math.sin(a) * H * 0.05, H * 0.04, 'rgb(240,150,190)');
  }
  disc(x, fx, H * 0.72, H * 0.035, 'rgb(250,210,80)');
  // bubble comes down, wraps, then lifts the ladybug up and across
  const down = smooth((tt - 0.4) / 1.0);
  const up = smooth((tt - 1.6) / 2.4);
  const bx = lerp(W * 0.36, lerp(fx, W * 0.6, up), down) + Math.sin(tt * 2) * W * 0.01 * up;
  const by = lerp(H * 0.38, lerp(H * 0.66, H * 0.56, up), down);
  const lbx = lerp(fx, bx, up > 0 ? 1 : 0);
  const lby = up > 0 ? by + H * 0.02 : H * 0.66;
  // ladybug
  disc(x, lbx, lby, H * 0.05, 'rgb(230,50,50)');
  disc(x, lbx + H * 0.045, lby - H * 0.01, H * 0.025, 'rgb(30,30,40)');
  line(x, [lbx - H * 0.05, lby, lbx + H * 0.03, lby], 'rgb(30,30,40)', Math.max(1, H * 0.008));
  for (const [ox, oy] of [[-0.025, -0.022], [-0.02, 0.022], [0.01, -0.02], [0.012, 0.024]] as const) disc(x, lbx + H * ox, lby + H * oy, Math.max(1, H * 0.01), 'rgb(30,30,40)');
  // bubble
  const br = H * 0.13;
  x.fillStyle = 'rgba(180,220,255,0.18)';
  x.beginPath();
  x.arc(bx, by, br, 0, TAU);
  x.fill();
  x.strokeStyle = 'rgba(220,240,255,0.85)';
  x.lineWidth = Math.max(1.5, H * 0.015);
  x.stroke();
  disc(x, bx - br * 0.45, by - br * 0.45, br * 0.14, 'rgba(255,255,255,0.8)');
  // tiny separate bubbles drifting
  if (tt < 4.6) {
    for (let i = 0; i < 16; i++) {
      const k = (tt * 0.4 + rnd(i, 1)) % 1;
      disc(x, W * (0.05 + 0.9 * rnd(i, 2)) + Math.sin(k * 6 + i) * W * 0.015, H * 0.95 - k * H * 0.5, dot(S), 'rgba(200,230,255,' + ((1 - k) * 0.8).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
