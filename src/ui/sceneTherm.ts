/* Therm (heat) — a ~7s story scene: a faint red glow breathes in the dark, a campfire
   catches, separate sparks fly up and wink out, a thermometer's red line climbs, an ice
   cube sweats separate drips and shrinks, then three pictograms (thermometer, thermal,
   thermostat) snap together. Never draws a word unless opts.reveal; reduced motion is one frame. */

import { TAU, disc, glow, rr, type SceneFn } from './sceneUtil';
import { clamp01, easeOut, lerp, loopVeil, payoff, rnd, smooth, star, storyScale, twinkle } from './sceneStory';

const PERIOD = 7.2;
const STILL_T = 6.4;
const SPARKS = 40;

function thermometer(x: CanvasRenderingContext2D, R: number, fill: number): void {
  x.fillStyle = 'rgb(236,244,250)';
  rr(x, -R * 0.16, -R * 0.75, R * 0.32, R * 1.1, R * 0.16);
  x.fill();
  disc(x, 0, R * 0.45, R * 0.3, 'rgb(236,244,250)');
  disc(x, 0, R * 0.45, R * 0.2, 'rgb(234,60,50)');
  x.fillStyle = 'rgb(234,60,50)';
  const top = lerp(R * 0.3, -R * 0.62, fill);
  x.fillRect(-R * 0.07, top, R * 0.14, R * 0.45 - top);
  x.strokeStyle = 'rgba(80,100,120,0.8)';
  x.lineWidth = Math.max(0.8, R * 0.05);
  for (let k = 0; k < 4; k++) {
    x.beginPath();
    x.moveTo(R * 0.17, -R * 0.55 + k * R * 0.22);
    x.lineTo(R * 0.3, -R * 0.55 + k * R * 0.22);
    x.stroke();
  }
}

function flame(x: CanvasRenderingContext2D, px: number, py: number, s: number, tt: number, k: number): void {
  const f = 1 + 0.12 * Math.sin(tt * 17 + k * 2) + 0.08 * Math.sin(tt * 29 + k);
  const cols = ['rgb(240,70,30)', 'rgb(255,150,40)', 'rgb(255,230,120)'];
  for (let i = 0; i < 3; i++) {
    const w = s * (1 - i * 0.28);
    const h = s * 2.1 * f * (1 - i * 0.25);
    x.fillStyle = cols[i] ?? 'rgb(255,200,80)';
    x.beginPath();
    x.moveTo(px - w, py);
    x.quadraticCurveTo(px - w * 0.9, py - h * 0.6, px + Math.sin(tt * 6 + k) * w * 0.3, py - h);
    x.quadraticCurveTo(px + w * 0.9, py - h * 0.6, px + w, py);
    x.closePath();
    x.fill();
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    thermometer(x, R, 0.75);
  } else if (kind === 1) {
    // thermal: three wavy heat lines rising off a warm block
    x.fillStyle = 'rgb(240,120,60)';
    rr(x, -R * 0.6, R * 0.3, R * 1.2, R * 0.3, R * 0.08);
    x.fill();
    x.strokeStyle = 'rgb(255,190,110)';
    x.lineWidth = R * 0.12;
    for (let k = -1; k <= 1; k++) {
      x.beginPath();
      x.moveTo(k * R * 0.38, R * 0.18);
      x.bezierCurveTo(k * R * 0.38 - R * 0.2, -R * 0.05, k * R * 0.38 + R * 0.2, -R * 0.25, k * R * 0.38, -R * 0.6);
      x.stroke();
    }
  } else {
    // thermostat: a round dial with a pointer and warm/cool arc
    disc(x, 0, 0, R * 0.66, 'rgb(236,244,250)');
    x.lineWidth = R * 0.14;
    x.strokeStyle = 'rgb(90,170,250)';
    x.beginPath();
    x.arc(0, 0, R * 0.48, Math.PI * 0.8, Math.PI * 1.5);
    x.stroke();
    x.strokeStyle = 'rgb(240,90,60)';
    x.beginPath();
    x.arc(0, 0, R * 0.48, Math.PI * 1.5, Math.PI * 2.2);
    x.stroke();
    x.strokeStyle = 'rgb(40,50,70)';
    x.lineWidth = R * 0.1;
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(Math.cos(-0.5) * R * 0.4, Math.sin(-0.5) * R * 0.4);
    x.stroke();
    disc(x, 0, 0, R * 0.1, 'rgb(40,50,70)');
  }
}

const LABELS = ['Thermometer', 'Thermal', 'Thermostat'];

export const therm: SceneFn = (x, W, H, t, _pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? STILL_T : t % PERIOD;
  const S = storyScale(H);
  const gY = H * 0.86;
  const fx = W * 0.5;

  /* night that warms to amber */
  const warm = smooth((tt - 1.0) / 2.2);
  const bg = x.createLinearGradient(0, 0, 0, gY);
  bg.addColorStop(0, 'rgb(' + Math.round(lerp(8, 70, warm)) + ',' + Math.round(lerp(8, 30, warm)) + ',' + Math.round(lerp(20, 40, warm)) + ')');
  bg.addColorStop(1, 'rgb(' + Math.round(lerp(14, 190, warm)) + ',' + Math.round(lerp(10, 90, warm)) + ',' + Math.round(lerp(20, 50, warm)) + ')');
  x.fillStyle = bg;
  x.fillRect(0, 0, W, gY + 1);
  x.fillStyle = 'rgb(' + Math.round(lerp(18, 60, warm)) + ',' + Math.round(lerp(14, 34, warm)) + ',' + Math.round(lerp(16, 28, warm)) + ')';
  x.fillRect(0, gY, W, H - gY);

  /* mystery: a red glow breathes in the dark, then the fire catches */
  const breath = 0.5 + 0.5 * Math.sin(tt * 3.2);
  const catchK = easeOut((tt - 0.95) / 0.8);
  glow(x, fx, gY - 4 * S, (16 + 10 * breath + 50 * catchK) * S, '255,90,40', 0.35 + 0.3 * breath * (1 - catchK) + 0.25 * catchK);
  // logs
  x.strokeStyle = 'rgb(110,66,36)';
  x.lineWidth = 4 * S;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(fx - 16 * S, gY);
  x.lineTo(fx + 12 * S, gY - 5 * S);
  x.moveTo(fx + 16 * S, gY);
  x.lineTo(fx - 12 * S, gY - 5 * S);
  x.stroke();
  for (let k = 0; k < 3; k++) disc(x, fx + (k - 1) * 7 * S, gY - 3 * S, 2 * S, 'rgba(255,' + Math.round(80 + 80 * breath) + ',40,0.9)');
  if (catchK > 0.01) {
    flame(x, fx - 6 * S, gY - 4 * S, 6 * S * catchK, tt, 1);
    flame(x, fx + 6 * S, gY - 4 * S, 5.5 * S * catchK, tt, 2);
    flame(x, fx, gY - 4 * S, 8 * S * catchK, tt, 3);
  }

  /* sparks: separate embers rise, drift and wink out */
  for (let i = 0; i < SPARKS; i++) {
    const per = 1.4;
    const start = 1.3 + (i / SPARKS) * per;
    if (tt < start) continue;
    const age = (tt - start) % per;
    const k = age / per;
    const sx = fx + (rnd(i, 1) - 0.5) * 18 * S + Math.sin(age * 5 + i) * 5 * S + (rnd(i, 2) - 0.5) * 30 * S * k;
    const sy = gY - 14 * S - k * (gY - H * 0.1) * (0.6 + 0.4 * rnd(i, 3));
    const a = (1 - k) * (0.6 + 0.4 * twinkle(tt * 12 + i, 2)) * (1 - 0.75 * smooth((tt - 4.2) / 0.6));
    disc(x, sx, sy, (1.4 - k * 0.6) * S, 'rgba(255,' + Math.round(200 - 120 * k) + ',80,' + a.toFixed(3) + ')');
  }

  /* thermometer on the left climbs */
  const seen = smooth((tt - 1.2) / 0.5);
  if (seen > 0.01) {
    x.save();
    x.globalAlpha = seen;
    x.translate(W * 0.25, gY - 24 * S);
    thermometer(x, 26 * S, 0.1 + 0.85 * easeOut((tt - 1.6) / 2.2));
    x.restore();
  }

  /* ice cube on the right sweats separate drips and shrinks */
  const melt = smooth((tt - 1.7) / 2.4);
  const ix = W * 0.76;
  const side = lerp(22, 9, melt) * S;
  if (seen > 0.01) {
    x.save();
    x.globalAlpha = seen;
    x.fillStyle = 'rgba(' + Math.round(lerp(150, 120, melt)) + ',200,240,' + lerp(0.6, 0.45, melt).toFixed(3) + ')';
    x.beginPath();
    x.ellipse(ix, gY, side * 0.9 + melt * 22 * S, 2.5 * S + melt * 2 * S, 0, 0, TAU);
    x.fill();
    x.fillStyle = 'rgba(210,240,255,0.92)';
    rr(x, ix - side / 2, gY - side, side, side, side * 0.18);
    x.fill();
    x.fillStyle = 'rgba(255,255,255,0.7)';
    x.fillRect(ix - side * 0.3, gY - side * 0.85, side * 0.16, side * 0.5);
    x.restore();
    for (let i = 0; i < 8; i++) {
      const per = 0.9;
      const start = 1.9 + i * 0.27;
      if (tt < start || tt > 4.6) continue;
      const k = ((tt - start) % per) / per;
      const dx = ix + (i % 2 === 0 ? -1 : 1) * side * 0.5;
      disc(x, dx, gY - side * 0.6 + k * side * 0.6, 1.3 * S, 'rgba(190,230,255,' + (1 - k * 0.6).toFixed(3) + ')');
    }
  }

  if (tt > 3.6) {
    star(x, W * 0.25, gY - 24 * S - 18 * S, 5 * S, twinkle(tt * 3.2, 10) * clamp01((tt - 3.6) * 2));
  }

  payoff(x, tt, {
    cx: W * 0.5,
    cy: H * 0.2,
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
