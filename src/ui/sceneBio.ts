/* Bio (life) — a ~7s story scene: in the dark soil something pulses like a heartbeat,
   separate raindrops fall and splash, a seed sprouts and climbs, leaves unfold, a flower
   opens and a butterfly lands, then three pictograms (biology, biography, biodegradable)
   snap together. Never draws a word unless opts.reveal; reduced motion draws one calm frame. */

import { TAU, cloud, disc, glow, leaf, type SceneFn } from './sceneUtil';
import { clamp01, easeBack, easeOut, lerp, loopVeil, payoff, rnd, smooth, star, storyScale, twinkle } from './sceneStory';

const PERIOD = 7.2;
const STILL_T = 6.4;

/* ---- rain: separate drops that fall, splash into a few beads, and vanish ---- */
const DROPS = 30;
const RAIN_START = 0.85;
const RAIN_END = 2.45;
const DROP: { tl: number; u: number; v: number }[] = [];
for (let i = 0; i < DROPS; i++) {
  DROP.push({ tl: RAIN_START + (i / DROPS) * (RAIN_END - RAIN_START) + rnd(i, 1) * 0.08, u: rnd(i, 2), v: 0.8 + rnd(i, 3) * 0.4 });
}

/* Leaves along the stem: where they sit (0..1 up the stem), which side, when they open. */
const LEAVES = [
  { at: 0.22, side: -1, t0: 2.15 },
  { at: 0.3, side: 1, t0: 2.3 },
  { at: 0.52, side: -1, t0: 2.65 },
  { at: 0.6, side: 1, t0: 2.85 },
  { at: 0.78, side: -1, t0: 3.1 },
];

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  x.lineJoin = 'round';
  if (kind === 0) {
    // biology: a microscope
    x.fillStyle = 'rgb(205,226,236)';
    x.fillRect(-R * 0.55, R * 0.5, R * 1.1, R * 0.16);
    x.strokeStyle = 'rgb(205,226,236)';
    x.lineWidth = R * 0.16;
    x.beginPath();
    x.moveTo(-R * 0.1, R * 0.5);
    x.quadraticCurveTo(-R * 0.55, R * 0.05, -R * 0.05, -R * 0.35);
    x.stroke();
    x.fillStyle = 'rgb(120,220,170)';
    x.save();
    x.translate(R * 0.08, -R * 0.2);
    x.rotate(-0.5);
    x.fillRect(-R * 0.13, -R * 0.5, R * 0.26, R * 0.72);
    x.fillStyle = 'rgb(240,250,255)';
    x.fillRect(-R * 0.17, -R * 0.62, R * 0.34, R * 0.16);
    x.restore();
    x.fillStyle = 'rgb(205,226,236)';
    x.fillRect(-R * 0.05, R * 0.12, R * 0.62, R * 0.1);
    disc(x, R * 0.3, R * 0.06, R * 0.08, 'rgb(120,230,120)');
  } else if (kind === 1) {
    // biography: an open book with a little portrait
    x.fillStyle = 'rgb(250,246,236)';
    x.beginPath();
    x.moveTo(0, -R * 0.32);
    x.quadraticCurveTo(-R * 0.4, -R * 0.5, -R * 0.78, -R * 0.36);
    x.lineTo(-R * 0.78, R * 0.42);
    x.quadraticCurveTo(-R * 0.4, R * 0.28, 0, R * 0.48);
    x.quadraticCurveTo(R * 0.4, R * 0.28, R * 0.78, R * 0.42);
    x.lineTo(R * 0.78, -R * 0.36);
    x.quadraticCurveTo(R * 0.4, -R * 0.5, 0, -R * 0.32);
    x.closePath();
    x.fill();
    x.strokeStyle = 'rgb(150,120,90)';
    x.lineWidth = Math.max(1, R * 0.06);
    x.beginPath();
    x.moveTo(0, -R * 0.32);
    x.lineTo(0, R * 0.48);
    x.stroke();
    disc(x, -R * 0.4, -R * 0.1, R * 0.12, 'rgb(240,170,120)');
    x.fillStyle = 'rgb(90,150,220)';
    x.beginPath();
    x.arc(-R * 0.4, R * 0.18, R * 0.2, Math.PI, TAU);
    x.fill();
    x.strokeStyle = 'rgba(120,110,100,0.7)';
    x.lineWidth = Math.max(1, R * 0.05);
    for (let k = 0; k < 4; k++) {
      x.beginPath();
      x.moveTo(R * 0.16, -R * 0.18 + k * R * 0.16);
      x.lineTo(R * 0.62, -R * 0.15 + k * R * 0.16);
      x.stroke();
    }
  } else {
    // biodegradable: a leaf inside a circular arrow
    leaf(x, 0, 0, 0.6, R * 0.42, 'rgb(92,200,96)', 'rgba(20,80,30,0.8)');
    x.strokeStyle = 'rgb(180,236,150)';
    x.lineWidth = R * 0.12;
    x.beginPath();
    x.arc(0, 0, R * 0.68, -2.6, 1.9);
    x.stroke();
    const ax = Math.cos(1.9) * R * 0.68;
    const ay = Math.sin(1.9) * R * 0.68;
    x.fillStyle = 'rgb(180,236,150)';
    x.beginPath();
    x.moveTo(ax - R * 0.22, ay - R * 0.02);
    x.lineTo(ax + R * 0.1, ay - R * 0.22);
    x.lineTo(ax + R * 0.1, ay + R * 0.18);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Biology', 'Biography', 'Biodegradable'];

function butterfly(x: CanvasRenderingContext2D, px: number, py: number, s: number, flap: number): void {
  x.save();
  x.translate(px, py);
  const k = 0.25 + 0.75 * Math.abs(flap);
  for (const side of [-1, 1]) {
    x.save();
    x.scale(side * k, 1);
    x.fillStyle = 'rgb(255,170,60)';
    x.beginPath();
    x.ellipse(s * 0.55, -s * 0.35, s * 0.6, s * 0.48, -0.5, 0, TAU);
    x.fill();
    x.fillStyle = 'rgb(255,120,90)';
    x.beginPath();
    x.ellipse(s * 0.45, s * 0.3, s * 0.4, s * 0.32, 0.5, 0, TAU);
    x.fill();
    x.restore();
  }
  x.fillStyle = 'rgb(50,30,40)';
  x.fillRect(-s * 0.07, -s * 0.5, s * 0.14, s);
  x.restore();
}

export const bio: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? STILL_T : t % PERIOD;
  const S = storyScale(H);
  const gY = H * 0.8;
  const px = W * 0.74;
  const seedY = gY + (H - gY) * 0.45;

  /* sky: night → soft morning */
  const day = smooth((tt - 1.6) / 1.6);
  const sky = x.createLinearGradient(0, 0, 0, gY);
  sky.addColorStop(0, 'rgb(' + Math.round(lerp(8, 70, day)) + ',' + Math.round(lerp(14, 150, day)) + ',' + Math.round(lerp(30, 210, day)) + ')');
  sky.addColorStop(1, 'rgb(' + Math.round(lerp(16, 200, day)) + ',' + Math.round(lerp(26, 232, day)) + ',' + Math.round(lerp(40, 214, day)) + ')');
  x.fillStyle = sky;
  x.fillRect(0, 0, W, gY + 1);

  /* sun peeks over the hill after the rain */
  const sunUp = easeOut((tt - 2.4) / 1.2);
  if (sunUp > 0.01) {
    const sx = W * 0.93;
    const sy = lerp(gY, H * 0.22, sunUp);
    glow(x, sx, sy, 44 * S, '255,236,160', 0.5 * sunUp);
    disc(x, sx, sy, 12 * S, 'rgba(255,226,120,' + sunUp.toFixed(3) + ')');
  }

  /* soil */
  const soil = x.createLinearGradient(0, gY, 0, H);
  soil.addColorStop(0, 'rgb(' + Math.round(lerp(40, 108, day)) + ',' + Math.round(lerp(28, 72, day)) + ',' + Math.round(lerp(22, 44, day)) + ')');
  soil.addColorStop(1, 'rgb(' + Math.round(lerp(22, 70, day)) + ',' + Math.round(lerp(16, 44, day)) + ',' + Math.round(lerp(14, 28, day)) + ')');
  x.fillStyle = soil;
  x.fillRect(0, gY, W, H - gY);
  // grass tufts grow in as the morning comes
  const grass = smooth((tt - 2.6) / 1.2);
  if (grass > 0.02) {
    x.strokeStyle = 'rgba(' + (pal[0] ?? '120,220,120') + ',' + (0.9 * grass).toFixed(3) + ')';
    x.lineWidth = Math.max(1, 1.3 * S);
    x.lineCap = 'round';
    x.beginPath();
    for (let k = 0; k < 26; k++) {
      const gx = rnd(k, 71) * W;
      const hh = (3 + rnd(k, 72) * 5) * S * grass;
      x.moveTo(gx, gY);
      x.lineTo(gx - 1.5 * S, gY - hh);
      x.moveTo(gx, gY);
      x.lineTo(gx + 1.5 * S, gY - hh * 0.8);
    }
    x.stroke();
  }

  /* mystery: something buried pulses like a heartbeat (lub-dub) */
  const beatPhase = (tt % 1.1) / 1.1;
  const beat = Math.exp(-Math.pow((beatPhase - 0.1) * 18, 2)) + 0.7 * Math.exp(-Math.pow((beatPhase - 0.28) * 18, 2));
  const seedGlow = 1 - smooth((tt - 2.4) / 1.4);
  if (seedGlow > 0.02) glow(x, px, seedY, (20 + 14 * beat) * S, '190,255,150', (0.25 + 0.5 * beat) * seedGlow);
  x.fillStyle = 'rgb(176,132,72)';
  x.beginPath();
  x.ellipse(px, seedY, 4.2 * S, 2.8 * S, -0.4, 0, TAU);
  x.fill();

  /* roots reach down */
  const roots = smooth((tt - 1.7) / 1.2);
  if (roots > 0.02) {
    x.strokeStyle = 'rgba(236,220,180,0.85)';
    x.lineWidth = Math.max(0.8, 1.1 * S);
    x.beginPath();
    for (let k = 0; k < 4; k++) {
      const a = 0.6 + k * 0.6;
      const L = (H - seedY) * 0.95 * roots * (0.6 + rnd(k, 81) * 0.5);
      x.moveTo(px, seedY);
      x.quadraticCurveTo(px + Math.cos(a) * L * 0.4, seedY + L * 0.6, px + Math.cos(a) * L, seedY + Math.sin(a) * L * 0.9);
    }
    x.stroke();
  }

  /* stem climbs, sways a little */
  const grow = easeOut((tt - 1.85) / 1.7);
  const topY = H * 0.16;
  const stemH = (gY - topY) * grow;
  const sway = Math.sin(tt * 1.6) * 3 * S * grow;
  const stemAt = (k: number): [number, number] => [px + sway * k * k + Math.sin(k * 3) * 2 * S, gY - stemH * k];
  if (grow > 0.01) {
    x.strokeStyle = 'rgb(70,170,80)';
    x.lineWidth = Math.max(1.4, 2.6 * S);
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(px, seedY);
    x.lineTo(px, gY);
    for (let k = 0.05; k <= 1.0001; k += 0.05) {
      const [sx, sy] = stemAt(k);
      x.lineTo(sx, sy);
    }
    x.stroke();
    for (const lf of LEAVES) {
      if (grow < lf.at) continue;
      const open = easeBack((tt - lf.t0) / 0.45);
      if (open <= 0.01) continue;
      const [lx, ly] = stemAt(lf.at);
      const s = 9 * S * open;
      leaf(x, lx + lf.side * s * 0.9, ly - s * 0.2, lf.side * 1.05, s, 'rgb(92,204,100)', 'rgba(30,110,40,0.8)');
    }
  }

  /* flower opens at the top */
  const bloom = easeBack((tt - 3.35) / 0.55);
  const [fx, fy] = stemAt(1);
  if (bloom > 0.01 && grow > 0.95) {
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU + tt * 0.2;
      disc(x, fx + Math.cos(a) * 5.5 * S * bloom, fy + Math.sin(a) * 5.5 * S * bloom, 4.4 * S * bloom, 'rgb(255,128,176)');
    }
    disc(x, fx, fy, 3.4 * S * bloom, 'rgb(255,214,80)');
  }

  /* a cloud drifts over and rains separate drops */
  const cloudIn = smooth((tt - 0.5) / 0.5) * (1 - smooth((tt - 2.6) / 0.6));
  const cx = px + lerp(-W * 0.12, W * 0.18, smooth((tt - 0.4) / 2.6));
  const cy = H * 0.14;
  if (cloudIn > 0.01) {
    x.save();
    x.globalAlpha = cloudIn;
    cloud(x, cx, cy, 26 * S, 'rgb(150,170,196)');
    x.restore();
  }
  const G = 520 * S;
  for (let i = 0; i < DROPS; i++) {
    const d = DROP[i];
    if (!d) continue;
    const dt = tt - d.tl;
    if (dt < 0) continue;
    const dxp = px + lerp(-W * 0.12, W * 0.18, smooth((d.tl - 0.4) / 2.6)) + (d.u - 0.5) * 40 * S;
    const y0 = cy + 6 * S;
    const yy = y0 + 70 * S * d.v * dt + 0.5 * G * dt * dt;
    if (yy < gY) {
      disc(x, dxp, yy, 1.5 * S, 'rgba(170,220,255,0.95)');
      x.fillStyle = 'rgba(170,220,255,0.95)';
      x.beginPath();
      x.moveTo(dxp - 1.3 * S, yy - 0.4 * S);
      x.lineTo(dxp, yy - 4 * S);
      x.lineTo(dxp + 1.3 * S, yy - 0.4 * S);
      x.fill();
    } else {
      // splash: two or three beads hop out and fade
      const tHit = (-70 * S * d.v + Math.sqrt(Math.pow(70 * S * d.v, 2) + 2 * G * (gY - y0))) / G;
      const u = dt - tHit;
      if (u < 0.28) {
        const a = 1 - u / 0.28;
        for (let k = -1; k <= 1; k += 2) {
          const bx = dxp + k * (18 * S) * u * (0.7 + rnd(i, 4 + k) * 0.6);
          const by = gY - (40 * S * u - 0.5 * G * 0.6 * u * u);
          disc(x, bx, Math.min(gY, by), 0.9 * S, 'rgba(190,230,255,' + a.toFixed(3) + ')');
        }
      }
    }
  }

  /* butterfly flutters in and lands by the flower */
  const fly = smooth((tt - 3.55) / 1.0);
  if (fly > 0.01) {
    const bx = lerp(W + 20 * S, fx + 13 * S, fly) + Math.sin(tt * 3) * 3 * S * (1 - fly * 0.6);
    const by = lerp(H * 0.35, fy - 4 * S, fly) + Math.sin(tt * 5.5) * 5 * S * (1 - fly * 0.7);
    butterfly(x, bx, by, 6 * S, Math.sin(tt * (fly < 0.98 ? 22 : 7)));
  }

  /* living glints around the grown plant */
  if (tt > 3.9) {
    for (let k = 0; k < 4; k++) {
      const a = rnd(k, 91) * TAU;
      star(x, fx + Math.cos(a) * 16 * S, fy + 10 * S + Math.sin(a) * 18 * S, 4 * S, twinkle(tt * 3.4 + k * 1.7, 10) * clamp01((tt - 3.9) * 2));
    }
  }

  payoff(x, tt, {
    cx: W * 0.32,
    cy: H * 0.22,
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
