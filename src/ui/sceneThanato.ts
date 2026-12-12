/* Thanato (the long, peaceful end of a season) — a ~7s story scene: autumn leaves drift past a big old bear outside a snug cave as the first soft snowflakes fall; the bear gives a long sleepy yawn, waves to a little bird friend, pads into the cave and curls up, and the snow gently tucks a white blanket over the hill while a warm glow shows from inside and separate snowflake dots float down; then three pictograms (Thanatology, Euthanasia, Thanatophobia) snap together. Kid-gentle and calm, no scary imagery. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.fillStyle = 'rgb(200,190,230)';
    x.fillRect(-R * 0.28, -R * 0.2, R * 0.56, R * 0.4);
    line(x, [0, -R * 0.2, 0, R * 0.2], 'rgb(120,110,160)', Math.max(1.5, R * 0.04));
    ell(x, R * 0.14, 0, R * 0.08, R * 0.04, 'rgb(220,150,80)');
  } else if (kind === 1) {
    disc(x, -R * 0.07, -R * 0.04, R * 0.1, 'rgb(250,170,190)');
    disc(x, R * 0.07, -R * 0.04, R * 0.1, 'rgb(250,170,190)');
    x.fillStyle = 'rgb(250,170,190)';
    x.beginPath();
    x.moveTo(-R * 0.17, 0);
    x.lineTo(R * 0.17, 0);
    x.lineTo(0, R * 0.22);
    x.closePath();
    x.fill();
    line(x, [R * 0.2, -R * 0.3, R * 0.3, -R * 0.14], 'rgb(240,240,250)', Math.max(1.5, R * 0.05));
  } else {
    disc(x, 0, -R * 0.12, R * 0.1, 'rgb(200,210,240)');
    ell(x, 0, R * 0.14, R * 0.14, R * 0.14, 'rgb(200,210,240)');
    for (const s of [-1, 1]) line(x, [s * R * 0.24, -R * 0.2, s * R * 0.3, -R * 0.08], 'rgb(250,220,120)', Math.max(1.5, R * 0.05));
  }
}

const LABELS = ['Thanatology', 'Euthanasia', 'Thanatophobia'];

export const thanato: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(80, 60, smooth((tt - 1.5) / 2.5))) + ',' + Math.round(lerp(70, 70, smooth((tt - 1.5) / 2.5))) + ',' + Math.round(lerp(90, 100, smooth((tt - 1.5) / 2.5))) + ')';
  x.fillRect(0, 0, W, H);

  const snow = smooth((tt - 1.8) / 2.2);
  // hill with cave
  x.fillStyle = 'rgb(110,100,90)';
  x.beginPath();
  x.arc(W * 0.66, H, H * 0.55, Math.PI, 0);
  x.fill();
  x.fillStyle = 'rgba(245,248,255,' + snow.toFixed(3) + ')';
  x.beginPath();
  x.arc(W * 0.66, H, H * 0.55, Math.PI * 1.05, Math.PI * 1.95);
  x.arc(W * 0.66, H, H * 0.45, Math.PI * 1.95, Math.PI * 1.05, true);
  x.closePath();
  x.fill();
  const inside = smooth((tt - 2.2) / 0.8);
  ell(x, W * 0.66, H * 0.9, H * 0.14, H * 0.14, inside > 0.9 ? 'rgb(120,80,50)' : 'rgb(35,28,30)');
  if (inside > 0.9) disc(x, W * 0.66, H * 0.9, H * 0.08, 'rgba(255,200,120,0.6)');
  x.fillStyle = 'rgb(' + Math.round(lerp(150, 235, snow)) + ',' + Math.round(lerp(130, 240, snow)) + ',' + Math.round(lerp(80, 250, snow)) + ')';
  x.fillRect(0, H * 0.9, W, H * 0.1);
  // bear: yawns, waves, walks into the cave
  const walk = smooth((tt - 1.7) / 0.7);
  const bx = lerp(W * 0.36, W * 0.62, walk);
  const by = H * 0.8;
  const fade = 1 - inside;
  if (fade > 0.02) {
    const c = 'rgba(140,95,60,' + fade.toFixed(3) + ')';
    ell(x, bx, by, H * 0.12, H * 0.1, c);
    disc(x, bx + H * 0.09, by - H * 0.1, H * 0.07, c);
    disc(x, bx + H * 0.05, by - H * 0.16, H * 0.025, c);
    disc(x, bx + H * 0.13, by - H * 0.16, H * 0.025, c);
    const yawn = tt > 0.6 && tt < 1.3 ? Math.sin(((tt - 0.6) / 0.7) * Math.PI) : 0;
    ell(x, bx + H * 0.12, by - H * 0.07, H * 0.02, H * 0.006 + H * 0.025 * yawn, 'rgba(90,40,40,' + fade.toFixed(3) + ')');
    for (const s of [-1, 1]) line(x, [bx + H * (0.09 + s * 0.025), by - H * 0.11, bx + H * (0.1 + s * 0.025), by - H * 0.11], 'rgba(30,20,20,' + fade.toFixed(3) + ')', Math.max(1.2, H * 0.01));
    const wave = tt > 1.2 && tt < 1.8 ? Math.sin(tt * 14) * H * 0.02 : 0;
    line(x, [bx - H * 0.06, by - H * 0.04, bx - H * 0.12, by - H * 0.12 + wave], c, Math.max(4, H * 0.04));
  }
  // little bird friend on a branch
  line(x, [0, H * 0.58, W * 0.2, H * 0.6], 'rgb(90,70,55)', Math.max(3, H * 0.025));
  ell(x, W * 0.14, H * 0.55, H * 0.035, H * 0.028, 'rgb(230,120,100)');
  disc(x, W * 0.14 + H * 0.03, H * 0.53, H * 0.02, 'rgb(230,120,100)');
  // falling leaves early, snowflakes later: separate dots
  for (let i = 0; i < 18; i++) {
    const k = (tt * 0.2 + rnd(i, 1)) % 1;
    const px = W * (0.04 + 0.92 * rnd(i, 2)) + Math.sin(k * 6 + i) * W * 0.02;
    const py = H * (0.35 + 0.6 * k);
    if (i < 6 && snow < 0.6) disc(x, px, py, dot(S), 'rgba(230,150,70,' + (0.8 * (1 - snow)).toFixed(3) + ')');
    else disc(x, px, py, dot(S), 'rgba(250,250,255,' + (0.3 + 0.6 * snow).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
