/* Sal (salt) — a ~7s story scene: mystery glints on the sea, the sea evaporates,
   salt flats whiten, cubic crystals grow, a shaker scatters separate grains that
   bounce and pile up, then three pictograms (salad, salsa, salary) snap together.
   Canvas only, deterministic from t (no state, no allocation-heavy work).
   The canvas never draws the words salt / salad / salsa / salary unless the card
   passes opts.reveal (the lesson was played). Reduced motion draws one calm frame. */

import { TAU, disc, glow, p0, rr, type SceneFn } from './sceneUtil';

const PERIOD = 7.2;
const STILL_T = 6.4;

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const smooth = (v: number): number => {
  const k = clamp01(v);
  return k * k * (3 - 2 * k);
};
const easeOut = (v: number): number => 1 - Math.pow(1 - clamp01(v), 3);
const easeBack = (v: number): number => {
  const k = clamp01(v);
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2);
};
const rnd = (i: number, k: number): number => {
  const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

/* ---- grains: separate, randomly aimed, bouncing, piling ---- */
const GRAIN_COUNT = 72;
const POUR_START = 3.95;
const POUR_BURSTS = 9;
const GRAVITY = 620;
interface Grain {
  tl: number;
  ang: number;
  spd: number;
  r: number;
  e: number;
  twinkle: number;
  depth: number;
}
const GRAINS: Grain[] = [];
for (let i = 0; i < GRAIN_COUNT; i++) {
  const burst = Math.floor(i / (GRAIN_COUNT / POUR_BURSTS));
  GRAINS.push({
    tl: POUR_START + burst * 0.19 + rnd(i, 1) * 0.07,
    ang: (rnd(i, 2) - 0.5) * 1.15,
    spd: 45 + rnd(i, 3) * 95,
    r: 1.15 + rnd(i, 4) * 0.95,
    e: 0.28 + rnd(i, 5) * 0.22,
    twinkle: rnd(i, 6),
    depth: rnd(i, 7),
  });
}
const growth = (tt: number): number => smooth((tt - (POUR_START + 0.3)) / 1.9);

interface Cube {
  u: number;
  by: number;
  s: number;
  t0: number;
}
const CUBES: Cube[] = [
  { u: 0.06, by: 0.9, s: 13, t0: 3.2 },
  { u: 0.17, by: 0.92, s: 20, t0: 2.75 },
  { u: 0.3, by: 0.82, s: 15, t0: 3.05 },
  { u: 0.41, by: 0.9, s: 18, t0: 2.9 },
  { u: 0.12, by: 0.8, s: 11, t0: 3.35 },
  { u: 0.5, by: 0.84, s: 10, t0: 3.45 },
  { u: 0.26, by: 0.97, s: 23, t0: 2.6 },
];

function star(x: CanvasRenderingContext2D, px: number, py: number, L: number, a: number): void {
  if (a <= 0.01) return;
  x.fillStyle = 'rgba(255,255,255,' + a.toFixed(3) + ')';
  const w = L * 0.14;
  x.beginPath();
  x.moveTo(px - L, py);
  x.lineTo(px, py - w);
  x.lineTo(px + L, py);
  x.lineTo(px, py + w);
  x.closePath();
  x.fill();
  x.beginPath();
  x.moveTo(px, py - L);
  x.lineTo(px + w, py);
  x.lineTo(px, py + L);
  x.lineTo(px - w, py);
  x.closePath();
  x.fill();
  glow(x, px, py, L * 0.8, '255,255,255', a * 0.35);
}

function cube(
  x: CanvasRenderingContext2D,
  cx: number,
  by: number,
  s: number,
  a: number,
  glint: number,
): void {
  if (s < 1 || a <= 0.01) return;
  const dx = s * 0.5;
  const dy = s * 0.36;
  const l = cx - s / 2;
  const r = cx + s / 2;
  const top = by - s;
  x.save();
  x.globalAlpha = a;
  const g = x.createLinearGradient(l, top, r, by);
  g.addColorStop(0, 'rgb(250,254,255)');
  g.addColorStop(1, 'rgb(196,226,236)');
  x.fillStyle = g;
  x.fillRect(l, top, s, s);
  x.fillStyle = 'rgb(255,255,255)';
  x.beginPath();
  x.moveTo(l, top);
  x.lineTo(l + dx, top - dy);
  x.lineTo(r + dx, top - dy);
  x.lineTo(r, top);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgb(160,200,216)';
  x.beginPath();
  x.moveTo(r, top);
  x.lineTo(r + dx, top - dy);
  x.lineTo(r + dx, by - dy);
  x.lineTo(r, by);
  x.closePath();
  x.fill();
  x.strokeStyle = 'rgba(120,170,190,0.7)';
  x.lineWidth = Math.max(0.8, s * 0.04);
  x.beginPath();
  x.rect(l, top, s, s);
  x.stroke();
  x.beginPath();
  x.moveTo(r, top);
  x.lineTo(r + dx, top - dy);
  x.lineTo(r + dx, by - dy);
  x.lineTo(r, by);
  x.stroke();
  x.restore();
  star(x, l + s * 0.22, top + s * 0.2, s * 0.5, glint);
}

/* Pictograms drawn at (0,0) with radius R — no letters, nothing that says "salt". */
function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    // salad: bowl of leaves
    x.fillStyle = 'rgb(74,190,92)';
    disc(x, -R * 0.38, -R * 0.12, R * 0.34, 'rgb(74,190,92)');
    disc(x, R * 0.05, -R * 0.3, R * 0.38, 'rgb(104,214,106)');
    disc(x, R * 0.42, -R * 0.08, R * 0.32, 'rgb(60,166,84)');
    disc(x, R * 0.16, -R * 0.02, R * 0.12, 'rgb(236,70,60)');
    x.fillStyle = 'rgb(244,226,190)';
    x.beginPath();
    x.moveTo(-R * 0.78, -R * 0.06);
    x.quadraticCurveTo(0, R * 1.05, R * 0.78, -R * 0.06);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    // salsa: tomato + chili
    disc(x, -R * 0.12, R * 0.08, R * 0.5, 'rgb(232,58,52)');
    disc(x, -R * 0.28, -R * 0.06, R * 0.14, 'rgba(255,255,255,0.35)');
    x.fillStyle = 'rgb(64,170,78)';
    x.beginPath();
    x.moveTo(-R * 0.12, -R * 0.4);
    x.lineTo(-R * 0.3, -R * 0.52);
    x.lineTo(-R * 0.12, -R * 0.48);
    x.lineTo(R * 0.04, -R * 0.56);
    x.lineTo(-R * 0.02, -R * 0.4);
    x.closePath();
    x.fill();
    x.strokeStyle = 'rgb(240,110,30)';
    x.lineWidth = R * 0.26;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(R * 0.2, -R * 0.5);
    x.quadraticCurveTo(R * 0.95, -R * 0.1, R * 0.55, R * 0.6);
    x.stroke();
  } else {
    // salary: gold coin with a Roman helmet
    disc(x, 0, 0, R * 0.8, 'rgb(244,190,50)');
    disc(x, 0, 0, R * 0.62, 'rgb(252,214,96)');
    x.fillStyle = 'rgb(176,120,24)';
    x.beginPath();
    x.arc(0, R * 0.08, R * 0.34, Math.PI, TAU);
    x.lineTo(R * 0.34, R * 0.38);
    x.lineTo(-R * 0.34, R * 0.38);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(196,52,44)';
    x.fillRect(-R * 0.05, -R * 0.52, R * 0.1, R * 0.16);
    x.beginPath();
    x.ellipse(0, -R * 0.52, R * 0.3, R * 0.1, 0, 0, TAU);
    x.fill();
  }
}

const LABELS = ['Salad', 'Salsa', 'Salary'];

export const salt: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? STILL_T : t % PERIOD;
  const S = Math.min(1.8, Math.max(0.65, H / 135));
  const gY = H * 0.74;
  const floorY = H * 0.93;

  /* sky */
  const day = smooth((tt - 1.2) / 1.7);
  const sky = x.createLinearGradient(0, 0, 0, gY);
  sky.addColorStop(0, 'rgb(' + Math.round(lerp(6, 34, day)) + ',' + Math.round(lerp(18, 118, day)) + ',' + Math.round(lerp(34, 146, day)) + ')');
  sky.addColorStop(1, 'rgb(' + Math.round(lerp(14, 255, day)) + ',' + Math.round(lerp(40, 228, day)) + ',' + Math.round(lerp(58, 176, day)) + ')');
  x.fillStyle = sky;
  x.fillRect(0, 0, W, gY + 1);

  /* sun rises 1.2–2.2, melts into the bright sky 3.4–4.2 */
  const sunRise = easeOut((tt - 1.2) / 1.0);
  const sunA = sunRise * (1 - smooth((tt - 3.4) / 0.8));
  if (sunA > 0.01) {
    const sx = W * 0.84;
    const sy = lerp(gY, H * 0.2, sunRise);
    x.save();
    x.globalAlpha = sunA;
    glow(x, sx, sy, 46 * S, '255,240,170', 0.55);
    disc(x, sx, sy, 15 * S, 'rgb(255,236,150)');
    x.restore();
  }

  /* flats: wet and dark, then white */
  const whiten = smooth((tt - 2.2) / 1.6);
  const flat = x.createLinearGradient(0, gY, 0, H);
  const wr = Math.round(lerp(52, 232, whiten));
  const wg = Math.round(lerp(88, 244, whiten));
  const wb = Math.round(lerp(98, 248, whiten));
  flat.addColorStop(0, 'rgb(' + wr + ',' + wg + ',' + wb + ')');
  flat.addColorStop(1, 'rgb(' + Math.round(wr * 0.88) + ',' + Math.round(wg * 0.92) + ',' + Math.round(wb * 0.95) + ')');
  x.fillStyle = flat;
  x.fillRect(0, gY, W, H - gY);
  if (whiten > 0.05) {
    x.strokeStyle = 'rgba(120,160,172,' + (0.3 * whiten).toFixed(3) + ')';
    x.lineWidth = Math.max(0.8, S * 0.9);
    x.lineCap = 'round';
    x.beginPath();
    for (let k = 0; k < 16; k++) {
      const px = rnd(k, 11) * W;
      const py = gY + 4 * S + rnd(k, 12) * (H - gY - 8 * S);
      const a1 = rnd(k, 13) * TAU;
      const l1 = (9 + rnd(k, 14) * 9) * S;
      x.moveTo(px, py);
      const mx = px + Math.cos(a1) * l1;
      const my = py + Math.sin(a1) * l1 * 0.4;
      x.lineTo(mx, my);
      x.lineTo(mx + Math.cos(a1 + 1.1) * l1 * 0.8, my + Math.sin(a1 + 1.1) * l1 * 0.3);
    }
    x.stroke();
  }

  /* sea evaporates 1.5–3.2 */
  const evap = smooth((tt - 1.5) / 1.7);
  const wTop = lerp(H * 0.4, gY, evap);
  if (evap < 0.995) {
    const wg2 = x.createLinearGradient(0, wTop, 0, gY);
    wg2.addColorStop(0, 'rgba(' + p0(pal) + ',0.92)');
    wg2.addColorStop(1, 'rgba(6,52,74,0.97)');
    x.fillStyle = wg2;
    x.beginPath();
    x.moveTo(0, gY);
    const amp = 4.5 * S * (1 - evap);
    for (let px = 0; px <= W + 6; px += 6) {
      const wy = wTop + amp * Math.sin(px * 0.035 + tt * 2.4) + amp * 0.5 * Math.sin(px * 0.085 - tt * 1.6);
      x.lineTo(px, wy);
    }
    x.lineTo(W, gY);
    x.closePath();
    x.fill();
    x.strokeStyle = 'rgba(255,255,255,0.28)';
    x.lineWidth = Math.max(1, S);
    x.beginPath();
    for (let px = 0; px <= W + 6; px += 6) {
      const wy = wTop + amp * Math.sin(px * 0.035 + tt * 2.4) + amp * 0.5 * Math.sin(px * 0.085 - tt * 1.6);
      if (px === 0) x.moveTo(px, wy);
      else x.lineTo(px, wy);
    }
    x.stroke();
  }

  /* vapor wisps rising off the water */
  const vap = smooth((tt - 1.3) / 0.5) * (1 - smooth((tt - 3.0) / 0.9));
  if (vap > 0.02) {
    x.strokeStyle = 'rgba(255,255,255,0.5)';
    x.lineWidth = 2.4 * S;
    x.lineCap = 'round';
    for (let k = 0; k < 7; k++) {
      const p = (((tt - 1.3) * 0.42 + rnd(k, 21)) % 1 + 1) % 1;
      const vx = W * (0.08 + 0.84 * rnd(k, 22)) + Math.sin(p * 7 + k) * 7 * S;
      const vy = wTop - p * H * 0.3;
      x.globalAlpha = Math.sin(p * Math.PI) * 0.45 * vap;
      x.beginPath();
      x.moveTo(vx, vy);
      x.quadraticCurveTo(vx + 6 * S, vy - 7 * S, vx - 1 * S, vy - 15 * S);
      x.stroke();
    }
    x.globalAlpha = 1;
  }

  /* mystery: tiny glittering cubes bobbing on the waves, 0–2.4s */
  const mystA = 1 - smooth((tt - 1.5) / 0.9);
  if (mystA > 0.02) {
    for (let k = 0; k < 7; k++) {
      const mx0 = W * (0.1 + 0.8 * rnd(k, 31));
      const my0 = wTop + (6 + rnd(k, 32) * 40) * S + Math.sin(tt * 2 + k * 2) * 2.5 * S;
      const tw = Math.pow(Math.max(0, Math.sin(tt * 4.5 + k * 1.9)), 6);
      cube(x, mx0, my0, (5 + rnd(k, 33) * 5) * S, mystA * (0.55 + 0.4 * tw), mystA * tw);
    }
  }

  /* crystals grow on the flats */
  for (const c of CUBES) {
    const k = easeBack((tt - c.t0) / 0.55);
    if (k <= 0.01) continue;
    const gl = Math.pow(Math.max(0, Math.sin(tt * 3 + c.u * 17)), 10);
    cube(x, c.u * W, c.by * H, c.s * S * k, 1, gl * clamp01((tt - c.t0 - 0.4) * 3));
  }

  /* pile of grains */
  const g = growth(tt);
  const shakerIn = easeBack((tt - 3.3) / 0.6);
  const shakerOut = smooth((tt - 5.75) / 0.4);
  const pivX = W * 0.8;
  const pivY = H * 0.3;
  const theta = -2.35 * shakerIn + (tt > POUR_START ? Math.sin((tt - POUR_START) * 34) * 0.05 * (1 - shakerOut) : 0);
  const mouthX = pivX + 31 * S * Math.sin(-2.35);
  const mouthY = pivY - 31 * S * Math.cos(-2.35);
  const mx = mouthX - 24 * S;
  const sigma = 24 * S;
  const mh = 34 * S;
  const surface = (px: number, gg: number): number => {
    const d = (px - mx) / sigma;
    return floorY - mh * gg * Math.exp(-d * d);
  };
  if (g > 0.01) {
    const pg = x.createLinearGradient(0, floorY - mh * g, 0, floorY);
    pg.addColorStop(0, 'rgb(255,255,255)');
    pg.addColorStop(1, 'rgb(214,232,240)');
    // soft shadow so the white heap reads against the pale flats
    x.fillStyle = 'rgba(40,80,100,' + (0.28 * g).toFixed(3) + ')';
    x.beginPath();
    x.ellipse(mx + 3 * S, floorY + 2 * S, sigma * 2.1, 4.5 * S, 0, 0, TAU);
    x.fill();
    x.fillStyle = pg;
    x.beginPath();
    x.moveTo(mx - sigma * 2.6, floorY);
    for (let px = mx - sigma * 2.6; px <= mx + sigma * 2.6; px += 3) {
      x.lineTo(px, surface(px, g));
    }
    x.lineTo(mx + sigma * 2.6, floorY);
    x.closePath();
    x.fill();
    x.strokeStyle = 'rgba(90,140,160,0.55)';
    x.lineWidth = Math.max(0.8, S * 0.8);
    x.stroke();
    // speckles so it reads as a heap of grains, not a smooth mound
    for (let k = 0; k < 60; k++) {
      const gx = mx + (rnd(k, 41) - 0.5) * sigma * 4;
      const sy = surface(gx, g);
      const gy = sy + rnd(k, 42) * (floorY - sy);
      if (gy < sy + 1) continue;
      disc(x, gx, gy, (0.9 + rnd(k, 43) * 0.7) * S, 'rgba(' + (rnd(k, 44) > 0.5 ? '170,205,220' : '255,255,255') + ',0.75)');
    }
  }

  /* each grain: scatter, fall, bounce, settle */
  for (const gr of GRAINS) {
    const dt = tt - gr.tl;
    if (dt < 0) continue;
    const dirAng = Math.atan2(-Math.cos(-2.35), Math.sin(-2.35)) + gr.ang;
    const spd = gr.spd * S;
    const vx = Math.cos(dirAng) * spd;
    const vy = Math.sin(dirAng) * spd;
    const G = GRAVITY * S;
    const gl = surface(mouthX + vx * 0.35, growth(gr.tl + 0.35)) - gr.r * 0.5 * S;
    const T0 = (-vy + Math.sqrt(vy * vy + 2 * G * Math.max(1, gl - mouthY))) / G;
    const x1 = mouthX + vx * T0;
    const vb1 = (vy + G * T0) * gr.e;
    const T1 = (2 * vb1) / G;
    const vx1 = vx * 0.5;
    const vb2 = vb1 * gr.e * 1.2;
    const T2 = (2 * vb2) / G;
    const xr = x1 + vx1 * T1 + vx1 * 0.7 * T2 + (gr.depth - 0.5) * 4 * S;
    const rad = gr.r * S;
    let px: number;
    let py: number;
    let flying = true;
    if (dt < T0) {
      px = mouthX + vx * dt;
      py = mouthY + vy * dt + 0.5 * G * dt * dt;
    } else if (dt < T0 + T1) {
      const u = dt - T0;
      px = x1 + vx1 * u;
      py = surface(px, g) - gr.r * 0.5 * S - (vb1 * u - 0.5 * G * u * u);
    } else if (dt < T0 + T1 + T2) {
      const u = dt - T0 - T1;
      px = x1 + vx1 * T1 + vx1 * 0.7 * u;
      py = surface(px, g) - gr.r * 0.5 * S - (vb2 * u - 0.5 * G * u * u);
    } else {
      px = xr;
      py = surface(xr, g) - gr.r * 0.4 * S;
      flying = false;
    }
    disc(x, px, py, Math.max(1.3, rad), 'rgba(255,255,255,0.97)');
    if (flying && gr.twinkle > 0.7) {
      const f = Math.pow(Math.max(0, Math.sin(tt * 18 + gr.twinkle * 40)), 8);
      star(x, px, py, rad * 3.2, f * 0.9);
    }
  }
  // glints on the heap
  if (g > 0.2) {
    for (let k = 0; k < 6; k++) {
      const gx = mx + (rnd(k, 51) - 0.5) * sigma * 2.4;
      const f = Math.pow(Math.max(0, Math.sin(tt * 4.2 + k * 2.3)), 10);
      star(x, gx, surface(gx, g) - 1.5 * S, 5 * S, f * 0.95 * clamp01(g * 2));
    }
  }

  /* shaker: tips in, jiggles, tips out */
  if (shakerIn > 0.01 && shakerOut < 0.99) {
    x.save();
    x.globalAlpha = 1 - shakerOut;
    const lift = (1 - clamp01(shakerIn)) * -40 * S - shakerOut * 40 * S;
    x.translate(pivX, pivY + lift);
    x.rotate(theta * (1 - shakerOut));
    x.scale(S, S);
    x.fillStyle = 'rgb(236,246,250)';
    rr(x, -14, -26, 28, 46, 6);
    x.fill();
    x.fillStyle = 'rgba(' + p0(pal) + ',0.95)';
    rr(x, -16, -32, 32, 10, 4);
    x.fill();
    x.fillStyle = 'rgba(30,70,90,0.8)';
    for (const hx of [-7, 0, 7]) disc(x, hx, -27, 1.4, 'rgba(30,70,90,0.85)');
    x.fillStyle = 'rgba(255,255,255,0.7)';
    x.fillRect(-9, -18, 3, 28);
    x.restore();
  }

  /* payoff: three pictograms pop in, then snap together with a sparkle */
  const R = Math.min(0.075 * W, 0.17 * H);
  const snap = smooth((tt - 5.65) / 0.3);
  const over = 1 + 0.12 * Math.sin(clamp01((tt - 5.65) / 0.45) * Math.PI) * (tt > 5.65 ? 1 : 0);
  const cxMid = W * 0.34;
  const cy = H * 0.2;
  for (let i = 0; i < 3; i++) {
    const pop = easeBack((tt - (4.4 + i * 0.35)) / 0.45);
    if (pop <= 0.01) continue;
    const spreadX = cxMid + (i - 1) * W * 0.21;
    const tightX = cxMid + (i - 1) * R * 2.15;
    const bx = lerp(spreadX, tightX, snap);
    x.save();
    x.translate(bx, cy);
    x.scale(pop * over, pop * over);
    glow(x, 0, 0, R * 1.9, '255,255,255', 0.22);
    disc(x, 0, 0, R * 1.08, 'rgba(10,28,40,0.78)');
    x.strokeStyle = 'rgba(255,255,255,0.85)';
    x.lineWidth = Math.max(1.2, R * 0.08);
    x.beginPath();
    x.arc(0, 0, R * 1.08, 0, TAU);
    x.stroke();
    pictogram(x, i, R * 0.9);
    x.restore();
    if (opts?.reveal === true && pop > 0.6) {
      x.fillStyle = 'rgba(255,255,255,' + Math.min(1, pop).toFixed(2) + ')';
      x.font = '800 ' + Math.max(9, Math.round(11 * S)) + 'px system-ui, sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'top';
      x.fillText(LABELS[i] ?? '', bx, cy + R * 1.2);
    }
  }
  // sparkle burst where the three snap together
  const burst = (tt - 5.95) / 0.7;
  if (burst > 0 && burst < 1.2) {
    for (let k = 0; k < 14; k++) {
      const a = rnd(k, 61) * TAU;
      const dist = (R * 0.6 + rnd(k, 62) * R * 2.4) * easeOut(burst);
      const jx = cxMid + (k % 2 === 0 ? -1 : 1) * R * 1.07 * (k % 4 < 2 ? 1 : 0);
      star(x, jx + Math.cos(a) * dist, cy + Math.sin(a) * dist, (3 + rnd(k, 63) * 4) * S, (1 - clamp01(burst)) * 0.95);
    }
  }
  if (tt > 6.15) {
    const f = Math.pow(Math.max(0, Math.sin((tt - 6.15) * 7)), 6);
    star(x, cxMid - R * 1.1, cy - R * 0.9, 8 * S, f);
    star(x, cxMid + R * 1.1, cy + R * 0.6, 6 * S, Math.pow(Math.max(0, Math.sin((tt - 6.3) * 7)), 6));
  }

  /* loop seam: fade in from dark at the start, out at the end */
  const veil = still ? 0 : Math.max(1 - clamp01(tt / 0.35), clamp01((tt - (PERIOD - 0.4)) / 0.4));
  if (veil > 0.01) {
    x.fillStyle = 'rgba(7,6,15,' + veil.toFixed(3) + ')';
    x.fillRect(0, 0, W, H);
  }
};
