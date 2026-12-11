/* Tele (far) — a ~7s story scene: a tiny light blinks far off in the dark, hills appear,
   a kid raises a long telescope, a big lens pops open on a friend waving from that far
   hill, separate signal pulses hop across the distance, then three pictograms (telephone,
   telescope, television) snap together. No words unless opts.reveal; reduced motion is one frame. */

import { TAU, disc, glow, person, rr, type SceneFn } from './sceneUtil';
import { clamp01, easeBack, easeOut, lerp, loopVeil, payoff, rnd, smooth, star, storyScale, twinkle } from './sceneStory';

const PERIOD = 7.2;
const STILL_T = 6.4;

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    // telephone handset
    x.strokeStyle = 'rgb(120,230,150)';
    x.lineWidth = R * 0.26;
    x.beginPath();
    x.arc(0, R * 0.1, R * 0.5, Math.PI * 1.1, Math.PI * 1.9);
    x.stroke();
    x.fillStyle = 'rgb(120,230,150)';
    rr(x, -R * 0.68, -R * 0.15, R * 0.36, R * 0.44, R * 0.1);
    x.fill();
    rr(x, R * 0.32, -R * 0.15, R * 0.36, R * 0.44, R * 0.1);
    x.fill();
  } else if (kind === 1) {
    // telescope on a tripod
    x.save();
    x.rotate(-0.45);
    x.fillStyle = 'rgb(200,180,255)';
    rr(x, -R * 0.7, -R * 0.16, R * 1.0, R * 0.32, R * 0.08);
    x.fill();
    x.fillStyle = 'rgb(240,232,255)';
    rr(x, R * 0.28, -R * 0.22, R * 0.36, R * 0.44, R * 0.08);
    x.fill();
    x.restore();
    x.strokeStyle = 'rgb(200,180,255)';
    x.lineWidth = R * 0.08;
    x.beginPath();
    x.moveTo(0, R * 0.05);
    x.lineTo(-R * 0.35, R * 0.62);
    x.moveTo(0, R * 0.05);
    x.lineTo(R * 0.35, R * 0.62);
    x.stroke();
  } else {
    // television with antenna
    x.strokeStyle = 'rgb(230,230,240)';
    x.lineWidth = R * 0.07;
    x.beginPath();
    x.moveTo(0, -R * 0.35);
    x.lineTo(-R * 0.3, -R * 0.7);
    x.moveTo(0, -R * 0.35);
    x.lineTo(R * 0.3, -R * 0.7);
    x.stroke();
    x.fillStyle = 'rgb(230,230,240)';
    rr(x, -R * 0.68, -R * 0.38, R * 1.36, R * 0.92, R * 0.12);
    x.fill();
    x.fillStyle = 'rgb(90,170,250)';
    rr(x, -R * 0.54, -R * 0.26, R * 1.08, R * 0.68, R * 0.08);
    x.fill();
    disc(x, -R * 0.15, R * 0.05, R * 0.12, 'rgb(255,220,90)');
  }
}

const LABELS = ['Telephone', 'Telescope', 'Television'];

export const tele: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? STILL_T : t % PERIOD;
  const S = storyScale(H);
  const col = pal[0] ?? '177,140,255';

  /* night sky with stars */
  const sky = x.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, 'rgb(10,8,34)');
  sky.addColorStop(1, 'rgb(46,30,90)');
  x.fillStyle = sky;
  x.fillRect(0, 0, W, H);
  for (let k = 0; k < 26; k++) {
    disc(x, rnd(k, 1) * W, rnd(k, 2) * H * 0.6, (0.6 + rnd(k, 3) * 0.8) * S, 'rgba(255,255,255,' + (0.3 + 0.5 * twinkle(tt * 2 + k, 2)).toFixed(3) + ')');
  }

  /* far point: a tiny blinking lamp on the far hill */
  const farX = W * 0.9;
  const farY = H * 0.6;
  const hills = smooth((tt - 0.9) / 0.6);
  // near hill (left) and far hill (right, small)
  if (hills > 0.01) {
    x.save();
    x.globalAlpha = hills;
    x.fillStyle = 'rgb(40,30,70)';
    x.beginPath();
    x.ellipse(farX, H * 0.66, W * 0.12, H * 0.08, 0, Math.PI, TAU);
    x.fill();
    x.fillStyle = 'rgb(28,20,52)';
    x.beginPath();
    x.ellipse(W * 0.12, H * 1.05, W * 0.3, H * 0.36, 0, Math.PI, TAU);
    x.fill();
    x.restore();
  }
  const blink = twinkle(tt * 5, 4);
  glow(x, farX, farY, 10 * S, '255,220,120', 0.4 + 0.5 * blink);
  disc(x, farX, farY, 1.8 * S, 'rgb(255,236,170)');

  /* the kid and the telescope */
  const kidX = W * 0.12;
  const footY = H * 0.72;
  if (hills > 0.01) {
    x.save();
    x.globalAlpha = hills;
    x.translate(kidX, footY);
    x.scale(S * 0.7, S * 0.7);
    person(x, 0, 0, '230,220,255', 0);
    x.restore();
    const ext = easeOut((tt - 1.5) / 0.8);
    const ang = Math.atan2(farY - (footY - 34 * S * 0.7), farX - kidX) - 0.05;
    x.save();
    x.translate(kidX + 6 * S, footY - 34 * S * 0.7);
    x.rotate(ang);
    x.fillStyle = 'rgba(' + col + ',' + hills.toFixed(3) + ')';
    rr(x, -4 * S, -4 * S, (16 + 22 * ext) * S, 8 * S, 2 * S);
    x.fill();
    x.fillStyle = 'rgba(240,232,255,' + hills.toFixed(3) + ')';
    rr(x, (10 + 22 * ext) * S, -5.5 * S, 7 * S, 11 * S, 2 * S);
    x.fill();
    x.restore();
  }

  /* signal pulses: separate dots hop along an arc from the kid to the far lamp and back */
  if (tt > 2.2 && tt < 4.6) {
    for (let k = 0; k < 14; k++) {
      const p = ((tt - 2.2) * 0.9 + k / 14) % 1;
      const back = k % 2 === 1;
      const q = back ? 1 - p : p;
      const sx = lerp(kidX + 10 * S, farX, q);
      const sy = lerp(footY - 30 * S, farY, q) - Math.sin(q * Math.PI) * H * 0.3;
      disc(x, sx, sy, 2 * S, 'rgba(' + (back ? '255,220,120' : col) + ',' + (0.9 * Math.sin(p * Math.PI)).toFixed(3) + ')');
    }
  }

  /* the lens: a big circle pops open showing the friend far away, then shrinks back */
  const lensIn = easeBack((tt - 2.3) / 0.5);
  const lensOut = smooth((tt - 3.9) / 0.4);
  const LR = Math.min(H * 0.42, W * 0.2) * lensIn * (1 - lensOut);
  if (LR > 1) {
    const lx = lerp(W * 0.55, farX, lensOut);
    const ly = lerp(H * 0.5, farY, lensOut);
    x.save();
    x.beginPath();
    x.arc(lx, ly, LR, 0, TAU);
    x.clip();
    x.fillStyle = 'rgb(60,40,110)';
    x.fillRect(lx - LR, ly - LR, LR * 2, LR * 2);
    x.fillStyle = 'rgb(40,30,70)';
    x.beginPath();
    x.ellipse(lx, ly + LR * 1.0, LR * 1.4, LR * 0.65, 0, 0, TAU);
    x.fill();
    const sc = LR / 34;
    x.translate(lx - LR * 0.2, ly + LR * 0.38);
    x.scale(sc, sc);
    person(x, 0, 0, '255,220,170', 0);
    // waving arm
    x.strokeStyle = 'rgba(255,220,170,0.9)';
    x.lineWidth = 2.8;
    x.beginPath();
    x.moveTo(0, -34);
    x.lineTo(14 + Math.sin(tt * 12) * 5, -58);
    x.stroke();
    // the lamp post
    x.fillStyle = 'rgb(200,190,230)';
    x.fillRect(22, -54, 3, 54);
    glow(x, 23.5, -56, 14, '255,220,120', 0.5 + 0.5 * blink);
    disc(x, 23.5, -56, 4, 'rgb(255,236,170)');
    x.restore();
    x.strokeStyle = 'rgba(240,232,255,0.95)';
    x.lineWidth = 3 * S;
    x.beginPath();
    x.arc(lx, ly, LR, 0, TAU);
    x.stroke();
  }
  if (tt > 4.3) star(x, farX, farY, 7 * S, twinkle((tt - 4.3) * 3.5, 6) * clamp01((tt - 4.3) * 2));

  payoff(x, tt, {
    cx: W * 0.5,
    cy: H * 0.24,
    R: Math.min(0.075 * W, 0.17 * H),
    S,
    spread: W * 0.2,
    t0: 4.4,
    draw: pictogram,
    labels: LABELS,
    reveal: opts?.reveal === true,
  });

  loopVeil(x, W, H, tt, PERIOD, still);
};
