/* Co (together) — a ~7s story scene: little glowing figures wander alone in the dark, one by
   one they drift to the middle and gather round a heavy block, then all heave together and
   lift it up high, then three pictograms (cooperate, coexist, coworker) snap together.
   No words unless opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, glow, rr, type SceneFn } from './sceneUtil';
import { easeOut, lerp, loopVeil, payoff, rnd, smooth, star, storyScale, twinkle } from './sceneStory';

const N = 6;
const COLS = ['132,204,22', '106,160,255', '255,138,107', '255,206,77', '177,140,255', '45,212,191'];

/** A chunky little figure: round head, body capsule, raised arms when lifting. */
function buddy(x: CanvasRenderingContext2D, px: number, footY: number, s: number, c: string, lift: number, ph: number): void {
  const bob = Math.sin(ph) * s * 0.06;
  disc(x, px, footY - s * 0.85 + bob, s * 0.2, 'rgb(' + c + ')');
  x.strokeStyle = 'rgb(' + c + ')';
  x.lineCap = 'round';
  x.lineWidth = s * 0.22;
  x.beginPath();
  x.moveTo(px, footY - s * 0.6 + bob);
  x.lineTo(px, footY - s * 0.25);
  x.stroke();
  x.lineWidth = s * 0.12;
  x.beginPath();
  x.moveTo(px, footY - s * 0.25);
  x.lineTo(px - s * 0.12 + Math.sin(ph) * s * 0.1, footY);
  x.moveTo(px, footY - s * 0.25);
  x.lineTo(px + s * 0.12 - Math.sin(ph) * s * 0.1, footY);
  x.moveTo(px, footY - s * 0.55);
  x.lineTo(px - s * 0.22, footY - s * lerp(0.35, 1.05, lift));
  x.moveTo(px, footY - s * 0.55);
  x.lineTo(px + s * 0.22, footY - s * lerp(0.35, 1.05, lift));
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    // cooperate: two linked rings
    x.lineWidth = R * 0.14;
    x.strokeStyle = 'rgb(132,204,22)';
    x.beginPath();
    x.arc(-R * 0.22, 0, R * 0.35, 0, TAU);
    x.stroke();
    x.strokeStyle = 'rgb(106,160,255)';
    x.beginPath();
    x.arc(R * 0.22, 0, R * 0.35, 0, TAU);
    x.stroke();
  } else if (kind === 1) {
    // coexist: a fish and a bird sharing one frame
    x.fillStyle = 'rgb(255,190,90)';
    x.beginPath();
    x.ellipse(-R * 0.2, R * 0.28, R * 0.28, R * 0.15, 0, 0, TAU);
    x.fill();
    x.strokeStyle = 'rgb(150,200,255)';
    x.lineWidth = R * 0.1;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(R * 0.0, -R * 0.35);
    x.quadraticCurveTo(R * 0.2, -R * 0.55, R * 0.35, -R * 0.3);
    x.quadraticCurveTo(R * 0.5, -R * 0.55, R * 0.7, -R * 0.35);
    x.stroke();
  } else {
    // coworker: two heads behind one desk
    disc(x, -R * 0.3, -R * 0.2, R * 0.2, 'rgb(255,138,107)');
    disc(x, R * 0.3, -R * 0.2, R * 0.2, 'rgb(177,140,255)');
    x.fillStyle = 'rgb(190,150,110)';
    rr(x, -R * 0.7, R * 0.05, R * 1.4, R * 0.22, R * 0.05);
    x.fill();
    x.fillRect(-R * 0.6, R * 0.27, R * 0.1, R * 0.3);
    x.fillRect(R * 0.5, R * 0.27, R * 0.1, R * 0.3);
  }
}

const LABELS = ['Cooperate', 'Coexist', 'Coworker'];

export const co: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '132,204,22';
  x.fillStyle = 'rgb(10,16,12)';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.9;
  x.fillStyle = 'rgba(' + col + ',0.18)';
  x.fillRect(0, gY, W, H - gY);

  const s = H * 0.34;
  const bw = W * 0.32;
  const bh = H * 0.16;
  const lift = easeOut((tt - 3.0) / 0.7);
  const blockY = gY - bh - lift * s * 0.85;
  // the heavy block (it appears dimly at first, as a mystery shape)
  x.fillStyle = 'rgba(170,140,110,' + (0.35 + 0.65 * smooth((tt - 1.0) / 1.0)).toFixed(3) + ')';
  rr(x, W * 0.5 - bw / 2, blockY, bw, bh, 3 * S);
  x.fill();

  for (let i = 0; i < N; i++) {
    const home = W * (0.06 + 0.88 * rnd(i, 1));
    const wander = Math.sin(tt * (1 + rnd(i, 2)) + i) * W * 0.05;
    const slot = W * 0.5 - bw / 2 + bw * ((i + 0.5) / N);
    const go = smooth((tt - (0.9 + i * 0.25)) / 0.6);
    const px = lerp(home + wander, slot, go);
    const c = COLS[i] ?? col;
    buddy(x, px, gY - lift * s * 0.08, s, c, smooth((tt - 2.7) / 0.3), tt * 8 * (1 - go) + i);
    if (tt < 1.0) glow(x, px, gY - s * 0.6, s * 0.4, c, 0.3);
  }
  // effort sweat drops while they heave: separate specks
  if (tt > 2.8 && tt < 4.0) {
    for (let i = 0; i < N * 2; i++) {
      const u = ((tt - 2.8) * 1.5 + rnd(i, 4)) % 1;
      const px = W * 0.5 - bw / 2 + bw * (((i >> 1) + 0.5) / N) + (i % 2 ? 4 : -4) * S;
      disc(x, px + (i % 2 ? 1 : -1) * u * 6 * S, gY - s + u * s * 0.4, 1.5 * S, 'rgba(160,220,255,' + (1 - u).toFixed(3) + ')');
    }
  }
  if (lift > 0.95) star(x, W * 0.5 + bw / 2, blockY, 6 * S, twinkle((tt - 3.7) * 4, 6));

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.24, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
