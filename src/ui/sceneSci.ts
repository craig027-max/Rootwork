/* Sci (know) — a ~7s story scene: a kid leans over a microscope with a drop of pond water on the slide; a round view opens beside them and tiny wiggly critters swim into sight as separate dots, and the kid's eyes go wide; then three pictograms (Science, Conscious, Omniscient) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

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
    x.fillStyle = 'rgb(220,230,245)';
    x.fillRect(-R * 0.1, -R * 0.48, R * 0.2, R * 0.3);
    x.beginPath();
    x.moveTo(-R * 0.1, -R * 0.2);
    x.lineTo(R * 0.1, -R * 0.2);
    x.lineTo(R * 0.42, R * 0.42);
    x.lineTo(-R * 0.42, R * 0.42);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(120,220,150)';
    x.beginPath();
    x.moveTo(-R * 0.26, R * 0.1);
    x.lineTo(R * 0.26, R * 0.1);
    x.lineTo(R * 0.38, R * 0.38);
    x.lineTo(-R * 0.38, R * 0.38);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    disc(x, -R * 0.05, 0, R * 0.38, 'rgb(250,200,150)');
    disc(x, R * 0.3, R * 0.02, R * 0.08, 'rgb(250,200,150)');
    disc(x, -R * 0.08, -R * 0.1, R * 0.14, 'rgb(250,230,120)');
    disc(x, -R * 0.08, -R * 0.1, R * 0.07, 'rgb(255,250,220)');
  } else {
    disc(x, 0, 0, R * 0.42, 'rgb(90,150,220)');
    x.fillStyle = 'rgb(110,190,110)';
    x.beginPath();
    x.ellipse(-R * 0.12, -R * 0.1, R * 0.16, R * 0.12, 0.4, 0, Math.PI * 2);
    x.ellipse(R * 0.15, R * 0.15, R * 0.14, R * 0.1, -0.3, 0, Math.PI * 2);
    x.fill();
    x.strokeStyle = 'rgb(250,220,120)';
    x.lineWidth = Math.max(1.4, R * 0.06);
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      x.beginPath();
      x.moveTo(Math.cos(a) * R * 0.46, Math.sin(a) * R * 0.46);
      x.lineTo(Math.cos(a) * R * 0.56, Math.sin(a) * R * 0.56);
      x.stroke();
    }
  }
}

const LABELS = ['Science', 'Conscious', 'Omniscient'];

export const sci: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(18,20,30)';
  x.fillRect(0, 0, W, H);

  const desk = H * 0.84;
  x.fillStyle = 'rgb(120,85,60)';
  x.fillRect(W * 0.05, desk, W * 0.45, H * 0.05);
  // microscope
  const mx = W * 0.3;
  x.fillStyle = 'rgb(200,205,220)';
  x.fillRect(mx - W * 0.04, desk - H * 0.04, W * 0.08, H * 0.04);
  x.fillRect(mx + W * 0.015, desk - H * 0.3, W * 0.02, H * 0.26);
  x.save();
  x.translate(mx, desk - H * 0.24);
  x.rotate(-0.4);
  x.fillStyle = 'rgb(170,180,200)';
  x.fillRect(-W * 0.012, -H * 0.12, W * 0.024, H * 0.16);
  x.restore();
  disc(x, mx - W * 0.01, desk - H * 0.1, H * 0.02, 'rgba(140,200,250,0.8)');
  const lean = smooth((tt - 0.5) / 0.4);
  kid(x, W * 0.17 + lean * W * 0.02, H * 0.95, H * 0.46, 'rgb(240,140,90)', smooth((tt - 2.4) / 0.4));
  // the round view opens and critters swim in
  const view = smooth((tt - 1.2) / 0.5);
  const vx = W * 0.72;
  const vy = H * 0.64;
  const vr = H * 0.26 * view;
  if (view > 0) {
    disc(x, vx, vy, vr + H * 0.02, 'rgb(60,65,80)');
    disc(x, vx, vy, vr, 'rgb(200,235,210)');
    x.save();
    x.beginPath();
    x.arc(vx, vy, vr, 0, Math.PI * 2);
    x.clip();
    for (let i = 0; i < 40; i++) {
      const sp = still ? 0 : tt * (0.3 + rnd(i, 1) * 0.5);
      const a = rnd(i, 2) * Math.PI * 2 + sp;
      const rr = vr * (0.15 + rnd(i, 3) * 0.75);
      const cx = vx + Math.cos(a) * rr + (still ? 0 : Math.sin(tt * 3 + i) * H * 0.01);
      const cy = vy + Math.sin(a) * rr * 0.9;
      const on = smooth((tt - 1.5 - rnd(i, 4) * 1.0) / 0.4);
      if (on <= 0) continue;
      disc(x, cx, cy, dot(S), i % 3 === 0 ? 'rgba(90,160,90,' + on.toFixed(3) + ')' : 'rgba(110,130,200,' + on.toFixed(3) + ')');
    }
    x.restore();
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
