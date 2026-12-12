/* Rog (ask) — a ~7s story scene: a sleek seal lounges on a rock by the sea next to a bucket; it perks up, claps its flippers, tilts its head and barks with little sound arcs, again and again, until a fish flips out of the bucket in an arc right into its mouth while separate splash dots scatter; then three pictograms (Interrogate, Prerogative, Abrogate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.fillStyle = 'rgba(255,240,170,0.6)';
    x.beginPath();
    x.moveTo(0, -R * 0.32);
    x.lineTo(-R * 0.26, R * 0.2);
    x.lineTo(R * 0.26, R * 0.2);
    x.closePath();
    x.fill();
    disc(x, 0, R * 0.2, R * 0.1, 'rgb(240,200,170)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(250,200,70)';
    x.beginPath();
    x.moveTo(-R * 0.28, R * 0.16);
    x.lineTo(-R * 0.28, -R * 0.16);
    x.lineTo(-R * 0.12, 0);
    x.lineTo(0, -R * 0.24);
    x.lineTo(R * 0.12, 0);
    x.lineTo(R * 0.28, -R * 0.16);
    x.lineTo(R * 0.28, R * 0.16);
    x.closePath();
    x.fill();
  } else {
    x.fillStyle = 'rgb(240,235,220)';
    x.fillRect(-R * 0.2, -R * 0.26, R * 0.4, R * 0.52);
    line(x, [-R * 0.3, R * 0.0, R * 0.3, R * 0.0], 'rgb(240,90,80)', Math.max(2, R * 0.08));
    line(x, [-R * 0.1, -R * 0.12, R * 0.12, -R * 0.12], 'rgb(150,150,160)', Math.max(1.5, R * 0.04));
  }
}

const LABELS = ['Interrogate', 'Prerogative', 'Abrogate'];

export const rog: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(30, 50, smooth((tt - 2.6) / 1))) + ',' + Math.round(lerp(50, 70, smooth((tt - 2.6) / 1))) + ',' + Math.round(lerp(80, 100, smooth((tt - 2.6) / 1))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(40,80,120)';
  x.fillRect(0, H * 0.78, W, H * 0.22);
  ell(x, W * 0.45, H * 0.86, H * 0.5, H * 0.1, 'rgb(110,100,95)');
  // bucket
  const bx = W * 0.62;
  x.fillStyle = 'rgb(200,90,80)';
  x.beginPath();
  x.moveTo(bx - H * 0.08, H * 0.6);
  x.lineTo(bx + H * 0.08, H * 0.6);
  x.lineTo(bx + H * 0.06, H * 0.78);
  x.lineTo(bx - H * 0.06, H * 0.78);
  x.closePath();
  x.fill();
  // seal
  const sx = W * 0.4;
  const sy = H * 0.7;
  const ask = tt > 0.5 && tt < 2.4;
  const bob = ask ? Math.abs(Math.sin(tt * 6)) * H * 0.03 : 0;
  const tilt = ask ? Math.sin(tt * 3) * 0.25 : 0;
  const c = 'rgb(120,130,145)';
  ell(x, sx, sy - bob * 0.3, H * 0.2, H * 0.08, c);
  x.save();
  x.translate(sx + H * 0.14, sy - H * 0.14 - bob);
  x.rotate(tilt);
  ell(x, 0, H * 0.04, H * 0.06, H * 0.1, c);
  disc(x, 0, -H * 0.06, H * 0.065, c);
  disc(x, H * 0.025, -H * 0.075, Math.max(1, H * 0.012), 'rgb(20,20,30)');
  disc(x, H * 0.06, -H * 0.05, Math.max(1, H * 0.012), 'rgb(20,20,30)');
  x.restore();
  // clapping flippers
  const clap = ask ? Math.abs(Math.sin(tt * 9)) : 0.4;
  for (const s of [-1, 1]) line(x, [sx + H * 0.12, sy - H * 0.08, sx + H * 0.16 + s * H * 0.06 * clap, sy - H * 0.16], c, Math.max(3, H * 0.03));
  // bark arcs
  if (ask && Math.sin(tt * 6) > 0) {
    x.strokeStyle = 'rgba(240,240,250,0.8)';
    x.lineWidth = Math.max(1.5, H * 0.012);
    for (let i = 1; i < 3; i++) {
      x.beginPath();
      x.arc(sx + H * 0.22, sy - H * 0.22, H * 0.05 * i, -0.6, 0.6);
      x.stroke();
    }
  }
  // the fish flips out in an arc into the mouth
  const fk = smooth((tt - 2.4) / 0.7);
  if (fk > 0 && fk < 1) {
    const fx = lerp(bx, sx + H * 0.18, fk);
    const fy = lerp(H * 0.6, sy - H * 0.22, fk) - Math.sin(Math.PI * fk) * H * 0.25;
    ell(x, fx, fy, H * 0.05, H * 0.022, 'rgb(250,180,80)');
  }
  // splash dots
  for (let i = 0; i < 16; i++) {
    const k = (tt * 0.6 + rnd(i, 1)) % 1;
    disc(x, W * (0.05 + 0.9 * rnd(i, 2)), H * 0.8 - Math.sin(Math.PI * k) * H * 0.06, dot(S), 'rgba(200,230,255,' + (0.7 * (1 - k)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
