/* Log (word · study) — a ~7s story scene: a sleepy owl sits on a branch at night beside a closed book; it opens the book, pages flutter showing only squiggle lines, its eyes go wide, and a bright idea glow bursts above it as separate spark dots; then three pictograms (Dialogue, Logic, Biology) snap together. No written letters are drawn. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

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
    ell(x, -R * 0.16, -R * 0.12, R * 0.26, R * 0.18, 'rgb(230,235,245)');
    ell(x, R * 0.18, R * 0.14, R * 0.26, R * 0.18, 'rgb(250,200,90)');
  } else if (kind === 1) {
    for (let i = 0; i < 3; i++) {
      x.fillStyle = 'rgb(120,200,250)';
      x.fillRect(-R * 0.4 + i * R * 0.3, -R * 0.12, R * 0.2, R * 0.2);
      if (i < 2) line(x, [-R * 0.2 + i * R * 0.3, -R * 0.02, -R * 0.1 + i * R * 0.3, -R * 0.02], 'rgb(220,225,240)', Math.max(1.2, R * 0.05));
    }
  } else {
    ell(x, 0, 0, R * 0.16, R * 0.34, 'rgb(110,200,110)');
    line(x, [0, -R * 0.34, 0, R * 0.42], 'rgb(60,130,60)', Math.max(1.2, R * 0.05));
  }
}

const LABELS = ['Dialogue', 'Logic', 'Biology'];

export const log: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,18,36)';
  x.fillRect(0, 0, W, H);

  for (let i = 0; i < 12; i++) disc(x, W * rnd(i, 7), H * (0.38 + 0.3 * rnd(i, 8)), dot(S) * 0.6, 'rgba(230,230,255,0.5)');
  x.fillStyle = 'rgb(110,80,55)';
  x.fillRect(W * 0.1, H * 0.84, W * 0.8, H * 0.04);
  // owl
  const ox = W * 0.35;
  const oy = H * 0.7;
  ell(x, ox, oy, W * 0.06, H * 0.14, 'rgb(150,110,80)');
  ell(x, ox, oy + H * 0.04, W * 0.035, H * 0.08, 'rgb(210,180,140)');
  const wide = smooth((tt - 2.6) / 0.3);
  for (const s of [-1, 1]) {
    disc(x, ox + s * W * 0.025, oy - H * 0.07, H * 0.04, 'rgb(250,240,220)');
    const er = H * (0.008 + 0.014 * wide);
    if (tt < 0.9) line(x, [ox + s * W * 0.025 - H * 0.025, oy - H * 0.07, ox + s * W * 0.025 + H * 0.025, oy - H * 0.07], 'rgb(30,20,20)', Math.max(1, H * 0.01));
    else disc(x, ox + s * W * 0.025, oy - H * 0.07, er, 'rgb(30,20,20)');
  }
  x.fillStyle = 'rgb(240,170,60)';
  x.beginPath();
  x.moveTo(ox - W * 0.008, oy - H * 0.04);
  x.lineTo(ox + W * 0.008, oy - H * 0.04);
  x.lineTo(ox, oy - H * 0.01);
  x.closePath();
  x.fill();
  // the book opens; pages hold only squiggles
  const bx = W * 0.58;
  const by = H * 0.78;
  const op = smooth((tt - 1.0) / 0.5);
  const bw = W * 0.08;
  x.fillStyle = 'rgb(180,60,70)';
  x.fillRect(bx - bw * op - W * 0.005, by - H * 0.005, bw * (1 + op) + W * 0.01, H * 0.06);
  x.fillStyle = 'rgb(245,240,225)';
  if (op > 0.1) x.fillRect(bx - bw * op, by - H * 0.1, bw * op, H * 0.1);
  x.fillRect(bx, by - H * 0.1, bw, H * 0.1);
  if (op > 0.5) {
    for (let r = 0; r < 3; r++) {
      for (const side of [-1, 1]) {
        const pts: number[] = [];
        for (let i = 0; i < 6; i++) pts.push(bx + (side < 0 ? -bw : 0) + bw * 0.12 + i * bw * 0.15, by - H * 0.08 + r * H * 0.025 + Math.sin(i * 2 + r) * H * 0.005);
        line(x, pts, 'rgb(100,110,150)', Math.max(1, H * 0.008));
      }
    }
  }
  const flip = tt > 1.6 && tt < 2.6 ? ((tt - 1.6) * 3) % 1 : -1;
  if (flip >= 0) {
    x.fillStyle = 'rgba(250,245,230,0.9)';
    x.fillRect(bx, by - H * 0.1, bw * Math.cos(flip * Math.PI), H * 0.1);
  }
  // idea burst
  const idea = smooth((tt - 2.8) / 0.3);
  if (idea > 0) {
    disc(x, ox, H * 0.44, H * 0.04 * idea, 'rgb(250,220,90)');
    for (let i = 0; i < 18; i++) {
      const k = Math.min(1, (tt - 2.8) / 1.0);
      const a = (i / 18) * TAU;
      const d = H * 0.06 + k * H * 0.08;
      const yy = H * 0.44 + Math.sin(a) * d;
      if (yy < H * 0.36) continue;
      disc(x, ox + Math.cos(a) * d * 1.4, yy, dot(S), 'rgba(255,230,120,' + (1 - k * 0.7).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
