/* Ptero (wing) — a ~7s story scene: at sunrise a little baby flying-dinosaur stands on a cliff edge over the sea, flapping its leathery wings and wobbling while a bigger parent hovers nearby; it takes a brave hop, dips toward the waves, then catches the air and glides out beside the parent in a long happy arc while separate sun-sparkle dots glint on the water; then three pictograms (Pterodactyl, Pteropod, Helicopter) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.fillStyle = 'rgb(230,150,90)';
    x.beginPath();
    x.moveTo(-R * 0.34, -R * 0.1);
    x.lineTo(0, R * 0.04);
    x.lineTo(R * 0.34, -R * 0.1);
    x.lineTo(R * 0.06, R * 0.2);
    x.lineTo(-R * 0.06, R * 0.2);
    x.closePath();
    x.fill();
    line(x, [R * 0.04, 0, R * 0.14, -R * 0.2, R * 0.3, -R * 0.2], 'rgb(230,150,90)', Math.max(2, R * 0.07));
  } else if (kind === 1) {
    ell(x, 0, R * 0.04, R * 0.16, R * 0.14, 'rgb(240,190,150)');
    ell(x, -R * 0.2, -R * 0.06, R * 0.12, R * 0.05, 'rgb(150,210,250)');
    ell(x, R * 0.2, -R * 0.06, R * 0.12, R * 0.05, 'rgb(150,210,250)');
  } else {
    ell(x, 0, R * 0.08, R * 0.18, R * 0.12, 'rgb(240,110,110)');
    line(x, [-R * 0.34, -R * 0.1, R * 0.34, -R * 0.1], 'rgb(220,225,240)', Math.max(2, R * 0.07));
    line(x, [0, R * 0.0, 0, -R * 0.1], 'rgb(220,225,240)', Math.max(2, R * 0.06));
    line(x, [R * 0.16, R * 0.1, R * 0.34, R * 0.04], 'rgb(240,110,110)', Math.max(2, R * 0.06));
  }
}

const LABELS = ['Pterodactyl', 'Pteropod', 'Helicopter'];

function glider(x: CanvasRenderingContext2D, px: number, py: number, s: number, flap: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.moveTo(px - s * 0.1, py - s * 0.25);
  x.lineTo(px - s * 1.5, py - s * 0.3 - flap * s * 1.5);
  x.lineTo(px - s * 0.9, py - s * 0.1 - flap * s * 0.6);
  x.lineTo(px + s * 0.5, py - s * 0.1);
  x.closePath();
  x.fill();
  ell(x, px, py, s, s * 0.5, c);
  disc(x, px + s * 1.05, py - s * 0.35, s * 0.4, c);
  line(x, [px + s * 1.3, py - s * 0.3, px + s * 2.0, py - s * 0.25], 'rgb(250,200,90)', Math.max(2, s * 0.2));
  line(x, [px + s * 0.9, py - s * 0.65, px + s * 0.2, py - s * 0.9], c, Math.max(2, s * 0.2));
  disc(x, px + s * 1.15, py - s * 0.4, Math.max(1, s * 0.1), 'rgb(250,250,250)');
}

export const ptero: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(70, 240, smooth((tt - 2.4) / 1.6))) + ',' + Math.round(lerp(60, 170, smooth((tt - 2.4) / 1.6))) + ',' + Math.round(lerp(110, 130, smooth((tt - 2.4) / 1.6))) + ')';
  x.fillRect(0, 0, W, H);

  const rise = smooth(tt / 3);
  disc(x, W * 0.82, H * 0.66 - rise * H * 0.12, H * 0.12, 'rgb(255,225,150)');
  x.fillStyle = 'rgb(60,120,180)';
  x.fillRect(0, H * 0.74, W, H * 0.26);
  x.fillStyle = 'rgb(120,100,95)';
  x.beginPath();
  x.moveTo(0, H * 0.56);
  x.lineTo(W * 0.3, H * 0.56);
  x.lineTo(W * 0.34, H * 0.66);
  x.lineTo(W * 0.28, H);
  x.lineTo(0, H);
  x.closePath();
  x.fill();
  const s = H * 0.085;
  const k = Math.max(0, Math.min(1, (tt - 1.6) / 2.2));
  let bx = W * 0.25;
  let by = H * 0.56 - s * 0.55;
  let flap = tt < 1.6 ? Math.sin(tt * 12) * 0.5 + 0.3 : 0;
  if (tt >= 1.6) {
    bx = lerp(W * 0.25, W * 0.72, k);
    by = k < 0.3 ? lerp(by, H * 0.7, Math.sin((k / 0.3) * Math.PI * 0.5)) : lerp(H * 0.7, H * 0.52, smooth((k - 0.3) / 0.7));
    flap = k < 0.7 ? Math.sin(tt * 14) * 0.6 : 0.15;
  } else if (tt > 0.3) bx += Math.sin(tt * 6) * s * 0.1;
  const px = tt < 1.6 ? W * 0.52 : bx + W * 0.12;
  const py = tt < 1.6 ? H * 0.46 + Math.sin(tt * 3) * H * 0.02 : by - H * 0.08;
  glider(x, px, py, s * 1.5, tt < 1.6 ? Math.sin(tt * 5) * 0.4 : 0.1, 'rgb(150,80,100)');
  glider(x, bx, by, s, flap, 'rgb(240,150,90)');
  for (let i = 0; i < 16; i++) {
    const tw = 0.5 + 0.5 * Math.sin(tt * 5 + i * 2.3);
    disc(x, W * (0.3 + 0.7 * rnd(i, 1)), H * (0.76 + 0.2 * rnd(i, 2)), dot(S), 'rgba(255,240,190,' + (tw * 0.9).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
