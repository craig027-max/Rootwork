/* Struct (build) — a ~7s story scene: in the dark separate blocks drop one by one and
   land with a puff of dust, row on row into a wall, a crane lowers a bold roof on top,
   a window lights up, then three pictograms (structure, construct, instruct) snap
   together. No words unless opts.reveal; reduced motion is one frame. */

import { disc, glow, rr, type SceneFn } from './sceneUtil';
import { clamp01, easeOut, lerp, loopVeil, payoff, rnd, smooth, star, storyScale, twinkle } from './sceneStory';

const PERIOD = 7.2;
const STILL_T = 6.4;
const COLS = 4;
const ROWS = 3;

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    // structure: a crane
    x.strokeStyle = 'rgb(255,200,60)';
    x.lineWidth = R * 0.14;
    x.beginPath();
    x.moveTo(-R * 0.35, R * 0.6);
    x.lineTo(-R * 0.35, -R * 0.5);
    x.lineTo(R * 0.65, -R * 0.5);
    x.stroke();
    x.lineWidth = R * 0.05;
    x.beginPath();
    x.moveTo(R * 0.45, -R * 0.5);
    x.lineTo(R * 0.45, R * 0.05);
    x.stroke();
    x.fillStyle = 'rgb(220,236,250)';
    x.fillRect(R * 0.3, R * 0.05, R * 0.3, R * 0.25);
  } else if (kind === 1) {
    // construct: stacked bricks
    x.fillStyle = 'rgb(230,110,80)';
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3 - (r === 2 ? 1 : 0); c++) {
        rr(x, -R * 0.62 + c * R * 0.42 + (r % 2) * R * 0.21, R * 0.32 - r * R * 0.3, R * 0.38, R * 0.26, R * 0.04);
        x.fill();
      }
    }
  } else {
    // instruct: a set square and pencil line
    x.fillStyle = 'rgb(130,180,255)';
    x.beginPath();
    x.moveTo(-R * 0.55, R * 0.5);
    x.lineTo(-R * 0.55, -R * 0.55);
    x.lineTo(R * 0.55, R * 0.5);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgba(10,28,40,1)';
    x.beginPath();
    x.moveTo(-R * 0.38, R * 0.36);
    x.lineTo(-R * 0.38, -R * 0.12);
    x.lineTo(R * 0.1, R * 0.36);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Structure', 'Construct', 'Instruct'];

export const struct: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? STILL_T : t % PERIOD;
  const S = storyScale(H);
  const col = pal[0] ?? '106,160,255';
  const dusk = smooth((tt - 0.8) / 1.6);
  const bg = x.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, 'rgb(' + Math.round(lerp(8, 40, dusk)) + ',' + Math.round(lerp(10, 60, dusk)) + ',' + Math.round(lerp(24, 110, dusk)) + ')');
  bg.addColorStop(1, 'rgb(' + Math.round(lerp(12, 90, dusk)) + ',' + Math.round(lerp(14, 100, dusk)) + ',' + Math.round(lerp(28, 150, dusk)) + ')');
  x.fillStyle = bg;
  x.fillRect(0, 0, W, H);
  const gY = H * 0.92;
  x.fillStyle = 'rgb(50,50,64)';
  x.fillRect(0, gY, W, H - gY);

  const bw = Math.min(W * 0.075, 22 * S);
  const bh = bw * 0.62;
  const left = W * 0.7 - (bw * COLS) / 2;

  /* separate blocks drop one at a time, land, puff */
  for (let i = 0; i < COLS * ROWS; i++) {
    const row = Math.floor(i / COLS);
    const c = i % COLS;
    const t0 = 0.3 + i * 0.2;
    const k = clamp01((tt - t0) / 0.32);
    if (k <= 0) continue;
    const off = row % 2 ? bw * 0.25 : 0;
    const bx = left + c * bw + off;
    const by = gY - (row + 1) * bh;
    const yy = lerp(-bh * 2, by, k * k);
    x.fillStyle = 'rgb(' + (215 + Math.round(rnd(i, 1) * 30)) + ',' + (100 + Math.round(rnd(i, 2) * 30)) + ',80)';
    rr(x, bx + 1, yy + 1, bw - 2, bh - 2, 2 * S);
    x.fill();
    const land = tt - t0 - 0.32;
    if (land > 0 && land < 0.35) {
      for (let j = 0; j < 4; j++) {
        const s = j < 2 ? -1 : 1;
        disc(x, bx + (s < 0 ? 0 : bw) + s * land * 30 * S * (0.6 + j * 0.2), by + bh - land * 14 * S * (1 + j % 2), 1.4 * S, 'rgba(230,220,200,' + (1 - land / 0.35).toFixed(3) + ')');
      }
    }
  }

  /* crane lowers the roof */
  const crane = smooth((tt - 2.6) / 0.4) * (1 - smooth((tt - 4.3) / 0.4));
  const lower = easeOut((tt - 3.0) / 0.9);
  const wallTop = gY - ROWS * bh;
  const roofY = lerp(H * 0.05, wallTop, lower);
  const cx = left + (bw * COLS + bw * 0.25) / 2;
  if (crane > 0.01) {
    x.save();
    x.globalAlpha = crane;
    x.strokeStyle = 'rgb(255,200,60)';
    x.lineWidth = 4 * S;
    x.beginPath();
    x.moveTo(W * 0.96, gY);
    x.lineTo(W * 0.96, H * 0.04);
    x.lineTo(cx - 6 * S, H * 0.04);
    x.stroke();
    x.lineWidth = 1.2 * S;
    x.beginPath();
    x.moveTo(cx, H * 0.04);
    x.lineTo(cx, roofY - bh * 1.6);
    x.stroke();
    x.restore();
  }
  if (tt > 2.6) {
    x.fillStyle = 'rgba(' + col + ',' + smooth((tt - 2.6) / 0.3).toFixed(3) + ')';
    x.beginPath();
    x.moveTo(left - bw * 0.25, roofY);
    x.lineTo(cx, roofY - bh * 1.6);
    x.lineTo(left + bw * COLS + bw * 0.5, roofY);
    x.closePath();
    x.fill();
  }
  /* window lights up */
  const lightOn = smooth((tt - 4.0) / 0.3);
  if (lightOn > 0.01) {
    glow(x, cx, gY - bh * 1.5, 22 * S, '255,220,120', 0.6 * lightOn);
    x.fillStyle = 'rgba(255,226,130,' + lightOn.toFixed(3) + ')';
    x.fillRect(cx - bw * 0.35, gY - bh * 2.1, bw * 0.7, bh * 1.1);
  }
  if (tt > 4.0) star(x, cx, roofY - bh * 1.6, 7 * S, twinkle((tt - 4.0) * 4, 8));

  payoff(x, tt, {
    cx: W * 0.3,
    cy: H * 0.24,
    R: Math.min(0.075 * W, 0.17 * H),
    S,
    spread: W * 0.18,
    t0: 4.4,
    draw: pictogram,
    labels: LABELS,
    reveal: opts?.reveal === true,
  });
  loopVeil(x, W, H, tt, PERIOD, still);
};
