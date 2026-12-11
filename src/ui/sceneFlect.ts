/* Flect (bend) — a ~7s story scene: in the dark a single bright beam, made of separate light
   dots, shoots across, strikes a tilted mirror and bounces up to light a lantern; then the moon's
   face shimmers back from a still pond; then three pictograms (Reflect, Deflect, Inflect) snap
   together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, glow, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    // a hand mirror showing a smile
    disc(x, 0, -R * 0.12, R * 0.45, 'rgb(200,160,110)');
    disc(x, 0, -R * 0.12, R * 0.36, 'rgb(190,230,250)');
    x.fillStyle = 'rgb(200,160,110)';
    x.fillRect(-R * 0.08, R * 0.3, R * 0.16, R * 0.32);
    x.strokeStyle = 'rgb(60,80,110)';
    x.lineWidth = Math.max(1.2, R * 0.07);
    x.beginPath();
    x.arc(0, -R * 0.1, R * 0.16, 0.2, Math.PI - 0.2);
    x.stroke();
  } else if (kind === 1) {
    // a shield with an arrow glancing off
    x.fillStyle = 'rgb(120,170,240)';
    x.beginPath();
    x.moveTo(R * 0.05, -R * 0.55);
    x.lineTo(R * 0.55, -R * 0.35);
    x.quadraticCurveTo(R * 0.5, R * 0.3, R * 0.05, R * 0.55);
    x.quadraticCurveTo(-R * 0.1, R * 0.2, R * 0.05, -R * 0.55);
    x.fill();
    x.strokeStyle = 'rgb(250,210,90)';
    x.lineWidth = Math.max(1.6, R * 0.12);
    x.beginPath();
    x.moveTo(-R * 0.6, R * 0.35);
    x.lineTo(-R * 0.05, 0);
    x.lineTo(-R * 0.5, -R * 0.45);
    x.stroke();
  } else {
    // a voice line that lifts at the end
    x.strokeStyle = 'rgb(200,160,250)';
    x.lineWidth = Math.max(2, R * 0.14);
    x.beginPath();
    x.moveTo(-R * 0.6, R * 0.2);
    x.lineTo(R * 0.05, R * 0.2);
    x.quadraticCurveTo(R * 0.35, R * 0.2, R * 0.45, -R * 0.35);
    x.stroke();
    x.beginPath();
    x.moveTo(R * 0.3, -R * 0.3);
    x.lineTo(R * 0.47, -R * 0.45);
    x.lineTo(R * 0.6, -R * 0.25);
    x.stroke();
  }
}

const LABELS = ['Reflect', 'Deflect', 'Inflect'];

export const flect: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(8,8,22)';
  x.fillRect(0, 0, W, H);

  const pond = H * 0.78;
  x.fillStyle = 'rgb(15,35,60)';
  x.fillRect(0, pond, W, H - pond);
  // the mirror on a stand
  const mx = W * 0.84;
  const my = H * 0.62;
  x.save();
  x.translate(mx, my);
  x.rotate(-Math.PI / 4);
  x.fillStyle = 'rgb(180,220,245)';
  x.fillRect(-H * 0.14, -H * 0.025, H * 0.28, H * 0.05);
  x.restore();
  x.fillStyle = 'rgb(90,80,100)';
  x.fillRect(mx - 1.5, my + H * 0.08, 3, pond - my - H * 0.08);
  // the lantern it lights
  const lx = mx;
  const ly = H * 0.36;
  const lit = smooth((tt - 2.4) / 0.4);
  if (lit > 0.01) glow(x, lx, ly, H * 0.35, '255,210,110', 0.6 * lit);
  x.fillStyle = lit > 0.5 ? 'rgb(255,220,120)' : 'rgb(80,70,60)';
  x.fillRect(lx - H * 0.04, ly - H * 0.06, H * 0.08, H * 0.12);
  // the beam: separate light dots racing out, hitting the mirror and bouncing up
  const leg1 = mx - W * 0.04;
  const leg2 = my - ly;
  const total = leg1 + leg2;
  for (let i = 0; i < 30; i++) {
    const head = (tt - 0.8) / 1.6;
    const pos = head * total - i * (total / 30) * 0.9;
    if (pos < 0 || pos > total) continue;
    const a = 1 - smooth((tt - 3.6) / 0.6);
    if (a <= 0.01) continue;
    const [bx, by] = pos < leg1 ? [W * 0.04 + pos, my] : [mx, my - (pos - leg1)];
    disc(x, bx, by, 2.2 + (i % 2) * 0.5, 'rgba(255,240,160,' + a.toFixed(3) + ')');
  }
  // the moon and its shimmering face in the pond
  const moon = smooth((tt - 3.2) / 0.8);
  if (moon > 0.01) {
    disc(x, W * 0.2, H * 0.4, H * 0.1, 'rgba(250,245,220,' + moon.toFixed(3) + ')');
    for (let k = 0; k < 4; k++) {
      const w = H * 0.1 * (1 - k * 0.2) * (1 + 0.15 * Math.sin(tt * 4 + k));
      x.fillStyle = 'rgba(250,245,220,' + (0.7 * moon * (1 - k * 0.2)).toFixed(3) + ')';
      x.fillRect(W * 0.2 - w, pond + H * (0.03 + k * 0.045), w * 2, H * 0.025);
    }
  }
  // sparks scatter off the mirror where the beam strikes: separate dots
  for (let i = 0; i < 24; i++) {
    const st = 1.9 + rnd(i, 1) * 1.2;
    const u = (tt - st) / 0.8;
    if (u < 0 || u > 1) continue;
    const a = Math.PI * (0.6 + rnd(i, 2) * 0.9);
    const d = u * H * (0.15 + rnd(i, 3) * 0.25);
    disc(x, mx + Math.cos(a) * d, my + Math.sin(a) * d * 0.8 + u * u * H * 0.1, dot(S), 'rgba(255,240,170,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
