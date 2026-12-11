/* Chlor (green) — a ~7s story scene: a grey, colourless garden sits under a dim sky; specks
   of sunlight rain down one by one, and wherever a speck lands a grey leaf flushes bright
   green, until the whole patch glows, then three pictograms (chlorophyll, chloroplast,
   chlorine) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, glow, leaf, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    leaf(x, 0, 0, 0.6, R * 0.6, 'rgb(90,210,90)', 'rgb(40,130,50)');
  } else if (kind === 1) {
    // chloroplast: an oval cell with stacked green discs
    x.fillStyle = 'rgb(190,240,170)';
    x.beginPath();
    x.ellipse(0, 0, R * 0.62, R * 0.38, 0, 0, TAU);
    x.fill();
    for (let k = 0; k < 4; k++) {
      x.fillStyle = 'rgb(60,170,70)';
      for (let j = 0; j < 3; j++) {
        x.beginPath();
        x.ellipse(-R * 0.38 + k * R * 0.25, -R * 0.12 + j * R * 0.11, R * 0.09, R * 0.04, 0, 0, TAU);
        x.fill();
      }
    }
  } else {
    // chlorine: a pool ladder over rippling water
    x.fillStyle = 'rgb(90,200,240)';
    x.fillRect(-R * 0.6, R * 0.05, R * 1.2, R * 0.45);
    x.strokeStyle = 'rgb(220,225,235)';
    x.lineWidth = R * 0.07;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-R * 0.15, R * 0.3);
    x.lineTo(-R * 0.15, -R * 0.45);
    x.quadraticCurveTo(-R * 0.15, -R * 0.6, R * 0.0, -R * 0.55);
    x.moveTo(R * 0.15, R * 0.3);
    x.lineTo(R * 0.15, -R * 0.45);
    x.quadraticCurveTo(R * 0.15, -R * 0.6, R * 0.3, -R * 0.55);
    x.moveTo(-R * 0.15, -R * 0.15);
    x.lineTo(R * 0.15, -R * 0.15);
    x.moveTo(-R * 0.15, R * 0.05);
    x.lineTo(R * 0.15, R * 0.05);
    x.stroke();
  }
}

const LABELS = ['Chlorophyll', 'Chloroplast', 'Chlorine'];
const N = 9;

export const chlor: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '132,204,22';
  x.fillStyle = 'rgb(16,18,20)';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.9;
  x.fillStyle = 'rgb(40,38,36)';
  x.fillRect(0, gY, W, H - gY);
  const sun = smooth((tt - 0.3) / 0.8);
  glow(x, W * 0.9, H * 0.1, H * 0.6, '255,230,150', 0.4 * sun);
  for (let k = 0; k < N; k++) {
    const lx = W * (0.08 + 0.84 * (k / (N - 1)));
    const ly = gY - H * (0.15 + 0.2 * rnd(k, 1));
    const land = 0.8 + k * 0.28 + rnd(k, 2) * 0.1;
    const g = smooth((tt - land) / 0.35);
    // stem
    x.strokeStyle = 'rgb(' + Math.round(90 + (60 - 90) * g) + ',' + Math.round(90 + (170 - 90) * g) + ',' + Math.round(90 + (60 - 90) * g) + ')';
    x.lineWidth = Math.max(1.5, 2 * S);
    x.beginPath();
    x.moveTo(lx, gY);
    x.lineTo(lx, ly);
    x.stroke();
    const r = Math.round(120 + (110 - 120) * g);
    const gg = Math.round(120 + (215 - 120) * g);
    const b = Math.round(120 + (60 - 120) * g);
    leaf(x, lx - 5 * S, ly, -0.8, 11 * S, 'rgb(' + r + ',' + gg + ',' + b + ')', 'rgba(40,60,40,0.6)');
    leaf(x, lx + 5 * S, ly + 4 * S, 0.8, 9 * S, 'rgb(' + r + ',' + gg + ',' + b + ')', 'rgba(40,60,40,0.6)');
    if (g > 0.01 && g < 0.99) glow(x, lx, ly, 16 * S, col, 0.5);
    // the falling sun speck that turns it green
    const u = (tt - (land - 0.5)) / 0.5;
    if (u > 0 && u < 1) disc(x, lx + (1 - u) * W * 0.1, ly - (1 - u) * H * 0.7, Math.min(3, Math.max(2.4, 2.2 * S)), 'rgb(255,236,150)');
  }
  // a few loose sun specks keep drifting down after
  for (let i = 0; i < 8; i++) {
    const v = (tt * 0.5 + rnd(i, 4)) % 1;
    if (tt < 3.4) break;
    disc(x, W * rnd(i, 5), v * gY, 1.6 * S, 'rgba(255,236,150,' + (0.7 * (1 - v)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.28, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
