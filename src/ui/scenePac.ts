/* Pac (peace) — a ~7s story scene: dark waves heave and throw separate drops of spray, then the
   sea flattens, the sky warms, and a white bird glides in with a green sprig; then three
   pictograms (pacify, pacific, pacifist) snap together. No words unless opts.reveal; reduced
   motion is one calm frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function dove(x: CanvasRenderingContext2D, px: number, py: number, s: number, flap: number): void {
  x.fillStyle = 'rgb(245,245,250)';
  x.beginPath();
  x.ellipse(px, py, s * 0.4, s * 0.16, 0, 0, TAU);
  x.fill();
  disc(x, px + s * 0.38, py - s * 0.08, s * 0.13, 'rgb(245,245,250)');
  x.beginPath();
  x.moveTo(px - s * 0.1, py);
  x.lineTo(px + s * 0.05, py - s * (0.2 + 0.3 * flap));
  x.lineTo(px + s * 0.2, py);
  x.fill();
  x.beginPath();
  x.moveTo(px - s * 0.38, py);
  x.lineTo(px - s * 0.62, py - s * 0.12);
  x.lineTo(px - s * 0.6, py + s * 0.1);
  x.fill();
  x.fillStyle = 'rgb(250,170,60)';
  x.beginPath();
  x.moveTo(px + s * 0.5, py - s * 0.1);
  x.lineTo(px + s * 0.62, py - s * 0.05);
  x.lineTo(px + s * 0.5, py);
  x.fill();
}

function sprig(x: CanvasRenderingContext2D, px: number, py: number, s: number): void {
  x.strokeStyle = 'rgb(110,170,80)';
  x.lineWidth = Math.max(1.5, s * 0.05);
  x.beginPath();
  x.moveTo(px, py);
  x.lineTo(px + s * 0.5, py + s * 0.2);
  x.stroke();
  x.fillStyle = 'rgb(130,200,100)';
  for (let k = 0; k < 3; k++) {
    for (const sy of [-1, 1]) {
      x.beginPath();
      x.ellipse(px + s * (0.12 + k * 0.14), py + s * (0.05 + k * 0.06) + sy * s * 0.07, s * 0.08, s * 0.035, 0.4, 0, TAU);
      x.fill();
    }
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) dove(x, -R * 0.05, 0, R * 1.2, 0.6);
  else if (kind === 1) {
    x.strokeStyle = 'rgb(90,180,240)';
    x.lineWidth = R * 0.1;
    for (let k = 0; k < 2; k++) {
      x.beginPath();
      for (let i = 0; i <= 12; i++) {
        const px = -R * 0.6 + (i / 12) * R * 1.2;
        const py = -R * 0.05 + k * R * 0.3 + Math.sin(i * 0.9) * R * 0.05;
        if (i === 0) x.moveTo(px, py);
        else x.lineTo(px, py);
      }
      x.stroke();
    }
    disc(x, 0, -R * 0.4, R * 0.15, 'rgb(255,200,80)');
  } else sprig(x, -R * 0.4, -R * 0.2, R * 1.4);
}

const LABELS = ['Pacify', 'Pacific', 'Pacifist'];

export const pac: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,14,24)';
  x.fillRect(0, 0, W, H);
  const calm = smooth((tt - 2.0) / 1.0);
  const sea = H * 0.62;
  if (calm > 0.01) {
    x.fillStyle = 'rgba(250,180,120,' + (0.18 * calm).toFixed(3) + ')';
    x.fillRect(0, 0, W, sea);
    glow(x, W * 0.8, H * 0.5, H * 0.4, '255,200,120', 0.5 * calm);
    disc(x, W * 0.8, H * 0.55, H * 0.12 * calm, 'rgb(255,200,110)');
  }
  const amp = lerp(H * 0.12, H * 0.015, calm);
  x.fillStyle = 'rgb(30,80,140)';
  x.beginPath();
  x.moveTo(0, H);
  for (let i = 0; i <= 24; i++) {
    const px = (i / 24) * W;
    x.lineTo(px, sea + Math.sin(i * 0.9 + tt * 4) * amp);
  }
  x.lineTo(W, H);
  x.fill();
  // spray: separate drops thrown from the crests, only while it is rough
  for (let i = 0; i < 18; i++) {
    const st = 0.2 + rnd(i, 1) * 1.8;
    const u = (tt - st) / 0.7;
    if (u < 0 || u > 1) continue;
    const px = rnd(i, 2) * W + (rnd(i, 4) - 0.5) * u * 30;
    const py = sea - amp - Math.sin(u * Math.PI) * H * (0.15 + rnd(i, 3) * 0.15);
    disc(x, px, py, dot(S), 'rgba(200,230,255,' + (1 - u * 0.6).toFixed(3) + ')');
  }
  const dk = smooth((tt - 2.6) / 1.2);
  if (dk > 0.01) {
    const dx = lerp(-W * 0.1, W * 0.45, dk);
    const dy = H * 0.42 + Math.sin(tt * 3) * 3;
    dove(x, dx, dy, H * 0.38, Math.abs(Math.sin(tt * 8)));
    sprig(x, dx + H * 0.2, dy + H * 0.0, H * 0.22);
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
