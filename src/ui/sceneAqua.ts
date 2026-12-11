/* Aqua (water) — a ~7s story scene: in the dark one bright drop falls and rings spread,
   separate raindrops fill a glass tank, the level rises with a wavy surface, a fish swims
   in and separate bubbles wobble up, then three pictograms (aquarium, aquatic, aqueduct)
   snap together. Never draws a word unless opts.reveal; reduced motion draws one calm frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { clamp01, easeOut, lerp, loopVeil, payoff, rnd, smooth, star, storyScale, twinkle } from './sceneStory';

const PERIOD = 7.2;
const STILL_T = 6.4;

const DROPS = 34;
const RAIN: { tl: number; u: number }[] = [];
for (let i = 0; i < DROPS; i++) RAIN.push({ tl: 1.25 + (i / DROPS) * 1.6 + rnd(i, 1) * 0.06, u: rnd(i, 2) });
const BUBBLES = 12;

function fish(x: CanvasRenderingContext2D, px: number, py: number, s: number, dir: number, wag: number, col: string): void {
  x.save();
  x.translate(px, py);
  x.scale(dir, 1);
  x.fillStyle = col;
  x.beginPath();
  x.ellipse(0, 0, s, s * 0.55, 0, 0, TAU);
  x.fill();
  x.beginPath();
  x.moveTo(-s * 0.8, 0);
  x.lineTo(-s * 1.55, -s * 0.55 + wag * s * 0.2);
  x.lineTo(-s * 1.55, s * 0.55 + wag * s * 0.2);
  x.closePath();
  x.fill();
  disc(x, s * 0.5, -s * 0.12, s * 0.14, 'rgb(20,30,40)');
  x.restore();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  x.lineJoin = 'round';
  if (kind === 0) {
    // aquarium: a tank with a fish
    x.fillStyle = 'rgba(90,190,240,0.55)';
    x.fillRect(-R * 0.72, -R * 0.3, R * 1.44, R * 0.8);
    x.strokeStyle = 'rgb(220,240,250)';
    x.lineWidth = Math.max(1, R * 0.08);
    x.strokeRect(-R * 0.72, -R * 0.5, R * 1.44, R);
    fish(x, R * 0.05, R * 0.1, R * 0.26, 1, 0, 'rgb(255,150,60)');
    disc(x, R * 0.45, -R * 0.12, R * 0.06, 'rgb(230,250,255)');
  } else if (kind === 1) {
    // aquatic: a swimmer's head and arm over waves
    disc(x, -R * 0.15, -R * 0.05, R * 0.2, 'rgb(240,180,130)');
    x.strokeStyle = 'rgb(240,180,130)';
    x.lineWidth = R * 0.14;
    x.beginPath();
    x.moveTo(R * 0.0, R * 0.1);
    x.quadraticCurveTo(R * 0.35, -R * 0.55, R * 0.6, -R * 0.1);
    x.stroke();
    x.strokeStyle = 'rgb(110,200,250)';
    x.lineWidth = R * 0.12;
    for (const yy of [R * 0.22, R * 0.48]) {
      x.beginPath();
      for (let k = 0; k <= 8; k++) {
        const xx = -R * 0.7 + k * R * 0.175;
        const y = yy + Math.sin(k * 1.6) * R * 0.07;
        if (k === 0) x.moveTo(xx, y);
        else x.lineTo(xx, y);
      }
      x.stroke();
    }
  } else {
    // aqueduct: stone arches carrying a channel of water
    x.fillStyle = 'rgb(214,190,150)';
    x.fillRect(-R * 0.78, -R * 0.3, R * 1.56, R * 0.78);
    x.fillStyle = 'rgba(10,28,40,1)';
    for (let k = -1; k <= 1; k++) {
      x.beginPath();
      x.moveTo(k * R * 0.5 - R * 0.17, R * 0.48);
      x.lineTo(k * R * 0.5 - R * 0.17, R * 0.02);
      x.arc(k * R * 0.5, R * 0.02, R * 0.17, Math.PI, TAU);
      x.lineTo(k * R * 0.5 + R * 0.17, R * 0.48);
      x.closePath();
      x.fill();
    }
    x.fillStyle = 'rgb(90,190,250)';
    x.fillRect(-R * 0.78, -R * 0.44, R * 1.56, R * 0.14);
  }
}

const LABELS = ['Aquarium', 'Aquatic', 'Aqueduct'];

export const aqua: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? STILL_T : t % PERIOD;
  const S = storyScale(H);

  /* backdrop: night blue that brightens */
  const day = smooth((tt - 1.0) / 1.8);
  const bg = x.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, 'rgb(' + Math.round(lerp(6, 24, day)) + ',' + Math.round(lerp(12, 70, day)) + ',' + Math.round(lerp(26, 110, day)) + ')');
  bg.addColorStop(1, 'rgb(' + Math.round(lerp(4, 12, day)) + ',' + Math.round(lerp(8, 40, day)) + ',' + Math.round(lerp(18, 70, day)) + ')');
  x.fillStyle = bg;
  x.fillRect(0, 0, W, H);

  /* the tank */
  const tL = W * 0.56;
  const tR = W * 0.95;
  const tB = H * 0.92;
  const tT = H * 0.18;
  const tankA = smooth((tt - 0.9) / 0.6);
  const level = lerp(tB - 4 * S, tT + (tB - tT) * 0.22, easeOut((tt - 1.4) / 2.0));
  const surf = (px: number): number => level + Math.sin(px * 0.09 + tt * 3) * 1.6 * S + Math.sin(px * 0.21 - tt * 2.2) * 0.9 * S;

  // water body (only once the glass is there)
  if (tt > 1.35 && level < tB - 1) {
    const wg = x.createLinearGradient(0, level, 0, tB);
    wg.addColorStop(0, 'rgba(' + p(pal) + ',0.75)');
    wg.addColorStop(1, 'rgba(10,90,140,0.9)');
    x.fillStyle = wg;
    x.beginPath();
    x.moveTo(tL, tB);
    for (let px = tL; px <= tR; px += 4) x.lineTo(px, surf(px));
    x.lineTo(tR, surf(tR));
    x.lineTo(tR, tB);
    x.closePath();
    x.fill();
    x.strokeStyle = 'rgba(255,255,255,0.55)';
    x.lineWidth = Math.max(1, S);
    x.beginPath();
    for (let px = tL; px <= tR; px += 4) {
      if (px === tL) x.moveTo(px, surf(px));
      else x.lineTo(px, surf(px));
    }
    x.stroke();
  }

  // seaweed + sand once there is water
  const life = smooth((tt - 2.6) / 0.8);
  if (life > 0.01) {
    x.fillStyle = 'rgba(230,206,150,' + life.toFixed(3) + ')';
    x.fillRect(tL, tB - 4 * S, tR - tL, 4 * S);
    x.strokeStyle = 'rgba(70,190,110,' + life.toFixed(3) + ')';
    x.lineWidth = Math.max(1.2, 2 * S);
    for (let k = 0; k < 3; k++) {
      const sx = lerp(tL, tR, 0.18 + k * 0.3);
      const hh = (tB - level) * (0.5 + 0.2 * rnd(k, 5)) * life;
      x.beginPath();
      x.moveTo(sx, tB - 3 * S);
      x.quadraticCurveTo(sx + Math.sin(tt * 2 + k) * 6 * S, tB - hh * 0.5, sx + Math.sin(tt * 2 + k + 1) * 4 * S, tB - hh);
      x.stroke();
    }
  }

  // fish swims in
  const fIn = smooth((tt - 2.9) / 0.9);
  if (fIn > 0.01) {
    const fy = lerp(level + 8 * S, tB - 10 * S, 0.45) + Math.sin(tt * 2.2) * 2.5 * S;
    const fx = lerp(tR + 10 * S, lerp(tL, tR, 0.42), fIn) + Math.sin(tt * 1.3) * 6 * S * fIn;
    x.save();
    x.beginPath();
    x.rect(tL, tT, tR - tL, tB - tT);
    x.clip();
    fish(x, fx, fy, 7 * S, -1, Math.sin(tt * 12), 'rgb(255,150,60)');
    x.restore();
    // separate bubbles wobble up from the fish
    for (let k = 0; k < BUBBLES; k++) {
      const per = 1.2;
      const age = (tt - 3.1 - k * 0.22) % per;
      if (tt - 3.1 - k * 0.22 < 0 || age < 0) continue;
      const by = fy - 4 * S - age * (fy - level) / per;
      if (by < level + 1) continue;
      const bx = fx - 8 * S + Math.sin(age * 9 + k) * 2.2 * S;
      x.strokeStyle = 'rgba(230,250,255,0.9)';
      x.lineWidth = Math.max(0.8, 0.8 * S);
      x.beginPath();
      x.arc(bx, by, (1 + age) * 1.1 * S, 0, TAU);
      x.stroke();
    }
  }

  // glass
  if (tankA > 0.01) {
    x.strokeStyle = 'rgba(220,240,250,' + (0.85 * tankA).toFixed(3) + ')';
    x.lineWidth = Math.max(1.2, 1.8 * S);
    x.beginPath();
    x.moveTo(tL, tT);
    x.lineTo(tL, tB);
    x.lineTo(tR, tB);
    x.lineTo(tR, tT);
    x.stroke();
    x.fillStyle = 'rgba(255,255,255,' + (0.12 * tankA).toFixed(3) + ')';
    x.fillRect(tL + 3 * S, tT + 2 * S, 3 * S, tB - tT - 6 * S);
  }

  /* mystery: one bright drop falls in the dark and rings spread */
  const dropT = 0.15;
  const dropX = lerp(tL, tR, 0.5);
  const firstHit = 0.85;
  if (tt < firstHit) {
    const k = clamp01((tt - dropT) / (firstHit - dropT));
    const dy = lerp(-6 * S, tB - 6 * S, k * k);
    glow(x, dropX, dy, 10 * S, '200,240,255', 0.5);
    disc(x, dropX, dy, 2.6 * S, 'rgb(220,246,255)');
  }
  const ring = (tt - firstHit) / 1.0;
  if (ring > 0 && ring < 1) {
    for (let k = 0; k < 3; k++) {
      const rk = ring - k * 0.18;
      if (rk <= 0) continue;
      x.strokeStyle = 'rgba(200,240,255,' + ((1 - ring) * 0.8).toFixed(3) + ')';
      x.lineWidth = Math.max(0.8, 1.2 * S);
      x.beginPath();
      x.ellipse(dropX, tB - 5 * S, rk * 60 * S, rk * 8 * S, 0, 0, TAU);
      x.stroke();
    }
  }

  /* rain: separate drops fall into the tank and plip */
  const G = 600 * S;
  for (let i = 0; i < DROPS; i++) {
    const d = RAIN[i];
    if (!d) continue;
    const dt = tt - d.tl;
    if (dt < 0) continue;
    const dx = lerp(tL + 6 * S, tR - 6 * S, d.u);
    const y0 = -4 * S;
    const yy = y0 + 60 * S * dt + 0.5 * G * dt * dt;
    const hitY = surf(dx);
    if (yy < hitY) {
      disc(x, dx, yy, 1.5 * S, 'rgba(190,236,255,0.95)');
    } else {
      const tHit = (-60 * S + Math.sqrt(3600 * S * S + 2 * G * (hitY - y0))) / G;
      const u = dt - tHit;
      if (u < 0.3) {
        const a = 1 - u / 0.3;
        for (let k = -1; k <= 1; k += 2) {
          disc(x, dx + k * 14 * S * u, hitY - (30 * S * u - 0.5 * G * 0.5 * u * u), 0.9 * S, 'rgba(210,244,255,' + a.toFixed(3) + ')');
        }
      }
    }
  }

  /* glints on the full tank */
  if (tt > 3.8) {
    for (let k = 0; k < 3; k++) {
      star(x, lerp(tL, tR, 0.2 + k * 0.3), level + 1, 4.5 * S, twinkle(tt * 3.6 + k * 2.1, 10) * clamp01((tt - 3.8) * 2));
    }
  }

  payoff(x, tt, {
    cx: W * 0.27,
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

const p = (pal: string[]): string => pal[0] ?? '45,212,191';
