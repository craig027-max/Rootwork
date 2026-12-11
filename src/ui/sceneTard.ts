/* Tard (slow) — a ~7s story scene: a dewy leaf in the dark; a snail pokes out its eyes and inches
   along the stem bit by bit, leaving a shiny trail of separate droplets, while a dandelion seed
   drifts past even faster; then three pictograms (Tardy, Tardigrade, Tardiness) snap together. No
   words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    // an alarm clock ringing late
    disc(x, 0, R * 0.08, R * 0.45, 'rgb(240,100,90)');
    disc(x, 0, R * 0.08, R * 0.34, 'rgb(250,245,240)');
    disc(x, -R * 0.32, -R * 0.35, R * 0.13, 'rgb(240,100,90)');
    disc(x, R * 0.32, -R * 0.35, R * 0.13, 'rgb(240,100,90)');
    x.strokeStyle = 'rgb(40,40,60)';
    x.lineWidth = Math.max(1.2, R * 0.07);
    x.beginPath();
    x.moveTo(0, R * 0.08);
    x.lineTo(0, -R * 0.15);
    x.moveTo(0, R * 0.08);
    x.lineTo(R * 0.2, R * 0.18);
    x.stroke();
  } else if (kind === 1) {
    // a chubby water bear
    x.fillStyle = 'rgb(200,180,230)';
    x.beginPath();
    x.ellipse(0, 0, R * 0.55, R * 0.3, 0, 0, Math.PI * 2);
    x.fill();
    for (let k = 0; k < 4; k++) disc(x, -R * 0.38 + k * R * 0.25, R * 0.3, R * 0.09, 'rgb(200,180,230)');
    disc(x, R * 0.4, -R * 0.05, R * 0.05, 'rgb(40,30,60)');
  } else {
    // a school bell
    x.fillStyle = 'rgb(250,200,70)';
    x.beginPath();
    x.moveTo(-R * 0.45, R * 0.3);
    x.quadraticCurveTo(-R * 0.4, -R * 0.5, 0, -R * 0.5);
    x.quadraticCurveTo(R * 0.4, -R * 0.5, R * 0.45, R * 0.3);
    x.closePath();
    x.fill();
    disc(x, 0, R * 0.4, R * 0.12, 'rgb(200,150,50)');
  }
}

const LABELS = ['Tardy', 'Tardigrade', 'Tardiness'];

export const tard: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(8,14,18)';
  x.fillRect(0, 0, W, H);

  const stemY = H * 0.86;
  // a long leaf to crawl along
  x.fillStyle = 'rgb(60,140,70)';
  x.beginPath();
  x.moveTo(W * 0.02, stemY);
  x.quadraticCurveTo(W * 0.5, stemY - H * 0.12, W * 0.98, stemY);
  x.quadraticCurveTo(W * 0.5, stemY + H * 0.1, W * 0.02, stemY);
  x.fill();
  const leafY = (px: number): number => stemY - Math.sin((px / W) * Math.PI) * H * 0.05;
  // the snail inches along in little surges
  const crawl = Math.max(0, tt - 1.0);
  const prog = Math.min(1, (crawl - Math.sin(crawl * 4) / 4) / 3.4);
  const sx = lerp(W * 0.12, W * 0.42, prog);
  const sy = leafY(sx);
  const eyes = smooth((tt - 0.4) / 0.5);
  const s = H * 0.28;
  // the shiny trail of separate droplets
  for (let i = 0; i < 30; i++) {
    const tx = W * 0.12 + i * W * 0.0105;
    if (tx > sx - s * 0.4) break;
    disc(x, tx, leafY(tx) - 1 + (rnd(i, 2) - 0.5) * 3, dot(S), 'rgba(210,240,255,' + (0.4 + 0.5 * rnd(i, 3)).toFixed(3) + ')');
  }
  x.fillStyle = 'rgb(220,190,140)';
  x.beginPath();
  x.ellipse(sx, sy - s * 0.1, s * 0.55, s * 0.12, 0, 0, Math.PI * 2);
  x.fill();
  x.strokeStyle = 'rgb(220,190,140)';
  x.lineWidth = Math.max(1.5, s * 0.05);
  x.beginPath();
  x.moveTo(sx + s * 0.45, sy - s * 0.15);
  x.lineTo(sx + s * 0.55, sy - s * (0.15 + 0.35 * eyes));
  x.moveTo(sx + s * 0.38, sy - s * 0.15);
  x.lineTo(sx + s * 0.42, sy - s * (0.15 + 0.3 * eyes));
  x.stroke();
  disc(x, sx + s * 0.55, sy - s * (0.15 + 0.35 * eyes), s * 0.05, 'rgb(40,30,30)');
  disc(x, sx + s * 0.42, sy - s * (0.15 + 0.3 * eyes), s * 0.05, 'rgb(40,30,30)');
  // the shell with its spiral
  disc(x, sx - s * 0.08, sy - s * 0.42, s * 0.32, 'rgb(190,120,70)');
  x.strokeStyle = 'rgb(140,80,40)';
  x.lineWidth = Math.max(1.5, s * 0.05);
  x.beginPath();
  x.arc(sx - s * 0.08, sy - s * 0.42, s * 0.18, 0, Math.PI * 1.6);
  x.stroke();
  // a dandelion seed drifts past, far faster
  const dseed = (tt - 1.6) / 2.4;
  if (dseed > 0 && dseed < 1) {
    const dx = lerp(-W * 0.02, W * 1.02, dseed);
    const dy = H * 0.45 + Math.sin(dseed * 9) * H * 0.06;
    x.strokeStyle = 'rgba(240,240,250,0.9)';
    x.lineWidth = 1.2;
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + (k - 2.5) * 0.35;
      x.beginPath();
      x.moveTo(dx, dy);
      x.lineTo(dx + Math.cos(a) * H * 0.06, dy + Math.sin(a) * H * 0.06);
      x.stroke();
    }
    x.beginPath();
    x.moveTo(dx, dy);
    x.lineTo(dx, dy + H * 0.06);
    x.stroke();
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
