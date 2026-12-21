/* Palp (feel / throb) — a ~7s story scene: a kitten lies curled asleep on a cushion; a stethoscope disc lowers gently onto its chest, and a glowing heart appears that thumps — bump-bump, bump-bump — sending separate ripple dots outward with each beat as the kitten's ear twitches; then three pictograms (Palpable, Palpate, Palpitate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.fillStyle = 'rgb(140,200,250)';
    x.fillRect(-R * 0.22, -R * 0.08, R * 0.44, R * 0.32);
    ell(x, 0, -R * 0.2, R * 0.12, R * 0.08, 'rgb(240,200,160)');
    line(x, [-R * 0.1, -R * 0.2, -R * 0.1, -R * 0.08], 'rgb(240,200,160)', Math.max(2, R * 0.06));
  } else if (kind === 1) {
    line(x, [-R * 0.26, -R * 0.3, -R * 0.26, 0, -R * 0.06, R * 0.14], 'rgb(200,200,210)', Math.max(2, R * 0.06));
    line(x, [R * 0.06, -R * 0.3, R * 0.06, 0, -R * 0.06, R * 0.14], 'rgb(200,200,210)', Math.max(2, R * 0.06));
    disc(x, -R * 0.06, R * 0.22, R * 0.1, 'rgb(170,175,190)');
  } else {
    x.fillStyle = 'rgb(250,110,130)';
    x.beginPath();
    x.moveTo(-R * 0.12, R * 0.24);
    x.bezierCurveTo(-R * 0.42, 0, -R * 0.26, -R * 0.26, -R * 0.12, -R * 0.08);
    x.bezierCurveTo(R * 0.02, -R * 0.26, R * 0.18, 0, -R * 0.12, R * 0.24);
    x.fill();
    line(x, [R * 0.1, 0, R * 0.16, 0, R * 0.2, -R * 0.14, R * 0.25, R * 0.12, R * 0.3, 0, R * 0.36, 0], 'rgb(250,200,90)', Math.max(1.5, R * 0.05));
  }
}

const LABELS = ['Palpable', 'Palpate', 'Palpitate'];

export const palp: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(18, 44, smooth((tt - 1.4) / 1.6))) + ',' + Math.round(lerp(20, 30, smooth((tt - 1.4) / 1.6))) + ',' + Math.round(lerp(40, 54, smooth((tt - 1.4) / 1.6))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(70,50,60)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  ell(x, W * 0.45, H * 0.86, W * 0.2, H * 0.07, 'rgb(150,90,140)');
  // sleeping kitten curled
  const kx = W * 0.45;
  const ky = H * 0.76;
  const breathe = 1 + 0.04 * Math.sin(tt * 2.5);
  const c = 'rgb(240,170,90)';
  ell(x, kx, ky, W * 0.1 * breathe, H * 0.1 * breathe, c);
  line(x, [kx - W * 0.09, ky + H * 0.04, kx - W * 0.02, ky + H * 0.1, kx + W * 0.06, ky + H * 0.08], 'rgb(220,140,70)', Math.max(2, H * 0.03));
  const hx = kx + W * 0.08;
  const hy = ky - H * 0.04;
  disc(x, hx, hy, H * 0.065, c);
  const twitch = tt > 2.4 && tt < 2.7 ? -0.3 : 0;
  for (const s of [-1, 1]) {
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(hx + s * H * 0.05, hy - H * 0.02);
    x.lineTo(hx + s * H * 0.04 + (s > 0 ? twitch * H * 0.1 : 0), hy - H * 0.1);
    x.lineTo(hx + s * H * 0.005, hy - H * 0.05);
    x.closePath();
    x.fill();
    x.strokeStyle = 'rgb(60,40,30)';
    x.lineWidth = Math.max(1, H * 0.01);
    x.beginPath();
    x.arc(hx + s * H * 0.022, hy, H * 0.012, 0, Math.PI);
    x.stroke();
  }
  // stethoscope lowers onto the chest
  const down = smooth((tt - 0.6) / 0.8) * (1 - smooth((tt - 3.8) / 0.5));
  const dx = kx - W * 0.02;
  const dy = lerp(H * 0.4, ky - H * 0.02, down);
  if (down > 0) {
    line(x, [dx, dy, dx - W * 0.06, dy - H * 0.2, dx - W * 0.14, dy - H * 0.3], 'rgb(150,160,180)', Math.max(2, H * 0.02));
    disc(x, dx, dy, H * 0.035, 'rgb(190,195,210)');
  }
  // glowing heart thumps (double beat)
  const on = smooth((tt - 1.4) / 0.3);
  const ph = ((tt - 1.4) * 1.2) % 1;
  const beat = 1 + 0.25 * (Math.exp(-Math.pow((ph - 0.1) * 20, 2)) + 0.7 * Math.exp(-Math.pow((ph - 0.3) * 20, 2)));
  if (on > 0 && tt < 4.4) {
    const hs = H * 0.06 * beat * on;
    const cx = kx - W * 0.03;
    const cy = ky + H * 0.0;
    x.fillStyle = 'rgba(250,110,130,0.9)';
    x.beginPath();
    x.moveTo(cx, cy + hs);
    x.bezierCurveTo(cx - hs * 1.6, cy, cx - hs * 0.8, cy - hs * 1.2, cx, cy - hs * 0.4);
    x.bezierCurveTo(cx + hs * 0.8, cy - hs * 1.2, cx + hs * 1.6, cy, cx, cy + hs);
    x.fill();
    // ripple dots with each beat
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU + rnd(i, 1) * 0.3;
      const k = ph;
      disc(x, cx + Math.cos(a) * W * (0.05 + 0.18 * k), cy + Math.sin(a) * H * (0.06 + 0.25 * k), dot(S), 'rgba(250,170,190,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
