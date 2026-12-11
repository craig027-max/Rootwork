/* Mis (wrong) — a ~7s story scene: a target glows in the dark; darts fly at it one by one
   and every one goes wrong — one thuds into the wall, one skips off the rim, one sails off
   the card — each with a puff of separate dust specks, then three pictograms (mistake,
   misspell, misbehave) snap together. No words unless opts.reveal. */

import { TAU, disc, glow, rr, type SceneFn } from './sceneUtil';
import { easeOut, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

function dart(x: CanvasRenderingContext2D, px: number, py: number, ang: number, s: number): void {
  x.save();
  x.translate(px, py);
  x.rotate(ang);
  x.strokeStyle = 'rgb(230,235,245)';
  x.lineWidth = Math.max(1.5, s * 0.12);
  x.beginPath();
  x.moveTo(-s, 0);
  x.lineTo(0, 0);
  x.stroke();
  x.fillStyle = 'rgb(255,120,80)';
  x.beginPath();
  x.moveTo(-s, 0);
  x.lineTo(-s * 1.35, -s * 0.3);
  x.lineTo(-s * 1.25, 0);
  x.lineTo(-s * 1.35, s * 0.3);
  x.closePath();
  x.fill();
  x.restore();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    // mistake: a pencil with a rubbed-out smudge
    x.fillStyle = 'rgba(200,200,220,0.5)';
    x.beginPath();
    x.ellipse(-R * 0.25, R * 0.3, R * 0.35, R * 0.15, 0, 0, TAU);
    x.fill();
    x.save();
    x.rotate(-0.7);
    x.fillStyle = 'rgb(255,200,80)';
    x.fillRect(-R * 0.5, -R * 0.12, R * 0.8, R * 0.24);
    x.fillStyle = 'rgb(255,140,170)';
    x.fillRect(R * 0.3, -R * 0.12, R * 0.2, R * 0.24);
    x.fillStyle = 'rgb(240,210,170)';
    x.beginPath();
    x.moveTo(-R * 0.5, -R * 0.12);
    x.lineTo(-R * 0.72, 0);
    x.lineTo(-R * 0.5, R * 0.12);
    x.fill();
    x.restore();
  } else if (kind === 1) {
    // misspell: three letter tiles, one flipped and wavy-underlined
    for (let k = 0; k < 3; k++) {
      x.fillStyle = k === 1 ? 'rgb(255,120,100)' : 'rgb(230,236,250)';
      rr(x, -R * 0.62 + k * R * 0.43, -R * 0.35, R * 0.36, R * 0.42, R * 0.06);
      x.fill();
    }
    x.strokeStyle = 'rgb(255,80,80)';
    x.lineWidth = R * 0.07;
    x.beginPath();
    for (let i = 0; i <= 8; i++) x.lineTo(-R * 0.6 + i * R * 0.15, R * 0.28 + (i % 2 ? R * 0.08 : 0));
    x.stroke();
  } else {
    // misbehave: a tipped paint pot with a splash
    x.fillStyle = 'rgb(170,180,200)';
    x.save();
    x.rotate(0.9);
    rr(x, -R * 0.25, -R * 0.55, R * 0.5, R * 0.55, R * 0.08);
    x.fill();
    x.restore();
    for (let k = 0; k < 4; k++) disc(x, -R * 0.1 + k * R * 0.2, R * 0.35 + (k % 2) * R * 0.08, R * 0.12, 'rgb(120,220,140)');
  }
}

const LABELS = ['Mistake', 'Misspell', 'Misbehave'];
// throw start, target end, wobble
const THROWS: [number, number, number][] = [[0.6, 0.78, 0.28], [1.5, 0.12, 0.88], [2.4, 0.2, -0.2]];

export const mis: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '255,150,60';
  x.fillStyle = 'rgb(18,14,22)';
  x.fillRect(0, 0, W, H);
  const tx = W * 0.72;
  const ty = H * 0.55;
  const TR = H * 0.26;
  const lit = smooth(tt / 0.6);
  glow(x, tx, ty, TR * 1.5, col, 0.25 * lit);
  ['255,255,255', col, '255,255,255', col].forEach((c, i) => disc(x, tx, ty, TR * (1 - i * 0.24), 'rgba(' + c + ',' + (0.85 * lit).toFixed(3) + ')'));

  const ds = Math.max(15, 22 * S);
  THROWS.forEach(([t0, endFy, curl], i) => {
    const u = (tt - t0) / 0.55;
    if (u < 0) return;
    const sx = W * 0.05;
    const ex = i === 2 ? W * 1.15 : i === 1 ? tx + TR * 0.3 : tx - TR * 1.15;
    const ey = H * endFy;
    const k = easeOut(Math.min(1, u));
    const px = lerp(sx, ex, k);
    const py = lerp(H * 0.5, ey, k) - Math.sin(k * Math.PI) * H * 0.18 + Math.sin(k * 9) * curl * 6 * S;
    if (i !== 2 || u < 1) dart(x, px, py, Math.atan2(ey - H * 0.5, ex - sx) + curl * 0.3, ds);
    if (u >= 1 && u < 3) {
      // the miss: a puff of dust specks where it landed
      const v = (u - 1) * 0.55;
      for (let j = 0; j < 8; j++) {
        const a = rnd(i * 13 + j, 1) * TAU;
        const d = 3 * S + v * H * (0.25 + 0.3 * rnd(i * 13 + j, 2));
        disc(x, Math.min(W - 3, px) + Math.cos(a) * d, py + Math.sin(a) * d, 1.8 * S, 'rgba(230,210,180,' + Math.max(0, 1 - v).toFixed(3) + ')');
      }
    }
  });

  payoff(x, tt, { cx: W * 0.42, cy: H * 0.2, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.2, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
