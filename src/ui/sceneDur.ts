/* Dur (lasting) — a ~7s story scene: a sturdy oak stands in the dark; the seasons whirl past it —
   its leaves turn gold and fall as separate dots, a snow flurry sweeps through, then blossoms pop
   back out — and the old oak is still standing tall; then three pictograms (Durable, Endure,
   Duration) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    // a brick wall
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        x.fillStyle = (r + c) % 2 === 0 ? 'rgb(210,100,80)' : 'rgb(190,85,70)';
        x.fillRect(-R * 0.6 + c * R * 0.4 + (r % 2) * R * 0.2 - (r % 2) * R * 0.2, -R * 0.45 + r * R * 0.3, R * 0.37, R * 0.27);
      }
    }
  } else if (kind === 1) {
    // a medal on a ribbon
    x.fillStyle = 'rgb(110,160,240)';
    x.beginPath();
    x.moveTo(-R * 0.3, -R * 0.6);
    x.lineTo(-R * 0.05, -R * 0.05);
    x.lineTo(R * 0.05, -R * 0.05);
    x.lineTo(R * 0.3, -R * 0.6);
    x.lineTo(R * 0.1, -R * 0.6);
    x.lineTo(0, -R * 0.3);
    x.lineTo(-R * 0.1, -R * 0.6);
    x.closePath();
    x.fill();
    disc(x, 0, R * 0.2, R * 0.32, 'rgb(250,200,70)');
    disc(x, 0, R * 0.2, R * 0.18, 'rgb(230,170,50)');
  } else {
    // a long progress bar, mostly filled
    x.fillStyle = 'rgb(60,70,90)';
    x.fillRect(-R * 0.6, -R * 0.15, R * 1.2, R * 0.3);
    x.fillStyle = 'rgb(120,220,140)';
    x.fillRect(-R * 0.55, -R * 0.1, R * 0.8, R * 0.2);
  }
}

const LABELS = ['Durable', 'Endure', 'Duration'];

export const dur: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,12,22)';
  x.fillRect(0, 0, W, H);

  const ground = H * 0.92;
  const tx = W * 0.8;
  // the seasons: autumn 0.8-2.0, winter 2.0-3.0, spring 3.0+
  const winter = smooth((tt - 2.0) / 0.4) * (1 - smooth((tt - 3.0) / 0.4));
  x.fillStyle = winter > 0.5 ? 'rgb(220,230,245)' : 'rgb(35,70,45)';
  x.fillRect(0, ground, W, H - ground);
  // trunk and branches
  x.fillStyle = 'rgb(110,75,45)';
  x.fillRect(tx - H * 0.06, ground - H * 0.38, H * 0.12, H * 0.38);
  x.strokeStyle = 'rgb(110,75,45)';
  x.lineWidth = Math.max(3, 3 * S);
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(tx, ground - H * 0.4);
  x.lineTo(tx - H * 0.25, ground - H * 0.54);
  x.moveTo(tx, ground - H * 0.42);
  x.lineTo(tx + H * 0.28, ground - H * 0.52);
  x.stroke();
  // crown: green, then gold and thinning, bare, then blossom
  const autumn = smooth((tt - 0.8) / 0.6);
  const bare = smooth((tt - 1.6) / 0.5) * (1 - smooth((tt - 3.0) / 0.3));
  const bloom = easeBack((tt - 3.1) / 0.5);
  const crownA = Math.max(1 - bare, 0);
  if (crownA > 0.01) {
    const g = Math.round(lerp(150, 170, autumn));
    const col = 'rgba(' + Math.round(lerp(60, 230, autumn * (tt < 3 ? 1 : 0))) + ',' + g + ',' + Math.round(lerp(70, 50, autumn)) + ',' + crownA.toFixed(3) + ')';
    for (const [dx, dy, r] of [[0, -0.52, 0.2], [-0.2, -0.48, 0.15], [0.22, -0.46, 0.15], [0, -0.64, 0.13]] as const) disc(x, tx + dx * H, ground + dy * H, r * H, col);
  }
  if (bloom > 0.01) {
    for (let k = 0; k < 9; k++) disc(x, tx + (rnd(k, 5) - 0.5) * H * 0.6, ground - H * (0.42 + rnd(k, 6) * 0.22), H * 0.04 * Math.min(1, bloom), 'rgb(250,170,200)');
  }
  // falling gold leaves, then snow: separate dots
  for (let i = 0; i < 26; i++) {
    const st = 1.0 + rnd(i, 1) * 1.0;
    const u = (tt - st) / 1.2;
    if (u < 0 || u > 1) continue;
    disc(x, tx + (rnd(i, 2) - 0.5) * H * 0.6 + Math.sin(u * 6 + i) * W * 0.02, lerp(ground - H * 0.6, ground, u), dot(S), 'rgba(240,' + Math.round(150 + rnd(i, 3) * 60) + ',60,' + (1 - u * 0.3).toFixed(3) + ')');
  }
  for (let i = 0; i < 30; i++) {
    const st = 1.9 + rnd(i, 4) * 1.0;
    const u = (tt - st) / 1.0;
    if (u < 0 || u > 1) continue;
    disc(x, W * (rnd(i, 7) * 1.1) - u * W * 0.1, lerp(H * 0.3, ground, u), dot(S), 'rgba(245,250,255,' + (1 - u * 0.4).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
