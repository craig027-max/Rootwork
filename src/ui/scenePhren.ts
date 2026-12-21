/* Phren (mind) — a ~7s story scene: a fluffy cat naps curled up on a cushion in a moonlit room; a puffy dream cloud swells above its head and inside it a little butterfly flutters about; the sleeping cat's paws twitch and its tail swishes as if chasing it, then it smiles in its sleep while separate dreamy star dots twinkle; then three pictograms (Schizophrenia, Phrenology, Frenetic) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.fillStyle = 'rgb(170,190,240)';
    x.beginPath();
    x.arc(0, 0, R * 0.26, Math.PI / 2, Math.PI * 1.5);
    x.fill();
    x.fillStyle = 'rgb(240,190,200)';
    x.beginPath();
    x.arc(0, 0, R * 0.26, -Math.PI / 2, Math.PI / 2);
    x.fill();
  } else if (kind === 1) {
    disc(x, 0, 0, R * 0.26, 'rgb(240,210,180)');
    line(x, [-R * 0.26, 0, R * 0.26, 0], 'rgb(160,120,100)', Math.max(1.5, R * 0.04));
    line(x, [0, -R * 0.26, 0, 0], 'rgb(160,120,100)', Math.max(1.5, R * 0.04));
    line(x, [-R * 0.16, R * 0.2, R * 0.16, R * 0.2], 'rgb(160,120,100)', Math.max(1.5, R * 0.04));
  } else {
    line(x, [-R * 0.3, R * 0.2, -R * 0.15, -R * 0.2, 0, R * 0.2, R * 0.15, -R * 0.2, R * 0.3, R * 0.2], 'rgb(250,200,90)', Math.max(2, R * 0.07));
  }
}

const LABELS = ['Schizophrenia', 'Phrenology', 'Frenetic'];

export const phren: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(24, 40, smooth((tt - 2.6) / 1.2))) + ',' + Math.round(lerp(24, 40, smooth((tt - 2.6) / 1.2))) + ',' + Math.round(lerp(50, 70, smooth((tt - 2.6) / 1.2))) + ')';
  x.fillRect(0, 0, W, H);

  disc(x, W * 0.1, H * 0.45, H * 0.07, 'rgb(240,235,200)');
  x.fillStyle = 'rgb(70,55,80)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  const cx = W * 0.42;
  const cy = H * 0.8;
  ell(x, cx, cy + H * 0.05, H * 0.22, H * 0.06, 'rgb(170,90,110)');
  // curled cat
  const breathe = 1 + 0.03 * Math.sin(tt * 2.5);
  const cc = 'rgb(240,170,90)';
  ell(x, cx, cy - H * 0.03, H * 0.15 * breathe, H * 0.09 * breathe, cc);
  disc(x, cx + H * 0.12, cy - H * 0.05, H * 0.07, cc);
  for (const s of [-1, 1]) {
    x.fillStyle = cc;
    x.beginPath();
    x.moveTo(cx + H * (0.12 + s * 0.05), cy - H * 0.1);
    x.lineTo(cx + H * (0.12 + s * 0.06), cy - H * 0.16);
    x.lineTo(cx + H * (0.12 + s * 0.015), cy - H * 0.11);
    x.closePath();
    x.fill();
  }
  const smile = smooth((tt - 3.0) / 0.4);
  x.strokeStyle = 'rgb(60,40,30)';
  x.lineWidth = Math.max(1.2, H * 0.01);
  for (const s of [-1, 1]) {
    x.beginPath();
    x.arc(cx + H * (0.12 + s * 0.025), cy - H * 0.055, H * 0.012, 0, Math.PI);
    x.stroke();
  }
  if (smile > 0) {
    x.beginPath();
    x.arc(cx + H * 0.12, cy - H * 0.03, H * 0.015 * smile, 0.2, Math.PI - 0.2);
    x.stroke();
  }
  // tail swish and twitching paw
  const sw = tt > 1.6 && tt < 3.0 ? Math.sin(tt * 9) * H * 0.04 : 0;
  line(x, [cx - H * 0.14, cy, cx - H * 0.22, cy - H * 0.02 + sw, cx - H * 0.2, cy - H * 0.08 + sw], cc, Math.max(3, H * 0.03));
  const tw = tt > 1.6 && tt < 3.0 ? Math.abs(Math.sin(tt * 14)) * H * 0.02 : 0;
  ell(x, cx + H * 0.08, cy + H * 0.03 - tw, H * 0.025, H * 0.015, 'rgb(250,200,140)');
  // dream cloud with butterfly
  const cloud = smooth((tt - 0.8) / 0.8);
  if (cloud > 0) {
    const dx = W * 0.62;
    const dy = H * 0.55;
    disc(x, cx + H * 0.2, cy - H * 0.16, H * 0.015 * cloud, 'rgba(240,240,255,0.8)');
    disc(x, cx + H * 0.26, cy - H * 0.22, H * 0.022 * cloud, 'rgba(240,240,255,0.8)');
    for (let i = 0; i < 5; i++) disc(x, dx + Math.cos((i / 5) * TAU) * H * 0.12 * cloud, dy + Math.sin((i / 5) * TAU) * H * 0.06 * cloud, H * 0.08 * cloud, 'rgba(240,240,255,0.85)');
    const bx = dx + Math.sin(tt * 2.2) * H * 0.1 * cloud;
    const by = dy + Math.sin(tt * 3.1) * H * 0.04 * cloud;
    const flap = Math.abs(Math.sin(tt * 10));
    ell(x, bx - H * 0.025, by, H * 0.025 * flap * cloud + 0.5, H * 0.03 * cloud, 'rgb(150,120,240)');
    ell(x, bx + H * 0.025, by, H * 0.025 * flap * cloud + 0.5, H * 0.03 * cloud, 'rgb(240,120,180)');
    line(x, [bx, by - H * 0.025, bx, by + H * 0.025], 'rgb(60,40,60)', Math.max(1, H * 0.01));
  }
  // dreamy star dots
  for (let i = 0; i < 16; i++) {
    const t2 = 0.5 + 0.5 * Math.sin(tt * 3 + i * 2.1);
    disc(x, W * (0.04 + 0.92 * rnd(i, 1)), H * (0.38 + 0.45 * rnd(i, 2)), dot(S), 'rgba(230,230,255,' + (t2 * 0.8).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
