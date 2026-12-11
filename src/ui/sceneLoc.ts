/* Loc (place) — a ~7s story scene: a rolled-up map unfurls on the floor showing a winding dotted trail; a red pin drops from above and bounces down onto one exact spot, sparkles pop round it as separate dots, and a little flag springs up there; then three pictograms (Location, Local, Relocate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, 0, 0, R * 0.45, 'rgb(230,230,240)');
    x.fillStyle = 'rgb(240,90,90)';
    x.beginPath();
    x.moveTo(0, -R * 0.42);
    x.lineTo(R * 0.1, 0);
    x.lineTo(-R * 0.1, 0);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(90,100,130)';
    x.beginPath();
    x.moveTo(0, R * 0.42);
    x.lineTo(R * 0.1, 0);
    x.lineTo(-R * 0.1, 0);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(220,200,170)';
    x.fillRect(-R * 0.4, -R * 0.02, R * 0.4, R * 0.4);
    x.fillStyle = 'rgb(200,90,80)';
    x.beginPath();
    x.moveTo(-R * 0.48, -R * 0.02);
    x.lineTo(-R * 0.2, -R * 0.32);
    x.lineTo(R * 0.08, -R * 0.02);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(130,90,60)';
    x.fillRect(R * 0.25, R * 0.1, R * 0.07, R * 0.3);
    disc(x, R * 0.28, -R * 0.02, R * 0.17, 'rgb(90,170,90)');
  } else {
    x.fillStyle = 'rgb(200,160,110)';
    x.fillRect(-R * 0.45, -R * 0.2, R * 0.5, R * 0.5);
    x.fillStyle = 'rgb(170,130,80)';
    x.fillRect(-R * 0.45, -R * 0.2, R * 0.5, R * 0.1);
    x.fillStyle = 'rgb(120,200,140)';
    x.fillRect(R * 0.1, R * 0.0, R * 0.2, R * 0.1);
    x.beginPath();
    x.moveTo(R * 0.3, -R * 0.1);
    x.lineTo(R * 0.48, R * 0.05);
    x.lineTo(R * 0.3, R * 0.2);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Location', 'Local', 'Relocate'];

export const loc: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(20,18,26)';
  x.fillRect(0, 0, W, H);

  const unroll = smooth((tt - 0.3) / 0.9);
  const ml = W * 0.15;
  const mr = lerp(W * 0.2, W * 0.85, unroll);
  const mt = H * 0.44;
  const mb = H * 0.94;
  x.fillStyle = 'rgb(235,215,170)';
  x.fillRect(ml, mt, mr - ml, mb - mt);
  x.fillStyle = 'rgb(200,175,125)';
  x.fillRect(mr - W * 0.02, mt - H * 0.02, W * 0.04, mb - mt + H * 0.04);
  // the dotted trail, the land blobs
  x.save();
  x.beginPath();
  x.rect(ml, mt, mr - ml, mb - mt);
  x.clip();
  x.fillStyle = 'rgb(150,200,140)';
  x.beginPath();
  x.ellipse(W * 0.32, H * 0.62, W * 0.1, H * 0.1, 0, 0, Math.PI * 2);
  x.ellipse(W * 0.68, H * 0.78, W * 0.09, H * 0.08, 0, 0, Math.PI * 2);
  x.fill();
  x.fillStyle = 'rgb(140,110,80)';
  for (let s = 0; s < 14; s++) {
    const u = s / 13;
    x.fillRect(W * (0.2 + u * 0.5) - 1, H * (0.85 - 0.25 * Math.sin(u * Math.PI)) - 1, Math.max(3, W * 0.012), Math.max(2, H * 0.012));
  }
  x.restore();
  // the pin drops onto the spot with a bounce
  const tx = W * 0.7;
  const ty = H * 0.78;
  const drop = easeBack((tt - 1.4) / 0.6);
  const pinY = lerp(H * 0.36, ty, Math.min(1, Math.max(0, drop)));
  if (tt > 1.4) {
    x.fillStyle = 'rgb(230,60,60)';
    x.beginPath();
    x.arc(tx, pinY - H * 0.1, H * 0.05, Math.PI * 0.85, Math.PI * 0.15);
    x.lineTo(tx, pinY);
    x.closePath();
    x.fill();
    disc(x, tx, pinY - H * 0.1, H * 0.02, 'rgb(250,240,240)');
  }
  const flag = smooth((tt - 2.4) / 0.3);
  if (flag > 0) {
    x.fillStyle = 'rgb(200,200,210)';
    x.fillRect(tx + W * 0.04, ty - H * 0.16 * flag, W * 0.008, H * 0.16 * flag);
    x.fillStyle = 'rgb(250,200,70)';
    x.fillRect(tx + W * 0.048, ty - H * 0.16 * flag, W * 0.04 * flag, H * 0.05);
  }
  // sparkles: separate dots popping round the spot once the pin lands
  for (let i = 0; i < 50; i++) {
    const st = 2.0 + rnd(i, 1) * 1.8;
    const u = (tt - st) / 0.8;
    if (u < 0 || u > 1) continue;
    const a = rnd(i, 2) * Math.PI * 2;
    const rr = H * (0.06 + u * 0.12) * (0.7 + rnd(i, 3) * 0.6);
    disc(x, tx + Math.cos(a) * rr * 1.6, ty - H * 0.03 + Math.sin(a) * rr * 0.7, dot(S), 'rgba(250,230,120,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
