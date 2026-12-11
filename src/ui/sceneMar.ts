/* Mar (sea) — a ~7s story scene: a bottle bobs far out on rolling waves; a big wave carries it in, spray flies as separate dots, and it lands at the feet of a kid on the beach, who picks it up and grins; then three pictograms (Marine, Submarine, Mariner) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(90,140,200)';
    x.beginPath();
    x.moveTo(0, R * 0.45);
    x.lineTo(-R * 0.08, -R * 0.05);
    x.quadraticCurveTo(-R * 0.45, -R * 0.1, -R * 0.5, -R * 0.42);
    x.quadraticCurveTo(-R * 0.15, -R * 0.3, 0, -R * 0.12);
    x.quadraticCurveTo(R * 0.15, -R * 0.3, R * 0.5, -R * 0.42);
    x.quadraticCurveTo(R * 0.45, -R * 0.1, R * 0.08, -R * 0.05);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(250,200,70)';
    x.beginPath();
    x.ellipse(0, R * 0.08, R * 0.5, R * 0.22, 0, 0, Math.PI * 2);
    x.fill();
    x.fillRect(-R * 0.1, -R * 0.3, R * 0.22, R * 0.2);
    x.fillRect(R * 0.04, -R * 0.45, R * 0.05, R * 0.16);
    disc(x, -R * 0.2, R * 0.08, R * 0.07, 'rgb(130,200,250)');
    disc(x, R * 0.1, R * 0.08, R * 0.07, 'rgb(130,200,250)');
  } else {
    x.strokeStyle = 'rgb(200,160,100)';
    x.lineWidth = Math.max(2, R * 0.1);
    x.beginPath();
    x.arc(0, 0, R * 0.3, 0, Math.PI * 2);
    x.stroke();
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      x.beginPath();
      x.moveTo(Math.cos(a) * R * 0.1, Math.sin(a) * R * 0.1);
      x.lineTo(Math.cos(a) * R * 0.48, Math.sin(a) * R * 0.48);
      x.stroke();
    }
    disc(x, 0, 0, R * 0.1, 'rgb(200,160,100)');
  }
}

const LABELS = ['Marine', 'Submarine', 'Mariner'];

export const mar: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,20,34)';
  x.fillRect(0, 0, W, H);

  const sea = H * 0.6;
  const wob = still ? 0 : tt;
  // the sea with a wavy top edge
  x.fillStyle = 'rgb(30,80,140)';
  x.beginPath();
  x.moveTo(W * 0.3, H);
  for (let s = 0; s <= 20; s++) {
    const sx = W * 0.3 + (s / 20) * W * 0.7;
    x.lineTo(sx, sea + Math.sin(s * 0.9 + wob * 2.4) * H * 0.025);
  }
  x.lineTo(W, H);
  x.closePath();
  x.fill();
  // sand on the left
  x.fillStyle = 'rgb(220,190,130)';
  x.beginPath();
  x.moveTo(0, H * 0.7);
  x.lineTo(W * 0.38, H * 0.82);
  x.lineTo(W * 0.38, H);
  x.lineTo(0, H);
  x.closePath();
  x.fill();
  // the bottle rides in on the swell and lands on the sand
  const ride = smooth((tt - 0.6) / 2.4);
  const bxp = lerp(W * 0.9, W * 0.24, ride);
  const byp = lerp(sea - H * 0.02, H * 0.8, ride) - Math.sin(ride * Math.PI) * H * 0.08 + (ride < 1 ? Math.sin(wob * 3) * H * 0.012 : 0);
  const picked = smooth((tt - 3.4) / 0.4);
  x.save();
  x.translate(bxp + picked * W * 0.02, byp - picked * H * 0.14);
  x.rotate(lerp(0.3, 1.4, ride) * (1 - picked));
  x.fillStyle = 'rgba(140,220,170,0.9)';
  x.fillRect(-H * 0.035, -H * 0.06, H * 0.07, H * 0.12);
  x.fillRect(-H * 0.015, -H * 0.1, H * 0.03, H * 0.05);
  x.fillStyle = 'rgb(240,225,180)';
  x.fillRect(-H * 0.02, -H * 0.03, H * 0.04, H * 0.05);
  x.restore();
  // spray: separate dots tossed up as the wave breaks onto the shore
  for (let i = 0; i < 56; i++) {
    const st = 2.2 + rnd(i, 1) * 1.2;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const sx = W * (0.32 + rnd(i, 2) * 0.2) + (rnd(i, 3) - 0.5) * W * 0.06 * u;
    disc(x, sx, H * 0.72 - Math.sin(u * Math.PI) * H * (0.1 + rnd(i, 4) * 0.12), dot(S), 'rgba(220,240,255,' + (1 - u * 0.6).toFixed(3) + ')');
  }
  kid(x, W * 0.14, H * 0.86, H * 0.44, 'rgb(240,140,90)', picked);

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
