/* Manu (hand) — a ~7s story scene: in a dark cave a glowing handprint is pressed onto the
   wall with a spray of paint specks, more handprints stamp in, then a hand turns a crank and
   a little machine pops out boxes one by one, then three pictograms (manual, manufacture,
   manicure) snap together. No words unless opts.reveal; reduced motion is one frame. */

import { TAU, disc, glow, rr, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

/** A simple open hand: palm plus five finger capsules, centred on the palm. */
function hand(x: CanvasRenderingContext2D, px: number, py: number, s: number, fill: string): void {
  x.fillStyle = fill;
  rr(x, px - s * 0.5, py - s * 0.35, s, s * 0.85, s * 0.3);
  x.fill();
  const fingers: [number, number, number][] = [[-0.38, 0.62, -0.25], [-0.15, 0.78, -0.08], [0.1, 0.82, 0.04], [0.33, 0.7, 0.16], [0.62, 0.5, 0.9]];
  x.lineCap = 'round';
  x.strokeStyle = fill;
  x.lineWidth = s * 0.22;
  for (const [fx, fl, ang] of fingers) {
    const bx = px + fx * s;
    const by = fx > 0.5 ? py + s * 0.05 : py - s * 0.3;
    x.beginPath();
    x.moveTo(bx, by);
    x.lineTo(bx + Math.sin(ang) * fl * s, by - Math.cos(ang) * fl * s);
    x.stroke();
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    // manual: an open booklet
    x.fillStyle = 'rgb(230,236,250)';
    x.beginPath();
    x.moveTo(0, -R * 0.35);
    x.lineTo(-R * 0.7, -R * 0.5);
    x.lineTo(-R * 0.7, R * 0.45);
    x.lineTo(0, R * 0.6);
    x.lineTo(R * 0.7, R * 0.45);
    x.lineTo(R * 0.7, -R * 0.5);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(120,150,200)';
    for (let k = 0; k < 3; k++) {
      x.fillRect(-R * 0.55, -R * 0.25 + k * R * 0.22, R * 0.42, R * 0.07);
      x.fillRect(R * 0.13, -R * 0.25 + k * R * 0.22, R * 0.42, R * 0.07);
    }
  } else if (kind === 1) {
    // manufacture: a cog
    x.fillStyle = 'rgb(170,185,205)';
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      x.save();
      x.translate(Math.cos(a) * R * 0.5, Math.sin(a) * R * 0.5);
      x.rotate(a);
      x.fillRect(-R * 0.12, -R * 0.1, R * 0.24, R * 0.2);
      x.restore();
    }
    disc(x, 0, 0, R * 0.48, 'rgb(170,185,205)');
    disc(x, 0, 0, R * 0.18, 'rgb(40,46,60)');
  } else {
    // manicure: a polish bottle
    x.fillStyle = 'rgb(60,60,70)';
    rr(x, -R * 0.12, -R * 0.65, R * 0.24, R * 0.4, R * 0.05);
    x.fill();
    x.fillStyle = 'rgb(255,90,150)';
    rr(x, -R * 0.38, -R * 0.28, R * 0.76, R * 0.85, R * 0.18);
    x.fill();
    disc(x, -R * 0.15, 0, R * 0.08, 'rgba(255,255,255,0.7)');
  }
}

const LABELS = ['Manual', 'Manufacture', 'Manicure'];
const PRINTS: [number, number, string][] = [[0.3, 0.45, '255,150,90'], [0.55, 0.32, '120,200,255'], [0.72, 0.52, '255,210,90'], [0.45, 0.62, '170,140,255']];

export const manu: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '170,185,205';
  x.fillStyle = 'rgb(26,20,22)';
  x.fillRect(0, 0, W, H);
  const hs = Math.min(H * 0.26, W * 0.14);

  /* handprints stamp onto the cave wall, one per beat, with specks of paint */
  const wall = 1 - smooth((tt - 2.9) / 0.5) * 0.6;
  PRINTS.forEach(([fx, fy, c], i) => {
    const at = 0.5 + i * 0.5;
    const k = smooth((tt - at) / 0.15);
    if (k <= 0.01) return;
    const px = W * fx;
    const py = H * fy;
    if (i === 0 && tt < 1.2) glow(x, px, py, hs * 1.2, c, 0.6 * k);
    hand(x, px, py, hs * 0.55 * (1 + 0.25 * (1 - k)), 'rgba(' + c + ',' + (0.85 * k * wall).toFixed(3) + ')');
    for (let s = 0; s < 6; s++) {
      const a = rnd(i * 7 + s, 1) * TAU;
      const r = hs * (0.55 + 0.35 * rnd(i * 7 + s, 2)) * Math.min(1, (tt - at) * 4);
      disc(x, px + Math.cos(a) * r, py + Math.sin(a) * r * 0.8, 1.4 * S, 'rgba(' + c + ',' + (0.8 * wall).toFixed(3) + ')');
    }
  });

  /* a hand turns a crank; a little machine pops out boxes one by one */
  const mk = smooth((tt - 2.9) / 0.5);
  if (mk > 0.01) {
    const mx = W * 0.22;
    const my = H * 0.62;
    x.globalAlpha = mk;
    x.fillStyle = 'rgb(' + col + ')';
    rr(x, mx - hs * 0.5, my - hs * 0.45, hs, hs * 0.9, hs * 0.12);
    x.fill();
    const ang = (tt - 2.9) * 5;
    const cx2 = mx - hs * 0.5;
    x.strokeStyle = 'rgb(220,225,235)';
    x.lineWidth = Math.max(2, 3 * S);
    x.beginPath();
    x.moveTo(cx2, my);
    x.lineTo(cx2 + Math.cos(ang) * hs * 0.35, my + Math.sin(ang) * hs * 0.35);
    x.stroke();
    hand(x, cx2 + Math.cos(ang) * hs * 0.35, my + Math.sin(ang) * hs * 0.35 + hs * 0.05, hs * 0.32, 'rgb(240,190,150)');
    x.fillStyle = 'rgb(90,90,100)';
    x.fillRect(mx + hs * 0.5, my + hs * 0.25, W * 0.6, 3 * S);
    for (let b = 0; b < 5; b++) {
      const u = tt - (3.2 + b * 0.3);
      if (u <= 0) continue;
      const bx = mx + hs * 0.55 + Math.min(u, 2.5) * W * 0.12;
      const sc = easeBack(Math.min(1, u * 4));
      const bs = hs * 0.3 * sc;
      x.fillStyle = 'rgb(220,170,100)';
      x.fillRect(bx, my + hs * 0.25 - bs, bs, bs);
      disc(x, bx + bs * 0.5, my + hs * 0.25 - bs - 2 * S, 1.3 * S, 'rgb(255,240,200)');
    }
    x.globalAlpha = 1;
  }
  void lerp;

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.2, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.2, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
