/* Acu (needle) — a ~7s story scene: a bright glint in the dark becomes a slim silver sewing tool
   trailing colored yarn, which dips in and out of a cloth, leaving a neat row of stitches, while
   separate sparkles wink at its sharp tip; then three pictograms (acute, acumen, acupuncture) snap
   together. No words unless opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(140,200,250)';
    x.lineWidth = R * 0.1;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(R * 0.45, -R * 0.4);
    x.lineTo(-R * 0.45, R * 0.35);
    x.lineTo(R * 0.5, R * 0.35);
    x.stroke();
    x.lineCap = 'butt';
  } else if (kind === 1) {
    disc(x, 0, -R * 0.1, R * 0.35, 'rgb(255,220,100)');
    x.fillStyle = 'rgb(170,170,185)';
    x.fillRect(-R * 0.16, R * 0.22, R * 0.32, R * 0.25);
    x.fillStyle = 'rgb(255,250,220)';
    x.beginPath();
    x.moveTo(0, -R * 0.35);
    x.lineTo(R * 0.08, -R * 0.12);
    x.lineTo(0, R * 0.08);
    x.lineTo(-R * 0.08, -R * 0.12);
    x.fill();
  } else {
    disc(x, 0, R * 0.12, R * 0.4, 'rgb(230,70,70)');
    x.fillStyle = 'rgb(120,190,90)';
    x.fillRect(-R * 0.05, -R * 0.38, R * 0.1, R * 0.15);
    x.strokeStyle = 'rgb(210,210,225)';
    x.lineWidth = R * 0.05;
    for (const a of [-0.8, 0, 0.8]) {
      x.beginPath();
      x.moveTo(Math.sin(a) * R * 0.25, R * 0.0);
      x.lineTo(Math.sin(a) * R * 0.55, -R * 0.4);
      x.stroke();
      disc(x, Math.sin(a) * R * 0.55, -R * 0.4, R * 0.06, 'rgb(' + (a < 0 ? '250,210,80' : a > 0 ? '110,190,250' : '200,150,250') + ')');
    }
  }
}

const LABELS = ['Acute', 'Acumen', 'Acupuncture'];

export const acu: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,12,20)';
  x.fillRect(0, 0, W, H);
  const cy = H * 0.68;
  x.fillStyle = 'rgb(70,90,140)';
  x.fillRect(0, cy, W, H - cy);
  x.fillStyle = 'rgb(60,80,128)';
  for (let k = 0; k < 10; k++) x.fillRect((k / 10) * W, cy, 1, H - cy);
  // stitch path: alternating dips along the top edge of the cloth
  const n = 9;
  const prog = Math.max(0, Math.min(n, (tt - 0.8) / 0.32));
  const sw = W * 0.08;
  const x0 = W * 0.12;
  x.strokeStyle = 'rgb(250,200,80)';
  x.lineWidth = Math.max(2, H * 0.025);
  x.lineCap = 'round';
  for (let k = 0; k < Math.floor(prog); k++) {
    if (k % 2 === 0) {
      x.beginPath();
      x.moveTo(x0 + k * sw, cy + H * 0.08);
      x.lineTo(x0 + (k + 1) * sw - 3, cy + H * 0.08);
      x.stroke();
    }
  }
  x.lineCap = 'butt';
  // the needle: rides along, dipping
  const k0 = Math.floor(prog);
  const f = prog - k0;
  const nx = x0 + (k0 + f) * sw;
  const dip = Math.sin(f * Math.PI) * (k0 % 2 === 0 ? 1 : -1) * H * 0.06;
  const ny = cy + H * 0.08 - dip;
  if (tt < 0.8) {
    glow(x, x0, cy - H * 0.2, H * 0.12, '230,235,255', 0.6);
  }
  x.save();
  x.translate(nx, ny);
  x.rotate(-0.5);
  x.fillStyle = 'rgb(215,220,235)';
  x.beginPath();
  x.moveTo(H * 0.18, 0);
  x.lineTo(-H * 0.22, -H * 0.02);
  x.lineTo(-H * 0.22, H * 0.02);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgb(14,12,20)';
  x.beginPath();
  x.ellipse(-H * 0.18, 0, H * 0.025, H * 0.008, 0, 0, TAU);
  x.fill();
  x.restore();
  // yarn tail behind the eye
  x.strokeStyle = 'rgb(250,200,80)';
  x.lineWidth = Math.max(1.5, H * 0.015);
  x.beginPath();
  x.moveTo(nx - H * 0.16, ny + H * 0.08);
  x.quadraticCurveTo(nx - H * 0.3, ny - H * 0.05, nx - H * 0.4, ny + H * 0.02);
  x.stroke();
  // sparkles wink at the tip: separate dots
  for (let i = 0; i < 24; i++) {
    const st = 0.9 + i * 0.12;
    const u = (tt - st) / 0.5;
    if (u < 0 || u > 1) continue;
    const ox = x0 + (Math.min(n, (st - 0.8) / 0.32)) * sw + H * 0.12;
    const a = (i * 2.4) % TAU;
    disc(x, ox + Math.cos(a) * u * H * 0.12, cy - H * 0.03 + Math.sin(a) * u * H * 0.12, dot(S), 'rgba(255,250,210,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
