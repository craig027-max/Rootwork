/* Fac (make) — a ~7s story scene: loose parts lie scattered on a workbench; a hammer taps away, sparks fly as separate dots, and the parts hop together one by one into a little toy robot that waves; then three pictograms (Factory, Manufacture, Faculty) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(170,180,200)';
    x.beginPath();
    x.moveTo(-R * 0.5, R * 0.42);
    x.lineTo(-R * 0.5, -R * 0.05);
    x.lineTo(-R * 0.2, R * 0.1);
    x.lineTo(-R * 0.2, -R * 0.05);
    x.lineTo(R * 0.1, R * 0.1);
    x.lineTo(R * 0.1, -R * 0.4);
    x.lineTo(R * 0.28, -R * 0.4);
    x.lineTo(R * 0.28, R * 0.1);
    x.lineTo(R * 0.5, R * 0.1);
    x.lineTo(R * 0.5, R * 0.42);
    x.closePath();
    x.fill();
    disc(x, R * 0.25, -R * 0.52, R * 0.08, 'rgb(220,220,230)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(110,110,130)';
    x.fillRect(-R * 0.5, R * 0.2, R, R * 0.12);
    x.fillStyle = 'rgb(220,170,100)';
    x.fillRect(-R * 0.35, -R * 0.08, R * 0.26, R * 0.26);
    x.fillRect(R * 0.1, -R * 0.08, R * 0.26, R * 0.26);
    disc(x, -R * 0.35, R * 0.38, R * 0.08, 'rgb(170,180,200)');
    disc(x, R * 0.35, R * 0.38, R * 0.08, 'rgb(170,180,200)');
  } else {
    x.fillStyle = 'rgb(220,220,235)';
    x.beginPath();
    x.moveTo(-R * 0.5, -R * 0.15);
    x.lineTo(0, -R * 0.48);
    x.lineTo(R * 0.5, -R * 0.15);
    x.closePath();
    x.fill();
    for (let k = 0; k < 4; k++) x.fillRect(-R * 0.4 + k * R * 0.24, -R * 0.1, R * 0.1, R * 0.45);
    x.fillRect(-R * 0.5, R * 0.35, R, R * 0.1);
  }
}

const LABELS = ['Factory', 'Manufacture', 'Faculty'];

export const fac: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(20,18,26)';
  x.fillRect(0, 0, W, H);

  const bench = H * 0.84;
  x.fillStyle = 'rgb(130,90,60)';
  x.fillRect(W * 0.08, bench, W * 0.84, H * 0.06);
  x.fillRect(W * 0.12, bench + H * 0.06, W * 0.03, H * 0.1);
  x.fillRect(W * 0.85, bench + H * 0.06, W * 0.03, H * 0.1);
  const rx = W * 0.5;
  const parts = [
    { sx: 0.2, w: 0.1, h: 0.14, ty: 0.14, col: 'rgb(170,180,200)' },
    { sx: 0.78, w: 0.08, h: 0.11, ty: 0.3, col: 'rgb(200,210,225)' },
    { sx: 0.32, w: 0.025, h: 0.12, ty: 0.0, col: 'rgb(150,160,180)' },
    { sx: 0.68, w: 0.025, h: 0.12, ty: 0.0, col: 'rgb(150,160,180)' },
  ];
  parts.forEach((p, k) => {
    const j = easeBack((tt - 1.0 - k * 0.45) / 0.5);
    const jj = Math.min(1, Math.max(0, j));
    const fx = k === 2 ? rx - W * 0.03 : k === 3 ? rx + W * 0.03 : rx;
    const px = lerp(W * p.sx, fx, jj);
    const py = lerp(bench - H * p.h, bench - H * (p.ty + p.h), jj) - Math.sin(jj * Math.PI) * H * 0.08;
    x.fillStyle = p.col;
    x.fillRect(px - W * p.w / 2, py, W * p.w, H * p.h);
  });
  const alive = smooth((tt - 3.0) / 0.3);
  if (alive > 0) {
    disc(x, rx - W * 0.015, bench - H * 0.36, H * 0.016, 'rgba(120,230,250,' + alive.toFixed(3) + ')');
    disc(x, rx + W * 0.015, bench - H * 0.36, H * 0.016, 'rgba(120,230,250,' + alive.toFixed(3) + ')');
    const wave = still ? 0.4 : Math.sin(tt * 8) * 0.5;
    x.save();
    x.translate(rx + W * 0.05, bench - H * 0.25);
    x.rotate(-1.2 * alive + wave * alive);
    x.fillStyle = 'rgb(170,180,200)';
    x.fillRect(0, -H * 0.015, W * 0.06, H * 0.03);
    x.restore();
  }
  // the hammer tapping on the bench while it builds
  const tap = still ? 0 : Math.max(0, Math.sin(tt * 10)) * (1 - smooth((tt - 2.9) / 0.2)) * smooth((tt - 0.6) / 0.2);
  x.save();
  x.translate(W * 0.8, bench - H * 0.06);
  x.rotate(-0.4 - tap * 0.6);
  x.fillStyle = 'rgb(140,100,70)';
  x.fillRect(-W * 0.008, -H * 0.24, W * 0.016, H * 0.22);
  x.fillStyle = 'rgb(130,135,150)';
  x.fillRect(-W * 0.03, -H * 0.28, W * 0.06, H * 0.06);
  x.restore();
  // sparks: separate dots jumping off the bench as the parts snap together
  for (let i = 0; i < 56; i++) {
    const st = 0.9 + rnd(i, 1) * 2.0;
    const u = (tt - st) / 0.6;
    if (u < 0 || u > 1) continue;
    const ox = rx + (rnd(i, 2) - 0.5) * W * 0.3;
    disc(x, ox + (rnd(i, 3) - 0.5) * W * 0.1 * u, bench - H * 0.05 - Math.sin(u * Math.PI) * H * 0.14, dot(S), 'rgba(255,220,120,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
