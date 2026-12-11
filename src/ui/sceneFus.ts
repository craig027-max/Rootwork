/* Fus (pour) — a ~7s story scene: an empty cup sits on a table under a teapot; the pot tips and a stream of separate drops falls into the cup, which fills up and steams; then three pictograms (Diffuse, Infusion, Fuse) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, 0, 0, R * 0.12, 'rgb(250,200,90)');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      disc(x, Math.cos(a) * R * 0.36, Math.sin(a) * R * 0.36, R * 0.06, 'rgb(250,220,150)');
    }
  } else if (kind === 1) {
    x.fillStyle = 'rgb(230,235,245)';
    x.fillRect(-R * 0.3, -R * 0.1, R * 0.5, R * 0.42);
    x.fillStyle = 'rgb(170,110,60)';
    x.fillRect(-R * 0.26, R * 0.05, R * 0.42, R * 0.24);
    line(x, [-R * 0.05, -R * 0.1, -R * 0.05, -R * 0.42], 'rgb(200,200,210)', Math.max(1, R * 0.04));
    x.fillStyle = 'rgb(120,200,120)';
    x.fillRect(-R * 0.12, -R * 0.5, R * 0.14, R * 0.12);
  } else {
    x.fillStyle = 'rgb(160,170,190)';
    x.fillRect(-R * 0.44, -R * 0.15, R * 0.36, R * 0.3);
    x.fillRect(R * 0.08, -R * 0.15, R * 0.36, R * 0.3);
    disc(x, 0, 0, R * 0.12, 'rgb(250,180,60)');
  }
}

const LABELS = ['Diffuse', 'Infusion', 'Fuse'];

export const fus: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(22,26,36)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(110,75,50)';
  x.fillRect(0, H * 0.9, W, H * 0.1);
  const cx = W * 0.56;
  const cupTop = H * 0.66;
  const cupH = H * 0.24;
  const cw = W * 0.1;
  const tilt = smooth((tt - 0.8) / 0.6) * (1 - smooth((tt - 3.6) / 0.5));
  const fill = smooth((tt - 1.3) / 2.2);
  // the cup and what is in it
  x.fillStyle = 'rgb(235,235,245)';
  x.fillRect(cx - cw / 2, cupTop, cw, cupH);
  x.strokeStyle = 'rgb(235,235,245)';
  x.lineWidth = Math.max(2, H * 0.025);
  x.beginPath();
  x.arc(cx + cw / 2, cupTop + cupH * 0.45, cupH * 0.22, -Math.PI / 2, Math.PI / 2);
  x.stroke();
  if (fill > 0) {
    x.fillStyle = 'rgb(190,110,50)';
    const fh = (cupH - H * 0.03) * fill;
    x.fillRect(cx - cw / 2 + W * 0.006, cupTop + cupH - H * 0.015 - fh, cw - W * 0.012, fh);
  }
  // the pot tips
  const px = W * 0.38;
  const py = H * 0.5;
  x.save();
  x.translate(px, py);
  x.rotate(tilt * 0.6);
  ell(x, 0, 0, W * 0.08, H * 0.13, 'rgb(90,170,200)');
  x.fillStyle = 'rgb(90,170,200)';
  x.beginPath();
  x.moveTo(W * 0.06, -H * 0.02);
  x.lineTo(W * 0.13, -H * 0.1);
  x.lineTo(W * 0.14, -H * 0.06);
  x.lineTo(W * 0.07, H * 0.05);
  x.closePath();
  x.fill();
  disc(x, 0, -H * 0.13, H * 0.03, 'rgb(250,200,90)');
  x.restore();
  // the stream: separate drops falling into the cup
  const spout = [px + Math.cos(tilt * 0.6) * W * 0.135 - Math.sin(tilt * 0.6) * -H * 0.08, py + Math.sin(tilt * 0.6) * W * 0.135 + Math.cos(tilt * 0.6) * -H * 0.08];
  if (tilt > 0.6) {
    for (let i = 0; i < 26; i++) {
      const ph = ((still ? 0.5 : tt * 1.6) + i / 26) % 1;
      const yy = lerp(spout[1] ?? 0, cupTop + cupH * (1 - fill) * 0.8, ph);
      disc(x, lerp(spout[0] ?? 0, cx - W * 0.01, ph) + (rnd(i, 1) - 0.5) * W * 0.008, yy, dot(S), 'rgba(220,150,80,0.95)');
    }
  }
  if (fill > 0.6) {
    for (let i = 0; i < 12; i++) {
      const ph = ((still ? 0.3 : tt * 0.4) + rnd(i, 2)) % 1;
      disc(x, cx + (rnd(i, 3) - 0.5) * cw + Math.sin(ph * 6 + i) * W * 0.01, cupTop - ph * H * 0.25, dot(S) * 0.9, 'rgba(240,240,250,' + (0.6 * (1 - ph)).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
