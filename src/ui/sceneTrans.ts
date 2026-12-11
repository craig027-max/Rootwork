/* Trans (across) — a ~7s story scene: a lone glowing spark hops in the dark, a gap between two
   cliffs appears, separate planks drop in one by one to span it, a little traveller (and a
   cart of crates) crosses to the far side, then three pictograms (translate, transfer,
   transparent) snap together. No words unless opts.reveal; reduced motion is one frame. */

import { TAU, disc, glow, person, rr, type SceneFn } from './sceneUtil';
import { easeOut, lerp, loopVeil, payoff, smooth, star, storyScale, twinkle } from './sceneStory';

const PLANKS = 7;

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  x.lineJoin = 'round';
  if (kind === 0) {
    // translate: two speech bubbles with swap arrows
    x.fillStyle = 'rgb(255,170,90)';
    rr(x, -R * 0.75, -R * 0.62, R * 0.8, R * 0.5, R * 0.14);
    x.fill();
    x.fillStyle = 'rgb(120,210,255)';
    rr(x, -R * 0.05, R * 0.12, R * 0.8, R * 0.5, R * 0.14);
    x.fill();
    x.strokeStyle = 'rgb(255,255,255)';
    x.lineWidth = R * 0.1;
    x.beginPath();
    x.arc(R * 0.3, -R * 0.2, R * 0.28, Math.PI * 1.1, Math.PI * 1.9);
    x.stroke();
    x.beginPath();
    x.arc(-R * 0.3, R * 0.2, R * 0.28, Math.PI * 0.1, Math.PI * 0.9);
    x.stroke();
  } else if (kind === 1) {
    // transfer: a box sliding right along an arrow
    x.fillStyle = 'rgb(214,160,96)';
    rr(x, -R * 0.72, -R * 0.2, R * 0.5, R * 0.5, R * 0.06);
    x.fill();
    x.strokeStyle = 'rgb(255,170,90)';
    x.lineWidth = R * 0.14;
    x.beginPath();
    x.moveTo(-R * 0.1, R * 0.05);
    x.lineTo(R * 0.55, R * 0.05);
    x.stroke();
    x.fillStyle = 'rgb(255,170,90)';
    x.beginPath();
    x.moveTo(R * 0.7, R * 0.05);
    x.lineTo(R * 0.4, -R * 0.25);
    x.lineTo(R * 0.4, R * 0.35);
    x.closePath();
    x.fill();
  } else {
    // transparent: a window pane with a glint and a visible thing behind
    disc(x, R * 0.15, R * 0.05, R * 0.22, 'rgb(255,214,90)');
    x.fillStyle = 'rgba(160,220,255,0.45)';
    rr(x, -R * 0.6, -R * 0.62, R * 1.2, R * 1.24, R * 0.1);
    x.fill();
    x.strokeStyle = 'rgb(220,240,255)';
    x.lineWidth = R * 0.1;
    rr(x, -R * 0.6, -R * 0.62, R * 1.2, R * 1.24, R * 0.1);
    x.stroke();
    x.strokeStyle = 'rgba(255,255,255,0.9)';
    x.lineWidth = R * 0.12;
    x.beginPath();
    x.moveTo(-R * 0.35, -R * 0.1);
    x.lineTo(-R * 0.05, -R * 0.45);
    x.stroke();
  }
}

const LABELS = ['Translate', 'Transfer', 'Transparent'];

export const trans: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '255,170,90';
  const day = smooth((tt - 0.9) / 1.0);
  const sky = x.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, 'rgb(' + Math.round(lerp(8, 90, day)) + ',' + Math.round(lerp(8, 170, day)) + ',' + Math.round(lerp(22, 235, day)) + ')');
  sky.addColorStop(1, 'rgb(' + Math.round(lerp(12, 255, day)) + ',' + Math.round(lerp(10, 220, day)) + ',' + Math.round(lerp(26, 160, day)) + ')');
  x.fillStyle = sky;
  x.fillRect(0, 0, W, H);

  /* two cliffs with a gap */
  const gy = H * 0.62;
  const gapL = W * 0.38;
  const gapR = W * 0.78;
  const cliffs = smooth((tt - 0.7) / 0.6);
  x.save();
  x.globalAlpha = cliffs;
  x.fillStyle = 'rgb(90,64,50)';
  x.fillRect(0, gy, gapL, H - gy);
  x.fillRect(gapR, gy, W - gapR, H - gy);
  x.fillStyle = 'rgb(90,190,100)';
  x.fillRect(0, gy, gapL, 4 * S);
  x.fillRect(gapR, gy, W - gapR, 4 * S);
  x.restore();

  /* mystery: a lone spark hops across the dark gap */
  const hop = (tt % 0.9) / 0.9;
  if (tt < 1.9) {
    const a = 1 - smooth((tt - 1.3) / 0.5);
    const sx = lerp(W * 0.1, W * 0.9, (tt * 0.55) % 1);
    const sy = gy - 8 * S - Math.sin(hop * Math.PI) * 24 * S;
    glow(x, sx, sy, 18 * S, col, 0.7 * a);
    disc(x, sx, sy, 3 * S, 'rgba(255,250,230,' + a.toFixed(3) + ')');
  }

  /* planks drop in one by one */
  const pw = (gapR - gapL) / PLANKS;
  for (let i = 0; i < PLANKS; i++) {
    const k = Math.min(1, Math.max(0, (tt - (1.5 + i * 0.16)) / 0.25));
    if (k <= 0) continue;
    const py = lerp(-8 * S, gy, k * k);
    x.fillStyle = i % 2 ? 'rgb(190,130,70)' : 'rgb(214,160,96)';
    x.fillRect(gapL + i * pw, py, pw - 1, 5 * S);
  }

  /* traveller + cart cross once the bridge is done */
  const walk = smooth((tt - 2.9) / 1.4);
  const px = lerp(W * 0.1, W * 0.88, walk);
  if (cliffs > 0.5) {
    x.save();
    x.translate(px, gy);
    x.scale(S * 0.6, S * 0.6);
    person(x, 0, 0, '255,240,220', tt * 9);
    x.restore();
    x.fillStyle = 'rgb(214,160,96)';
    rr(x, px - 24 * S, gy - 11 * S, 11 * S, 9 * S, 1.5 * S);
    x.fill();
    disc(x, px - 22 * S, gy - 1.5 * S, 2 * S, 'rgb(40,36,50)');
    disc(x, px - 14 * S, gy - 1.5 * S, 2 * S, 'rgb(40,36,50)');
  }
  /* sparks trail behind the traveller: separate dots */
  if (walk > 0.02 && walk < 0.98) {
    for (let k = 0; k < 8; k++) {
      const age = (tt * 2.4 + k / 8) % 1;
      disc(x, px - 12 * S - age * 28 * S, gy - 6 * S - age * 10 * S * (k % 3), 1.5 * S, 'rgba(' + col + ',' + (1 - age).toFixed(3) + ')');
    }
  }
  if (tt > 4.3) star(x, gapR + 4 * S, gy - 14 * S, 7 * S, twinkle((tt - 4.3) * 4, 8));
  void TAU;
  void easeOut;

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.22, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.18, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
