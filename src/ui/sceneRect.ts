/* Rect (straight) — a ~7s story scene: a droopy sapling slumps in the dark, then lifts and
   stands tall; beside it a wiggly rope is pulled taut into a ruler-straight line and separate
   beads slide along it in a neat row, then three pictograms (rectangle, erect, rectify)
   snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, glow, leaf, rr, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, smooth, storyScale } from './sceneStory';

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(170,190,220)';
    x.fillRect(-R * 0.6, -R * 0.35, R * 1.2, R * 0.7);
  } else if (kind === 1) {
    // erect: a flagpole standing straight up
    x.fillStyle = 'rgb(220,225,235)';
    x.fillRect(-R * 0.04, -R * 0.6, R * 0.08, R * 1.15);
    x.fillStyle = 'rgb(255,110,90)';
    x.fillRect(R * 0.04, -R * 0.6, R * 0.4, R * 0.25);
    x.fillStyle = 'rgb(120,130,150)';
    x.fillRect(-R * 0.25, R * 0.5, R * 0.5, R * 0.1);
  } else {
    // rectify: a crooked frame swung level, with a tick
    x.strokeStyle = 'rgba(170,190,220,0.4)';
    x.lineWidth = R * 0.08;
    x.save();
    x.rotate(-0.35);
    x.strokeRect(-R * 0.4, -R * 0.3, R * 0.8, R * 0.6);
    x.restore();
    x.strokeStyle = 'rgb(170,190,220)';
    x.strokeRect(-R * 0.4, -R * 0.3, R * 0.8, R * 0.6);
    x.strokeStyle = 'rgb(110,220,140)';
    x.lineWidth = R * 0.1;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-R * 0.15, 0);
    x.lineTo(-R * 0.02, R * 0.13);
    x.lineTo(R * 0.2, -R * 0.12);
    x.stroke();
  }
}

const LABELS = ['Rectangle', 'Erect', 'Rectify'];

export const rect: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '170,185,205';
  x.fillStyle = 'rgb(12,14,20)';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.9;
  x.fillStyle = 'rgb(50,44,36)';
  x.fillRect(0, gY, W, H - gY);

  /* the sapling: slumped, then it stands tall */
  const up = smooth((tt - 0.8) / 1.0);
  const bx = W * 0.2;
  const L = H * 0.55;
  const bend = lerp(1.25, 0, up);
  const segs = 8;
  let px = bx;
  let py = gY;
  x.strokeStyle = 'rgb(120,200,110)';
  x.lineWidth = Math.max(2.5, 4 * S);
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(px, py);
  let ang = -Math.PI / 2;
  for (let k = 0; k < segs; k++) {
    ang += (bend / segs) * 1.2;
    px += Math.cos(ang) * (L / segs);
    py += Math.sin(ang) * (L / segs);
    x.lineTo(px, py);
  }
  x.stroke();
  leaf(x, px, py, ang + Math.PI / 2, 8 * S, 'rgb(120,200,110)', 'rgb(70,140,70)');
  if (tt < 0.9) glow(x, px, py, 14 * S, '120,200,110', 0.4);

  /* the rope: wiggly, then pulled taut */
  const taut = smooth((tt - 1.8) / 0.7);
  const rx0 = W * 0.36;
  const rx1 = W * 0.94;
  const ry = H * 0.6;
  const wig = (1 - taut) * H * 0.12;
  const yAt = (f: number): number => ry + Math.sin(f * 14 + tt * 2) * wig * Math.sin(f * Math.PI);
  x.strokeStyle = 'rgb(' + col + ')';
  x.lineWidth = Math.max(2, 2.6 * S);
  x.beginPath();
  for (let k = 0; k <= 40; k++) {
    const f = k / 40;
    const X = lerp(rx0, rx1, f);
    if (k === 0) x.moveTo(X, yAt(f));
    else x.lineTo(X, yAt(f));
  }
  x.stroke();
  for (const ex of [rx0, rx1]) {
    rr(x, ex - 3 * S, ry - 6 * S, 6 * S, 12 * S, 2 * S);
    x.fillStyle = 'rgb(220,225,235)';
    x.fill();
  }
  /* the snap shakes separate specks of dust off the rope */
  const du = tt - 1.9;
  if (du > 0 && du < 1.2) {
    for (let i = 0; i < 12; i++) {
      const f = (i + 0.5) / 12;
      disc(x, lerp(rx0, rx1, f) + (i % 2 ? 2 : -2) * du * 8 * S, ry + du * du * H * 0.8 * (0.6 + 0.4 * ((i * 7) % 5) / 5) + (i % 3) * 3 * S, 1.6 * S, 'rgba(220,210,190,' + (1 - du / 1.2).toFixed(3) + ')');
    }
  }
  /* beads slide on once it is straight, lining up evenly */
  for (let i = 0; i < 9; i++) {
    const at = 2.6 + i * 0.12;
    const u = smooth((tt - at) / 0.5);
    if (u <= 0.01) continue;
    const f = lerp(0.02, 0.1 + i * 0.1, u);
    disc(x, lerp(rx0, rx1, f), yAt(f), Math.min(3, Math.max(2.4, 2.4 * S)), 'rgb(255,214,90)');
  }

  payoff(x, tt, { cx: W * 0.58, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.24, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
