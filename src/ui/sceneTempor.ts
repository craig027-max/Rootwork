/* Tempor (time) — a ~7s story scene: a big hourglass stands still; it flips over and separate sand dots trickle down while the sky behind it slides from sun to moon and back as the top empties; then three pictograms (Temporary, Contemporary, Tempo) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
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
    x.strokeStyle = 'rgb(200,210,230)';
    x.lineWidth = Math.max(1.4, R * 0.06);
    x.setLineDash([R * 0.1, R * 0.08]);
    x.beginPath();
    x.arc(0, 0, R * 0.38, 0, TAU);
    x.stroke();
    x.setLineDash([]);
    line(x, [0, 0, 0, -R * 0.24, 0, 0, R * 0.16, R * 0.1], 'rgb(250,200,90)', Math.max(1.4, R * 0.06));
  } else if (kind === 1) {
    for (const s of [-1, 1]) {
      disc(x, s * R * 0.2, -R * 0.12, R * 0.12, 'rgb(240,200,160)');
      x.fillStyle = s < 0 ? 'rgb(120,200,250)' : 'rgb(250,150,120)';
      x.fillRect(s * R * 0.2 - R * 0.12, R * 0.02, R * 0.24, R * 0.3);
    }
  } else {
    x.fillStyle = 'rgb(200,180,140)';
    x.beginPath();
    x.moveTo(-R * 0.25, R * 0.38);
    x.lineTo(-R * 0.08, -R * 0.38);
    x.lineTo(R * 0.08, -R * 0.38);
    x.lineTo(R * 0.25, R * 0.38);
    x.closePath();
    x.fill();
    line(x, [0, R * 0.25, R * 0.2, -R * 0.25], 'rgb(60,50,40)', Math.max(1.4, R * 0.06));
  }
}

const LABELS = ['Temporary', 'Contemporary', 'Tempo'];

export const tempor: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(20,24,40)';
  x.fillRect(0, 0, W, H);

  const flow = smooth((tt - 1.0) / 3.0);
  // sun then moon pass behind, kept below the badge row
  const sa = lerp(Math.PI, 0, flow);
  const ox = W * 0.5 + Math.cos(sa) * W * 0.34;
  const oy = H * 0.72 - Math.sin(sa) * H * 0.3;
  if (flow < 0.5) disc(x, ox, oy, H * 0.06, 'rgb(250,200,80)');
  else {
    disc(x, ox, oy, H * 0.06, 'rgb(230,230,240)');
    disc(x, ox + H * 0.025, oy - H * 0.015, H * 0.05, 'rgb(20,24,40)');
  }
  x.fillStyle = 'rgb(80,60,50)';
  x.fillRect(0, H * 0.92, W, H * 0.08);
  const cx = W * 0.5;
  const cy = H * 0.66;
  const flip = smooth((tt - 0.4) / 0.5);
  const hh = H * 0.24;
  const hw = W * 0.07;
  x.save();
  x.translate(cx, cy);
  x.rotate(flip * Math.PI);
  x.fillStyle = 'rgb(150,100,60)';
  x.fillRect(-hw * 1.2, -hh - H * 0.025, hw * 2.4, H * 0.025);
  x.fillRect(-hw * 1.2, hh, hw * 2.4, H * 0.025);
  x.fillStyle = 'rgba(190,220,250,0.3)';
  x.beginPath();
  x.moveTo(-hw, -hh);
  x.lineTo(hw, -hh);
  x.lineTo(W * 0.006, 0);
  x.lineTo(hw, hh);
  x.lineTo(-hw, hh);
  x.lineTo(-W * 0.006, 0);
  x.closePath();
  x.fill();
  x.restore();
  // sand: the pile in the top shrinks, the pile below grows (drawn upright after the flip)
  const sand = 'rgb(240,200,110)';
  const top = flip < 1 ? 0 : 1 - flow;
  const bot = flip < 1 ? 1 : flow;
  if (top > 0) {
    x.fillStyle = sand;
    x.beginPath();
    x.moveTo(cx - hw * top, cy - hh * top);
    x.lineTo(cx + hw * top, cy - hh * top);
    x.lineTo(cx, cy);
    x.closePath();
    x.fill();
  }
  if (bot > 0 && flip >= 1) {
    x.fillStyle = sand;
    x.beginPath();
    x.moveTo(cx - hw, cy + hh);
    x.lineTo(cx + hw, cy + hh);
    x.lineTo(cx, cy + hh - hh * 0.8 * bot);
    x.closePath();
    x.fill();
  }
  if (flip >= 1 && flow < 1 && flow > 0) {
    for (let i = 0; i < 14; i++) {
      const ph = ((still ? 0.4 : tt * 2) + i / 14) % 1;
      disc(x, cx + (rnd(i, 1) - 0.5) * W * 0.004, cy + ph * hh * 0.85, dot(S) * 0.8, sand);
    }
  }
  for (let i = 0; i < 18; i++) {
    const tw = 0.5 + 0.5 * Math.sin(tt * 3 + i * 1.9);
    disc(x, W * rnd(i, 5), H * (0.38 + 0.4 * rnd(i, 6)), dot(S) * 0.8, 'rgba(230,230,255,' + (0.5 * tw * flow).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
