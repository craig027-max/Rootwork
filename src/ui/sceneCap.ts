/* Cap (take / seize) — a ~7s story scene: a butterfly flutters in loops over a meadow, scattering pollen as separate dots; a kid creeps up with a net, swoops, and catches it in one go, then peeks in with a grin; then three pictograms (Capture, Concept, Receive) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function butterfly(x: CanvasRenderingContext2D, px: number, py: number, s: number, flap: number): void {
  const w = 0.4 + 0.6 * flap;
  x.fillStyle = 'rgb(250,150,60)';
  x.beginPath();
  x.ellipse(px - s * 0.25 * w, py - s * 0.1, s * 0.3 * w, s * 0.25, -0.3, 0, Math.PI * 2);
  x.ellipse(px + s * 0.25 * w, py - s * 0.1, s * 0.3 * w, s * 0.25, 0.3, 0, Math.PI * 2);
  x.fill();
  x.fillStyle = 'rgb(240,110,140)';
  x.beginPath();
  x.ellipse(px - s * 0.18 * w, py + s * 0.15, s * 0.18 * w, s * 0.15, 0.3, 0, Math.PI * 2);
  x.ellipse(px + s * 0.18 * w, py + s * 0.15, s * 0.18 * w, s * 0.15, -0.3, 0, Math.PI * 2);
  x.fill();
  x.fillStyle = 'rgb(50,40,40)';
  x.fillRect(px - s * 0.03, py - s * 0.25, s * 0.06, s * 0.5);
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(160,120,80)';
    x.lineWidth = Math.max(2, R * 0.08);
    x.beginPath();
    x.moveTo(-R * 0.45, R * 0.45);
    x.lineTo(-R * 0.05, R * 0.02);
    x.stroke();
    x.strokeStyle = 'rgb(230,230,240)';
    x.beginPath();
    x.arc(R * 0.15, -R * 0.15, R * 0.26, 0, Math.PI * 2);
    x.stroke();
    x.fillStyle = 'rgba(230,230,240,0.35)';
    x.beginPath();
    x.moveTo(-R * 0.08, -R * 0.05);
    x.quadraticCurveTo(R * 0.15, R * 0.5, R * 0.38, -R * 0.1);
    x.fill();
  } else if (kind === 1) {
    disc(x, 0, -R * 0.1, R * 0.3, 'rgb(250,225,110)');
    x.fillStyle = 'rgb(170,180,200)';
    x.fillRect(-R * 0.13, R * 0.18, R * 0.26, R * 0.22);
    x.strokeStyle = 'rgb(250,225,110)';
    x.lineWidth = Math.max(1.4, R * 0.06);
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + (k - 2) * 0.55;
      x.beginPath();
      x.moveTo(Math.cos(a) * R * 0.36, -R * 0.1 + Math.sin(a) * R * 0.36);
      x.lineTo(Math.cos(a) * R * 0.48, -R * 0.1 + Math.sin(a) * R * 0.48);
      x.stroke();
    }
  } else {
    x.fillStyle = 'rgb(240,100,110)';
    x.fillRect(-R * 0.22, -R * 0.38, R * 0.44, R * 0.36);
    x.fillStyle = 'rgb(250,220,110)';
    x.fillRect(-R * 0.04, -R * 0.38, R * 0.08, R * 0.36);
    x.fillStyle = 'rgb(250,200,150)';
    x.beginPath();
    x.ellipse(0, R * 0.12, R * 0.48, R * 0.14, 0, 0, Math.PI);
    x.fill();
  }
}

const LABELS = ['Capture', 'Concept', 'Receive'];

export const cap: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,22,30)';
  x.fillRect(0, 0, W, H);

  const ground = H * 0.92;
  x.fillStyle = 'rgb(70,130,70)';
  x.fillRect(0, ground, W, H - ground);
  for (let k = 0; k < 8; k++) disc(x, W * (0.08 + k * 0.12), ground, H * 0.02, k % 2 === 0 ? 'rgb(250,220,110)' : 'rgb(250,150,190)');
  // the butterfly loops, then is caught at the swoop
  const caught = smooth((tt - 2.8) / 0.2);
  const bt = Math.min(tt, 2.8);
  const bx = W * (0.6 + 0.18 * Math.sin(bt * 1.6));
  const by = H * (0.6 + 0.1 * Math.sin(bt * 3.1));
  const flap = still ? 0.6 : 0.5 + 0.5 * Math.sin(tt * 16);
  // the kid creeps in and swoops the net
  const creep = smooth((tt - 0.6) / 1.8);
  const kx = lerp(W * 0.06, W * 0.36, creep);
  const swing = smooth((tt - 2.5) / 0.35);
  kid(x, kx, ground, H * 0.46, 'rgb(240,140,90)', smooth((tt - 3.2) / 0.4));
  const ang = lerp(-1.2, 0.35, swing);
  const nl = W * 0.2;
  const hx = kx + H * 0.08;
  const hy = ground - H * 0.28;
  const nx = hx + Math.cos(ang) * nl;
  const ny = hy + Math.sin(ang) * nl * 0.5 - H * 0.04;
  x.strokeStyle = 'rgb(160,120,80)';
  x.lineWidth = Math.max(2, H * 0.025);
  x.beginPath();
  x.moveTo(hx, hy);
  x.lineTo(nx, ny);
  x.stroke();
  x.strokeStyle = 'rgb(235,235,245)';
  x.beginPath();
  x.arc(nx + W * 0.03, ny, H * 0.08, 0, Math.PI * 2);
  x.stroke();
  x.fillStyle = 'rgba(235,235,245,0.3)';
  x.beginPath();
  x.arc(nx + W * 0.03, ny, H * 0.08, 0, Math.PI * 2);
  x.fill();
  if (caught > 0) {
    butterfly(x, nx + W * 0.03, ny, H * 0.1, flap * 0.4);
  } else {
    butterfly(x, bx, by, H * 0.14, flap);
  }
  // pollen: separate dots shaken off the butterfly as it flutters
  for (let i = 0; i < 50; i++) {
    const st = 0.2 + rnd(i, 1) * 2.6;
    const u = (tt - st) / 1.0;
    if (u < 0 || u > 1) continue;
    const px = W * (0.6 + 0.18 * Math.sin(st * 1.6)) + (rnd(i, 2) - 0.5) * W * 0.06;
    const py = H * (0.6 + 0.1 * Math.sin(st * 3.1)) + u * H * 0.2;
    disc(x, px, py, dot(S), 'rgba(250,220,110,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
