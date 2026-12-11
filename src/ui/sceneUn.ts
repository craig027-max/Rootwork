/* Un (not) — a ~7s story scene: a little robot spots a big crate; it grabs it and strains, sweat specks flying as separate dots, but the crate will not budge, and the robot slumps with a frown; then three pictograms (Unhappy, Unable, Unfair) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function face(x: CanvasRenderingContext2D, R: number, col: string, mouth: number): void {
  disc(x, 0, 0, R * 0.55, col);
  disc(x, -R * 0.18, -R * 0.1, R * 0.07, 'rgb(30,25,35)');
  disc(x, R * 0.18, -R * 0.1, R * 0.07, 'rgb(30,25,35)');
  x.strokeStyle = 'rgb(30,25,35)';
  x.lineWidth = Math.max(1.4, R * 0.08);
  x.beginPath();
  if (mouth >= 0) x.arc(0, R * 0.08, R * 0.25, 0.3, Math.PI - 0.3);
  else x.arc(0, R * 0.38, R * 0.22, Math.PI + 0.4, -0.4);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    face(x, R, 'rgb(170,200,250)', -1);
  } else if (kind === 1) {
    x.fillStyle = 'rgb(160,110,70)';
    x.fillRect(-R * 0.45, -R * 0.2, R * 0.9, R * 0.65);
    x.strokeStyle = 'rgb(240,90,90)';
    x.lineWidth = Math.max(2, R * 0.12);
    x.beginPath();
    x.arc(0, -R * 0.35, R * 0.22, 0, Math.PI * 2);
    x.moveTo(-R * 0.16, -R * 0.19);
    x.lineTo(R * 0.16, -R * 0.51);
    x.stroke();
  } else {
    x.strokeStyle = 'rgb(220,200,140)';
    x.lineWidth = Math.max(1.6, R * 0.09);
    x.beginPath();
    x.moveTo(0, R * 0.5);
    x.lineTo(0, -R * 0.4);
    x.moveTo(-R * 0.55, -R * 0.15);
    x.lineTo(R * 0.55, -R * 0.45);
    x.stroke();
    disc(x, -R * 0.5, R * 0.05, R * 0.2, 'rgb(250,200,80)');
    disc(x, R * 0.5, -R * 0.3, R * 0.1, 'rgb(250,200,80)');
  }
}

const LABELS = ['Unhappy', 'Unable', 'Unfair'];

export const unPre: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,14,22)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  x.fillStyle = 'rgb(45,45,60)';
  x.fillRect(0, floor - H * 0.05, W, H * 0.05);
  // the big crate on the right
  const cx = W * 0.8;
  const cs = H * 0.5;
  const strain = tt > 1.4 && tt < 3.4 && !still ? Math.sin(tt * 40) * H * 0.006 : 0;
  x.fillStyle = 'rgb(160,110,65)';
  x.fillRect(cx - cs / 2 + strain, floor - H * 0.05 - cs, cs, cs);
  x.strokeStyle = 'rgb(110,75,45)';
  x.lineWidth = Math.max(2, H * 0.025);
  x.beginPath();
  x.rect(cx - cs / 2 + strain, floor - H * 0.05 - cs, cs, cs);
  x.moveTo(cx - cs / 2 + strain, floor - H * 0.05 - cs);
  x.lineTo(cx + cs / 2 + strain, floor - H * 0.05);
  x.stroke();
  // the robot walks up and strains
  const walk = smooth((tt - 0.3) / 1.0);
  const slump = smooth((tt - 3.4) / 0.4);
  const rx = lerp(W * 0.15, cx - cs / 2 - H * 0.12, walk);
  const rf = floor - H * 0.05;
  const lean = (tt > 1.4 && tt < 3.4 ? 0.15 : 0) + slump * 0.0;
  x.save();
  x.translate(rx, rf);
  x.rotate(lean);
  x.fillStyle = 'rgb(170,180,200)';
  x.fillRect(-H * 0.1, -H * 0.3 + slump * H * 0.04, H * 0.2, H * 0.22);
  x.fillRect(-H * 0.07, -H * 0.08, H * 0.05, H * 0.08);
  x.fillRect(H * 0.02, -H * 0.08, H * 0.05, H * 0.08);
  x.save();
  x.translate(0, -H * 0.36 + slump * H * 0.04);
  face(x, H * 0.25, 'rgb(200,210,225)', tt > 2.2 ? -1 : 1);
  x.restore();
  x.strokeStyle = 'rgb(170,180,200)';
  x.lineWidth = Math.max(2, H * 0.03);
  x.beginPath();
  x.moveTo(H * 0.1, -H * 0.24);
  x.lineTo(H * 0.12 + (walk > 0.99 && slump < 0.5 ? H * 0.04 : 0), -H * 0.2 + slump * H * 0.1);
  x.stroke();
  x.restore();
  // sweat specks: separate dots
  for (let i = 0; i < 44; i++) {
    const st = 1.5 + rnd(i, 1) * 1.8;
    const u = (tt - st) / 0.6;
    if (u < 0 || u > 1) continue;
    const a = -Math.PI * (0.15 + rnd(i, 2) * 0.7);
    const d = u * H * (0.1 + rnd(i, 3) * 0.18);
    disc(x, rx + Math.cos(a) * d * 1.4, rf - H * 0.4 + Math.sin(a) * d + u * u * H * 0.15, dot(S), 'rgba(150,210,250,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
