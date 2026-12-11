/* Brev (short) — a ~7s story scene: a very long pencil lies across the dark desk; a sharpener
   grinds at its tip, separate shavings fly, and the pencil gets stubbier and stubbier until only a
   tiny stub with a bright point is left; then three pictograms (Abbreviate, Abbreviation, Brevity)
   snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(120,200,250)';
    x.fillRect(-R * 0.6, -R * 0.35, R * 1.2, R * 0.2);
    x.fillRect(-R * 0.6, R * 0.2, R * 0.45, R * 0.2);
    x.strokeStyle = 'rgb(250,250,255)';
    x.lineWidth = Math.max(1.4, R * 0.1);
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(R * 0.05, -R * 0.05);
    x.lineTo(R * 0.05, R * 0.3);
    x.lineTo(-R * 0.08, R * 0.18);
    x.moveTo(R * 0.05, R * 0.3);
    x.lineTo(R * 0.18, R * 0.18);
    x.stroke();
  } else if (kind === 1) {
    // a tag with a short mark and a full stop
    x.fillStyle = 'rgb(250,210,110)';
    x.beginPath();
    x.moveTo(-R * 0.6, -R * 0.3);
    x.lineTo(R * 0.35, -R * 0.3);
    x.lineTo(R * 0.6, 0);
    x.lineTo(R * 0.35, R * 0.3);
    x.lineTo(-R * 0.6, R * 0.3);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(60,50,40)';
    x.fillRect(-R * 0.4, -R * 0.06, R * 0.4, R * 0.12);
    disc(x, R * 0.12, R * 0.04, R * 0.07, 'rgb(60,50,40)');
  } else {
    // a stopwatch with a tiny slice
    disc(x, 0, R * 0.08, R * 0.5, 'rgb(240,240,250)');
    x.fillStyle = 'rgb(240,240,250)';
    x.fillRect(-R * 0.08, -R * 0.58, R * 0.16, R * 0.16);
    x.fillStyle = 'rgb(240,100,90)';
    x.beginPath();
    x.moveTo(0, R * 0.08);
    x.arc(0, R * 0.08, R * 0.42, -Math.PI / 2, -Math.PI / 2 + 0.7);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Abbreviate', 'Abbreviation', 'Brevity'];

export const brev: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,10,22)';
  x.fillRect(0, 0, W, H);

  const desk = H * 0.88;
  x.fillStyle = 'rgb(110,80,55)';
  x.fillRect(0, desk, W, H - desk);
  const py = desk - H * 0.1;
  const ph = H * 0.12;
  // the sharpener sits at the right
  const sx = W * 0.78;
  x.fillStyle = 'rgb(120,170,230)';
  x.fillRect(sx, py - ph * 0.9, H * 0.22, ph * 1.8);
  disc(x, sx + H * 0.11, py, ph * 0.35, 'rgb(40,50,70)');
  // the pencil gets shorter as it grinds
  const grind = smooth((tt - 0.9) / 2.8);
  const tipX = sx - H * 0.02 + Math.sin(tt * 30) * (grind > 0 && grind < 1 ? 1.5 : 0);
  const len = lerp(W * 0.7, W * 0.08, grind);
  const endX = tipX - len;
  x.fillStyle = 'rgb(250,200,60)';
  x.fillRect(endX, py - ph / 2, len - ph * 0.9, ph);
  x.fillStyle = 'rgb(240,140,150)';
  x.fillRect(endX - ph * 0.6, py - ph / 2, ph * 0.6, ph);
  x.fillStyle = 'rgb(200,200,210)';
  x.fillRect(endX - ph * 0.15, py - ph / 2, ph * 0.2, ph);
  x.fillStyle = 'rgb(240,210,160)';
  x.beginPath();
  x.moveTo(tipX - ph * 0.9, py - ph / 2);
  x.lineTo(tipX, py);
  x.lineTo(tipX - ph * 0.9, py + ph / 2);
  x.fill();
  disc(x, tipX - ph * 0.15, py, ph * 0.12, 'rgb(50,50,60)');
  // separate shavings fly out of the sharpener
  for (let i = 0; i < 44; i++) {
    const st = 0.9 + rnd(i, 1) * 2.8;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const col = rnd(i, 4) < 0.5 ? '250,200,60' : '240,210,160';
    disc(x, sx + H * 0.1 + u * W * (0.03 + rnd(i, 2) * 0.12), py - Math.sin(u * Math.PI) * H * (0.15 + rnd(i, 3) * 0.25) + u * u * H * 0.2, dot(S), 'rgba(' + col + ',' + (1 - u * 0.6).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
