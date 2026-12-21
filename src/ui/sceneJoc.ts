/* Joc (joke) — a ~7s story scene: a little striped box with a crank sits quietly in the dark; the crank turns faster and faster, then the lid bursts open and a goofy springy face boings out, bobbing up and down with a big grin while separate confetti dots pop everywhere; then three pictograms (Jocular, Jocose, Jocund) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.lineJoin = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, 0, 0, R * 0.3, 'rgb(250,200,90)');
    x.strokeStyle = 'rgb(60,40,30)';
    x.lineWidth = Math.max(1.5, R * 0.05);
    for (const s of [-1, 1]) {
      x.beginPath();
      x.arc(s * R * 0.1, -R * 0.04, R * 0.05, Math.PI, 0);
      x.stroke();
    }
    x.fillStyle = 'rgb(60,40,30)';
    x.beginPath();
    x.arc(0, R * 0.06, R * 0.14, 0, Math.PI);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(140,200,250)';
    x.lineWidth = Math.max(2, R * 0.07);
    x.beginPath();
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * TAU * 3;
      const px = Math.cos(a) * R * 0.14;
      const py = R * 0.28 - (i / 24) * R * 0.5;
      if (i === 0) x.moveTo(px, py);
      else x.lineTo(px, py);
    }
    x.stroke();
    disc(x, 0, -R * 0.26, R * 0.08, 'rgb(240,120,110)');
  } else {
    disc(x, 0, -R * 0.02, R * 0.18, 'rgb(250,180,90)');
    for (let i = 0; i < 5; i++) {
      const a = Math.PI + (i / 4) * Math.PI;
      disc(x, Math.cos(a) * R * 0.26, -R * 0.02 + Math.sin(a) * R * 0.26, R * 0.05, 'rgb(250,220,120)');
    }
    line(x, [-R * 0.1, R * 0.26, R * 0.1, R * 0.26], 'rgb(140,220,140)', Math.max(1.5, R * 0.06));
  }
}

const LABELS = ['Jocular', 'Jocose', 'Jocund'];

export const joc: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(20, 44, smooth((tt - 2) / 0.6))) + ',' + Math.round(lerp(18, 30, smooth((tt - 2) / 0.6))) + ',' + Math.round(lerp(38, 60, smooth((tt - 2) / 0.6))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(60,45,60)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  const bx = W * 0.5;
  const top = H * 0.66;
  const bw = W * 0.09;
  // striped box
  for (let i = 0; i < 4; i++) {
    x.fillStyle = i % 2 === 0 ? 'rgb(240,90,90)' : 'rgb(250,220,110)';
    x.fillRect(bx - bw + (i * bw) / 2, top, bw / 2, H * 0.22);
  }
  // crank turning faster
  const spin = tt < 2 ? tt * tt * 3 : 12 + tt * 2;
  const kx = bx + bw;
  const ky = top + H * 0.1;
  line(x, [kx, ky, kx + W * 0.03, ky], 'rgb(180,180,190)', Math.max(2, H * 0.02));
  line(x, [kx + W * 0.03, ky, kx + W * 0.03 + Math.cos(spin) * W * 0.03, ky + Math.sin(spin) * H * 0.07], 'rgb(180,180,190)', Math.max(2, H * 0.02));
  disc(x, kx + W * 0.03 + Math.cos(spin) * W * 0.03, ky + Math.sin(spin) * H * 0.07, H * 0.02, 'rgb(240,90,90)');
  const pop = smooth((tt - 2.0) / 0.25);
  // lid flipped open
  x.save();
  x.translate(bx - bw, top);
  x.rotate(-pop * 2.6);
  x.fillStyle = 'rgb(120,170,240)';
  x.fillRect(0, -H * 0.04, bw * 2, H * 0.04);
  x.restore();
  // springy face bobbing (damped)
  if (pop > 0) {
    const bob = Math.sin((tt - 2.0) * 9) * Math.exp(-(tt - 2.0) * 1.2) * H * 0.08;
    const fy = top - H * 0.18 * pop - bob;
    x.strokeStyle = 'rgb(200,200,210)';
    x.lineWidth = Math.max(1.5, H * 0.014);
    x.beginPath();
    for (let i = 0; i <= 30; i++) {
      const u = i / 30;
      const px = bx + Math.sin(u * TAU * 4) * W * 0.015;
      const py = lerp(top, fy + H * 0.06, u);
      if (i === 0) x.moveTo(px, py);
      else x.lineTo(px, py);
    }
    x.stroke();
    disc(x, bx, fy, H * 0.09, 'rgb(250,220,170)');
    disc(x, bx - W * 0.018, fy - H * 0.02, H * 0.022, 'rgb(250,250,250)');
    disc(x, bx + W * 0.018, fy - H * 0.02, H * 0.022, 'rgb(250,250,250)');
    disc(x, bx - W * 0.016 + Math.sin(tt * 7) * W * 0.003, fy - H * 0.02, Math.max(1, H * 0.01), 'rgb(20,20,30)');
    disc(x, bx + W * 0.02 + Math.sin(tt * 7) * W * 0.003, fy - H * 0.02, Math.max(1, H * 0.01), 'rgb(20,20,30)');
    disc(x, bx, fy + H * 0.005, H * 0.018, 'rgb(240,80,80)');
    x.fillStyle = 'rgb(140,40,50)';
    x.beginPath();
    x.arc(bx, fy + H * 0.03, H * 0.035, 0, Math.PI);
    x.closePath();
    x.fill();
  }
  // rattle before, confetti after — separate dots
  const cols = ['rgb(250,200,60)', 'rgb(240,90,120)', 'rgb(120,200,250)', 'rgb(150,230,140)'];
  if (tt > 0.6 && tt < 4.6) {
    for (let i = 0; i < 20; i++) {
      if (tt < 2.0) {
        const a = rnd(i, 1) * TAU;
        disc(x, bx + Math.cos(a) * W * (0.12 + 0.02 * Math.sin(tt * 20 + i)), top + H * 0.11 + Math.sin(a) * H * 0.18, dot(S), 'rgba(250,240,200,' + (0.3 * (tt - 0.6)).toFixed(3) + ')');
      } else {
        const k = Math.min(1, (tt - 2.0) / 1.8 + rnd(i, 4) * 0.1);
        const a = -Math.PI * (0.05 + 0.9 * rnd(i, 3));
        disc(x, bx + Math.cos(a) * W * 0.3 * k, top - H * 0.1 + Math.sin(a) * H * 0.25 * k + k * k * H * 0.35, dot(S), cols[i % 4] ?? 'rgb(250,200,60)');
      }
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
