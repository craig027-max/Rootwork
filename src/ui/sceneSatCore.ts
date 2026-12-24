/**
 * Meaning-true scenes for the SAT / ACT core-roots batch.
 * Keep drawings glanceable: one motion that says the root.
 */
import { TAU, disc, glow, line, p0, p1, person, rr, type SceneFn } from './sceneUtil';

/** A spear of light piercing a wall — through. */
export const through: SceneFn = (x, W, H, t, pal) => {
  const wallX = W * 0.55;
  x.fillStyle = `rgba(${p0(pal)},0.45)`;
  rr(x, wallX, H * 0.22, W * 0.1, H * 0.56, 4);
  x.fill();
  const travel = ((t * 0.35) % 1);
  const tip = W * 0.18 + travel * W * 0.62;
  x.strokeStyle = `rgba(${p1(pal)},0.95)`;
  x.lineWidth = 5;
  x.lineCap = 'round';
  line(x, tip - W * 0.28, H * 0.5, tip, H * 0.5);
  x.fillStyle = `rgba(${p1(pal)},0.95)`;
  x.beginPath();
  x.moveTo(tip + 10, H * 0.5);
  x.lineTo(tip - 4, H * 0.44);
  x.lineTo(tip - 4, H * 0.56);
  x.closePath();
  x.fill();
  glow(x, tip, H * 0.5, 14, p1(pal), 0.14);
};

/** Two posts standing side by side — beside. */
export const beside: SceneFn = (x, W, H, t, pal) => {
  const bob = Math.sin(t * 2) * 3;
  x.fillStyle = `rgba(${p0(pal)},0.9)`;
  rr(x, W * 0.32, H * 0.3 + bob, 22, H * 0.42, 6);
  x.fill();
  x.fillStyle = `rgba(${p1(pal)},0.9)`;
  rr(x, W * 0.55, H * 0.3 - bob, 22, H * 0.42, 6);
  x.fill();
  glow(x, W * 0.44, H * 0.5, 12, p1(pal), 0.1);
};

/** A flag past a hill crest — beyond. */
export const beyond: SceneFn = (x, W, H, t, pal) => {
  const crest = H * 0.55;
  x.fillStyle = `rgba(${p0(pal)},0.4)`;
  x.beginPath();
  x.moveTo(0, H);
  x.lineTo(0, crest + 20);
  x.quadraticCurveTo(W * 0.35, crest - 40, W * 0.55, crest + 10);
  x.lineTo(W, crest + 30);
  x.lineTo(W, H);
  x.closePath();
  x.fill();
  const wave = Math.sin(t * 3) * 4;
  x.strokeStyle = `rgba(${p1(pal)},0.95)`;
  x.lineWidth = 3;
  line(x, W * 0.72, crest - 10, W * 0.72, crest - 55);
  x.fillStyle = `rgba(${p1(pal)},0.95)`;
  x.beginPath();
  x.moveTo(W * 0.72, crest - 55);
  x.lineTo(W * 0.72 + 22 + wave, crest - 45);
  x.lineTo(W * 0.72, crest - 35);
  x.closePath();
  x.fill();
  glow(x, W * 0.74, crest - 45, 12, p1(pal), 0.12);
};

/** A crown settling onto a pedestal — upon. */
export const upon: SceneFn = (x, W, H, t, pal) => {
  const drop = ((t * 0.32) % 1);
  const y = H * 0.2 + drop * H * 0.28;
  x.fillStyle = `rgba(${p0(pal)},0.55)`;
  rr(x, W * 0.35, H * 0.58, W * 0.3, 18, 4);
  x.fill();
  rr(x, W * 0.4, H * 0.62, W * 0.2, H * 0.18, 4);
  x.fill();
  x.fillStyle = `rgba(${p1(pal)},0.95)`;
  x.beginPath();
  x.moveTo(W * 0.38, y + 18);
  x.lineTo(W * 0.42, y);
  x.lineTo(W * 0.5, y + 12);
  x.lineTo(W * 0.58, y);
  x.lineTo(W * 0.62, y + 18);
  x.closePath();
  x.fill();
  glow(x, W * 0.5, y + 8, 14, p1(pal), 0.12);
};

/** A spark glowing inside a ring — within. */
export const within: SceneFn = (x, W, H, t, pal) => {
  const cx = W / 2,
    cy = H / 2;
  const pulse = 0.7 + 0.3 * Math.sin(t * 2.4);
  x.strokeStyle = `rgba(${p0(pal)},0.9)`;
  x.lineWidth = 5;
  x.beginPath();
  x.arc(cx, cy, Math.min(W, H) * 0.28, 0, TAU);
  x.stroke();
  disc(x, cx, cy, 10 * pulse, `rgba(${p1(pal)},0.95)`);
  glow(x, cx, cy, 18, p1(pal), 0.16);
};

/** An arrow reversing along a path — back. */
export const back: SceneFn = (x, W, H, t, pal) => {
  const travel = ((t * 0.35) % 1);
  const tip = W * 0.78 - travel * W * 0.5;
  x.strokeStyle = `rgba(${p0(pal)},0.35)`;
  x.lineWidth = 3;
  line(x, W * 0.2, H * 0.5, W * 0.8, H * 0.5);
  x.strokeStyle = `rgba(${p1(pal)},0.95)`;
  x.lineWidth = 5;
  x.lineCap = 'round';
  line(x, tip, H * 0.5, tip + W * 0.22, H * 0.5);
  x.fillStyle = `rgba(${p1(pal)},0.95)`;
  x.beginPath();
  x.moveTo(tip - 10, H * 0.5);
  x.lineTo(tip + 4, H * 0.44);
  x.lineTo(tip + 4, H * 0.56);
  x.closePath();
  x.fill();
};

/** A rubber band pulled between two posts — stretch. */
export const stretch: SceneFn = (x, W, H, t, pal) => {
  const pull = 0.5 + 0.5 * Math.sin(t * 1.8);
  const left = W * 0.22;
  const right = W * 0.55 + pull * W * 0.22;
  x.fillStyle = `rgba(${p0(pal)},0.9)`;
  rr(x, left - 8, H * 0.32, 16, H * 0.36, 4);
  x.fill();
  rr(x, right - 8, H * 0.32, 16, H * 0.36, 4);
  x.fill();
  x.strokeStyle = `rgba(${p1(pal)},0.95)`;
  x.lineWidth = 4;
  x.beginPath();
  x.moveTo(left + 8, H * 0.5);
  x.quadraticCurveTo((left + right) / 2, H * 0.5 + 18 * pull, right - 8, H * 0.5);
  x.stroke();
  glow(x, (left + right) / 2, H * 0.5, 12, p1(pal), 0.1);
};

/** Liquid streaming from a tilted cup — pour. */
export const pour: SceneFn = (x, W, H, t, pal) => {
  const tilt = 0.35 + 0.1 * Math.sin(t * 2);
  x.save();
  x.translate(W * 0.42, H * 0.36);
  x.rotate(tilt);
  x.strokeStyle = `rgba(${p0(pal)},0.95)`;
  x.lineWidth = 4;
  rr(x, -22, -10, 44, 36, 6);
  x.stroke();
  x.restore();
  const drip = ((t * 0.5) % 1);
  disc(x, W * 0.58, H * 0.42 + drip * H * 0.28, 6, `rgba(${p1(pal)},${1 - drip * 0.5})`);
  x.fillStyle = `rgba(${p1(pal)},0.35)`;
  rr(x, W * 0.48, H * 0.72, W * 0.22, 14, 4);
  x.fill();
};

/** Two discs locking together — stick. */
export const stick: SceneFn = (x, W, H, t, pal) => {
  const close = 0.5 + 0.5 * Math.sin(t * 1.6);
  const gap = 28 * (1 - close);
  disc(x, W * 0.5 - 18 - gap / 2, H * 0.5, 20, `rgba(${p0(pal)},0.9)`);
  disc(x, W * 0.5 + 18 + gap / 2, H * 0.5, 20, `rgba(${p1(pal)},0.9)`);
  glow(x, W * 0.5, H * 0.5, 16, p1(pal), 0.12 * close);
};

/** A bell ringing with a flash — warn. */
export const warn: SceneFn = (x, W, H, t, pal) => {
  const shake = Math.sin(t * 10) * 3;
  x.fillStyle = `rgba(${p0(pal)},0.9)`;
  x.beginPath();
  x.moveTo(W * 0.5 + shake, H * 0.28);
  x.lineTo(W * 0.35 + shake, H * 0.55);
  x.lineTo(W * 0.65 + shake, H * 0.55);
  x.closePath();
  x.fill();
  disc(x, W * 0.5 + shake, H * 0.6, 6, `rgba(${p1(pal)},0.95)`);
  const ring = (t * 1.4) % 1;
  x.strokeStyle = `rgba(${p1(pal)},${1 - ring})`;
  x.lineWidth = 3;
  x.beginPath();
  x.arc(W * 0.5, H * 0.48, 20 + ring * 30, 0, TAU);
  x.stroke();
};

/** One block sliding away from a pair — separate. */
export const separate: SceneFn = (x, W, H, t, pal) => {
  const travel = ((t * 0.3) % 1);
  const leave = travel < 0.7 ? travel / 0.7 : 1;
  x.fillStyle = `rgba(${p0(pal)},0.9)`;
  rr(x, W * 0.28, H * 0.4, 28, 36, 5);
  x.fill();
  rr(x, W * 0.4, H * 0.4, 28, 36, 5);
  x.fill();
  x.fillStyle = `rgba(${p1(pal)},0.95)`;
  rr(x, W * 0.52 + leave * W * 0.22, H * 0.4, 28, 36, 5);
  x.fill();
};

/** A figure dashing away from a flash — flee. */
export const flee: SceneFn = (x, W, H, t, pal) => {
  const run = ((t * 0.4) % 1) * W * 0.35;
  disc(x, W * 0.22, H * 0.42, 16, `rgba(${p0(pal)},0.5)`);
  glow(x, W * 0.22, H * 0.42, 20, p0(pal), 0.15);
  person(x, W * 0.4 + run, H * 0.78, p1(pal), t * 3);
  for (let i = 0; i < 4; i++) {
    const q = (t * 0.8 + i * 0.2) % 1;
    disc(x, W * 0.4 + run - 10 - q * 30, H * 0.78 - 4, 2, `rgba(${p1(pal)},${1 - q})`);
  }
};

/** A kite climbing toward the top — high. */
export const high: SceneFn = (x, W, H, t, pal) => {
  const climb = 0.55 + 0.35 * Math.sin(t * 1.2);
  const kx = W * 0.55;
  const ky = H * (0.7 - climb * 0.45);
  x.strokeStyle = `rgba(${p0(pal)},0.5)`;
  x.lineWidth = 2;
  line(x, W * 0.28, H * 0.82, kx, ky);
  x.fillStyle = `rgba(${p1(pal)},0.95)`;
  x.beginPath();
  x.moveTo(kx, ky - 18);
  x.lineTo(kx + 16, ky);
  x.lineTo(kx, ky + 18);
  x.lineTo(kx - 16, ky);
  x.closePath();
  x.fill();
  glow(x, kx, ky, 12, p1(pal), 0.12);
};

/** A capital letter drawn stroke by stroke — letter. */
export const letter: SceneFn = (x, W, H, t, pal, opts) => {
  const draw = opts?.still ? 1 : (t * 0.35) % 1;
  x.strokeStyle = `rgba(${p1(pal)},0.95)`;
  x.lineWidth = 8;
  x.lineCap = 'round';
  x.lineJoin = 'round';
  x.beginPath();
  x.moveTo(W * 0.35, H * 0.7);
  if (draw > 0.15) x.lineTo(W * 0.5, H * 0.28);
  if (draw > 0.45) x.lineTo(W * 0.65, H * 0.7);
  x.stroke();
  if (draw > 0.7) {
    x.beginPath();
    x.moveTo(W * 0.42, H * 0.52);
    x.lineTo(W * 0.58, H * 0.52);
    x.stroke();
  }
  glow(x, W * 0.5, H * 0.48, 14, p1(pal), 0.1);
};

/** A hand pressing a big action button — do. */
export const doScene: SceneFn = (x, W, H, t, pal) => {
  const press = 0.5 + 0.5 * Math.sin(t * 2.2);
  const by = H * 0.48 + press * 6;
  disc(x, W * 0.5, by, 28, `rgba(${p0(pal)},0.9)`);
  disc(x, W * 0.5, by, 16, `rgba(${p1(pal)},0.95)`);
  x.fillStyle = `rgba(${p1(pal)},0.85)`;
  rr(x, W * 0.58, by - 10, 34, 18, 8);
  x.fill();
  glow(x, W * 0.5, by, 16, p1(pal), 0.12);
};

/** One of two tiles flipping to a different face — other. */
export const other: SceneFn = (x, W, H, t, pal) => {
  const flip = ((t * 0.4) % 1);
  x.fillStyle = `rgba(${p0(pal)},0.9)`;
  rr(x, W * 0.22, H * 0.35, W * 0.24, H * 0.3, 8);
  x.fill();
  const w = W * 0.24 * Math.abs(Math.cos(flip * Math.PI));
  x.fillStyle = flip < 0.5 ? `rgba(${p0(pal)},0.9)` : `rgba(${p1(pal)},0.95)`;
  rr(x, W * 0.58 + (W * 0.24 - w) / 2, H * 0.35, Math.max(w, 4), H * 0.3, 8);
  x.fill();
};

/** A hammer striking an anvil — work. */
export const work: SceneFn = (x, W, H, t, pal) => {
  const swing = 0.5 + 0.5 * Math.sin(t * 3);
  x.fillStyle = `rgba(${p0(pal)},0.85)`;
  rr(x, W * 0.35, H * 0.58, W * 0.3, 18, 4);
  x.fill();
  rr(x, W * 0.44, H * 0.64, W * 0.12, H * 0.14, 3);
  x.fill();
  x.save();
  x.translate(W * 0.55, H * 0.4);
  x.rotate(-0.8 + swing * 1.2);
  x.fillStyle = `rgba(${p1(pal)},0.95)`;
  rr(x, -6, -40, 12, 44, 3);
  x.fill();
  rr(x, -14, -48, 28, 14, 4);
  x.fill();
  x.restore();
  if (swing > 0.85) glow(x, W * 0.5, H * 0.58, 14, p1(pal), 0.18);
};

/** Two discs drifting close together — near. */
export const near: SceneFn = (x, W, H, t, pal) => {
  const close = 0.5 + 0.5 * Math.sin(t * 1.5);
  const gap = 40 * (1 - close) + 8;
  disc(x, W * 0.5 - gap, H * 0.5, 18, `rgba(${p0(pal)},0.9)`);
  disc(x, W * 0.5 + gap, H * 0.5, 18, `rgba(${p1(pal)},0.9)`);
  glow(x, W * 0.5, H * 0.5, 12, p1(pal), 0.1 * close);
};

/** Beams radiating from a bright center — ray. */
export const ray: SceneFn = (x, W, H, t, pal) => {
  const cx = W / 2,
    cy = H / 2;
  disc(x, cx, cy, 14, `rgba(${p1(pal)},0.95)`);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + t * 0.4;
    const len = 40 + 12 * Math.sin(t * 2 + i);
    x.strokeStyle = `rgba(${p0(pal)},0.85)`;
    x.lineWidth = 3;
    line(x, cx + Math.cos(a) * 18, cy + Math.sin(a) * 18, cx + Math.cos(a) * (18 + len), cy + Math.sin(a) * (18 + len));
  }
  glow(x, cx, cy, 20, p1(pal), 0.16);
};

/** A sun climbing above a horizon line — rise. */
export const rise: SceneFn = (x, W, H, t, pal) => {
  const climb = ((t * 0.25) % 1);
  const y = H * 0.72 - climb * H * 0.35;
  x.strokeStyle = `rgba(${p0(pal)},0.7)`;
  x.lineWidth = 3;
  line(x, W * 0.1, H * 0.62, W * 0.9, H * 0.62);
  disc(x, W * 0.5, y, 22, `rgba(${p1(pal)},0.95)`);
  glow(x, W * 0.5, y, 22, p1(pal), 0.14);
};

/** A warning drop with a slash mark — poison. */
export const poison: SceneFn = (x, W, H, t, pal) => {
  const pulse = 0.7 + 0.3 * Math.sin(t * 2.5);
  x.fillStyle = `rgba(${p0(pal)},0.9)`;
  x.beginPath();
  x.moveTo(W * 0.5, H * 0.28);
  x.bezierCurveTo(W * 0.7, H * 0.45, W * 0.68, H * 0.7, W * 0.5, H * 0.72);
  x.bezierCurveTo(W * 0.32, H * 0.7, W * 0.3, H * 0.45, W * 0.5, H * 0.28);
  x.fill();
  x.strokeStyle = `rgba(${p1(pal)},${pulse})`;
  x.lineWidth = 5;
  x.lineCap = 'round';
  line(x, W * 0.38, H * 0.38, W * 0.62, H * 0.62);
  glow(x, W * 0.5, H * 0.5, 16, p1(pal), 0.12);
};

/** A simple standing figure with broad shoulders — man. */
export const manScene: SceneFn = (x, W, H, t, pal) => {
  const bob = Math.sin(t * 2) * 2;
  disc(x, W * 0.5, H * 0.32 + bob, 16, `rgba(${p1(pal)},0.95)`);
  x.fillStyle = `rgba(${p0(pal)},0.9)`;
  rr(x, W * 0.38, H * 0.42 + bob, W * 0.24, H * 0.28, 8);
  x.fill();
  x.strokeStyle = `rgba(${p0(pal)},0.9)`;
  x.lineWidth = 6;
  line(x, W * 0.32, H * 0.48 + bob, W * 0.22, H * 0.62 + bob);
  line(x, W * 0.68, H * 0.48 + bob, W * 0.78, H * 0.62 + bob);
};

/** A simple standing figure with a skirt line — woman. */
export const womanScene: SceneFn = (x, W, H, t, pal) => {
  const bob = Math.sin(t * 2 + 1) * 2;
  disc(x, W * 0.5, H * 0.3 + bob, 16, `rgba(${p1(pal)},0.95)`);
  x.fillStyle = `rgba(${p0(pal)},0.9)`;
  x.beginPath();
  x.moveTo(W * 0.42, H * 0.42 + bob);
  x.lineTo(W * 0.58, H * 0.42 + bob);
  x.lineTo(W * 0.66, H * 0.72 + bob);
  x.lineTo(W * 0.34, H * 0.72 + bob);
  x.closePath();
  x.fill();
};

/** Scattered pieces snapping into one circle — whole. */
export const whole: SceneFn = (x, W, H, t, pal) => {
  const join = 0.5 + 0.5 * Math.sin(t * 1.4);
  const cx = W / 2,
    cy = H / 2;
  const r = Math.min(W, H) * 0.22;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU - Math.PI / 2;
    const spread = (1 - join) * 28;
    const ox = Math.cos(a) * spread;
    const oy = Math.sin(a) * spread;
    x.fillStyle = i % 2 ? `rgba(${p1(pal)},0.9)` : `rgba(${p0(pal)},0.9)`;
    x.beginPath();
    x.moveTo(cx + ox, cy + oy);
    x.arc(cx + ox, cy + oy, r, a - 0.2, a + TAU / 4 + 0.2);
    x.closePath();
    x.fill();
  }
};

/** A frame showing a mirrored shape — image. */
export const image: SceneFn = (x, W, H, t, pal) => {
  const shimmer = 0.5 + 0.5 * Math.sin(t * 2);
  x.strokeStyle = `rgba(${p0(pal)},0.95)`;
  x.lineWidth = 5;
  rr(x, W * 0.28, H * 0.26, W * 0.44, H * 0.48, 6);
  x.stroke();
  x.fillStyle = `rgba(${p1(pal)},${0.35 + shimmer * 0.35})`;
  x.beginPath();
  x.moveTo(W * 0.38, H * 0.58);
  x.lineTo(W * 0.48, H * 0.4);
  x.lineTo(W * 0.62, H * 0.58);
  x.closePath();
  x.fill();
  disc(x, W * 0.58, H * 0.38, 8, `rgba(${p1(pal)},0.9)`);
};

/** A small badge sliding into a big badge slot — in place of. */
export const deputy: SceneFn = (x, W, H, t, pal) => {
  const slide = ((t * 0.3) % 1);
  const travel = slide < 0.75 ? slide / 0.75 : 1;
  x.strokeStyle = `rgba(${p0(pal)},0.7)`;
  x.lineWidth = 4;
  rr(x, W * 0.38, H * 0.32, W * 0.28, H * 0.36, 8);
  x.stroke();
  x.fillStyle = `rgba(${p1(pal)},0.95)`;
  rr(x, W * 0.18 + travel * W * 0.28, H * 0.4, W * 0.2, H * 0.2, 6);
  x.fill();
  glow(x, W * 0.28 + travel * W * 0.28, H * 0.5, 12, p1(pal), 0.12);
};

/** A person wearing a labeled hat — one who. */
export const oneWho: SceneFn = (x, W, H, t, pal) => {
  const bob = Math.sin(t * 2.1) * 2;
  person(x, W * 0.5, H * 0.78 + bob * 0.2, p0(pal), t);
  x.fillStyle = `rgba(${p1(pal)},0.95)`;
  rr(x, W * 0.5 - 18, H * 0.28 + bob, 36, 14, 4);
  x.fill();
  x.beginPath();
  x.moveTo(W * 0.5 - 10, H * 0.28 + bob);
  x.lineTo(W * 0.5, H * 0.18 + bob);
  x.lineTo(W * 0.5 + 10, H * 0.28 + bob);
  x.closePath();
  x.fill();
};

/** Parts clicking together into a finished block — make. */
export const make: SceneFn = (x, W, H, t, pal) => {
  const join = 0.5 + 0.5 * Math.sin(t * 1.7);
  const gap = (1 - join) * 20;
  x.fillStyle = `rgba(${p0(pal)},0.9)`;
  rr(x, W * 0.32, H * 0.38 - gap, 36, 28, 5);
  x.fill();
  rr(x, W * 0.5, H * 0.38 + gap, 36, 28, 5);
  x.fill();
  x.fillStyle = `rgba(${p1(pal)},0.95)`;
  rr(x, W * 0.38, H * 0.55, 48, 28, 5);
  x.fill();
  if (join > 0.85) glow(x, W * 0.5, H * 0.5, 16, p1(pal), 0.14);
};
