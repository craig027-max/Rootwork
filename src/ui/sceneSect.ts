/* Sect (cut) — a ~7s story scene: a round orange rolls in through the dark; a blade flashes
   down and it falls open in two halves showing its wedge-shaped segments, while separate
   juice drops fly out, then three pictograms (section, dissect, intersect) snap together.
   No words unless opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { easeOut, lerp, loopVeil, payoff, rnd, storyScale } from './sceneStory';

function slices(x: CanvasRenderingContext2D, px: number, py: number, r: number): void {
  disc(x, px, py, r, 'rgb(255,150,40)');
  disc(x, px, py, r * 0.86, 'rgb(255,236,200)');
  x.fillStyle = 'rgb(255,170,60)';
  for (let k = 0; k < 8; k++) {
    const a0 = (k / 8) * TAU + 0.06;
    const a1 = ((k + 1) / 8) * TAU - 0.06;
    x.beginPath();
    x.moveTo(px, py);
    x.arc(px, py, r * 0.8, a0, a1);
    x.closePath();
    x.fill();
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    // section: one wedge of fruit
    x.fillStyle = 'rgb(255,170,60)';
    x.beginPath();
    x.moveTo(-R * 0.4, R * 0.35);
    x.arc(-R * 0.4, R * 0.35, R * 0.9, -0.95, -0.15);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    // dissect: a leaf with a clean cut line and a blade
    x.fillStyle = 'rgb(110,210,120)';
    x.beginPath();
    x.ellipse(-R * 0.1, R * 0.05, R * 0.48, R * 0.26, -0.3, 0, TAU);
    x.fill();
    x.strokeStyle = 'rgb(255,255,255)';
    x.lineWidth = R * 0.05;
    x.beginPath();
    x.moveTo(-R * 0.5, R * 0.2);
    x.lineTo(R * 0.3, -R * 0.1);
    x.stroke();
    x.fillStyle = 'rgb(200,210,230)';
    x.beginPath();
    x.moveTo(R * 0.3, -R * 0.1);
    x.lineTo(R * 0.65, -R * 0.45);
    x.lineTo(R * 0.55, -R * 0.15);
    x.fill();
  } else {
    // intersect: two roads crossing
    x.fillStyle = 'rgb(150,160,180)';
    x.fillRect(-R * 0.65, -R * 0.12, R * 1.3, R * 0.24);
    x.fillRect(-R * 0.12, -R * 0.65, R * 0.24, R * 1.3);
    disc(x, 0, 0, R * 0.1, 'rgb(255,214,90)');
  }
}

const LABELS = ['Section', 'Dissect', 'Intersect'];

export const sect: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '200,210,230';
  x.fillStyle = 'rgb(14,14,20)';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.92;
  x.fillStyle = 'rgb(70,50,40)';
  x.fillRect(0, gY, W, H - gY);
  const cx = W * 0.5;
  const r = H * 0.26;
  const roll = easeOut((tt - 0.2) / 1.2);
  const ox = lerp(-r * 2, cx, roll);
  const cut = 1.9;
  const open = easeOut((tt - cut - 0.1) / 0.6);
  const oy = gY - r;
  if (tt < cut + 0.1) {
    disc(x, ox, oy, r, 'rgb(255,150,40)');
    // a dimple that spins as it rolls
    const a = roll * 6;
    disc(x, ox + Math.cos(a) * r * 0.6, oy + Math.sin(a) * r * 0.6, r * 0.12, 'rgb(220,110,30)');
    if (tt < 0.9) glow(x, ox, oy, r * 1.6, '255,150,40', 0.3);
  } else {
    // the halves tip open to show the segments
    for (const s of [-1, 1]) {
      x.save();
      x.translate(s * open * r * 0.7, 0);
      x.beginPath();
      x.rect(s < 0 ? cx - r - 2 : cx, 0, r + 2, H);
      x.clip();
      slices(x, cx, oy, r);
      x.restore();
    }
  }
  /* the blade flashes down */
  const bk = (tt - (cut - 0.3)) / 0.35;
  if (bk > 0 && bk < 1.4) {
    const by = lerp(-H * 0.2, gY, Math.min(1, bk));
    x.fillStyle = 'rgba(' + col + ',' + Math.max(0, 1.4 - bk).toFixed(3) + ')';
    x.beginPath();
    x.moveTo(cx - 2 * S, by - H * 0.5);
    x.lineTo(cx + 3 * S, by - H * 0.5);
    x.lineTo(cx + 3 * S, by);
    x.lineTo(cx - 2 * S, by - 8 * S);
    x.fill();
    if (bk > 0.85 && bk < 1.1) glow(x, cx, oy, r, '255,255,255', 0.6);
  }
  /* juice drops fly out */
  const u = tt - cut;
  if (u > 0 && u < 1.6) {
    for (let i = 0; i < 14; i++) {
      const side = i % 2 ? 1 : -1;
      const vx = side * (0.1 + 0.25 * rnd(i, 1)) * W;
      const vy = -(0.6 + 0.6 * rnd(i, 2)) * H;
      const py = oy - r * 0.3 + vy * u + 1.6 * H * u * u;
      if (py > gY) continue;
      disc(x, cx + vx * u, py, 1.8 * S, 'rgba(255,190,80,' + (1 - u / 1.6).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
