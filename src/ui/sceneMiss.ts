/* Miss (send) — a ~7s story scene: a kid at a window ties a rolled note to a pigeon's leg; the pigeon flaps off low across the town, dropping a few feathers as separate dots, and lands on a far windowsill where a friend waves; then three pictograms (Transmit, Mission, Dismiss) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function kid(x: CanvasRenderingContext2D, px: number, foot: number, s: number, col: string, smile: number): void {
  disc(x, px, foot - s * 0.85, s * 0.17, 'rgb(250,200,150)');
  x.fillStyle = col;
  x.fillRect(px - s * 0.15, foot - s * 0.66, s * 0.3, s * 0.42);
  x.fillStyle = 'rgb(60,60,90)';
  x.fillRect(px - s * 0.13, foot - s * 0.26, s * 0.1, s * 0.26);
  x.fillRect(px + s * 0.03, foot - s * 0.26, s * 0.1, s * 0.26);
  x.strokeStyle = 'rgb(80,50,40)';
  x.lineWidth = 1.4;
  x.beginPath();
  x.arc(px, foot - s * 0.84, s * 0.08, 0.3 - smile * 0.2, Math.PI - 0.3 + smile * 0.2);
  x.stroke();
}

function bird(x: CanvasRenderingContext2D, px: number, py: number, s: number, flap: number): void {
  x.fillStyle = 'rgb(180,185,200)';
  x.beginPath();
  x.ellipse(px, py, s * 0.5, s * 0.28, 0, 0, Math.PI * 2);
  x.fill();
  disc(x, px + s * 0.42, py - s * 0.18, s * 0.2, 'rgb(150,155,175)');
  x.fillStyle = 'rgb(250,170,60)';
  x.fillRect(px + s * 0.58, py - s * 0.2, s * 0.14, s * 0.07);
  x.fillStyle = 'rgb(200,205,220)';
  x.beginPath();
  x.moveTo(px - s * 0.1, py - s * 0.05);
  x.lineTo(px + s * 0.2, py - s * 0.05);
  x.lineTo(px, py - s * (0.1 + 0.5 * flap));
  x.closePath();
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(210,215,230)';
    x.beginPath();
    x.ellipse(-R * 0.05, -R * 0.05, R * 0.4, R * 0.22, -0.6, 0, Math.PI);
    x.fill();
    x.fillStyle = 'rgb(170,180,200)';
    x.fillRect(-R * 0.06, R * 0.05, R * 0.12, R * 0.4);
    x.strokeStyle = 'rgb(120,200,240)';
    x.lineWidth = Math.max(1.5, R * 0.07);
    x.beginPath();
    x.arc(R * 0.1, -R * 0.2, R * 0.22, -1.2, 0.2);
    x.stroke();
    x.beginPath();
    x.arc(R * 0.1, -R * 0.2, R * 0.38, -1.2, 0.2);
    x.stroke();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(235,235,245)';
    x.beginPath();
    x.moveTo(0, -R * 0.5);
    x.quadraticCurveTo(R * 0.22, -R * 0.2, R * 0.16, R * 0.25);
    x.lineTo(-R * 0.16, R * 0.25);
    x.quadraticCurveTo(-R * 0.22, -R * 0.2, 0, -R * 0.5);
    x.fill();
    disc(x, 0, -R * 0.12, R * 0.08, 'rgb(120,190,250)');
    x.fillStyle = 'rgb(240,100,90)';
    x.fillRect(-R * 0.3, R * 0.1, R * 0.14, R * 0.2);
    x.fillRect(R * 0.16, R * 0.1, R * 0.14, R * 0.2);
    disc(x, 0, R * 0.38, R * 0.1, 'rgb(250,190,70)');
  } else {
    x.fillStyle = 'rgb(150,110,80)';
    x.fillRect(-R * 0.4, -R * 0.42, R * 0.4, R * 0.84);
    disc(x, -R * 0.08, 0, R * 0.04, 'rgb(250,210,90)');
    x.fillStyle = 'rgb(120,200,140)';
    x.fillRect(R * 0.06, -R * 0.05, R * 0.24, R * 0.1);
    x.beginPath();
    x.moveTo(R * 0.3, -R * 0.15);
    x.lineTo(R * 0.48, 0);
    x.lineTo(R * 0.3, R * 0.15);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Transmit', 'Mission', 'Dismiss'];

export const miss: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,20,32)';
  x.fillRect(0, 0, W, H);

  // two buildings: the sender's on the left, the friend's on the right
  x.fillStyle = 'rgb(70,70,95)';
  x.fillRect(0, H * 0.5, W * 0.22, H * 0.5);
  x.fillRect(W * 0.8, H * 0.5, W * 0.2, H * 0.5);
  x.fillStyle = 'rgb(250,220,140)';
  x.fillRect(W * 0.06, H * 0.6, W * 0.12, H * 0.22);
  x.fillRect(W * 0.84, H * 0.6, W * 0.12, H * 0.22);
  kid(x, W * 0.12, H * 0.84, H * 0.3, 'rgb(240,140,90)', 0.5);
  const wave = smooth((tt - 3.0) / 0.3);
  kid(x, W * 0.9, H * 0.84, H * 0.3, 'rgb(150,120,220)', wave);
  // the pigeon: perched, then flying low across, then landing on the far sill
  const fly = smooth((tt - 1.0) / 2.0);
  const px = lerp(W * 0.2, W * 0.8, fly);
  const py = lerp(H * 0.58, H * 0.58, fly) - Math.sin(fly * Math.PI) * H * 0.12;
  const flap = still || fly <= 0 || fly >= 1 ? 0.2 : 0.5 + 0.5 * Math.sin(tt * 18);
  bird(x, px, py, H * 0.14, flap);
  x.fillStyle = 'rgb(245,240,220)';
  x.fillRect(px - H * 0.02, py + H * 0.03, H * 0.04, H * 0.05);
  // feathers: separate dots drifting down along the flight path
  for (let i = 0; i < 50; i++) {
    const st = 1.1 + rnd(i, 1) * 1.9;
    const u = (tt - st) / 1.4;
    if (u < 0 || u > 1) continue;
    const g = smooth((st - 1.0) / 2.0);
    const fx = lerp(W * 0.2, W * 0.8, g) + Math.sin(u * 6 + i) * W * 0.02;
    const fy = H * 0.6 - Math.sin(g * Math.PI) * H * 0.12 + u * H * 0.32 + (rnd(i, 2) - 0.5) * H * 0.06;
    disc(x, fx, fy, dot(S), 'rgba(225,230,240,' + (1 - u * 0.6).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
