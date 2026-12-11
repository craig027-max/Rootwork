/* Scope (look) — a ~7s story scene: a bright round window in the dark with tiny creatures
   wriggling inside, the view pulls back to show it is a microscope's eyepiece, then a big
   eye blinks open and looks around, then three pictograms (microscope, telescope,
   periscope) snap together. No words unless opts.reveal; reduced motion is one frame. */

import { TAU, disc, glow, rr, type SceneFn } from './sceneUtil';
import { clamp01, easeBack, lerp, loopVeil, payoff, rnd, smooth, star, storyScale, twinkle } from './sceneStory';

const PERIOD = 7.2;
const STILL_T = 6.4;
const BUGS = 7;
const MOTES = 16;

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    // microscope
    x.fillStyle = 'rgb(205,236,246)';
    x.fillRect(-R * 0.55, R * 0.48, R * 1.1, R * 0.16);
    x.strokeStyle = 'rgb(205,236,246)';
    x.lineWidth = R * 0.16;
    x.beginPath();
    x.moveTo(-R * 0.15, R * 0.48);
    x.quadraticCurveTo(-R * 0.55, 0, -R * 0.05, -R * 0.35);
    x.stroke();
    x.save();
    x.translate(R * 0.1, -R * 0.2);
    x.rotate(-0.5);
    x.fillStyle = 'rgb(90,220,240)';
    x.fillRect(-R * 0.13, -R * 0.5, R * 0.26, R * 0.72);
    x.restore();
    x.fillStyle = 'rgb(205,236,246)';
    x.fillRect(-R * 0.05, R * 0.12, R * 0.62, R * 0.1);
  } else if (kind === 1) {
    // telescope with a star
    x.save();
    x.rotate(-0.5);
    x.fillStyle = 'rgb(90,220,240)';
    rr(x, -R * 0.7, -R * 0.15, R * 1.05, R * 0.3, R * 0.08);
    x.fill();
    x.restore();
    x.strokeStyle = 'rgb(205,236,246)';
    x.lineWidth = R * 0.08;
    x.beginPath();
    x.moveTo(-R * 0.1, R * 0.05);
    x.lineTo(-R * 0.4, R * 0.6);
    x.moveTo(-R * 0.1, R * 0.05);
    x.lineTo(R * 0.2, R * 0.6);
    x.stroke();
    disc(x, R * 0.55, -R * 0.55, R * 0.12, 'rgb(255,230,120)');
  } else {
    // periscope poking out of waves
    x.fillStyle = 'rgb(205,236,246)';
    x.fillRect(-R * 0.08, -R * 0.45, R * 0.18, R * 0.8);
    x.fillRect(-R * 0.08, -R * 0.55, R * 0.45, R * 0.2);
    disc(x, R * 0.38, -R * 0.45, R * 0.08, 'rgb(90,220,240)');
    x.strokeStyle = 'rgb(90,170,250)';
    x.lineWidth = R * 0.14;
    x.beginPath();
    for (let k = 0; k <= 8; k++) {
      const xx = -R * 0.7 + k * R * 0.175;
      const y = R * 0.42 + Math.sin(k * 1.6) * R * 0.07;
      if (k === 0) x.moveTo(xx, y);
      else x.lineTo(xx, y);
    }
    x.stroke();
  }
}

const LABELS = ['Microscope', 'Telescope', 'Periscope'];

export const scope: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? STILL_T : t % PERIOD;
  const S = storyScale(H);
  const col = pal[0] ?? '90,220,240';

  x.fillStyle = 'rgb(6,14,22)';
  x.fillRect(0, 0, W, H);

  /* the round view: big at first, then it shrinks into the eyepiece */
  const pull = smooth((tt - 1.4) / 1.0);
  const scopeX = W * 0.76;
  const eyeY = H * 0.2;
  const VR = lerp(Math.min(W * 0.3, H * 0.46), 6 * S, pull);
  const vx = lerp(W * 0.5, scopeX - 2 * S, pull);
  const vy = lerp(H * 0.5, eyeY, pull);

  /* the microscope body appears as the view pulls back */
  if (pull > 0.05) {
    x.save();
    x.globalAlpha = pull;
    const s = S;
    const baseY = H * 0.92;
    x.fillStyle = 'rgb(200,226,236)';
    rr(x, scopeX - 26 * s, baseY - 7 * s, 52 * s, 7 * s, 2 * s);
    x.fill();
    x.strokeStyle = 'rgb(200,226,236)';
    x.lineWidth = 9 * s;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(scopeX + 12 * s, baseY - 8 * s);
    x.quadraticCurveTo(scopeX + 30 * s, baseY - 40 * s, scopeX + 6 * s, eyeY + 30 * s);
    x.stroke();
    x.fillStyle = 'rgba(' + col + ',1)';
    x.save();
    x.translate(scopeX - 2 * s, eyeY + 26 * s);
    x.rotate(0.35);
    rr(x, -7 * s, -26 * s, 14 * s, 40 * s, 3 * s);
    x.fill();
    x.restore();
    x.fillStyle = 'rgb(200,226,236)';
    x.fillRect(scopeX - 22 * s, baseY - 26 * s, 34 * s, 5 * s);
    x.restore();
  }

  if (VR > 1) {
    glow(x, vx, vy, VR * 1.4, col, 0.35 * (1 - pull) + 0.2);
    x.save();
    x.beginPath();
    x.arc(vx, vy, VR, 0, TAU);
    x.clip();
    x.fillStyle = 'rgb(200,250,230)';
    x.fillRect(vx - VR, vy - VR, VR * 2, VR * 2);
    // separate motes drift in the drop
    for (let k = 0; k < MOTES; k++) {
      const mx = vx + (rnd(k, 1) - 0.5) * VR * 1.8 + Math.sin(tt * 0.8 + k) * VR * 0.05;
      const my = vy + (rnd(k, 2) - 0.5) * VR * 1.8 + Math.cos(tt * 0.7 + k) * VR * 0.05;
      disc(x, mx, my, Math.max(0.6, VR * 0.025), 'rgba(40,120,100,0.6)');
    }
    // wriggling creatures: bold blobs with wavy tails
    for (let k = 0; k < BUGS; k++) {
      const a = tt * (0.5 + rnd(k, 3) * 0.6) + k * 2.1;
      const bx = vx + Math.cos(a) * VR * (0.2 + 0.45 * rnd(k, 4));
      const by = vy + Math.sin(a * 1.3) * VR * (0.2 + 0.45 * rnd(k, 5));
      const r = VR * (0.08 + 0.05 * rnd(k, 6));
      const dir = a + Math.PI / 2;
      x.strokeStyle = 'rgba(30,140,110,0.9)';
      x.lineWidth = Math.max(0.8, r * 0.35);
      x.beginPath();
      for (let j = 0; j <= 6; j++) {
        const d = r + j * r * 0.5;
        const wob = Math.sin(tt * 14 + j + k) * r * 0.4;
        const qx = bx - Math.cos(dir) * d - Math.sin(dir) * wob;
        const qy = by - Math.sin(dir) * d + Math.cos(dir) * wob;
        if (j === 0) x.moveTo(qx, qy);
        else x.lineTo(qx, qy);
      }
      x.stroke();
      disc(x, bx, by, r, k % 2 ? 'rgba(80,200,140,0.95)' : 'rgba(240,140,190,0.95)');
      disc(x, bx + Math.cos(dir) * r * 0.4, by + Math.sin(dir) * r * 0.4, r * 0.28, 'rgba(20,40,40,0.8)');
    }
    x.restore();
    x.strokeStyle = 'rgba(220,240,250,0.95)';
    x.lineWidth = Math.max(1.5, 3 * S * (1 - pull) + 1);
    x.beginPath();
    x.arc(vx, vy, VR, 0, TAU);
    x.stroke();
  }

  /* a big eye blinks open and looks around */
  const eyeIn = easeBack((tt - 2.5) / 0.5) * (1 - smooth((tt - 4.15) / 0.35));
  if (eyeIn > 0.01) {
    const ex = W * 0.42;
    const ey = H * 0.55;
    const ew = Math.min(W * 0.16, H * 0.55) * eyeIn;
    const blinkT = (tt - 3.6) / 0.22;
    const lid = blinkT > 0 && blinkT < 1 ? 1 - Math.sin(blinkT * Math.PI) : 1;
    const eh = ew * 0.55 * lid;
    x.fillStyle = 'rgb(250,250,255)';
    x.beginPath();
    x.moveTo(ex - ew, ey);
    x.quadraticCurveTo(ex, ey - eh * 1.6, ex + ew, ey);
    x.quadraticCurveTo(ex, ey + eh * 1.6, ex - ew, ey);
    x.fill();
    if (lid > 0.2) {
      const look = tt < 3.0 ? -1 : tt < 3.5 ? lerp(-1, 1, (tt - 3.0) / 0.5) : 1;
      const px = ex + look * ew * 0.35;
      x.save();
      x.beginPath();
      x.moveTo(ex - ew, ey);
      x.quadraticCurveTo(ex, ey - eh * 1.6, ex + ew, ey);
      x.quadraticCurveTo(ex, ey + eh * 1.6, ex - ew, ey);
      x.clip();
      disc(x, px, ey, ew * 0.42, 'rgba(' + col + ',1)');
      disc(x, px, ey, ew * 0.2, 'rgb(10,20,30)');
      disc(x, px - ew * 0.1, ey - ew * 0.12, ew * 0.08, 'rgb(255,255,255)');
      x.restore();
    }
    x.strokeStyle = 'rgba(' + col + ',0.95)';
    x.lineWidth = Math.max(1.5, 2.5 * S);
    x.beginPath();
    x.moveTo(ex - ew, ey);
    x.quadraticCurveTo(ex, ey - eh * 1.6, ex + ew, ey);
    x.stroke();
  }
  if (tt > 3.2) star(x, scopeX - 2 * S, eyeY, 6 * S, twinkle((tt - 3.2) * 4, 8) * clamp01((tt - 3.2) * 2));

  payoff(x, tt, {
    cx: W * 0.42,
    cy: H * 0.2,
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
