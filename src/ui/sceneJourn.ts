/* Journ (day) — a ~7s story scene: the dark sky blushes, the sun rises on the left, arcs right
   across the strip as the sky brightens and a rooster crows, then sinks on the right; the moon
   appears and separate stars pop out one by one; then three pictograms (Journal, Journey, Adjourn)
   snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    x.fillStyle = 'rgb(120,170,240)';
    x.fillRect(-R * 0.42, -R * 0.55, R * 0.84, R * 1.1);
    x.fillStyle = 'rgb(240,240,250)';
    x.fillRect(-R * 0.3, -R * 0.45, R * 0.6, R * 0.9);
    x.fillStyle = 'rgb(240,90,90)';
    x.fillRect(R * 0.12, -R * 0.55, R * 0.1, R * 0.55);
    x.fillStyle = 'rgb(160,170,190)';
    for (let k = 0; k < 3; k++) x.fillRect(-R * 0.22, -R * 0.1 + k * R * 0.15, R * 0.44, R * 0.05);
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(240,220,170)';
    x.lineWidth = Math.max(2, R * 0.14);
    x.beginPath();
    x.moveTo(-R * 0.5, R * 0.5);
    x.quadraticCurveTo(R * 0.4, R * 0.3, -R * 0.1, 0);
    x.quadraticCurveTo(-R * 0.5, -R * 0.25, R * 0.3, -R * 0.3);
    x.stroke();
    disc(x, R * 0.38, -R * 0.42, R * 0.13, 'rgb(240,90,90)');
  } else {
    // a door with an arrow heading out
    x.fillStyle = 'rgb(190,140,90)';
    x.fillRect(-R * 0.5, -R * 0.55, R * 0.55, R * 1.1);
    disc(x, -R * 0.08, 0, R * 0.06, 'rgb(250,220,120)');
    x.strokeStyle = 'rgb(120,220,140)';
    x.lineWidth = Math.max(1.8, R * 0.12);
    x.beginPath();
    x.moveTo(R * 0.12, 0);
    x.lineTo(R * 0.6, 0);
    x.moveTo(R * 0.45, -R * 0.15);
    x.lineTo(R * 0.6, 0);
    x.lineTo(R * 0.45, R * 0.15);
    x.stroke();
  }
}

const LABELS = ['Journal', 'Journey', 'Adjourn'];

export const journ: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(8,10,26)';
  x.fillRect(0, 0, W, H);

  const ground = H * 0.88;
  // the sun's trip across the sky
  const trip = smooth((tt - 0.5) / 3.0);
  const up = Math.sin(trip * Math.PI);
  if (trip > 0.001 && trip < 0.999) {
    const sx = lerp(W * 0.04, W * 0.96, trip);
    const sy = ground - up * H * 0.5;
    glow(x, sx, sy, H * 0.9, '255,190,100', 0.45 * up + 0.1);
    disc(x, sx, sy, H * 0.1, 'rgb(255,205,110)');
  }
  // hills and a little farmhouse
  x.fillStyle = 'rgb(35,75,45)';
  x.beginPath();
  x.ellipse(W * 0.25, H, W * 0.35, H * 0.2, 0, Math.PI, 0);
  x.ellipse(W * 0.75, H, W * 0.4, H * 0.16, 0, Math.PI, 0);
  x.fill();
  x.fillStyle = 'rgb(200,90,70)';
  x.fillRect(W * 0.18, ground - H * 0.14, H * 0.18, H * 0.12);
  x.beginPath();
  x.moveTo(W * 0.18 - H * 0.02, ground - H * 0.14);
  x.lineTo(W * 0.18 + H * 0.09, ground - H * 0.24);
  x.lineTo(W * 0.18 + H * 0.2, ground - H * 0.14);
  x.fill();
  const win = smooth((tt - 3.4) / 0.4);
  x.fillStyle = win > 0.5 ? 'rgb(255,220,120)' : 'rgb(60,40,40)';
  x.fillRect(W * 0.18 + H * 0.06, ground - H * 0.1, H * 0.05, H * 0.05);
  // night: the moon and stars pop out one by one, separate dots
  const night = smooth((tt - 3.3) / 0.6);
  if (night > 0.01) {
    disc(x, W * 0.82, H * 0.5, H * 0.08, 'rgba(240,235,210,' + night.toFixed(3) + ')');
    disc(x, W * 0.85, H * 0.47, H * 0.07, 'rgba(8,10,26,' + night.toFixed(3) + ')');
  }
  for (let i = 0; i < 26; i++) {
    const st = 3.0 + rnd(i, 1) * 1.0;
    const a = smooth((tt - st) / 0.25) * (0.6 + 0.4 * Math.sin(tt * 3 + i));
    if (a <= 0.01) continue;
    disc(x, W * (0.03 + rnd(i, 2) * 0.94), H * (0.38 + rnd(i, 3) * 0.32), dot(S), 'rgba(255,250,220,' + a.toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
