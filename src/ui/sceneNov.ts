/* Nov (new) — a ~7s story scene: a dull, dusty, faded toy car sits on a shelf with cobwebs; a sweep of shine rolls across it, the dust puffs away as separate dots, and it gleams bright red with sparkles and glinting wheels; then three pictograms (Novel, Innovate, Renovate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(120,170,240)';
    x.fillRect(-R * 0.36, -R * 0.3, R * 0.34, R * 0.6);
    x.fillStyle = 'rgb(240,140,120)';
    x.fillRect(R * 0.02, -R * 0.3, R * 0.34, R * 0.6);
    line(x, [0, -R * 0.36, 0, R * 0.36], 'rgb(250,240,220)', Math.max(1.4, R * 0.06));
  } else if (kind === 1) {
    disc(x, 0, -R * 0.08, R * 0.24, 'rgb(250,220,90)');
    x.fillStyle = 'rgb(180,190,210)';
    x.fillRect(-R * 0.1, R * 0.16, R * 0.2, R * 0.16);
    line(x, [-R * 0.08, -R * 0.08, 0, R * 0.04, R * 0.08, -R * 0.08], 'rgb(200,150,40)', Math.max(1.2, R * 0.05));
  } else {
    x.fillStyle = 'rgb(220,200,170)';
    x.fillRect(-R * 0.3, -R * 0.05, R * 0.6, R * 0.38);
    x.fillStyle = 'rgb(230,90,80)';
    x.beginPath();
    x.moveTo(-R * 0.4, -R * 0.05);
    x.lineTo(0, -R * 0.4);
    x.lineTo(R * 0.4, -R * 0.05);
    x.closePath();
    x.fill();
    line(x, [R * 0.12, R * 0.33, R * 0.42, R * 0.02], 'rgb(250,200,60)', Math.max(1.6, R * 0.08));
  }
}

const LABELS = ['Novel', 'Innovate', 'Renovate'];

export const nov: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(34,30,36)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(130,95,65)';
  x.fillRect(W * 0.12, H * 0.8, W * 0.76, H * 0.05);
  const shine = smooth((tt - 1.0) / 1.6);
  const cx = W * 0.5;
  const cy = H * 0.68;
  const cw = W * 0.24;
  // cobweb fades
  if (shine < 1) {
    for (let i = 0; i < 4; i++) line(x, [W * 0.12, H * 0.4, W * (0.12 + 0.05 * i), H * 0.58 - i * H * 0.04], 'rgba(200,200,210,' + (0.5 * (1 - shine)).toFixed(3) + ')', 1);
  }
  const mix = (a: number, b: number): number => Math.round(lerp(a, b, shine));
  const body = 'rgb(' + mix(120, 230) + ',' + mix(110, 50) + ',' + mix(105, 50) + ')';
  x.fillStyle = body;
  x.fillRect(cx - cw / 2, cy - H * 0.04, cw, H * 0.1);
  x.fillRect(cx - cw * 0.28, cy - H * 0.12, cw * 0.5, H * 0.09);
  x.fillStyle = 'rgba(' + mix(120, 180) + ',' + mix(125, 220) + ',' + mix(130, 250) + ',1)';
  x.fillRect(cx - cw * 0.22, cy - H * 0.1, cw * 0.17, H * 0.06);
  x.fillRect(cx + cw * 0.0, cy - H * 0.1, cw * 0.17, H * 0.06);
  for (const s of [-1, 1]) {
    disc(x, cx + s * cw * 0.3, cy + H * 0.07, H * 0.05, 'rgb(30,30,35)');
    disc(x, cx + s * cw * 0.3, cy + H * 0.07, H * 0.02, 'rgb(' + mix(110, 230) + ',' + mix(110, 230) + ',' + mix(110, 240) + ')');
  }
  // the shine sweep
  if (shine > 0 && shine < 1) {
    const sx = cx - cw / 2 + shine * cw;
    x.fillStyle = 'rgba(255,255,255,0.35)';
    x.fillRect(sx - W * 0.015, cy - H * 0.14, W * 0.03, H * 0.24);
  }
  // dust puffs off as separate dots
  for (let i = 0; i < 30; i++) {
    const k = tt - 1.0 - rnd(i, 1) * 1.4;
    if (k < 0 || k > 1.0) continue;
    const ox = cx - cw / 2 + rnd(i, 2) * cw;
    disc(x, ox + (rnd(i, 3) - 0.5) * k * W * 0.1, Math.max(H * 0.36, cy - H * 0.1 - k * H * 0.25), dot(S), 'rgba(170,160,150,' + (0.8 * (1 - k)).toFixed(3) + ')');
  }
  // sparkles once new
  if (shine >= 1 && tt < 4.4) {
    for (let i = 0; i < 5; i++) {
      const tw = Math.max(0, Math.sin(tt * 5 + i * 1.7));
      const px = cx + (rnd(i, 6) - 0.5) * cw;
      const py = cy - H * 0.05 + (rnd(i, 7) - 0.5) * H * 0.15;
      line(x, [px - H * 0.03 * tw, py, px + H * 0.03 * tw, py], 'rgb(255,250,220)', Math.max(1, H * 0.01));
      line(x, [px, py - H * 0.03 * tw, px, py + H * 0.03 * tw], 'rgb(255,250,220)', Math.max(1, H * 0.01));
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
