/* Und (wave) — a ~7s story scene: a still line of dark sea starts to ripple, the ripples build
   into a big rolling curl that flings separate foam dots, and a little sailboat rides up and over
   it; then three pictograms (Undulate, Inundate, Abundant) snap together. No words unless
   opts.reveal; reduced motion is one calm frame. */

import { disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(110,200,250)';
    x.lineWidth = Math.max(2, R * 0.16);
    x.lineCap = 'round';
    x.beginPath();
    for (let k = 0; k <= 16; k++) {
      const px = -R * 0.6 + (k / 16) * R * 1.2;
      const py = Math.sin((k / 16) * Math.PI * 3) * R * 0.25;
      if (k === 0) x.moveTo(px, py);
      else x.lineTo(px, py);
    }
    x.stroke();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(240,200,150)';
    x.fillRect(-R * 0.35, -R * 0.1, R * 0.7, R * 0.55);
    x.fillStyle = 'rgb(220,90,80)';
    x.beginPath();
    x.moveTo(-R * 0.5, -R * 0.1);
    x.lineTo(0, -R * 0.55);
    x.lineTo(R * 0.5, -R * 0.1);
    x.fill();
    x.fillStyle = 'rgba(80,160,240,0.9)';
    x.fillRect(-R * 0.65, R * 0.15, R * 1.3, R * 0.4);
  } else {
    x.fillStyle = 'rgb(190,130,70)';
    x.beginPath();
    x.moveTo(-R * 0.55, 0);
    x.lineTo(R * 0.55, 0);
    x.lineTo(R * 0.4, R * 0.5);
    x.lineTo(-R * 0.4, R * 0.5);
    x.closePath();
    x.fill();
    disc(x, -R * 0.3, -R * 0.08, R * 0.2, 'rgb(240,80,80)');
    disc(x, R * 0.05, -R * 0.2, R * 0.22, 'rgb(250,200,60)');
    disc(x, R * 0.35, -R * 0.05, R * 0.19, 'rgb(120,200,90)');
  }
}

const LABELS = ['Undulate', 'Inundate', 'Abundant'];

export const und: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(8,12,28)';
  x.fillRect(0, 0, W, H);

  const sea = H * 0.72;
  const amp = smooth((tt - 0.5) / 1.2) * H * 0.05 + smooth((tt - 1.6) / 1.2) * H * 0.08;
  const crestX = lerp(W * 1.1, W * 0.62, smooth((tt - 1.6) / 1.6));
  const curl = smooth((tt - 1.6) / 1.4) * (1 - smooth((tt - 3.6) / 1.0) * 0.5);
  const yAt = (px: number): number => {
    const d = (px - crestX) / (W * 0.16);
    return sea + Math.sin(px * 0.06 - tt * 3) * amp * 0.5 - Math.exp(-d * d) * H * 0.34 * curl;
  };
  glow(x, crestX, sea, H * 0.6, '80,160,255', 0.2 * curl);
  x.fillStyle = 'rgb(30,90,160)';
  x.beginPath();
  x.moveTo(0, H);
  for (let k = 0; k <= 40; k++) x.lineTo((k / 40) * W, yAt((k / 40) * W));
  x.lineTo(W, H);
  x.closePath();
  x.fill();
  // the lip of the curl
  if (curl > 0.05) {
    x.strokeStyle = 'rgb(220,240,255)';
    x.lineWidth = Math.max(3, 3 * S);
    x.lineCap = 'round';
    x.beginPath();
    x.arc(crestX - W * 0.03, yAt(crestX) + H * 0.08 * curl, H * 0.08 * curl, -Math.PI * 0.1, Math.PI * 1.1, true);
    x.stroke();
  }
  // foam: separate dots flung off the crest
  for (let i = 0; i < 28; i++) {
    const st = 2.0 + rnd(i, 1) * 1.6;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const fx = crestX - W * 0.02 - u * W * (0.04 + rnd(i, 2) * 0.1);
    const fy = yAt(crestX) - Math.sin(u * Math.PI) * H * (0.06 + rnd(i, 3) * 0.12) + u * H * 0.12;
    disc(x, fx, fy, dot(S), 'rgba(235,248,255,' + (1 - u * 0.6).toFixed(3) + ')');
  }
  // a sailboat rides up and over
  const bx = lerp(W * 0.08, W * 0.32, smooth((tt - 0.4) / 4.0));
  const by = yAt(bx);
  const tilt = Math.atan2(yAt(bx + 4) - yAt(bx - 4), 8);
  x.save();
  x.translate(bx, by);
  x.rotate(tilt);
  x.fillStyle = 'rgb(200,120,70)';
  x.beginPath();
  x.moveTo(-H * 0.1, -H * 0.02);
  x.lineTo(H * 0.1, -H * 0.02);
  x.lineTo(H * 0.07, H * 0.03);
  x.lineTo(-H * 0.07, H * 0.03);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgb(245,245,250)';
  x.beginPath();
  x.moveTo(0, -H * 0.03);
  x.lineTo(0, -H * 0.2);
  x.lineTo(H * 0.08, -H * 0.04);
  x.closePath();
  x.fill();
  x.restore();

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
