/* Put (think) — a ~7s story scene: a small owl perches beside a wooden counting frame of coloured beads in a dark study; it tilts its head side to side and slides the beads across one row at a time, then its eyes go wide and a warm idea glow bursts above its head with separate sparkle dots; then three pictograms (Compute, Dispute, Reputation) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    line(x, [-R * 0.28, -R * 0.24, R * 0.28, -R * 0.24, R * 0.28, R * 0.24, -R * 0.28, R * 0.24, -R * 0.28, -R * 0.24], 'rgb(180,130,80)', Math.max(2, R * 0.06));
    for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) disc(x, -R * 0.16 + i * R * 0.1 + (r % 2) * R * 0.1, -R * 0.12 + r * R * 0.12, R * 0.045, r === 1 ? 'rgb(240,120,100)' : 'rgb(120,200,240)');
  } else if (kind === 1) {
    disc(x, -R * 0.22, 0, R * 0.12, 'rgb(250,200,160)');
    disc(x, R * 0.22, 0, R * 0.12, 'rgb(200,170,250)');
    line(x, [-R * 0.06, -R * 0.12, R * 0.04, -R * 0.02, -R * 0.04, R * 0.04, R * 0.06, R * 0.14], 'rgb(250,220,90)', Math.max(2, R * 0.06));
  } else {
    disc(x, 0, R * 0.08, R * 0.1, 'rgb(240,200,170)');
    ell(x, 0, R * 0.3, R * 0.16, R * 0.08, 'rgb(240,140,120)');
    for (let i = 0; i < 3; i++) disc(x, -R * 0.2 + i * R * 0.2, -R * 0.2 - (i === 1 ? R * 0.06 : 0), R * 0.06, 'rgb(255,220,90)');
  }
}

const LABELS = ['Compute', 'Dispute', 'Reputation'];

export const put: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(26, 44, smooth((tt - 2.8) / 1))) + ',' + Math.round(lerp(22, 36, smooth((tt - 2.8) / 1))) + ',' + Math.round(lerp(34, 46, smooth((tt - 2.8) / 1))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(90,65,50)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  // counting frame
  const fx = W * 0.58;
  const fy = H * 0.5;
  const fw = H * 0.6;
  const fh = H * 0.36;
  line(x, [fx, fy, fx + fw, fy, fx + fw, fy + fh, fx, fy + fh, fx, fy], 'rgb(170,120,70)', Math.max(3, H * 0.03));
  line(x, [fx + fw * 0.2, fy + fh, fx + fw * 0.1, H * 0.86], 'rgb(170,120,70)', Math.max(3, H * 0.03));
  line(x, [fx + fw * 0.8, fy + fh, fx + fw * 0.9, H * 0.86], 'rgb(170,120,70)', Math.max(3, H * 0.03));
  const cols = ['rgb(240,110,100)', 'rgb(110,200,240)', 'rgb(250,210,90)'];
  for (let r = 0; r < 3; r++) {
    const ry = fy + fh * (0.25 + r * 0.25);
    line(x, [fx, ry, fx + fw, ry], 'rgb(200,190,170)', Math.max(1, H * 0.008));
    const moved = smooth((tt - (0.6 + r * 0.6)) / 0.4);
    for (let i = 0; i < 4; i++) {
      const left = fx + fw * (0.1 + i * 0.09);
      const right = fx + fw * (0.6 + i * 0.09);
      disc(x, lerp(left, right, i < 2 ? moved : 0), ry, H * 0.03, cols[r] ?? 'rgb(240,110,100)');
    }
  }
  // owl
  const ox = W * 0.4;
  const oy = H * 0.7;
  const idea = smooth((tt - 2.6) / 0.4);
  const tilt = tt < 2.6 ? Math.sin(tt * 3) * 0.25 : 0;
  ell(x, ox, oy, H * 0.11, H * 0.15, 'rgb(150,110,80)');
  ell(x, ox, oy + H * 0.04, H * 0.07, H * 0.09, 'rgb(220,190,150)');
  x.save();
  x.translate(ox, oy - H * 0.18);
  x.rotate(tilt);
  disc(x, 0, 0, H * 0.1, 'rgb(150,110,80)');
  for (const s of [-1, 1]) {
    disc(x, s * H * 0.045, -H * 0.01, H * (0.035 + 0.012 * idea), 'rgb(250,240,220)');
    disc(x, s * H * 0.045, -H * 0.01, H * 0.016, 'rgb(30,20,20)');
    x.fillStyle = 'rgb(150,110,80)';
    x.beginPath();
    x.moveTo(s * H * 0.04, -H * 0.08);
    x.lineTo(s * H * 0.09, -H * 0.14);
    x.lineTo(s * H * 0.09, -H * 0.06);
    x.closePath();
    x.fill();
  }
  x.fillStyle = 'rgb(240,170,60)';
  x.beginPath();
  x.moveTo(-H * 0.012, H * 0.02);
  x.lineTo(H * 0.012, H * 0.02);
  x.lineTo(0, H * 0.05);
  x.closePath();
  x.fill();
  x.restore();
  // idea glow beside the head
  if (idea > 0) {
    disc(x, ox - H * 0.25, oy - H * 0.3, H * 0.1 * idea, 'rgba(255,220,120,0.35)');
    disc(x, ox - H * 0.25, oy - H * 0.3, H * 0.05 * idea, 'rgb(255,230,140)');
  }
  // sparkles, separate dots
  for (let i = 0; i < 14; i++) {
    const a = rnd(i, 1) * TAU;
    const r = H * (0.1 + 0.2 * rnd(i, 2));
    const tw = 0.5 + 0.5 * Math.sin(tt * 5 + i * 2.1);
    disc(x, ox - H * 0.25 + Math.cos(a) * r * 1.5, oy - H * 0.3 + Math.sin(a) * r * 0.6, dot(S), 'rgba(255,230,150,' + (tw * (0.2 + 0.8 * idea)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
