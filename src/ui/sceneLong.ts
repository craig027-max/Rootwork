/* Long (length) — a ~7s story scene: a little dog's head peeks in from the left in the dark; it
   trots forward and its body keeps coming and coming, stretching out across the whole strip until the
   wagging tail finally appears, kicking up separate specks of dust along the way; then three
   pictograms (Elongate, Longitude, Prolong) snap together. No words unless opts.reveal; reduced
   motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    x.strokeStyle = 'rgb(250,200,80)';
    x.lineWidth = Math.max(2, R * 0.14);
    x.beginPath();
    x.moveTo(-R * 0.6, 0);
    x.lineTo(R * 0.6, 0);
    x.moveTo(-R * 0.4, -R * 0.2);
    x.lineTo(-R * 0.6, 0);
    x.lineTo(-R * 0.4, R * 0.2);
    x.moveTo(R * 0.4, -R * 0.2);
    x.lineTo(R * 0.6, 0);
    x.lineTo(R * 0.4, R * 0.2);
    x.stroke();
  } else if (kind === 1) {
    disc(x, 0, 0, R * 0.58, 'rgb(80,150,230)');
    x.strokeStyle = 'rgb(220,240,255)';
    x.lineWidth = Math.max(1.2, R * 0.07);
    for (const k of [0.2, 0.42]) {
      x.beginPath();
      x.ellipse(0, 0, R * k, R * 0.58, 0, 0, Math.PI * 2);
      x.stroke();
    }
    x.beginPath();
    x.moveTo(0, -R * 0.58);
    x.lineTo(0, R * 0.58);
    x.stroke();
  } else {
    disc(x, -R * 0.2, 0, R * 0.38, 'rgb(240,240,250)');
    x.strokeStyle = 'rgb(40,40,60)';
    x.lineWidth = Math.max(1.2, R * 0.08);
    x.beginPath();
    x.moveTo(-R * 0.2, 0);
    x.lineTo(-R * 0.2, -R * 0.26);
    x.moveTo(-R * 0.2, 0);
    x.lineTo(-R * 0.02, R * 0.08);
    x.stroke();
    x.strokeStyle = 'rgb(250,200,80)';
    x.lineWidth = Math.max(1.6, R * 0.12);
    x.beginPath();
    x.moveTo(R * 0.15, R * 0.45);
    x.lineTo(R * 0.6, R * 0.45);
    x.lineTo(R * 0.48, R * 0.33);
    x.stroke();
  }
}

const LABELS = ['Elongate', 'Longitude', 'Prolong'];

export const long: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,10,24)';
  x.fillRect(0, 0, W, H);

  const ground = H * 0.92;
  x.fillStyle = 'rgb(50,60,50)';
  x.fillRect(0, ground, W, H - ground);
  const s = H * 0.3;
  // the head walks right; the tail end stays put until the very end
  const go = smooth((tt - 0.6) / 2.8);
  const headX = lerp(W * 0.05, W * 0.88, go);
  const tailX = lerp(-W * 0.2, W * 0.08, smooth((tt - 3.0) / 0.6));
  const bodyY = ground - s * 0.55;
  const ph = go < 1 ? tt * 12 : 0;
  // body
  x.fillStyle = 'rgb(160,90,50)';
  x.beginPath();
  x.moveTo(tailX, bodyY - s * 0.2);
  x.lineTo(headX, bodyY - s * 0.2);
  x.arc(headX, bodyY, s * 0.2, -Math.PI / 2, Math.PI / 2);
  x.lineTo(tailX, bodyY + s * 0.2);
  x.arc(tailX, bodyY, s * 0.2, Math.PI / 2, Math.PI * 1.5);
  x.fill();
  // many little legs along the way, two at each end
  x.strokeStyle = 'rgb(120,65,35)';
  x.lineWidth = Math.max(2, s * 0.1);
  x.lineCap = 'round';
  for (const lx of [headX - s * 0.15, tailX + s * 0.15]) {
    const a = Math.sin(ph + lx) * s * 0.12;
    x.beginPath();
    x.moveTo(lx, bodyY + s * 0.15);
    x.lineTo(lx + a, ground);
    x.stroke();
  }
  // tail wags once it arrives
  const tw = Math.sin(tt * 14) * s * 0.15 * smooth((tt - 3.4) / 0.3);
  x.beginPath();
  x.moveTo(tailX - s * 0.15, bodyY - s * 0.1);
  x.lineTo(tailX - s * 0.45, bodyY - s * 0.35 + tw);
  x.stroke();
  // head
  const hx = headX + s * 0.2;
  disc(x, hx, bodyY - s * 0.3, s * 0.26, 'rgb(160,90,50)');
  x.fillStyle = 'rgb(160,90,50)';
  x.beginPath();
  x.ellipse(hx + s * 0.28, bodyY - s * 0.24, s * 0.2, s * 0.12, 0, 0, Math.PI * 2);
  x.fill();
  disc(x, hx + s * 0.46, bodyY - s * 0.26, s * 0.06, 'rgb(20,20,20)');
  disc(x, hx + s * 0.08, bodyY - s * 0.38, s * 0.04, 'rgb(20,20,20)');
  x.fillStyle = 'rgb(110,55,30)';
  x.beginPath();
  x.ellipse(hx - s * 0.12, bodyY - s * 0.2, s * 0.09, s * 0.22, 0.3, 0, Math.PI * 2);
  x.fill();
  // dust kicked up behind the front paws: separate specks
  for (let i = 0; i < 30; i++) {
    const st = 0.8 + rnd(i, 1) * 2.6;
    const u = (tt - st) / 0.8;
    if (u < 0 || u > 1) continue;
    const ox = lerp(W * 0.05, W * 0.88, smooth((st - 0.6) / 2.8)) - s * 0.2;
    disc(x, ox - u * W * (0.02 + rnd(i, 2) * 0.05), ground - Math.sin(u * Math.PI) * H * (0.05 + rnd(i, 3) * 0.12), dot(S), 'rgba(220,200,170,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
