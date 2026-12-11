/* Serv (serve) — a ~7s story scene: a covered dish glints on a tray; a waiter carries it over to a seated kid, lifts the dome, and a steaming pie appears with separate steam specks; then three pictograms (Servant, Service, Deserve) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(200,120,240)';
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(-R * 0.55, -R * 0.35);
    x.lineTo(-R * 0.55, R * 0.35);
    x.closePath();
    x.moveTo(0, 0);
    x.lineTo(R * 0.55, -R * 0.35);
    x.lineTo(R * 0.55, R * 0.35);
    x.closePath();
    x.fill();
    disc(x, 0, 0, R * 0.14, 'rgb(170,90,210)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(250,200,80)';
    x.beginPath();
    x.arc(0, R * 0.25, R * 0.45, Math.PI, 0);
    x.fill();
    x.fillRect(-R * 0.6, R * 0.25, R * 1.2, R * 0.12);
    disc(x, 0, -R * 0.28, R * 0.09, 'rgb(250,200,80)');
  } else {
    x.fillStyle = 'rgb(250,200,80)';
    x.beginPath();
    x.moveTo(-R * 0.4, -R * 0.5);
    x.lineTo(R * 0.4, -R * 0.5);
    x.quadraticCurveTo(R * 0.4, R * 0.05, 0, R * 0.1);
    x.quadraticCurveTo(-R * 0.4, R * 0.05, -R * 0.4, -R * 0.5);
    x.fill();
    x.fillRect(-R * 0.08, R * 0.1, R * 0.16, R * 0.25);
    x.fillRect(-R * 0.3, R * 0.35, R * 0.6, R * 0.14);
  }
}

const LABELS = ['Servant', 'Service', 'Deserve'];

export const serv: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(18,12,20)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  // table and seated kid on the right
  const tx = W * 0.72;
  x.fillStyle = 'rgb(140,95,60)';
  x.fillRect(tx - W * 0.1, floor - H * 0.32, W * 0.2, H * 0.04);
  x.fillRect(tx - W * 0.08, floor - H * 0.28, W * 0.015, H * 0.28);
  x.fillRect(tx + W * 0.065, floor - H * 0.28, W * 0.015, H * 0.28);
  const kx = W * 0.88;
  const happy = smooth((tt - 3.0) / 0.4);
  disc(x, kx, floor - H * 0.5, H * 0.08, 'rgb(250,200,150)');
  x.strokeStyle = 'rgb(80,50,40)';
  x.lineWidth = 1.4;
  x.beginPath();
  x.arc(kx, floor - H * 0.49, H * 0.035, 0.3 - happy * 0.2, Math.PI - 0.3 + happy * 0.2);
  x.stroke();
  x.fillStyle = 'rgb(120,200,140)';
  x.fillRect(kx - H * 0.07, floor - H * 0.42, H * 0.14, H * 0.2);
  x.fillStyle = 'rgb(60,60,90)';
  x.fillRect(kx - H * 0.07, floor - H * 0.24, H * 0.14, H * 0.24);
  // the waiter walks in from the left with the tray
  const walk = smooth((tt - 0.6) / 1.6);
  const wx = lerp(W * 0.08, W * 0.3, walk);
  const bob = walk > 0 && walk < 1 && !still ? Math.abs(Math.sin(tt * 10)) * H * 0.02 : 0;
  disc(x, wx, floor - H * 0.6 - bob, H * 0.08, 'rgb(220,170,130)');
  x.fillStyle = 'rgb(30,30,40)';
  x.fillRect(wx - H * 0.08, floor - H * 0.5 - bob, H * 0.16, H * 0.28);
  x.fillStyle = 'rgb(250,250,250)';
  x.fillRect(wx - H * 0.03, floor - H * 0.5 - bob, H * 0.06, H * 0.12);
  x.fillStyle = 'rgb(40,40,60)';
  x.fillRect(wx - H * 0.07, floor - H * 0.22, H * 0.05, H * 0.22);
  x.fillRect(wx + H * 0.02, floor - H * 0.22, H * 0.05, H * 0.22);
  // the dish: carried on the tray, then set on the table
  const set = smooth((tt - 2.2) / 0.5);
  const dx = lerp(wx + H * 0.22, tx, set);
  const dy = lerp(floor - H * 0.42 - bob, floor - H * 0.32, set);
  x.fillStyle = 'rgb(210,215,225)';
  x.fillRect(dx - W * 0.06, dy - H * 0.02, W * 0.12, H * 0.02);
  disc(x, dx, dy - H * 0.05, H * 0.05, 'rgb(230,170,90)');
  const lift = smooth((tt - 2.8) / 0.5);
  x.fillStyle = 'rgb(200,205,220)';
  x.beginPath();
  x.arc(dx - lift * W * 0.08, dy - H * 0.02 - lift * H * 0.18, H * 0.11, Math.PI, 0);
  x.fill();
  disc(x, dx - lift * W * 0.08, dy - H * 0.14 - lift * H * 0.18, H * 0.02, 'rgb(230,235,245)');
  // steam rising off the pie: separate dots
  for (let i = 0; i < 38; i++) {
    const st = 2.9 + rnd(i, 1) * 1.4;
    const u = (tt - st) / 1.2;
    if (u < 0 || u > 1) continue;
    const sx = tx + (rnd(i, 2) - 0.5) * W * 0.08 + Math.sin(u * 5 + i) * W * 0.015;
    const sy = floor - H * 0.4 - u * H * 0.22;
    disc(x, sx, sy, dot(S), 'rgba(240,240,250,' + (0.9 * (1 - u)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
