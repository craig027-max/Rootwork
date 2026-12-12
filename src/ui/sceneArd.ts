/* Ard (burn / fiery) — a ~7s story scene: in a dark smithy a grey horseshoe lies on a bed of dull coals in a stone forge; a leather bellows squeezes and puffs, the coals blaze brighter with each puff, and the horseshoe glows from grey to cherry red to bright yellow-white while separate spark dots float up the chimney; then three pictograms (Ardent, Ardor, Arson) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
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
    x.fillStyle = 'rgb(250,120,60)';
    x.beginPath();
    x.moveTo(0, R * 0.3);
    x.bezierCurveTo(-R * 0.3, R * 0.1, -R * 0.1, -R * 0.1, 0, -R * 0.32);
    x.bezierCurveTo(R * 0.1, -R * 0.1, R * 0.3, R * 0.1, 0, R * 0.3);
    x.fill();
    disc(x, 0, R * 0.12, R * 0.08, 'rgb(255,220,120)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(250,100,120)';
    x.beginPath();
    x.moveTo(0, R * 0.26);
    x.bezierCurveTo(-R * 0.38, 0, -R * 0.2, -R * 0.3, 0, -R * 0.1);
    x.bezierCurveTo(R * 0.2, -R * 0.3, R * 0.38, 0, 0, R * 0.26);
    x.fill();
    for (let i = 0; i < 3; i++) disc(x, -R * 0.2 + i * R * 0.2, -R * 0.3, R * 0.04, 'rgb(255,200,90)');
  } else {
    x.fillStyle = 'rgb(150,120,100)';
    x.beginPath();
    x.moveTo(-R * 0.26, R * 0.3);
    x.lineTo(-R * 0.26, 0);
    x.lineTo(0, -R * 0.18);
    x.lineTo(R * 0.26, 0);
    x.lineTo(R * 0.26, R * 0.3);
    x.closePath();
    x.fill();
    disc(x, R * 0.0, -R * 0.26, R * 0.08, 'rgb(250,120,60)');
    line(x, [-R * 0.34, -R * 0.34, R * 0.34, R * 0.34], 'rgb(240,80,80)', Math.max(2, R * 0.07));
  }
}

const LABELS = ['Ardent', 'Ardor', 'Arson'];

export const ard: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(18, 40, smooth((tt - 1) / 2.5))) + ',' + Math.round(lerp(16, 26, smooth((tt - 1) / 2.5))) + ',' + Math.round(lerp(22, 26, smooth((tt - 1) / 2.5))) + ')';
  x.fillRect(0, 0, W, H);

    const heat = smooth((tt - 0.6) / 2.6);
  const puff = tt < 3.4 ? Math.max(0, Math.sin(tt * 4.5)) : 0;
  // stone forge
  x.fillStyle = 'rgb(80,75,80)';
  x.fillRect(W * 0.36, H * 0.66, W * 0.34, H * 0.34);
  x.fillStyle = 'rgb(60,55,60)';
  x.fillRect(W * 0.45, H * 0.36, W * 0.16, H * 0.3);
  // coal bed
  for (let i = 0; i < 9; i++) {
    const g = Math.min(1, heat + puff * 0.3 * rnd(i, 7));
    disc(x, W * (0.39 + i * 0.035), H * 0.66 + (i % 2) * H * 0.015, H * 0.035, 'rgb(' + Math.round(lerp(50, 250, g)) + ',' + Math.round(lerp(45, 120, g * g)) + ',' + Math.round(lerp(45, 40, g)) + ')');
  }
  // horseshoe glowing grey -> red -> yellow-white
  const hr = Math.round(lerp(140, 255, Math.min(1, heat * 1.4)));
  const hg = Math.round(heat < 0.6 ? lerp(140, 60, heat / 0.6) : lerp(60, 240, (heat - 0.6) / 0.4));
  const hb = Math.round(heat < 0.6 ? lerp(145, 50, heat / 0.6) : lerp(50, 180, (heat - 0.6) / 0.4));
  if (heat > 0.3) disc(x, W * 0.53, H * 0.6, H * 0.12 * heat, 'rgba(255,150,60,0.25)');
  x.strokeStyle = 'rgb(' + hr + ',' + hg + ',' + hb + ')';
  x.lineWidth = Math.max(4, H * 0.04);
  x.beginPath();
  x.arc(W * 0.53, H * 0.6, H * 0.07, Math.PI * 0.85, Math.PI * 2.15);
  x.stroke();
  // bellows on the left, squeezing
  const sq = 1 - 0.45 * puff;
  x.fillStyle = 'rgb(140,90,50)';
  x.beginPath();
  x.moveTo(W * 0.36, H * 0.72);
  x.lineTo(W * 0.2, H * 0.72 - H * 0.12 * sq);
  x.lineTo(W * 0.2, H * 0.72 + H * 0.12 * sq);
  x.closePath();
  x.fill();
  line(x, [W * 0.2, H * 0.72 - H * 0.12 * sq, W * 0.13, H * 0.72 - H * 0.16 * sq], 'rgb(110,70,40)', Math.max(3, H * 0.03));
  line(x, [W * 0.2, H * 0.72 + H * 0.12 * sq, W * 0.13, H * 0.72 + H * 0.16 * sq], 'rgb(110,70,40)', Math.max(3, H * 0.03));
  // puff of air dots out of the nozzle
  if (puff > 0.3) for (let i = 0; i < 4; i++) disc(x, W * (0.37 + i * 0.012), H * 0.7 - i * H * 0.01, dot(S) * 0.8, 'rgba(230,220,210,' + (puff * 0.6).toFixed(3) + ')');
  // sparks drifting up the chimney, separate dots
  for (let i = 0; i < 18; i++) {
    const k = (tt * 0.5 + rnd(i, 1)) % 1;
    disc(x, W * (0.47 + 0.12 * rnd(i, 2)) + Math.sin(k * 7 + i) * W * 0.02, H * 0.64 - k * H * 0.35, dot(S), 'rgba(255,' + Math.round(150 + 80 * rnd(i, 3)) + ',60,' + ((1 - k) * (0.3 + 0.7 * heat)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
