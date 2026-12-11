/* Cogn (know) — a ~7s story scene: a kid frowns at a framed jigsaw picture with one gap in it; a stray piece glints on the floor, the kid picks it up, it clicks into place, and the picture glows while sparkles pop as separate dots; then three pictograms (Recognize, Cognitive, Incognito) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function kid(x: CanvasRenderingContext2D, px: number, foot: number, s: number, col: string, smile: number): void {
  disc(x, px, foot - s * 0.85, s * 0.17, 'rgb(250,200,150)');
  x.fillStyle = col;
  x.fillRect(px - s * 0.15, foot - s * 0.66, s * 0.3, s * 0.42);
  x.fillStyle = 'rgb(60,60,90)';
  x.fillRect(px - s * 0.13, foot - s * 0.26, s * 0.1, s * 0.26);
  x.fillRect(px + s * 0.03, foot - s * 0.26, s * 0.1, s * 0.26);
  x.strokeStyle = 'rgb(80,50,40)';
  x.lineWidth = 1.4;
  x.beginPath();
  x.arc(px, foot - s * 0.84, s * 0.08, 0.3 - smile * 0.2, Math.PI - 0.3 + smile * 0.2);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(240,245,255)';
    x.beginPath();
    x.ellipse(-R * 0.08, -R * 0.05, R * 0.42, R * 0.24, 0, 0, Math.PI * 2);
    x.fill();
    disc(x, -R * 0.08, -R * 0.05, R * 0.15, 'rgb(90,150,220)');
    disc(x, R * 0.3, R * 0.28, R * 0.18, 'rgb(110,200,130)');
    x.strokeStyle = 'rgb(250,250,250)';
    x.lineWidth = Math.max(1.5, R * 0.07);
    x.beginPath();
    x.moveTo(R * 0.21, R * 0.28);
    x.lineTo(R * 0.28, R * 0.35);
    x.lineTo(R * 0.4, R * 0.2);
    x.stroke();
  } else if (kind === 1) {
    disc(x, -R * 0.18, -R * 0.05, R * 0.28, 'rgb(240,160,180)');
    disc(x, R * 0.18, -R * 0.05, R * 0.28, 'rgb(240,160,180)');
    disc(x, 0, R * 0.12, R * 0.22, 'rgb(240,160,180)');
    x.strokeStyle = 'rgb(200,110,140)';
    x.lineWidth = Math.max(1.4, R * 0.06);
    x.beginPath();
    x.moveTo(0, -R * 0.3);
    x.lineTo(0, R * 0.3);
    x.moveTo(-R * 0.3, -R * 0.05);
    x.quadraticCurveTo(-R * 0.15, R * 0.05, -R * 0.08, -R * 0.12);
    x.moveTo(R * 0.3, -R * 0.05);
    x.quadraticCurveTo(R * 0.15, R * 0.05, R * 0.08, -R * 0.12);
    x.stroke();
  } else {
    x.strokeStyle = 'rgb(40,40,50)';
    x.lineWidth = Math.max(2, R * 0.1);
    x.beginPath();
    x.arc(-R * 0.22, -R * 0.12, R * 0.16, 0, Math.PI * 2);
    x.moveTo(R * 0.38, -R * 0.12);
    x.arc(R * 0.22, -R * 0.12, R * 0.16, 0, Math.PI * 2);
    x.stroke();
    x.fillStyle = 'rgb(120,80,50)';
    x.beginPath();
    x.ellipse(-R * 0.16, R * 0.2, R * 0.18, R * 0.08, 0.2, 0, Math.PI * 2);
    x.ellipse(R * 0.16, R * 0.2, R * 0.18, R * 0.08, -0.2, 0, Math.PI * 2);
    x.fill();
  }
}

const LABELS = ['Recognize', 'Cognitive', 'Incognito'];

export const cogn: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(18,18,28)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.94;
  x.fillStyle = 'rgb(70,60,70)';
  x.fillRect(0, floor, W, H - floor);
  // the framed jigsaw picture, right of centre
  const fx = W * 0.58;
  const fy = H * 0.4;
  const fw = W * 0.24;
  const fh = H * 0.36;
  const done = smooth((tt - 2.8) / 0.3);
  x.fillStyle = 'rgb(150,110,70)';
  x.fillRect(fx - W * 0.01, fy - H * 0.03, fw + W * 0.02, fh + H * 0.06);
  const cols = ['rgb(120,190,240)', 'rgb(110,190,120)', 'rgb(250,200,90)', 'rgb(240,140,120)'];
  for (let k = 0; k < 6; k++) {
    const cx = fx + (k % 3) * (fw / 3);
    const cy = fy + Math.floor(k / 3) * (fh / 2);
    if (k === 4 && done <= 0) {
      x.fillStyle = 'rgb(30,28,40)';
    } else {
      x.fillStyle = cols[k % 4] ?? 'rgb(200,200,210)';
    }
    x.fillRect(cx + 1, cy + 1, fw / 3 - 2, fh / 2 - 2);
  }
  if (done > 0) {
    x.fillStyle = 'rgba(255,245,200,' + (0.25 * done).toFixed(3) + ')';
    x.fillRect(fx, fy, fw, fh);
  }
  // the stray piece: glints on the floor, gets carried up, clicks in
  const lift = smooth((tt - 1.6) / 1.1);
  const piX = lerp(W * 0.4, fx + fw / 3, lift);
  const piY = lerp(floor - H * 0.05, fy + fh / 2, lift);
  if (done <= 0) {
    x.fillStyle = cols[0] ?? 'rgb(120,190,240)';
    x.fillRect(piX, piY, fw / 3 - 2, fh / 2 - 2 > H * 0.06 && lift < 0.05 ? H * 0.05 : fh / 2 - 2);
    const gl = still ? 0 : Math.max(0, Math.sin(tt * 8)) * (1 - lift);
    if (gl > 0.2) disc(x, piX + W * 0.02, piY, H * 0.025 * gl, 'rgb(255,250,220)');
  }
  // the kid: frowns, bends to the piece, then grins
  const kx = W * 0.3 + lift * W * 0.06;
  kid(x, kx, floor, H * 0.46, 'rgb(240,140,90)', done);
  // sparkles: separate dots popping round the finished picture
  for (let i = 0; i < 50; i++) {
    const st = 2.9 + rnd(i, 1) * 1.5;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const a = rnd(i, 2) * Math.PI * 2;
    const rr = (fw * 0.55 + rnd(i, 3) * W * 0.05) * (0.8 + u * 0.3);
    disc(x, fx + fw / 2 + Math.cos(a) * rr, fy + fh / 2 + Math.sin(a) * rr * 0.6, dot(S), 'rgba(255,240,160,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
