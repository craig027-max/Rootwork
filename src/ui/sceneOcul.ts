/* Ocul (eye) — a ~7s story scene: in the dark a big eye slowly opens; its pupil follows a
   drifting firefly left and right, then blinks; a pair of round lenses swings up and through
   them two bright circles show a bird on a branch with separate twinkles, then three
   pictograms (ocular, binoculars, oculist) snap together. No words unless opts.reveal. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, smooth, storyScale } from './sceneStory';

function eye(x: CanvasRenderingContext2D, px: number, py: number, w: number, open: number, look: number, iris: string): void {
  const h = w * 0.55 * open;
  x.save();
  x.beginPath();
  x.moveTo(px - w, py);
  x.quadraticCurveTo(px, py - h * 2, px + w, py);
  x.quadraticCurveTo(px, py + h * 2, px - w, py);
  x.closePath();
  x.fillStyle = 'rgb(245,245,250)';
  x.fill();
  x.clip();
  disc(x, px + look * w * 0.45, py, w * 0.42, 'rgb(' + iris + ')');
  disc(x, px + look * w * 0.45, py, w * 0.2, 'rgb(15,15,25)');
  disc(x, px + look * w * 0.45 - w * 0.1, py - w * 0.12, w * 0.07, 'rgb(255,255,255)');
  x.restore();
  x.strokeStyle = 'rgb(200,200,220)';
  x.lineWidth = Math.max(1.5, w * 0.06);
  x.beginPath();
  x.moveTo(px - w, py);
  x.quadraticCurveTo(px, py - h * 2, px + w, py);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) eye(x, 0, 0, R * 0.6, 1, 0, '60,170,220');
  else if (kind === 1) {
    x.fillStyle = 'rgb(60,64,80)';
    x.fillRect(-R * 0.12, -R * 0.15, R * 0.24, R * 0.2);
    for (const s of [-1, 1]) {
      disc(x, s * R * 0.32, R * 0.05, R * 0.28, 'rgb(60,64,80)');
      disc(x, s * R * 0.32, R * 0.05, R * 0.18, 'rgb(120,200,240)');
    }
  } else {
    // oculist: a pair of glasses
    x.strokeStyle = 'rgb(230,230,240)';
    x.lineWidth = R * 0.08;
    for (const s of [-1, 1]) {
      x.beginPath();
      x.arc(s * R * 0.3, 0, R * 0.22, 0, TAU);
      x.stroke();
    }
    x.beginPath();
    x.moveTo(-R * 0.08, -R * 0.03);
    x.quadraticCurveTo(0, -R * 0.12, R * 0.08, -R * 0.03);
    x.moveTo(-R * 0.52, 0);
    x.lineTo(-R * 0.65, -R * 0.12);
    x.moveTo(R * 0.52, 0);
    x.lineTo(R * 0.65, -R * 0.12);
    x.stroke();
  }
}

const LABELS = ['Ocular', 'Binoculars', 'Oculist'];

export const ocul: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '6,182,212';
  x.fillStyle = 'rgb(8,12,22)';
  x.fillRect(0, 0, W, H);
  const ex = W * 0.3;
  const ey = H * 0.6;
  const ew = Math.min(W * 0.16, H * 0.42);
  // a firefly drifts; the eye tracks it, then blinks
  const fx = W * 0.3 + Math.sin(tt * 1.6) * W * 0.22;
  const fy = H * 0.3 + Math.cos(tt * 2.1) * H * 0.08;
  const blink = tt > 2.4 && tt < 2.6 ? 0.1 : 1;
  const open = smooth((tt - 0.2) / 0.9) * blink;
  eye(x, ex, ey, ew, Math.max(0.05, open), Math.max(-1, Math.min(1, (fx - ex) / (W * 0.25))), col);
  if (tt < 3.0) {
    glow(x, fx, fy, 8 * S, '220,255,150', 0.6);
    disc(x, fx, fy, 2.4 * S, 'rgb(230,255,170)');
  }
  // the lenses swing up and show a bird on a branch
  const bk = smooth((tt - 2.8) / 0.6);
  if (bk > 0.01) {
    const bx = W * 0.72;
    const by = lerp(H * 1.2, H * 0.6, bk);
    const lr = H * 0.22;
    for (const s of [-1, 1]) {
      const cx = bx + s * lr * 1.05;
      x.save();
      x.beginPath();
      x.arc(cx, by, lr, 0, TAU);
      x.clip();
      x.fillStyle = 'rgb(120,180,230)';
      x.fillRect(cx - lr, by - lr, lr * 2, lr * 2);
      x.fillStyle = 'rgb(110,80,50)';
      x.fillRect(bx - lr * 2.2, by + lr * 0.35, lr * 4.4, lr * 0.12);
      disc(x, bx + lr * 0.95, by + lr * 0.05, lr * 0.36, 'rgb(240,120,80)');
      disc(x, bx + lr * 1.25, by - lr * 0.3, lr * 0.22, 'rgb(240,120,80)');
      disc(x, bx + lr * 1.32, by - lr * 0.34, lr * 0.05, 'rgb(20,20,30)');
      x.fillStyle = 'rgb(250,200,60)';
      x.beginPath();
      x.moveTo(bx + lr * 1.44, by - lr * 0.34);
      x.lineTo(bx + lr * 1.62, by - lr * 0.26);
      x.lineTo(bx + lr * 1.44, by - lr * 0.2);
      x.fill();
      x.restore();
      x.strokeStyle = 'rgb(60,64,80)';
      x.lineWidth = Math.max(3, 5 * S);
      x.beginPath();
      x.arc(cx, by, lr, 0, TAU);
      x.stroke();
    }
    // twinkles on the lenses: separate glints
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + tt;
      disc(x, bx + Math.cos(a) * lr * 2.3, by + Math.sin(a) * lr * 1.1, 1.8 * S, 'rgba(255,255,255,' + (0.4 + 0.6 * Math.abs(Math.sin(tt * 3 + i))).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
