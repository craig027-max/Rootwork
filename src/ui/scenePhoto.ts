/* Photo (light) — a ~7s story scene: a lone spark glimmers in the dark, swells into a
   rising sun, separate glowing photons fly out, a seedling drinks them in and greens up,
   a camera catches them with a flash, then three pictograms (photograph, photosynthesis,
   photon) snap together. Never draws a word unless opts.reveal; reduced motion is one frame. */

import { TAU, disc, glow, leaf, rr, type SceneFn } from './sceneUtil';
import { clamp01, easeBack, easeOut, lerp, loopVeil, payoff, rnd, smooth, star, storyScale, twinkle } from './sceneStory';

const PERIOD = 7.2;
const STILL_T = 6.4;

const PHOTONS = 46;
const SHOTS: { tl: number; target: number; jit: number }[] = [];
for (let i = 0; i < PHOTONS; i++) {
  SHOTS.push({ tl: 1.35 + (i / PHOTONS) * 2.6 + rnd(i, 1) * 0.05, target: i % 3, jit: rnd(i, 2) - 0.5 });
}

function camera(x: CanvasRenderingContext2D, R: number, flash: number): void {
  x.fillStyle = 'rgb(60,66,84)';
  rr(x, -R * 0.75, -R * 0.4, R * 1.5, R * 0.95, R * 0.14);
  x.fill();
  x.fillRect(-R * 0.3, -R * 0.56, R * 0.5, R * 0.2);
  disc(x, 0, R * 0.08, R * 0.34, 'rgb(220,230,240)');
  disc(x, 0, R * 0.08, R * 0.22, 'rgb(40,80,140)');
  disc(x, -R * 0.07, R * 0.01, R * 0.07, 'rgba(255,255,255,0.8)');
  disc(x, R * 0.5, -R * 0.24, R * 0.09, 'rgb(' + Math.round(lerp(255, 255, flash)) + ',' + Math.round(lerp(200, 255, flash)) + ',' + Math.round(lerp(80, 255, flash)) + ')');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    camera(x, R, 0);
  } else if (kind === 1) {
    // photosynthesis: a sprout under sun rays
    disc(x, R * 0.38, -R * 0.42, R * 0.2, 'rgb(255,214,80)');
    x.strokeStyle = 'rgb(255,214,80)';
    x.lineWidth = Math.max(1, R * 0.07);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      x.beginPath();
      x.moveTo(R * 0.38 + Math.cos(a) * R * 0.27, -R * 0.42 + Math.sin(a) * R * 0.27);
      x.lineTo(R * 0.38 + Math.cos(a) * R * 0.38, -R * 0.42 + Math.sin(a) * R * 0.38);
      x.stroke();
    }
    x.strokeStyle = 'rgb(90,200,100)';
    x.lineWidth = R * 0.1;
    x.beginPath();
    x.moveTo(-R * 0.15, R * 0.62);
    x.lineTo(-R * 0.15, -R * 0.05);
    x.stroke();
    leaf(x, -R * 0.38, -R * 0.08, -1.0, R * 0.26, 'rgb(92,204,100)', 'rgba(30,110,40,0.8)');
    leaf(x, R * 0.08, R * 0.12, 1.0, R * 0.26, 'rgb(92,204,100)', 'rgba(30,110,40,0.8)');
    x.fillStyle = 'rgb(150,100,60)';
    x.fillRect(-R * 0.55, R * 0.55, R * 0.8, R * 0.14);
  } else {
    // photon: a bright speck with its glow and a short trail of dots
    glow(x, R * 0.2, -R * 0.05, R * 0.75, '255,236,140', 0.7);
    disc(x, R * 0.2, -R * 0.05, R * 0.2, 'rgb(255,250,220)');
    for (let k = 1; k <= 3; k++) disc(x, R * 0.2 - k * R * 0.24, -R * 0.05 + k * R * 0.12, R * (0.12 - k * 0.025), 'rgba(255,230,140,' + (0.8 - k * 0.2).toFixed(2) + ')');
  }
}

const LABELS = ['Photograph', 'Photosynthesis', 'Photon'];

export const photo: SceneFn = (x, W, H, t, _pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? STILL_T : t % PERIOD;
  const S = storyScale(H);
  const gY = H * 0.84;
  const sunX = W * 0.1;
  const sunY = H * 0.36;

  /* sky warms as the light grows */
  const day = smooth((tt - 1.0) / 1.6);
  const sky = x.createLinearGradient(0, 0, W, 0);
  sky.addColorStop(0, 'rgb(' + Math.round(lerp(8, 255, day)) + ',' + Math.round(lerp(8, 196, day)) + ',' + Math.round(lerp(20, 120, day)) + ')');
  sky.addColorStop(0.5, 'rgb(' + Math.round(lerp(6, 120, day)) + ',' + Math.round(lerp(8, 160, day)) + ',' + Math.round(lerp(22, 210, day)) + ')');
  sky.addColorStop(1, 'rgb(' + Math.round(lerp(5, 60, day)) + ',' + Math.round(lerp(6, 110, day)) + ',' + Math.round(lerp(20, 180, day)) + ')');
  x.fillStyle = sky;
  x.fillRect(0, 0, W, gY + 1);
  x.fillStyle = 'rgb(' + Math.round(lerp(14, 70, day)) + ',' + Math.round(lerp(14, 120, day)) + ',' + Math.round(lerp(18, 60, day)) + ')';
  x.fillRect(0, gY, W, H - gY);

  /* mystery spark → sun */
  const swell = easeOut((tt - 0.9) / 0.9);
  const spark = 1 - swell;
  if (spark > 0.02) {
    star(x, sunX, sunY, (5 + 3 * twinkle(tt * 5, 4)) * S, spark * (0.6 + 0.4 * twinkle(tt * 7, 3)));
  }
  if (swell > 0.01) {
    glow(x, sunX, sunY, 60 * S * swell, '255,230,140', 0.6);
    disc(x, sunX, sunY, 14 * S * swell, 'rgb(255,232,130)');
  }

  /* seedling and camera, the two catchers */
  const seen = smooth((tt - 1.0) / 0.6);
  x.save();
  x.globalAlpha = seen;
  const plX = W * 0.46;
  const camX = W * 0.82;
  const camY = gY - 16 * S;
  const fed = smooth((tt - 1.9) / 1.8);
  const stemH = lerp(6, 34, fed) * S;
  const g = Math.round(lerp(120, 200, fed));
  x.strokeStyle = 'rgb(' + Math.round(lerp(140, 70, fed)) + ',' + g + ',' + Math.round(lerp(90, 80, fed)) + ')';
  x.lineWidth = Math.max(1.4, 2.4 * S);
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(plX, gY);
  x.lineTo(plX + Math.sin(tt * 1.4) * 1.5 * S, gY - stemH);
  x.stroke();
  const leafCol = 'rgb(' + Math.round(lerp(150, 80, fed)) + ',' + g + ',' + Math.round(lerp(90, 90, fed)) + ')';
  const ls = lerp(4, 10, fed) * S;
  leaf(x, plX - ls * 0.9, gY - stemH * 0.6, -1.1, ls, leafCol, 'rgba(30,90,40,0.8)');
  leaf(x, plX + ls * 0.9, gY - stemH * 0.8, 1.1, ls, leafCol, 'rgba(30,90,40,0.8)');
  if (fed > 0.6) leaf(x, plX - ls * 0.7, gY - stemH, -0.6, ls * 0.8, leafCol, 'rgba(30,90,40,0.8)');

  // tripod + camera, flash at 3.4
  x.strokeStyle = 'rgb(90,96,110)';
  x.lineWidth = Math.max(1, 1.6 * S);
  x.beginPath();
  x.moveTo(camX, camY + 6 * S);
  x.lineTo(camX - 9 * S, gY);
  x.moveTo(camX, camY + 6 * S);
  x.lineTo(camX + 9 * S, gY);
  x.moveTo(camX, camY + 6 * S);
  x.lineTo(camX, gY);
  x.stroke();
  const flash = Math.exp(-Math.pow((tt - 3.45) * 9, 2));
  x.save();
  x.translate(camX, camY - 4 * S);
  x.scale(-1, 1);
  camera(x, 13 * S, flash);
  x.restore();
  x.restore();

  /* photons: separate glowing dots fly from the sun to the catchers */
  for (const ph of SHOTS) {
    const dt = tt - ph.tl;
    if (dt < 0 || swell < 0.5) continue;
    const tx = ph.target === 0 ? plX : ph.target === 1 ? camX - 8 * S : W * (0.3 + 0.6 * (ph.jit + 0.5));
    const ty = ph.target === 0 ? gY - stemH * 0.7 : ph.target === 1 ? camY - 4 * S : -10 * S;
    const ang = Math.atan2(ty - sunY, tx - sunX) + ph.jit * 0.12;
    const dist = Math.hypot(tx - sunX, ty - sunY);
    const travel = dist / (W * 0.75);
    const k = dt / travel;
    if (k > 1) {
      // absorbed: a tiny pop
      const u = (k - 1) * travel;
      if (u < 0.18 && ph.target !== 2) glow(x, tx, ty, 6 * S, '255,240,170', 0.6 * (1 - u / 0.18));
      continue;
    }
    const d0 = 14 * S + (dist - 14 * S) * k;
    const qx = sunX + Math.cos(ang) * d0;
    const qy = sunY + Math.sin(ang) * d0;
    for (let j = 2; j >= 1; j--) {
      disc(x, qx - Math.cos(ang) * j * 3.2 * S, qy - Math.sin(ang) * j * 3.2 * S, (1.6 - j * 0.4) * S, 'rgba(255,170,50,' + (0.75 - j * 0.2).toFixed(2) + ')');
    }
    glow(x, qx, qy, 5 * S, '255,170,40', 0.55);
    disc(x, qx, qy, 1.8 * S, 'rgba(255,214,90,0.98)');
  }

  /* the camera flash washes the card for a blink */
  if (flash > 0.02) {
    x.fillStyle = 'rgba(255,255,255,' + (0.55 * flash).toFixed(3) + ')';
    x.fillRect(0, 0, W, H);
  }

  /* green glints on the fed seedling */
  if (tt > 3.7) {
    for (let k = 0; k < 3; k++) {
      star(x, plX + (rnd(k, 31) - 0.5) * 26 * S, gY - stemH * (0.4 + 0.6 * rnd(k, 32)), 4 * S, twinkle(tt * 3.3 + k * 2, 10) * clamp01((tt - 3.7) * 2));
    }
  }
  const bloom = easeBack((tt - 3.6) / 0.5);
  if (bloom > 0.01) glow(x, plX, gY - stemH, 14 * S * bloom, '170,255,140', 0.35);

  payoff(x, tt, {
    cx: W * 0.6,
    cy: H * 0.22,
    R: Math.min(0.075 * W, 0.17 * H),
    S,
    spread: W * 0.16,
    t0: 4.4,
    draw: pictogram,
    labels: LABELS,
    reveal: opts?.reveal === true,
  });

  loopVeil(x, W, H, tt, PERIOD, still);
};
