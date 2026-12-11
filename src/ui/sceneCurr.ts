/* Curr (run) — a ~7s story scene: two small eyes and a twitching tail in the dark, then a fox
   bursts out and sprints along a racing track, kicking up separate puffs of dust, laps the bend and
   breaks a finish ribbon; then three pictograms (Current, Cursor, Excursion) snap together. No words
   unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(110,200,250)';
    x.lineWidth = Math.max(1.6, R * 0.13);
    x.lineCap = 'round';
    for (let r = 0; r < 2; r++) {
      const y = -R * 0.2 + r * R * 0.4;
      x.beginPath();
      x.moveTo(-R * 0.55, y);
      x.quadraticCurveTo(-R * 0.2, y - R * 0.2, 0, y);
      x.quadraticCurveTo(R * 0.2, y + R * 0.2, R * 0.45, y);
      x.lineTo(R * 0.3, y - R * 0.12);
      x.moveTo(R * 0.45, y);
      x.lineTo(R * 0.3, y + R * 0.12);
      x.stroke();
    }
  } else if (kind === 1) {
    x.fillStyle = 'rgb(250,250,255)';
    x.beginPath();
    x.moveTo(-R * 0.3, -R * 0.55);
    x.lineTo(-R * 0.3, R * 0.35);
    x.lineTo(-R * 0.08, R * 0.15);
    x.lineTo(R * 0.08, R * 0.5);
    x.lineTo(R * 0.2, R * 0.44);
    x.lineTo(R * 0.05, R * 0.1);
    x.lineTo(R * 0.35, R * 0.1);
    x.closePath();
    x.fill();
  } else {
    // a backpack and a dotted trail to a pin
    x.fillStyle = 'rgb(240,140,70)';
    x.fillRect(-R * 0.6, -R * 0.1, R * 0.45, R * 0.6);
    x.fillStyle = 'rgb(200,100,50)';
    x.fillRect(-R * 0.55, R * 0.15, R * 0.35, R * 0.15);
    for (let k = 0; k < 3; k++) disc(x, -R * 0.05 + k * R * 0.17, R * 0.35 - k * R * 0.2, R * 0.06, 'rgb(250,250,255)');
    disc(x, R * 0.45, -R * 0.35, R * 0.18, 'rgb(240,80,90)');
    x.fillStyle = 'rgb(240,80,90)';
    x.beginPath();
    x.moveTo(R * 0.3, -R * 0.28);
    x.lineTo(R * 0.45, R * 0.02);
    x.lineTo(R * 0.6, -R * 0.28);
    x.fill();
  }
}

function fox(x: CanvasRenderingContext2D, px: number, py: number, s: number, ph: number): void {
  x.fillStyle = 'rgb(240,130,50)';
  x.beginPath();
  x.ellipse(px, py, s * 0.55, s * 0.24, 0, 0, Math.PI * 2);
  x.fill();
  // tail
  x.beginPath();
  x.ellipse(px - s * 0.75, py - s * 0.1, s * 0.35, s * 0.13, -0.3, 0, Math.PI * 2);
  x.fill();
  disc(x, px - s * 1.05, py - s * 0.18, s * 0.1, 'rgb(250,245,235)');
  // head and ears
  disc(x, px + s * 0.58, py - s * 0.18, s * 0.22, 'rgb(240,130,50)');
  x.beginPath();
  x.moveTo(px + s * 0.75, py - s * 0.2);
  x.lineTo(px + s * 1.0, py - s * 0.08);
  x.lineTo(px + s * 0.72, py - s * 0.02);
  x.fill();
  x.beginPath();
  x.moveTo(px + s * 0.45, py - s * 0.3);
  x.lineTo(px + s * 0.52, py - s * 0.55);
  x.lineTo(px + s * 0.64, py - s * 0.34);
  x.fill();
  disc(x, px + s * 0.66, py - s * 0.22, s * 0.04, 'rgb(20,20,20)');
  // legs
  x.strokeStyle = 'rgb(90,50,30)';
  x.lineWidth = Math.max(2, s * 0.09);
  x.lineCap = 'round';
  const a = Math.sin(ph) * s * 0.3;
  x.beginPath();
  x.moveTo(px + s * 0.3, py + s * 0.15);
  x.lineTo(px + s * 0.3 + a, py + s * 0.5);
  x.moveTo(px - s * 0.3, py + s * 0.15);
  x.lineTo(px - s * 0.3 - a, py + s * 0.5);
  x.stroke();
}

const LABELS = ['Current', 'Cursor', 'Excursion'];

export const curr: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,10,24)';
  x.fillRect(0, 0, W, H);

  const track = H * 0.82;
  x.fillStyle = 'rgb(170,70,60)';
  x.fillRect(0, track, W, H - track);
  x.strokeStyle = 'rgba(255,255,255,0.7)';
  x.lineWidth = Math.max(1.5, 1.5 * S);
  for (let k = 0; k < 8; k++) {
    const lx = ((k / 8) * W - (tt > 1.2 ? (tt - 1.2) * W * 0.15 : 0)) % W;
    x.beginPath();
    x.moveTo((lx + W) % W, track + (H - track) * 0.5);
    x.lineTo(((lx + W) % W) + W * 0.05, track + (H - track) * 0.5);
    x.stroke();
  }
  const s = H * 0.2;
  const run = smooth((tt - 1.1) / 2.6);
  const fx = lerp(W * 0.06, W * 0.82, run);
  const fy = track - s * 0.5;
  // in the dark: just eyes and a twitching tail tip
  if (tt < 1.1) {
    const a = smooth((tt - 0.3) / 0.4);
    disc(x, fx + s * 0.62, fy - s * 0.2, s * 0.05, 'rgba(255,220,90,' + a.toFixed(3) + ')');
    disc(x, fx - s * 1.05 + Math.sin(tt * 10) * 2, fy - s * 0.18, s * 0.1, 'rgba(250,245,235,' + a.toFixed(3) + ')');
  } else {
    fox(x, fx, fy - (run < 1 ? Math.abs(Math.sin(tt * 14)) * s * 0.12 : 0), s, run < 1 ? tt * 14 : 0);
  }
  // dust: separate puffs kicked up behind
  for (let i = 0; i < 30; i++) {
    const st = 1.1 + rnd(i, 1) * 2.4;
    const u = (tt - st) / 0.8;
    if (u < 0 || u > 1) continue;
    const ox = lerp(W * 0.06, W * 0.82, smooth((st - 1.1) / 2.6)) - s * 0.4;
    disc(x, ox - u * W * (0.03 + rnd(i, 2) * 0.06), track - Math.sin(u * Math.PI) * H * (0.05 + rnd(i, 3) * 0.12), dot(S), 'rgba(230,190,150,' + (1 - u).toFixed(3) + ')');
  }
  // the finish ribbon breaks
  const brk = smooth((tt - 3.6) / 0.4);
  const rx = W * 0.92;
  x.strokeStyle = 'rgb(250,250,255)';
  x.lineWidth = 2;
  x.beginPath();
  x.moveTo(rx, track);
  x.lineTo(rx, track - H * 0.38);
  x.stroke();
  x.strokeStyle = 'rgb(250,210,70)';
  x.lineWidth = Math.max(2, 2 * S);
  x.beginPath();
  x.moveTo(rx, track - H * 0.25);
  x.lineTo(rx - W * 0.05 * (1 - brk), track - H * 0.25 + brk * H * 0.2);
  x.stroke();

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
