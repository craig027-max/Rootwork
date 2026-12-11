/* Foli (leaf) — a ~7s story scene: a bare branch reaches across the dark; little buds swell along it and pop open into big green leaves one after another, then a breeze makes them flutter while separate pollen specks drift; then three pictograms (Foliage, Folio, Defoliate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { easeBack, loopVeil, payoff, rnd, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function leaf(x: CanvasRenderingContext2D, px: number, py: number, s: number, ang: number, col: string): void {
  x.save();
  x.translate(px, py);
  x.rotate(ang);
  x.fillStyle = col;
  x.beginPath();
  x.moveTo(0, 0);
  x.quadraticCurveTo(s * 0.45, -s * 0.35, s, 0);
  x.quadraticCurveTo(s * 0.45, s * 0.35, 0, 0);
  x.fill();
  x.strokeStyle = 'rgba(20,60,30,0.6)';
  x.lineWidth = Math.max(1, s * 0.05);
  x.beginPath();
  x.moveTo(0, 0);
  x.lineTo(s * 0.9, 0);
  x.stroke();
  x.restore();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, -R * 0.25, R * 0.05, R * 0.3, 'rgb(70,160,80)');
    disc(x, R * 0.25, R * 0.05, R * 0.3, 'rgb(70,160,80)');
    disc(x, 0, -R * 0.2, R * 0.35, 'rgb(90,190,100)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(245,240,225)';
    x.fillRect(-R * 0.55, -R * 0.4, R * 0.52, R * 0.8);
    x.fillRect(R * 0.03, -R * 0.4, R * 0.52, R * 0.8);
    x.fillStyle = 'rgb(150,140,130)';
    for (let k = 0; k < 3; k++) {
      x.fillRect(-R * 0.45, -R * 0.25 + k * R * 0.22, R * 0.32, R * 0.06);
      x.fillRect(R * 0.13, -R * 0.25 + k * R * 0.22, R * 0.32, R * 0.06);
    }
  } else {
    leaf(x, -R * 0.4, -R * 0.2, R * 0.6, 0.6, 'rgb(230,150,60)');
    x.strokeStyle = 'rgb(200,210,230)';
    x.lineWidth = Math.max(1.6, R * 0.1);
    x.beginPath();
    x.moveTo(R * 0.35, -R * 0.4);
    x.lineTo(R * 0.35, R * 0.45);
    x.moveTo(R * 0.15, R * 0.25);
    x.lineTo(R * 0.35, R * 0.45);
    x.lineTo(R * 0.55, R * 0.25);
    x.stroke();
  }
}

const LABELS = ['Foliage', 'Folio', 'Defoliate'];

export const foli: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,16,14)';
  x.fillRect(0, 0, W, H);

  const by = H * 0.68;
  x.strokeStyle = 'rgb(110,75,50)';
  x.lineWidth = Math.max(3, H * 0.05);
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(-W * 0.02, by + H * 0.12);
  x.quadraticCurveTo(W * 0.45, by - H * 0.04, W * 0.98, by + H * 0.04);
  x.stroke();
  x.lineCap = 'butt';
  const breeze = tt > 3.2 && !still ? Math.sin(tt * 6) * 0.15 : 0;
  const n = 7;
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5) / n;
    const px = W * (0.04 + u * 0.92);
    const py = by + H * 0.1 * (1 - u) * (1 - u) - H * 0.02;
    const pop = easeBack((tt - 0.8 - k * 0.3) / 0.5);
    const up = k % 2 ? 1 : -1;
    if (pop <= 0) {
      disc(x, px, py, H * 0.025, 'rgb(120,170,90)');
      continue;
    }
    const sz = H * 0.3 * Math.min(1.1, pop);
    leaf(x, px, py, sz, up * 0.9 + breeze * (k % 3 + 1) - (up > 0 ? 0 : Math.PI * 0) , k % 3 === 0 ? 'rgb(80,180,90)' : k % 3 === 1 ? 'rgb(110,200,100)' : 'rgb(70,160,80)');
  }
  // pollen specks drift on the breeze: separate dots
  for (let i = 0; i < 44; i++) {
    const st = 1.4 + rnd(i, 1) * 2.8;
    const u = (tt - st) / 1.6;
    if (u < 0 || u > 1) continue;
    const sx = W * (0.05 + rnd(i, 2) * 0.9) + u * W * 0.08;
    const sy = H * (0.5 + rnd(i, 3) * 0.4) + Math.sin(u * 6 + i) * H * 0.04 - u * H * 0.06;
    disc(x, sx, sy, dot(S), 'rgba(240,240,150,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
