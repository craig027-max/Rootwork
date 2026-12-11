/* Port (carry) — a ~7s story scene: a lone glowing box bobs in the dark, wheels roll in
   under it and it is riding a truck down a road with rushing stripes and separate dust
   puffs, the truck stops and the box hops off into a backpack, then three pictograms
   (transport, portable, import) snap together. No words unless opts.reveal. */

import { TAU, disc, glow, rr, type SceneFn } from './sceneUtil';
import { easeBack, easeOut, lerp, loopVeil, payoff, rnd, smooth, star, storyScale, twinkle } from './sceneStory';

const PERIOD = 7.2;
const STILL_T = 6.4;

function box(x: CanvasRenderingContext2D, px: number, py: number, s: number): void {
  x.fillStyle = 'rgb(214,160,96)';
  rr(x, px - s / 2, py - s, s, s, s * 0.08);
  x.fill();
  x.fillStyle = 'rgb(180,126,70)';
  x.fillRect(px - s * 0.08, py - s, s * 0.16, s);
}

function truck(x: CanvasRenderingContext2D, px: number, gy: number, s: number, spin: number, col: string): void {
  x.fillStyle = 'rgb(' + col + ')';
  rr(x, px - s * 1.3, gy - s * 0.9, s * 1.9, s * 0.62, s * 0.08);
  x.fill();
  rr(x, px + s * 0.66, gy - s * 0.9, s * 0.6, s * 0.62, s * 0.12);
  x.fill();
  x.fillStyle = 'rgb(190,230,255)';
  rr(x, px + s * 0.84, gy - s * 0.82, s * 0.32, s * 0.24, s * 0.05);
  x.fill();
  for (const wx of [px - s * 0.9, px + s * 0.9]) {
    disc(x, wx, gy - s * 0.2, s * 0.2, 'rgb(30,30,40)');
    disc(x, wx, gy - s * 0.2, s * 0.08, 'rgb(200,200,210)');
    x.strokeStyle = 'rgb(200,200,210)';
    x.lineWidth = s * 0.04;
    x.beginPath();
    x.moveTo(wx, gy - s * 0.2);
    x.lineTo(wx + Math.cos(spin) * s * 0.17, gy - s * 0.2 + Math.sin(spin) * s * 0.17);
    x.stroke();
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.save();
    x.translate(-R * 0.05, R * 0.4);
    truck(x, 0, 0, R * 0.5, 0, '255,170,80');
    box(x, -R * 0.2, -R * 0.45, R * 0.36);
    x.restore();
  } else if (kind === 1) {
    // portable: a backpack
    x.fillStyle = 'rgb(255,140,90)';
    rr(x, -R * 0.42, -R * 0.45, R * 0.84, R * 1.0, R * 0.25);
    x.fill();
    x.fillStyle = 'rgb(230,110,70)';
    rr(x, -R * 0.28, R * 0.05, R * 0.56, R * 0.36, R * 0.08);
    x.fill();
    x.strokeStyle = 'rgb(230,110,70)';
    x.lineWidth = R * 0.08;
    x.beginPath();
    x.arc(0, -R * 0.45, R * 0.2, Math.PI, TAU);
    x.stroke();
  } else {
    // import: a box with an arrow going in
    box(x, R * 0.15, R * 0.55, R * 0.8);
    x.strokeStyle = 'rgb(120,230,150)';
    x.lineWidth = R * 0.14;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-R * 0.7, -R * 0.55);
    x.lineTo(-R * 0.15, -R * 0.05);
    x.stroke();
    x.fillStyle = 'rgb(120,230,150)';
    x.beginPath();
    x.moveTo(-R * 0.02, R * 0.08);
    x.lineTo(-R * 0.36, R * 0.0);
    x.lineTo(-R * 0.08, -R * 0.28);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Transport', 'Portable', 'Import'];

export const port: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? STILL_T : t % PERIOD;
  const S = storyScale(H);
  const col = pal[0] ?? '255,206,77';
  const day = smooth((tt - 0.9) / 1.0);
  const bg = x.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, 'rgb(' + Math.round(lerp(8, 90, day)) + ',' + Math.round(lerp(8, 160, day)) + ',' + Math.round(lerp(20, 230, day)) + ')');
  bg.addColorStop(1, 'rgb(' + Math.round(lerp(12, 255, day)) + ',' + Math.round(lerp(10, 210, day)) + ',' + Math.round(lerp(22, 150, day)) + ')');
  x.fillStyle = bg;
  x.fillRect(0, 0, W, H);
  const gY = H * 0.86;
  x.fillStyle = 'rgb(' + Math.round(lerp(16, 70, day)) + ',' + Math.round(lerp(16, 70, day)) + ',' + Math.round(lerp(22, 84, day)) + ')';
  x.fillRect(0, gY, W, H - gY);

  /* drive: the road rushes by until the truck brakes at 3.2 */
  const drive = 1 - smooth((tt - 2.8) / 0.5);
  const dist = tt < 3.3 ? tt * 320 * S : 3.3 * 320 * S;
  if (day > 0.01) {
    x.fillStyle = 'rgba(255,240,180,' + (0.9 * day).toFixed(3) + ')';
    const seg = 34 * S;
    for (let k = -1; k < W / seg + 1; k++) {
      const sx = k * seg - (dist % seg);
      x.fillRect(sx, gY + (H - gY) * 0.45, seg * 0.5, 2.5 * S);
    }
  }
  const s = 34 * S;
  const tx = W * 0.5;
  const bob = Math.sin(tt * 18) * 1.2 * S * drive;
  const wheels = smooth((tt - 0.9) / 0.4);
  if (wheels > 0.01) {
    x.save();
    x.globalAlpha = wheels;
    truck(x, tx, gY + bob * 0.3, s, dist / (0.2 * s), col);
    x.restore();
    // separate dust puffs kicked up behind the wheels
    for (let k = 0; k < 12; k++) {
      const age = (tt * 1.6 + k / 12) % 1;
      const a = (1 - age) * 0.7 * drive * wheels;
      if (a < 0.02) continue;
      disc(x, tx - s * 1.2 - age * 70 * S, gY - 3 * S - age * 10 * S * rnd(k, 1), (1.4 + age * 1.5) * S, 'rgba(220,200,170,' + a.toFixed(3) + ')');
    }
  }

  /* the box: glowing and alone at first, riding the truck, then hopping into the backpack */
  const hop = easeOut((tt - 3.4) / 0.6);
  const packX = W * 0.86;
  const bagIn = easeBack((tt - 3.0) / 0.4);
  if (bagIn > 0.01) {
    x.save();
    x.translate(packX, gY);
    x.scale(bagIn, bagIn);
    x.fillStyle = 'rgb(255,140,90)';
    rr(x, -16 * S, -38 * S, 32 * S, 38 * S, 9 * S);
    x.fill();
    x.fillStyle = 'rgb(230,110,70)';
    rr(x, -11 * S, -16 * S, 22 * S, 12 * S, 3 * S);
    x.fill();
    x.restore();
  }
  const bs = 18 * S;
  const onX = tx - s * 0.35;
  const onY = gY - s * 0.9 + bob;
  const bx = lerp(onX, packX, hop);
  const by = lerp(onY, gY - 34 * S, hop) - Math.sin(hop * Math.PI) * H * 0.3;
  const myst = 1 - wheels;
  if (myst > 0.01) glow(x, bx, by - bs / 2, 26 * S, col, 0.35 * myst);
  if (hop < 0.98) {
    // frame one is only a pulsing glow; the box itself resolves out of it around 0.9-1.5s
    const resolve = smooth((tt - 0.9) / 0.6);
    const cy0 = by - bs / 2 + Math.sin(tt * 3) * 2 * S * myst;
    if (resolve < 1) {
      glow(x, bx, cy0, (14 + 6 * Math.sin(tt * 7)) * S, col, 0.8 * (1 - resolve));
      disc(x, bx, cy0, 3 * S * (1 - resolve), 'rgba(255,250,230,' + (1 - resolve).toFixed(3) + ')');
    }
    if (resolve > 0.01) {
      x.save();
      x.globalAlpha = resolve;
      box(x, bx, by + Math.sin(tt * 3) * 2 * S * myst, bs * (1 - 0.3 * hop));
      x.restore();
    }
  }
  if (tt > 4.0) star(x, packX, gY - 40 * S, 7 * S, twinkle((tt - 4.0) * 4, 8));

  payoff(x, tt, {
    cx: W * 0.28,
    cy: H * 0.24,
    R: Math.min(0.075 * W, 0.17 * H),
    S,
    spread: W * 0.17,
    t0: 4.4,
    draw: pictogram,
    labels: LABELS,
    reveal: opts?.reveal === true,
  });
  loopVeil(x, W, H, tt, PERIOD, still);
};
