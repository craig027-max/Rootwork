/* Burs (purse / pouch) — a ~7s story scene: a mother kangaroo stands in the dusky outback with a bulge in her belly pouch that wiggles; a little joey pops its head out, looks around, climbs out and hops a few bounces, then dives headfirst back into the pouch with its feet sticking out, while separate dust dots puff up; then three pictograms (Disburse, Reimburse, Bursar) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
  const pouch = (c: string): void => {
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(-R * 0.22, -R * 0.08);
    x.lineTo(R * 0.22, -R * 0.08);
    x.quadraticCurveTo(R * 0.3, R * 0.3, 0, R * 0.3);
    x.quadraticCurveTo(-R * 0.3, R * 0.3, -R * 0.22, -R * 0.08);
    x.fill();
    line(x, [-R * 0.14, -R * 0.14, 0, -R * 0.06, R * 0.14, -R * 0.14], 'rgb(200,150,90)', Math.max(1.5, R * 0.05));
  };
  if (kind === 0) {
    pouch('rgb(200,150,100)');
    for (let i = 0; i < 3; i++) disc(x, -R * 0.2 + i * R * 0.2, -R * 0.28, R * 0.05, 'rgb(250,200,90)');
  } else if (kind === 1) {
    pouch('rgb(140,200,250)');
    x.strokeStyle = 'rgb(250,200,90)';
    x.lineWidth = Math.max(1.5, R * 0.06);
    x.beginPath();
    x.arc(0, -R * 0.24, R * 0.1, 0.3, Math.PI * 1.7);
    x.stroke();
  } else {
    x.fillStyle = 'rgb(150,160,180)';
    x.fillRect(-R * 0.3, -R * 0.06, R * 0.6, R * 0.34);
    x.beginPath();
    x.moveTo(-R * 0.34, -R * 0.06);
    x.lineTo(0, -R * 0.3);
    x.lineTo(R * 0.34, -R * 0.06);
    x.closePath();
    x.fill();
    disc(x, 0, R * 0.12, R * 0.07, 'rgb(250,200,90)');
  }
}

const LABELS = ['Disburse', 'Reimburse', 'Bursar'];

export const burs: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(50, 70, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(30, 50, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(40, 60, smooth((tt - 3) / 1.2))) + ')';
  x.fillRect(0, 0, W, H);

  disc(x, W * 0.86, H * 0.6, H * 0.1, 'rgb(250,170,90)');
  x.fillStyle = 'rgb(170,110,70)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  const kx = W * 0.4;
  const g = H * 0.86;
  const c = 'rgb(190,130,90)';
  // mother: big feet, tail, body, head
  line(x, [kx - W * 0.04, g - H * 0.1, kx - W * 0.16, g - H * 0.01], c, Math.max(4, H * 0.05));
  ell(x, kx + W * 0.005, g - H * 0.02, W * 0.05, H * 0.025, c);
  ell(x, kx, g - H * 0.18, W * 0.055, H * 0.15, c);
  disc(x, kx + W * 0.02, g - H * 0.38, H * 0.06, c);
  ell(x, kx + W * 0.005, g - H * 0.46, W * 0.01, H * 0.05, c);
  ell(x, kx + W * 0.025, g - H * 0.46, W * 0.01, H * 0.05, c);
  disc(x, kx + W * 0.04, g - H * 0.39, Math.max(1, H * 0.012), 'rgb(30,20,20)');
  line(x, [kx + W * 0.03, g - H * 0.26, kx + W * 0.06, g - H * 0.2], c, Math.max(2, H * 0.02));
  // pouch
  const px = kx + W * 0.03;
  const py = g - H * 0.14;
  const wig = tt < 1.0 ? Math.sin(tt * 18) * H * 0.012 : 0;
  ell(x, px, py + wig, W * 0.035, H * 0.06, 'rgb(210,160,120)');
  // joey timeline: peek (1.0), climb out and hop (1.6-3.2), dive back (3.2-3.7)
  const peek = smooth((tt - 1.0) / 0.4);
  const outK = smooth((tt - 1.6) / 0.4);
  const back = smooth((tt - 3.2) / 0.5);
  const hopX = outK * (1 - back) * W * (0.12 + 0.06 * Math.min(1, Math.max(0, (tt - 2.0) / 1.0)));
  const hopY = outK > 0.99 && back < 0.01 ? Math.abs(Math.sin((tt - 2.0) * 7)) * H * 0.1 : 0;
  const jx = px + W * 0.02 + hopX;
  const jy = lerp(py - H * 0.06 * peek, g - H * 0.06, outK * (1 - back)) - hopY;
  if (back < 0.95) {
    const jc = 'rgb(210,150,105)';
    if (outK > 0.2) ell(x, jx, jy + H * 0.02, W * 0.02, H * 0.045, jc);
    disc(x, jx, jy - H * 0.03, H * 0.03, jc);
    ell(x, jx - W * 0.006, jy - H * 0.07, W * 0.005, H * 0.025, jc);
    ell(x, jx + W * 0.006, jy - H * 0.07, W * 0.005, H * 0.025, jc);
    disc(x, jx + W * 0.008, jy - H * 0.032, Math.max(1, H * 0.009), 'rgb(30,20,20)');
  } else {
    line(x, [px, py - H * 0.04, px + W * 0.01, py - H * 0.08], 'rgb(210,150,105)', Math.max(2, H * 0.02));
    line(x, [px + W * 0.012, py - H * 0.04, px + W * 0.022, py - H * 0.08], 'rgb(210,150,105)', Math.max(2, H * 0.02));
  }
  // dust puffs as separate dots
  if (tt < 4.4) {
    for (let i = 0; i < 16; i++) {
      const k = (tt * 1.1 + rnd(i, 1)) % 1;
      disc(x, W * (0.1 + 0.7 * rnd(i, 2)) + (rnd(i, 3) - 0.5) * W * 0.06 * k, g - k * H * 0.12, dot(S), 'rgba(230,180,130,' + ((1 - k) * 0.8).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
