/* Culp (blame) — a ~7s story scene: a cookie jar lies tipped over in the dark; a trail of separate
   crumbs leads across the floor, a flashlight beam follows it and lands on a puppy with crumbs on its
   nose, who droops its ears and gives a sheepish wag; then three pictograms (Culprit, Culpable,
   Exculpate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    x.fillStyle = 'rgb(40,40,60)';
    x.beginPath();
    x.ellipse(0, 0, R * 0.6, R * 0.25, 0, 0, Math.PI * 2);
    x.fill();
    disc(x, -R * 0.25, 0, R * 0.12, 'rgb(250,250,240)');
    disc(x, R * 0.25, 0, R * 0.12, 'rgb(250,250,240)');
    disc(x, -R * 0.25, 0, R * 0.05, 'rgb(30,30,30)');
    disc(x, R * 0.25, 0, R * 0.05, 'rgb(30,30,30)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(250,200,150)';
    x.fillRect(-R * 0.45, -R * 0.15, R * 0.45, R * 0.4);
    x.fillRect(-R * 0.05, -R * 0.12, R * 0.6, R * 0.14);
    disc(x, R * 0.55, -R * 0.05, R * 0.07, 'rgb(250,200,150)');
    x.fillStyle = 'rgb(120,180,240)';
    x.fillRect(-R * 0.65, -R * 0.2, R * 0.22, R * 0.5);
  } else {
    x.strokeStyle = 'rgb(250,220,90)';
    x.lineWidth = Math.max(1.6, R * 0.1);
    x.beginPath();
    x.ellipse(0, -R * 0.5, R * 0.3, R * 0.09, 0, 0, Math.PI * 2);
    x.stroke();
    disc(x, 0, R * 0.1, R * 0.4, 'rgb(250,215,120)');
    x.strokeStyle = 'rgb(80,60,40)';
    x.lineWidth = Math.max(1.2, R * 0.07);
    x.beginPath();
    x.arc(0, R * 0.12, R * 0.2, 0.3, Math.PI - 0.3);
    x.stroke();
  }
}

const LABELS = ['Culprit', 'Culpable', 'Exculpate'];

export const culp: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(8,8,18)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.92;
  x.fillStyle = 'rgb(55,45,55)';
  x.fillRect(0, floor, W, H - floor);
  const jx = W * 0.12;
  x.fillStyle = 'rgba(200,225,245,0.85)';
  x.fillRect(jx - H * 0.13, floor - H * 0.24, H * 0.26, H * 0.24);
  x.fillStyle = 'rgb(240,90,90)';
  x.fillRect(jx + H * 0.13, floor - H * 0.2, H * 0.04, H * 0.16);
  disc(x, jx + H * 0.24, floor - H * 0.06, H * 0.06, 'rgb(190,130,70)');
  disc(x, jx + H * 0.34, floor - H * 0.04, H * 0.045, 'rgb(190,130,70)');
  // the crumb trail: separate dots
  const dogX = W * 0.74;
  for (let i = 0; i < 24; i++) {
    const tx = jx + H * 0.45 + (i / 24) * (dogX - jx - H * 0.7);
    disc(x, tx, floor - H * 0.02 - rnd(i, 2) * H * 0.05, dot(S), 'rgb(200,150,90)');
  }
  // the flashlight beam sweeps along the trail to the pup
  const sweep = smooth((tt - 0.8) / 2.0);
  const bx = lerp(jx, dogX, sweep);
  const on = smooth((tt - 0.5) / 0.3);
  if (on > 0.01) {
    x.fillStyle = 'rgba(255,240,180,' + (0.2 * on).toFixed(3) + ')';
    x.beginPath();
    x.moveTo(W * 0.45, H * 0.38);
    x.lineTo(bx - H * 0.3, floor);
    x.lineTo(bx + H * 0.3, floor);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgba(255,240,180,' + (0.3 * on).toFixed(3) + ')';
    x.beginPath();
    x.ellipse(bx, floor - H * 0.02, H * 0.3, H * 0.06, 0, 0, Math.PI * 2);
    x.fill();
  }
  // the pup with crumbs on its nose, ears drooping when caught
  const caught = smooth((tt - 2.8) / 0.4);
  const s = H * 0.42;
  const by = floor;
  x.fillStyle = 'rgb(230,200,150)';
  x.beginPath();
  x.ellipse(dogX + s * 0.2, by - s * 0.32, s * 0.4, s * 0.25, 0, 0, Math.PI * 2);
  x.fill();
  disc(x, dogX - s * 0.15, by - s * 0.6, s * 0.26, 'rgb(230,200,150)');
  x.fillStyle = 'rgb(160,110,70)';
  for (const side of [-1, 1]) {
    x.save();
    x.translate(dogX - s * 0.15 + side * s * 0.2, by - s * 0.75);
    x.rotate(side * lerp(-0.4, 0.5, caught));
    x.beginPath();
    x.ellipse(0, s * 0.12, s * 0.08, s * 0.18, 0, 0, Math.PI * 2);
    x.fill();
    x.restore();
  }
  disc(x, dogX - s * 0.25, by - s * 0.62, s * 0.035, 'rgb(20,20,20)');
  disc(x, dogX - s * 0.05, by - s * 0.62, s * 0.035, 'rgb(20,20,20)');
  disc(x, dogX - s * 0.15, by - s * 0.5, s * 0.05, 'rgb(40,30,30)');
  disc(x, dogX - s * 0.25, by - s * 0.44, s * 0.03, 'rgb(200,150,90)');
  disc(x, dogX - s * 0.06, by - s * 0.42, s * 0.03, 'rgb(200,150,90)');
  x.strokeStyle = 'rgb(230,200,150)';
  x.lineWidth = Math.max(2, s * 0.07);
  x.lineCap = 'round';
  const wag = Math.sin(tt * 10) * s * 0.08 * caught;
  x.beginPath();
  x.moveTo(dogX + s * 0.58, by - s * 0.35);
  x.lineTo(dogX + s * 0.78, by - s * 0.48 + wag);
  x.stroke();

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
