/* Laud (praise) — a ~7s story scene: a kid's painting sits covered on an easel; the sheet slips off to show a bright rainbow picture, a row of hands claps with separate clap specks, and gold stars pop around the frame; then three pictograms (Laudable, Laudatory, Laudation) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { easeBack, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function hands(x: CanvasRenderingContext2D, px: number, py: number, s: number, gap: number): void {
  x.fillStyle = 'rgb(250,200,150)';
  x.beginPath();
  x.ellipse(px - s * 0.2 - gap, py, s * 0.17, s * 0.32, 0.3, 0, Math.PI * 2);
  x.ellipse(px + s * 0.2 + gap, py, s * 0.17, s * 0.32, -0.3, 0, Math.PI * 2);
  x.fill();
}

function starShape(x: CanvasRenderingContext2D, px: number, py: number, r: number, col: string): void {
  x.fillStyle = col;
  x.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const d = i % 2 ? r * 0.45 : r;
    if (i === 0) x.moveTo(px + Math.cos(a) * d, py + Math.sin(a) * d);
    else x.lineTo(px + Math.cos(a) * d, py + Math.sin(a) * d);
  }
  x.closePath();
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(60,120,240)';
    x.fillRect(-R * 0.3, R * 0.05, R * 0.2, R * 0.55);
    x.fillRect(R * 0.1, R * 0.05, R * 0.2, R * 0.55);
    disc(x, 0, -R * 0.15, R * 0.38, 'rgb(250,200,60)');
    starShape(x, 0, -R * 0.15, R * 0.22, 'rgb(255,240,170)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(250,200,150)';
    x.fillRect(-R * 0.35, -R * 0.05, R * 0.6, R * 0.5);
    x.fillRect(-R * 0.15, -R * 0.6, R * 0.22, R * 0.6);
    x.fillStyle = 'rgb(120,180,240)';
    x.fillRect(-R * 0.55, -R * 0.05, R * 0.2, R * 0.55);
  } else {
    hands(x, 0, 0, R * 1.1, 0);
    x.strokeStyle = 'rgb(250,220,120)';
    x.lineWidth = Math.max(1.4, R * 0.08);
    x.beginPath();
    x.moveTo(-R * 0.55, -R * 0.45);
    x.lineTo(-R * 0.38, -R * 0.3);
    x.moveTo(R * 0.55, -R * 0.45);
    x.lineTo(R * 0.38, -R * 0.3);
    x.stroke();
  }
}

const LABELS = ['Laudable', 'Laudatory', 'Laudation'];

export const laud: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(18,14,24)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  // easel and painting on the left
  const ex = W * 0.25;
  x.strokeStyle = 'rgb(150,100,60)';
  x.lineWidth = Math.max(2.4, H * 0.03);
  x.beginPath();
  x.moveTo(ex - W * 0.08, floor);
  x.lineTo(ex, H * 0.4);
  x.lineTo(ex + W * 0.08, floor);
  x.stroke();
  const pw = W * 0.2;
  const ph = H * 0.34;
  const py = H * 0.42;
  x.fillStyle = 'rgb(250,248,240)';
  x.fillRect(ex - pw / 2, py, pw, ph);
  const bands = ['240,90,90', '250,170,70', '250,230,90', '120,210,120', '110,170,250', '170,120,240'];
  for (let k = 0; k < 6; k++) {
    x.strokeStyle = 'rgb(' + (bands[k] ?? '250,250,250') + ')';
    x.lineWidth = Math.max(1.6, H * 0.02);
    x.beginPath();
    x.arc(ex, py + ph * 0.95, ph * (0.75 - k * 0.09), Math.PI, 0);
    x.stroke();
  }
  // the cover sheet slides down and away
  const off = smooth((tt - 0.7) / 0.7);
  if (off < 1) {
    x.fillStyle = 'rgb(120,120,150)';
    x.fillRect(ex - pw / 2 - W * 0.01, py + off * ph * 1.4, pw + W * 0.02, ph * (1 - off) + H * 0.01);
  }
  // clapping hands on the right
  for (let k = 0; k < 3; k++) {
    const clap = tt > 1.6 && tt < 4.2 && !still ? Math.abs(Math.sin(tt * 9 + k)) * H * 0.04 : H * 0.03;
    hands(x, W * (0.58 + k * 0.14), floor - H * 0.22, H * 0.28, clap);
  }
  // stars pop around the frame
  for (let k = 0; k < 3; k++) {
    const sp = easeBack((tt - 2.0 - k * 0.3) / 0.4);
    if (sp > 0.01) starShape(x, ex + ([-0.13, 0.13, 0.14][k] ?? 0) * W, py + ([0.1, 0.05, 0.8][k] ?? 0) * ph, H * 0.06 * Math.min(1.1, sp), 'rgb(250,210,80)');
  }
  // clap specks: separate dots
  for (let i = 0; i < 42; i++) {
    const st = 1.6 + rnd(i, 1) * 2.4;
    const u = (tt - st) / 0.6;
    if (u < 0 || u > 1) continue;
    const k = i % 3;
    const a = -Math.PI * (0.1 + rnd(i, 2) * 0.8);
    const d = u * H * (0.1 + rnd(i, 3) * 0.15);
    disc(x, W * (0.58 + k * 0.14) + Math.cos(a) * d * 1.3, floor - H * 0.32 + Math.sin(a) * d, dot(S), 'rgba(255,235,170,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
