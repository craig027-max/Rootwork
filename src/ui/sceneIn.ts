/* In- (not) — a ~7s story scene: a framed picture of a cat glows on the wall; a big eraser sweeps back and forth across it, rubbing away crumbs as separate specks, until the cat is gone and only a faint dotted outline is left; then three pictograms (Invisible, Incomplete, Incorrect) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function cat(x: CanvasRenderingContext2D, px: number, py: number, s: number, col: string): void {
  disc(x, px, py, s * 0.3, col);
  x.fillStyle = col;
  x.beginPath();
  x.moveTo(px - s * 0.28, py - s * 0.1);
  x.lineTo(px - s * 0.22, py - s * 0.45);
  x.lineTo(px - s * 0.05, py - s * 0.28);
  x.moveTo(px + s * 0.28, py - s * 0.1);
  x.lineTo(px + s * 0.22, py - s * 0.45);
  x.lineTo(px + s * 0.05, py - s * 0.28);
  x.fill();
  disc(x, px - s * 0.1, py - s * 0.02, s * 0.04, 'rgb(30,30,40)');
  disc(x, px + s * 0.1, py - s * 0.02, s * 0.04, 'rgb(30,30,40)');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(200,210,230)';
    x.lineWidth = Math.max(1.4, R * 0.07);
    x.setLineDash([R * 0.1, R * 0.09]);
    x.beginPath();
    x.arc(0, -R * 0.15, R * 0.22, 0, Math.PI * 2);
    x.moveTo(-R * 0.3, R * 0.55);
    x.lineTo(-R * 0.3, R * 0.2);
    x.quadraticCurveTo(0, R * 0.05, R * 0.3, R * 0.2);
    x.lineTo(R * 0.3, R * 0.55);
    x.stroke();
    x.setLineDash([]);
  } else if (kind === 1) {
    x.fillStyle = 'rgb(120,190,250)';
    x.fillRect(-R * 0.5, -R * 0.5, R * 0.48, R * 0.48);
    x.fillRect(R * 0.02, -R * 0.5, R * 0.48, R * 0.48);
    x.fillRect(-R * 0.5, R * 0.02, R * 0.48, R * 0.48);
    disc(x, R * 0.26, R * 0.26, R * 0.06, 'rgb(120,190,250)');
  } else {
    x.strokeStyle = 'rgb(240,90,90)';
    x.lineWidth = Math.max(2.4, R * 0.16);
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-R * 0.4, -R * 0.4);
    x.lineTo(R * 0.4, R * 0.4);
    x.moveTo(R * 0.4, -R * 0.4);
    x.lineTo(-R * 0.4, R * 0.4);
    x.stroke();
    x.lineCap = 'butt';
  }
}

const LABELS = ['Invisible', 'Incomplete', 'Incorrect'];

export const inPre: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(18,14,22)';
  x.fillRect(0, 0, W, H);

  const fx = W * 0.4;
  const fy = H * 0.66;
  const fw = W * 0.24;
  const fh = H * 0.5;
  x.fillStyle = 'rgb(160,110,60)';
  x.fillRect(fx - fw / 2 - W * 0.015, fy - fh / 2 - H * 0.03, fw + W * 0.03, fh + H * 0.06);
  x.fillStyle = 'rgb(240,235,220)';
  x.fillRect(fx - fw / 2, fy - fh / 2, fw, fh);
  const gone = smooth((tt - 1.0) / 2.2);
  x.globalAlpha = 1 - gone;
  cat(x, fx, fy + H * 0.05, H * 0.55, 'rgb(240,150,70)');
  x.globalAlpha = 1;
  if (gone > 0.6) {
    x.strokeStyle = 'rgba(150,150,170,' + ((gone - 0.6) * 1.5).toFixed(3) + ')';
    x.lineWidth = 1.2;
    x.setLineDash([3, 3]);
    x.beginPath();
    x.arc(fx, fy + H * 0.05, H * 0.165, 0, Math.PI * 2);
    x.stroke();
    x.setLineDash([]);
  }
  // the eraser sweeps back and forth
  const rub = tt > 0.9 && tt < 3.3;
  const ex = rub ? fx + Math.sin((tt - 0.9) * 6) * fw * 0.35 : W * 0.78;
  const ey = rub ? fy + Math.cos((tt - 0.9) * 3) * fh * 0.15 : fy + H * 0.1;
  x.save();
  x.translate(ex, ey);
  x.rotate(-0.4);
  x.fillStyle = 'rgb(240,130,160)';
  x.fillRect(-W * 0.05, -H * 0.06, W * 0.1, H * 0.12);
  x.fillStyle = 'rgb(120,170,240)';
  x.fillRect(-W * 0.05, -H * 0.06, W * 0.04, H * 0.12);
  x.restore();
  // eraser crumbs: separate dots falling below the frame
  for (let i = 0; i < 46; i++) {
    const st = 1.0 + rnd(i, 1) * 2.4;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const ox = fx + Math.sin((st - 0.9) * 6) * fw * 0.35 + (rnd(i, 2) - 0.5) * W * 0.06;
    const oy = fy + (rnd(i, 3) - 0.5) * fh * 0.4 + u * H * 0.35;
    disc(x, ox + u * W * 0.04 * (rnd(i, 4) - 0.5), oy, dot(S), 'rgba(240,170,190,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
