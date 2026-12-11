/* Fract (break) — a ~7s story scene: a clear pane of ice glimmers in the dark; a pebble
   taps it, cracks race out from the spot, and the pane falls into four separate shards that
   drift apart with a scatter of tiny ice chips, then three pictograms (fraction, fracture,
   infraction) snap together. No words unless opts.reveal; reduced motion is one frame. */

import { TAU, disc, glow, rr, type SceneFn } from './sceneUtil';
import { easeOut, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    // fraction: a pie with one slice pulled out
    x.fillStyle = 'rgb(255,190,90)';
    x.beginPath();
    x.moveTo(0, 0);
    x.arc(0, 0, R * 0.55, 0, Math.PI * 1.5);
    x.closePath();
    x.fill();
    x.beginPath();
    x.moveTo(R * 0.12, -R * 0.12);
    x.arc(R * 0.12, -R * 0.12, R * 0.55, Math.PI * 1.5, TAU);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    // fracture: a bone with a jagged crack
    x.fillStyle = 'rgb(240,236,225)';
    x.fillRect(-R * 0.45, -R * 0.1, R * 0.9, R * 0.2);
    for (const s of [-1, 1]) {
      disc(x, s * R * 0.5, -R * 0.12, R * 0.13, 'rgb(240,236,225)');
      disc(x, s * R * 0.5, R * 0.12, R * 0.13, 'rgb(240,236,225)');
    }
    x.strokeStyle = 'rgb(255,90,70)';
    x.lineWidth = R * 0.07;
    x.beginPath();
    x.moveTo(-R * 0.05, -R * 0.18);
    x.lineTo(R * 0.06, -R * 0.04);
    x.lineTo(-R * 0.06, R * 0.06);
    x.lineTo(R * 0.04, R * 0.18);
    x.stroke();
  } else {
    // infraction: a referee's yellow card held up
    x.fillStyle = 'rgb(255,214,60)';
    x.save();
    x.rotate(0.2);
    rr(x, -R * 0.28, -R * 0.5, R * 0.56, R * 0.78, R * 0.06);
    x.fill();
    x.restore();
    disc(x, -R * 0.05, R * 0.4, R * 0.16, 'rgb(250,210,170)');
  }
}

const LABELS = ['Fraction', 'Fracture', 'Infraction'];

export const fract: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  // ice reads as ice whatever the card palette is
  const col = '160,220,255';
  void pal;
  x.fillStyle = 'rgb(10,14,22)';
  x.fillRect(0, 0, W, H);
  const cx = W * 0.5;
  const cy = H * 0.62;
  const pw = Math.min(W * 0.36, H * 0.95);
  const ph = H * 0.5;
  const hitX = cx + pw * 0.08;
  const hitY = cy - ph * 0.05;

  /* the pebble flies in and taps */
  const pk = (tt - 0.8) / 0.4;
  if (pk > 0 && pk < 1) disc(x, lerp(-6, hitX, pk), lerp(cy - H * 0.3, hitY, pk), Math.max(2.4, 2.6 * S), 'rgb(200,180,150)');

  /* four shards: one pane until it breaks, then they drift apart */
  const fall = easeOut((tt - 2.2) / 1.4);
  const L = cx - pw / 2;
  const Rr = cx + pw / 2;
  const T = cy - ph / 2;
  const B = cy + ph / 2;
  const shards: [number, number, number, number, number, number][] = [
    [L, T, Rr, T, 0, -1],
    [Rr, T, Rr, B, 1, 0],
    [Rr, B, L, B, 0, 1],
    [L, B, L, T, -1, 0],
  ];
  for (const [ax, ay, bx, by, dx, dy] of shards) {
    const ox = dx * fall * W * 0.08;
    const oy = dy * fall * H * 0.08 + fall * fall * H * 0.05;
    x.fillStyle = 'rgba(' + col + ',0.55)';
    x.beginPath();
    x.moveTo(hitX + ox, hitY + oy);
    x.lineTo(ax + ox, ay + oy);
    x.lineTo(bx + ox, by + oy);
    x.closePath();
    x.fill();
  }
  if (tt < 0.9) glow(x, cx - pw * 0.2, cy - ph * 0.2, pw * 0.4, '255,255,255', 0.25 * (0.5 + 0.5 * Math.sin(tt * 4)));

  /* cracks race out from the tap */
  const ck = smooth((tt - 1.2) / 0.6) * (1 - smooth((tt - 2.2) / 0.3));
  if (ck > 0.01) {
    x.strokeStyle = 'rgba(255,255,255,' + ck.toFixed(3) + ')';
    x.lineWidth = Math.max(1.2, 1.6 * S);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU + 0.3;
      const L = Math.min(1, (tt - 1.2) / 0.6) * pw * 0.5;
      x.beginPath();
      x.moveTo(hitX, hitY);
      x.lineTo(hitX + Math.cos(a) * L * 0.5 + 3 * S, hitY + Math.sin(a) * L * 0.4);
      x.lineTo(hitX + Math.cos(a) * L, hitY + Math.sin(a) * L * 0.6);
      x.stroke();
    }
  }
  /* tiny ice chips scatter at the break */
  const u = tt - 2.2;
  if (u > 0 && u < 1.6) {
    for (let i = 0; i < 14; i++) {
      const a = rnd(i, 1) * TAU;
      const d = u * H * (0.2 + 0.3 * rnd(i, 2));
      disc(x, hitX + Math.cos(a) * d, hitY + Math.sin(a) * d * 0.6 + u * u * H * 0.3, 1.7 * S, 'rgba(220,240,255,' + (1 - u / 1.6).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.28, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
