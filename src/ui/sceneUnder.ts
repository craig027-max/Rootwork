/* Under (below) — a ~7s story scene: a shiny pebble slips off a raft floating on the water and sinks down, past a fish, to a closed chest on the seabed; the chest pops open and bubbles rise as separate dots; then three pictograms (Underwater, Underground, Underline) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(90,170,240)';
    x.fillRect(-R * 0.55, -R * 0.2, R * 1.1, R * 0.6);
    x.fillStyle = 'rgb(250,160,70)';
    x.beginPath();
    x.ellipse(-R * 0.05, R * 0.12, R * 0.26, R * 0.14, 0, 0, Math.PI * 2);
    x.fill();
    x.beginPath();
    x.moveTo(R * 0.2, R * 0.12);
    x.lineTo(R * 0.4, -R * 0.02);
    x.lineTo(R * 0.4, R * 0.26);
    x.fill();
    disc(x, 0, -R * 0.42, R * 0.08, 'rgb(200,230,255)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(90,170,90)';
    x.fillRect(-R * 0.55, -R * 0.45, R * 1.1, R * 0.15);
    x.fillStyle = 'rgb(140,95,60)';
    x.fillRect(-R * 0.55, -R * 0.3, R * 1.1, R * 0.75);
    disc(x, 0, R * 0.1, R * 0.2, 'rgb(60,40,30)');
    x.fillStyle = 'rgb(60,40,30)';
    x.fillRect(-R * 0.06, -R * 0.3, R * 0.12, R * 0.3);
  } else {
    x.fillStyle = 'rgb(240,235,215)';
    x.fillRect(-R * 0.5, -R * 0.4, R * 1.0, R * 0.5);
    x.fillStyle = 'rgb(150,140,130)';
    x.fillRect(-R * 0.38, -R * 0.24, R * 0.76, R * 0.08);
    x.fillStyle = 'rgb(240,90,90)';
    x.fillRect(-R * 0.5, R * 0.24, R * 1.0, R * 0.12);
  }
}

const LABELS = ['Underwater', 'Underground', 'Underline'];

export const underPre: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,18,30)';
  x.fillRect(0, 0, W, H);

  const surf = H * 0.42;
  const bed = H * 0.92;
  x.fillStyle = 'rgb(24,60,100)';
  x.fillRect(0, surf, W, bed - surf);
  x.fillStyle = 'rgb(120,100,70)';
  x.fillRect(0, bed, W, H - bed);
  // raft on the surface, bobbing
  const bob = Math.sin(tt * 2.2) * H * 0.012 * (still ? 0 : 1);
  x.fillStyle = 'rgb(170,120,70)';
  x.fillRect(W * 0.04, surf - H * 0.05 + bob, W * 0.12, H * 0.06);
  // a fish drifting across the deep
  const fx = lerp(W * 1.05, W * 0.62, smooth(tt / 3));
  x.fillStyle = 'rgb(250,160,70)';
  x.beginPath();
  x.ellipse(fx, H * 0.62, H * 0.08, H * 0.045, 0, 0, Math.PI * 2);
  x.fill();
  x.beginPath();
  x.moveTo(fx + H * 0.06, H * 0.62);
  x.lineTo(fx + H * 0.13, H * 0.57);
  x.lineTo(fx + H * 0.13, H * 0.67);
  x.fill();
  // the pebble sinks from the raft to the chest
  const sink = smooth((tt - 0.6) / 2.2);
  const px = lerp(W * 0.12, W * 0.42, sink);
  const py = lerp(surf - H * 0.02, bed - H * 0.2, sink);
  disc(x, px, py, H * 0.035, 'rgb(240,240,250)');
  // chest on the seabed: lid pops when the pebble lands
  const lid = smooth((tt - 2.9) / 0.3);
  x.fillStyle = 'rgb(150,95,50)';
  x.fillRect(W * 0.36, bed - H * 0.14, W * 0.12, H * 0.14);
  x.save();
  x.translate(W * 0.36, bed - H * 0.14);
  x.rotate(-lid * 0.9);
  x.fillStyle = 'rgb(180,120,60)';
  x.fillRect(0, -H * 0.06, W * 0.12, H * 0.06);
  x.restore();
  if (lid > 0.2) disc(x, W * 0.42, bed - H * 0.15, H * 0.05 * lid, 'rgba(250,210,90,0.85)');
  // bubbles: separate dots rising from the open chest
  for (let i = 0; i < 60; i++) {
    const st = 3.0 + rnd(i, 1) * 3.4;
    const u = (tt - st) / 1.1;
    if (u < 0 || u > 1) continue;
    const bx = W * 0.42 + (rnd(i, 2) - 0.5) * W * 0.2 + Math.sin(u * 6 + i) * W * 0.01;
    disc(x, bx, lerp(bed - H * 0.16, surf + H * 0.03, u), dot(S), 'rgba(200,230,255,' + (1 - u * 0.6).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
