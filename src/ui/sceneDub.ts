/* Dub (doubt) — a ~7s story scene: a kitten pads up to a still puddle and freezes — another kitten stares back from the water; it tilts its head one way and the other, lifts a paw, hesitates, pulls back, then finally taps the surface and ripples spread as separate dots; then three pictograms (Dubious, Indubitable, Dubiety) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, 0, R * 0.04, R * 0.28, 'rgb(250,200,90)');
    disc(x, -R * 0.1, 0, R * 0.04, 'rgb(40,40,50)');
    disc(x, R * 0.1, 0, R * 0.04, 'rgb(40,40,50)');
    line(x, [-R * 0.18, -R * 0.1, -R * 0.03, -R * 0.1], 'rgb(40,40,50)', Math.max(1.5, R * 0.05));
    line(x, [R * 0.03, -R * 0.12, R * 0.18, -R * 0.2], 'rgb(40,40,50)', Math.max(1.5, R * 0.05));
    line(x, [-R * 0.08, R * 0.16, R * 0.08, R * 0.13], 'rgb(40,40,50)', Math.max(1.5, R * 0.05));
  } else if (kind === 1) {
    disc(x, 0, 0, R * 0.3, 'rgb(110,200,130)');
    line(x, [-R * 0.14, 0, -R * 0.03, R * 0.12, R * 0.16, -R * 0.12], 'rgb(250,250,250)', Math.max(2, R * 0.08));
  } else {
    line(x, [0, R * 0.32, 0, -R * 0.02], 'rgb(200,180,150)', Math.max(2, R * 0.07));
    line(x, [0, -R * 0.02, -R * 0.26, -R * 0.26], 'rgb(140,200,250)', Math.max(2, R * 0.07));
    line(x, [0, -R * 0.02, R * 0.26, -R * 0.26], 'rgb(240,150,110)', Math.max(2, R * 0.07));
  }
}

const LABELS = ['Dubious', 'Indubitable', 'Dubiety'];

function kitty(x: CanvasRenderingContext2D, kx: number, ky: number, s: number, tilt: number, paw: number, flip: number, c: string): void {
  // flip = 1 normal, -1 upside-down reflection
  ell(x, kx, ky - flip * s * 0.45, s * 0.7, s * 0.4, c);
  line(x, [kx - s * 0.6, ky - flip * s * 0.5, kx - s * 1.0, ky - flip * s * 1.0], c, Math.max(2, s * 0.14));
  line(x, [kx - s * 0.4, ky - flip * s * 0.2, kx - s * 0.4, ky], c, Math.max(2, s * 0.16));
  line(x, [kx + s * 0.4, ky - flip * s * 0.2, kx + s * 0.4 + paw * s * 0.35, ky - flip * paw * s * 0.35], c, Math.max(2, s * 0.16));
  const hx = kx + s * 0.75;
  const hy = ky - flip * s * 0.85;
  x.save();
  x.translate(hx, hy);
  x.rotate(tilt * flip);
  disc(x, 0, 0, s * 0.38, c);
  for (const sx of [-1, 1]) {
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(sx * s * 0.32, -flip * s * 0.12);
    x.lineTo(sx * s * 0.26, -flip * s * 0.5);
    x.lineTo(sx * s * 0.05, -flip * s * 0.32);
    x.closePath();
    x.fill();
    disc(x, sx * s * 0.14, -flip * s * 0.02, Math.max(1, s * 0.07), 'rgb(30,30,40)');
  }
  disc(x, 0, flip * s * 0.12, Math.max(1, s * 0.05), 'rgb(240,140,150)');
  x.restore();
}

export const dub: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(20, 36, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(24, 40, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(46, 70, smooth((tt - 3) / 1.2))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(80,110,70)';
  x.fillRect(0, H * 0.74, W, H * 0.26);
  const px = W * 0.58;
  const py = H * 0.74;
  ell(x, px, py + H * 0.1, W * 0.2, H * 0.1, 'rgb(40,60,90)');
  const walk = smooth(tt / 1.0);
  const kx = lerp(W * 0.1, W * 0.4, walk);
  const s = H * 0.13;
  const tilt = tt > 1.0 && tt < 3.0 ? Math.sin((tt - 1.0) * 4) * 0.35 : 0;
  const paw = tt > 1.8 && tt < 2.4 ? Math.sin(((tt - 1.8) / 0.6) * Math.PI) * 0.7 : tt > 2.8 && tt < 3.4 ? Math.sin(((tt - 2.8) / 0.6) * Math.PI) : 0;
  kitty(x, kx, py, s, tilt, paw, 1, 'rgb(240,170,90)');
  // reflection inside the puddle, clipped
  x.save();
  x.beginPath();
  x.ellipse(px, py + H * 0.1, W * 0.2, H * 0.1, 0, 0, TAU);
  x.clip();
  x.globalAlpha = 0.45 * walk;
  kitty(x, kx + W * 0.05, py + H * 0.02, s, tilt, paw, -1, 'rgb(240,170,90)');
  x.restore();
  x.globalAlpha = 1;
  // ripples as separate dots once tapped
  if (tt > 3.0 && tt < 4.6) {
    for (let r = 0; r < 2; r++) {
      const k = Math.min(1, (tt - 3.0 - r * 0.25) / 1.2);
      if (k <= 0) continue;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        disc(x, kx + s * 1.1 + Math.cos(a) * W * 0.12 * k, py + H * 0.08 + Math.sin(a) * H * 0.06 * k, dot(S), 'rgba(190,225,255,' + (1 - k).toFixed(3) + ')');
      }
    }
  }
  // fireflies around, separate dots
  for (let i = 0; i < 12; i++) {
    const a = 0.3 + 0.7 * Math.abs(Math.sin(tt * 2 + i * 1.3));
    disc(x, W * (0.05 + 0.9 * rnd(i, 1)) + Math.sin(tt + i) * W * 0.02, H * (0.4 + 0.25 * rnd(i, 2)), dot(S), 'rgba(230,250,140,' + (a * 0.7).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
