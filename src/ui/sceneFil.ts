/* Fil (thread) — a ~7s story scene: a tiny spider lowers itself from the dark on one fine line,
   then swings and spins a web, line by line, and separate dewdrops bead along it and sparkle;
   then three pictograms (filament, filigree, profile) snap together. No words unless
   opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, glow, p0, p1, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgba(255,240,180,0.35)';
    x.beginPath();
    x.arc(0, -R * 0.12, R * 0.4, 0, TAU);
    x.fill();
    x.strokeStyle = 'rgb(255,200,80)';
    x.lineWidth = R * 0.06;
    x.beginPath();
    x.moveTo(-R * 0.12, R * 0.15);
    for (let k = 0; k <= 6; k++) x.lineTo(-R * 0.12 + k * R * 0.04, -R * 0.15 + (k % 2) * R * 0.08);
    x.lineTo(R * 0.12, R * 0.15);
    x.stroke();
    x.fillStyle = 'rgb(170,170,185)';
    x.fillRect(-R * 0.15, R * 0.25, R * 0.3, R * 0.22);
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(255,210,100)';
    x.lineWidth = R * 0.06;
    for (const sx of [-1, 1]) {
      x.beginPath();
      for (let i = 0; i <= 24; i++) {
        const a = i * 0.45;
        const r = R * 0.02 * i;
        const px = sx * R * 0.25 + sx * Math.cos(a) * r * 0.6;
        const py = Math.sin(a) * r * 0.6;
        if (i === 0) x.moveTo(px, py);
        else x.lineTo(px, py);
      }
      x.stroke();
    }
  } else {
    x.fillStyle = 'rgb(200,170,250)';
    x.beginPath();
    x.moveTo(-R * 0.3, R * 0.55);
    x.lineTo(-R * 0.3, -R * 0.2);
    x.quadraticCurveTo(-R * 0.3, -R * 0.55, R * 0.05, -R * 0.55);
    x.quadraticCurveTo(R * 0.3, -R * 0.5, R * 0.25, -R * 0.2);
    x.lineTo(R * 0.4, R * 0.0);
    x.lineTo(R * 0.25, R * 0.05);
    x.lineTo(R * 0.28, R * 0.2);
    x.lineTo(R * 0.1, R * 0.28);
    x.lineTo(R * 0.1, R * 0.55);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Filament', 'Filigree', 'Profile'];

export const fil: SceneFn = (x, W, H, t, pal, opts) => {
  const tt = opts?.still === true ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const c0 = p0(pal);
  const c1 = p1(pal);
  x.fillStyle = 'rgba(7,6,15,0.94)';
  x.fillRect(0, 0, W, H);
  glow(x, W * 0.5, H * 0.66, H * 0.38, c1, 0.1);
  const cx = W * 0.5;
  const cy = H * 0.66;
  const R = H * 0.3;
  // the spider lowers on a fine line
  const drop = smooth((tt - 0.3) / 1.0);
  const sy = lerp(-H * 0.05, cy, drop);
  const spokes = 8;
  const spin = Math.max(0, Math.min(1, (tt - 1.4) / 1.8));
  x.strokeStyle = `rgba(${c0},0.75)`;
  x.lineWidth = 1.8;
  x.beginPath();
  x.moveTo(cx, 0);
  x.lineTo(cx, sy);
  x.stroke();
  if (spin > 0) {
    x.beginPath();
    for (let k = 0; k < spokes; k++) {
      if (k / spokes > spin * 2) break;
      const a = (k / spokes) * TAU;
      x.moveTo(cx, cy);
      x.lineTo(cx + Math.cos(a) * R * 1.2, cy + Math.sin(a) * R);
    }
    x.stroke();
    const ringP = Math.max(0, spin * 2 - 1);
    x.beginPath();
    for (let r0 = 1; r0 <= 4; r0++) {
      if (r0 / 4 > ringP) break;
      const rr0 = (r0 / 4.5) * R;
      for (let k = 0; k <= spokes; k++) {
        const a = (k / spokes) * TAU;
        const px = cx + Math.cos(a) * rr0 * 1.2;
        const py = cy + Math.sin(a) * rr0;
        if (k === 0) x.moveTo(px, py);
        else x.lineTo(px, py);
      }
    }
    x.stroke();
  }
  // the spider: walks around while spinning, then rests at the hub
  const ang = spin * TAU * 2;
  const rr1 = spin < 1 ? R * 0.6 * Math.sin(spin * Math.PI) : 0;
  const spx = tt < 1.4 ? cx : cx + Math.cos(ang) * rr1 * 1.2;
  const spy = tt < 1.4 ? sy : cy + Math.sin(ang) * rr1;
  disc(x, spx, spy, H * 0.05, `rgb(${c1})`);
  disc(x, spx, spy - H * 0.05, H * 0.035, `rgb(${c0})`);
  x.strokeStyle = `rgba(${c1},0.9)`;
  x.lineWidth = 1.5;
  x.beginPath();
  for (const sx of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      x.moveTo(spx, spy - k * 3);
      x.lineTo(spx + sx * H * 0.07, spy - H * 0.04 + k * H * 0.03);
    }
  }
  x.stroke();
  // dewdrops bead along the rings: separate dots appearing one by one
  for (let i = 0; i < 20; i++) {
    const st = 2.1 + i * 0.06;
    if (tt < st) continue;
    const r0 = 1 + (i % 4);
    const k = Math.floor(rnd(i, 1) * spokes);
    const f = 0.3 + rnd(i, 2) * 0.4;
    const a0 = (k / spokes) * TAU;
    const a1 = ((k + 1) / spokes) * TAU;
    const rr0 = (r0 / 4.5) * R;
    const px = lerp(cx + Math.cos(a0) * rr0 * 1.2, cx + Math.cos(a1) * rr0 * 1.2, f);
    const py = lerp(cy + Math.sin(a0) * rr0, cy + Math.sin(a1) * rr0, f);
    const tw = 0.6 + 0.4 * Math.sin(tt * 4 + i);
    disc(x, px, py, dot(S) * 1.15, `rgba(${c1},${tw.toFixed(3)})`);
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, opts?.still === true);
};
