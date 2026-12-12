/* Hemo (blood) — a ~7s story scene: an empty see-through tube winds across the frame; round red cells come tumbling along it one after another, each scooping up a little blue bubble as separate dots, and they carry them to a big red heart at the end that pumps; then three pictograms (Hemoglobin, Hemorrhage, Hematology) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}

function heart(x: CanvasRenderingContext2D, cx: number, cy: number, s: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.moveTo(cx, cy + s * 0.9);
  x.bezierCurveTo(cx - s * 1.4, cy, cx - s * 0.9, cy - s * 1.1, cx, cy - s * 0.4);
  x.bezierCurveTo(cx + s * 0.9, cy - s * 1.1, cx + s * 1.4, cy, cx, cy + s * 0.9);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, 0, 0, R * 0.32, 'rgb(220,60,70)');
    disc(x, 0, 0, R * 0.14, 'rgb(170,30,40)');
    disc(x, R * 0.24, -R * 0.24, R * 0.1, 'rgb(120,200,250)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(220,60,70)';
    x.beginPath();
    x.moveTo(0, -R * 0.4);
    x.quadraticCurveTo(R * 0.34, 0, R * 0.26, R * 0.18);
    x.arc(0, R * 0.14, R * 0.27, 0.1, Math.PI - 0.1);
    x.quadraticCurveTo(-R * 0.34, 0, 0, -R * 0.4);
    x.fill();
  } else {
    x.fillStyle = 'rgb(220,230,245)';
    x.fillRect(-R * 0.12, -R * 0.4, R * 0.24, R * 0.76);
    x.fillStyle = 'rgb(220,60,70)';
    x.fillRect(-R * 0.12, 0, R * 0.24, R * 0.36);
  }
}

const LABELS = ['Hemoglobin', 'Hemorrhage', 'Hematology'];

export const hemo: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(30,20,30)';
  x.fillRect(0, 0, W, H);

  const pathY = (u: number): number => H * 0.7 + Math.sin(u * TAU * 0.9) * H * 0.1;
  const pts: number[] = [];
  for (let i = 0; i <= 30; i++) {
    const u = i / 30;
    pts.push(W * (0.04 + 0.7 * u), pathY(u));
  }
  line(x, pts, 'rgba(240,200,210,0.25)', Math.max(6, H * 0.1));
  const hx = W * 0.84;
  const hy = H * 0.66;
  const beat = 1 + 0.12 * Math.max(0, Math.sin(tt * 7)) * smooth((tt - 2.0) / 0.4);
  heart(x, hx, hy, H * 0.12 * beat, 'rgb(220,50,70)');
  // red cells tumble along carrying blue bubbles
  for (let i = 0; i < 6; i++) {
    const u = Math.min(1, Math.max(0, (tt - 0.6 - i * 0.35) / 2.0));
    if (u <= 0 || u >= 1) continue;
    const cx = W * (0.04 + 0.7 * u);
    const cy = pathY(u);
    disc(x, cx, cy, H * 0.04, 'rgb(220,60,70)');
    disc(x, cx, cy, H * 0.017, 'rgb(170,30,40)');
    if (u > 0.2) disc(x, cx + H * 0.035, cy - H * 0.035, H * 0.016, 'rgb(130,200,250)');
  }
  // floating oxygen bubbles waiting to be picked up, separate dots
  for (let i = 0; i < 26; i++) {
    const ph = ((still ? 0.4 : tt * 0.3) + rnd(i, 1)) % 1;
    disc(x, W * (0.08 + 0.6 * rnd(i, 2)), H * (0.4 + 0.5 * rnd(i, 3)) - ph * H * 0.05, dot(S), 'rgba(140,200,250,' + (0.6 * Math.sin(ph * Math.PI)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
