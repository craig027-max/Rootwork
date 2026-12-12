/* Lumin (light) — a ~7s story scene: the deep sea is nearly black, nothing to see; a faint glow appears and a round jellyfish slowly lights up from within, its trailing tentacles shimmering, lighting the water so tiny fish drift in to gather around while separate glowing specks twinkle; then three pictograms (Luminous, Illuminate, Luminary) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, 0, 0, R * 0.3, 'rgba(180,240,255,0.35)');
    disc(x, 0, 0, R * 0.17, 'rgb(200,250,255)');
  } else if (kind === 1) {
    x.fillStyle = 'rgba(255,240,160,0.6)';
    x.beginPath();
    x.moveTo(-R * 0.1, -R * 0.04);
    x.lineTo(R * 0.34, -R * 0.28);
    x.lineTo(R * 0.34, R * 0.28);
    x.lineTo(-R * 0.1, R * 0.04);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(150,160,180)';
    x.fillRect(-R * 0.34, -R * 0.08, R * 0.26, R * 0.16);
  } else {
    disc(x, 0, R * 0.14, R * 0.08, 'rgb(240,200,170)');
    ell(x, 0, R * 0.32, R * 0.12, R * 0.08, 'rgb(140,180,240)');
    x.fillStyle = 'rgb(255,220,90)';
    x.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * TAU;
      const r = i % 2 === 0 ? R * 0.16 : R * 0.07;
      x.lineTo(Math.cos(a) * r, -R * 0.16 + Math.sin(a) * r);
    }
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Luminous', 'Illuminate', 'Luminary'];

export const lumin: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(6, 14, smooth((tt - 1) / 2))) + ',' + Math.round(lerp(10, 30, smooth((tt - 1) / 2))) + ',' + Math.round(lerp(22, 52, smooth((tt - 1) / 2))) + ')';
  x.fillRect(0, 0, W, H);

  const lit = smooth((tt - 0.8) / 2.0);
  const jx = W * 0.5;
  const jy = H * 0.62 + Math.sin(tt * 1.6) * H * 0.03;
  const jr = H * 0.15;
  if (lit > 0) disc(x, jx, jy, jr * (1.3 + 0.9 * lit), 'rgba(120,220,255,' + (0.18 * lit).toFixed(3) + ')');
  // tentacles
  for (let i = 0; i < 5; i++) {
    const pts: number[] = [];
    for (let k = 0; k <= 8; k++) pts.push(jx + (i - 2) * jr * 0.35 + Math.sin(tt * 2.5 + k * 0.8 + i) * jr * 0.15, jy + k * jr * 0.22);
    line(x, pts, 'rgba(' + Math.round(lerp(40, 170, lit)) + ',' + Math.round(lerp(60, 230, lit)) + ',' + Math.round(lerp(90, 255, lit)) + ',0.9)', Math.max(1.5, H * 0.012));
  }
  // bell
  x.fillStyle = 'rgb(' + Math.round(lerp(30, 190, lit)) + ',' + Math.round(lerp(40, 245, lit)) + ',' + Math.round(lerp(70, 255, lit)) + ')';
  x.beginPath();
  x.arc(jx, jy, jr * (1 + 0.06 * Math.sin(tt * 3.2)), Math.PI, 0);
  x.closePath();
  x.fill();
  // tiny fish gather once lit
  const come = smooth((tt - 2.2) / 1.4);
  for (let i = 0; i < 4; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const fx = jx + side * lerp(W * 0.55, H * (0.35 + 0.12 * (i >> 1)), come);
    const fy = jy - jr * 0.2 + (i >> 1) * jr * 0.7 + Math.sin(tt * 3 + i) * H * 0.01;
    ell(x, fx, fy, H * 0.045, H * 0.022, 'rgb(250,170,90)');
    x.fillStyle = 'rgb(250,170,90)';
    x.beginPath();
    x.moveTo(fx + side * H * 0.04, fy);
    x.lineTo(fx + side * H * 0.07, fy - H * 0.02);
    x.lineTo(fx + side * H * 0.07, fy + H * 0.02);
    x.closePath();
    x.fill();
  }
  // glowing specks, separate dots
  for (let i = 0; i < 18; i++) {
    const tw = 0.5 + 0.5 * Math.sin(tt * 3 + i * 2.3);
    disc(x, W * (0.05 + 0.9 * rnd(i, 1)), H * (0.4 + 0.55 * rnd(i, 2)) - ((tt * 0.02 + rnd(i, 3)) % 1) * H * 0.05, dot(S), 'rgba(170,240,255,' + (tw * (0.15 + 0.75 * lit)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
