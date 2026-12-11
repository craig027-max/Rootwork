/* Geo (earth) — a ~7s story scene: a glowing curved horizon in the dark, the view pulls
   back into a spinning planet with land and clouds, a wedge opens to show the glowing
   layers inside, then three pictograms (geography, geology, geothermal) snap together.
   Bold shapes for the short phone strip. No words unless opts.reveal; reduced motion is one frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { clamp01, easeBack, lerp, loopVeil, payoff, rnd, smooth, star, storyScale, twinkle } from './sceneStory';

const PERIOD = 7.2;
const STILL_T = 6.4;

/* land blobs: lon, lat, size (fraction of R) */
const LAND: readonly (readonly [number, number, number])[] = [
  [0.2, 0.5, 0.32], [0.55, 0.3, 0.26], [0.4, -0.2, 0.3], [0.7, -0.55, 0.2],
  [2.2, 0.4, 0.34], [2.6, 0.1, 0.24], [2.4, -0.4, 0.22],
  [4.1, 0.55, 0.3], [4.5, 0.15, 0.26], [4.0, -0.35, 0.24], [5.4, 0.3, 0.2],
];
const CLOUDS: readonly (readonly [number, number, number])[] = [
  [1.0, 0.2, 0.16], [3.1, -0.1, 0.18], [4.9, 0.45, 0.14], [5.8, -0.4, 0.16],
];

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  x.lineJoin = 'round';
  if (kind === 0) {
    // geography: a folded map with a pin
    const cols = ['rgb(120,200,140)', 'rgb(240,226,170)', 'rgb(120,200,140)'];
    for (let k = 0; k < 3; k++) {
      x.fillStyle = cols[k] ?? 'rgb(200,200,200)';
      x.beginPath();
      const x0 = -R * 0.7 + k * R * 0.47;
      x.moveTo(x0, -R * 0.4 + (k % 2) * R * 0.1);
      x.lineTo(x0 + R * 0.47, -R * 0.4 + ((k + 1) % 2) * R * 0.1);
      x.lineTo(x0 + R * 0.47, R * 0.5 + ((k + 1) % 2) * R * 0.1);
      x.lineTo(x0, R * 0.5 + (k % 2) * R * 0.1);
      x.closePath();
      x.fill();
    }
    disc(x, R * 0.05, -R * 0.15, R * 0.2, 'rgb(236,60,60)');
    x.fillStyle = 'rgb(236,60,60)';
    x.beginPath();
    x.moveTo(-R * 0.12, -R * 0.08);
    x.lineTo(R * 0.05, R * 0.25);
    x.lineTo(R * 0.22, -R * 0.08);
    x.fill();
    disc(x, R * 0.05, -R * 0.15, R * 0.07, 'rgb(255,255,255)');
  } else if (kind === 1) {
    // geology: a striped rock
    x.save();
    x.beginPath();
    x.moveTo(-R * 0.7, R * 0.45);
    x.lineTo(-R * 0.5, -R * 0.25);
    x.lineTo(-R * 0.05, -R * 0.55);
    x.lineTo(R * 0.5, -R * 0.35);
    x.lineTo(R * 0.72, R * 0.45);
    x.closePath();
    x.clip();
    const bands = ['rgb(150,110,80)', 'rgb(200,160,110)', 'rgb(120,90,70)', 'rgb(220,190,140)', 'rgb(140,100,76)'];
    for (let k = 0; k < 5; k++) {
      x.fillStyle = bands[k] ?? 'rgb(150,110,80)';
      x.fillRect(-R, -R * 0.6 + k * R * 0.22, R * 2, R * 0.23);
    }
    x.restore();
  } else {
    // geothermal: a hot pool with rising steam puffs
    x.fillStyle = 'rgb(90,200,230)';
    x.beginPath();
    x.ellipse(0, R * 0.42, R * 0.7, R * 0.2, 0, 0, TAU);
    x.fill();
    disc(x, -R * 0.2, R * 0.0, R * 0.2, 'rgba(240,246,250,0.95)');
    disc(x, R * 0.12, -R * 0.25, R * 0.24, 'rgba(240,246,250,0.95)');
    disc(x, -R * 0.08, -R * 0.55, R * 0.18, 'rgba(240,246,250,0.95)');
  }
}

const LABELS = ['Geography', 'Geology', 'Geothermal'];

export const geo: SceneFn = (x, W, H, t, _pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? STILL_T : t % PERIOD;
  const S = storyScale(H);

  x.fillStyle = 'rgb(6,8,22)';
  x.fillRect(0, 0, W, H);
  // stars: separate twinkling dots
  for (let k = 0; k < 34; k++) {
    const a = 0.35 + 0.65 * twinkle(tt * (1.5 + rnd(k, 3)) + k * 2.3, 2);
    disc(x, rnd(k, 1) * W, rnd(k, 2) * H, (0.7 + rnd(k, 4) * 0.9) * S, 'rgba(255,255,255,' + a.toFixed(3) + ')');
  }

  /* zoom out: from a huge curved horizon to a whole planet */
  const k = smooth((tt - 0.9) / 1.9);
  const Rf = Math.min(H * 0.4, W * 0.2);
  const Rb = W * 1.3;
  const R = Math.exp(lerp(Math.log(Rb), Math.log(Rf), k));
  const top = lerp(H * 0.58, H * 0.54 - Rf, k);
  const cx = lerp(W * 0.5, W * 0.76, k);
  const cy = top + R;
  const spin = tt * 0.55;

  glow(x, cx, cy, R * 1.25, '90,170,255', 0.45);
  x.save();
  x.beginPath();
  x.arc(cx, cy, R, 0, TAU);
  x.clip();
  const sea = x.createRadialGradient(cx - R * 0.35, cy - R * 0.35, R * 0.1, cx, cy, R);
  sea.addColorStop(0, 'rgb(70,160,240)');
  sea.addColorStop(1, 'rgb(14,60,140)');
  x.fillStyle = sea;
  x.fillRect(cx - R, cy - R, R * 2, R * 2);
  const blob = (list: readonly (readonly [number, number, number])[], col: string, sp: number): void => {
    x.fillStyle = col;
    for (const [lon, lat, size] of list) {
      const l = lon + sp;
      const z = Math.cos(lat) * Math.cos(l);
      if (z < -0.05) continue;
      const bx = cx + R * Math.cos(lat) * Math.sin(l);
      const by = cy - R * Math.sin(lat);
      x.beginPath();
      x.ellipse(bx, by, R * size * Math.max(0.18, z), R * size * 0.85, 0, 0, TAU);
      x.fill();
    }
  };
  blob(LAND, 'rgb(84,178,96)', spin);
  blob(CLOUDS, 'rgba(255,255,255,0.75)', spin * 1.4);
  // night side shading
  const sh = x.createLinearGradient(cx - R, 0, cx + R, 0);
  sh.addColorStop(0, 'rgba(0,0,0,0)');
  sh.addColorStop(1, 'rgba(0,0,20,0.45)');
  x.fillStyle = sh;
  x.fillRect(cx - R, cy - R, R * 2, R * 2);
  x.restore();

  /* a wedge opens: crust, mantle, glowing core */
  const open = easeBack((tt - 2.9) / 0.7);
  if (open > 0.01) {
    const a0 = -Math.PI / 2;
    const a1 = a0 + (Math.PI / 2) * Math.min(1.05, open);
    const layers: readonly (readonly [number, string])[] = [
      [1, 'rgb(140,96,60)'],
      [0.86, 'rgb(236,110,40)'],
      [0.55, 'rgb(255,170,50)'],
      [0.3, 'rgb(255,236,140)'],
    ];
    for (const [f, col] of layers) {
      x.fillStyle = col;
      x.beginPath();
      x.moveTo(cx, cy);
      x.arc(cx, cy, R * f, a0, a1);
      x.closePath();
      x.fill();
    }
    const pulse = 0.5 + 0.5 * Math.sin(tt * 5);
    glow(x, cx, cy, R * (0.45 + 0.1 * pulse), '255,220,120', 0.6 * clamp01(open));
  }
  if (tt > 3.6) star(x, cx + R * 0.25, cy - R * 0.25, 6 * S, twinkle((tt - 3.6) * 4, 8));

  payoff(x, tt, {
    cx: W * 0.3,
    cy: H * 0.24,
    R: Math.min(0.075 * W, 0.17 * H),
    S,
    spread: W * 0.18,
    t0: 4.4,
    draw: pictogram,
    labels: LABELS,
    reveal: opts?.reveal === true,
  });

  loopVeil(x, W, H, tt, PERIOD, still);
};
