/**
 * Meaning-true scenes for roots that used to share a generic picture.
 * Port = carry, Trans = across, then free-set / most-shared groups.
 */
import { TAU, disc, glow, line, p0, p1, person, rr, type SceneFn } from './sceneUtil';

/** A kid carrying a backpack — Port means carry. */
export const carry: SceneFn = (x, W, H, t, pal) => {
  const bob = Math.sin(t * 2.4) * 3;
  const px = W * 0.42 + Math.sin(t * 1.1) * (W * 0.04);
  const foot = H * 0.78;
  person(x, px, foot + bob * 0.15, p0(pal), t * 2.2);
  // Backpack
  const by = foot - 46 + bob;
  x.fillStyle = `rgba(${p1(pal)},0.85)`;
  rr(x, px + 6, by - 10, 22, 28, 5);
  x.fill();
  x.strokeStyle = `rgba(${p1(pal)},1)`;
  x.lineWidth = 2;
  rr(x, px + 6, by - 10, 22, 28, 5);
  x.stroke();
  x.beginPath();
  x.moveTo(px + 10, by - 10);
  x.quadraticCurveTo(px + 17, by - 20, px + 24, by - 10);
  x.stroke();
  // Motion dust
  x.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) {
    const q = (t * 0.7 + i * 0.18) % 1;
    disc(x, px - 18 - q * 40, foot - 4 - i * 3, 2.2, `rgba(${p0(pal)},${(1 - q) * 0.45})`);
  }
  x.globalCompositeOperation = 'source-over';
};

/** Crossing a bridge from one bank to the other — Trans means across. */
export const across: SceneFn = (x, W, H, t, pal) => {
  const waterY = H * 0.62;
  // Banks
  x.fillStyle = `rgba(${p0(pal)},0.35)`;
  x.beginPath();
  x.moveTo(0, waterY + 8);
  x.lineTo(W * 0.22, waterY - 10);
  x.lineTo(W * 0.22, H);
  x.lineTo(0, H);
  x.fill();
  x.beginPath();
  x.moveTo(W, waterY + 8);
  x.lineTo(W * 0.78, waterY - 10);
  x.lineTo(W * 0.78, H);
  x.lineTo(W, H);
  x.fill();
  // Water
  x.strokeStyle = `rgba(${p1(pal)},0.45)`;
  x.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) {
    const yy = waterY + 10 + i * 10;
    x.beginPath();
    for (let px = W * 0.2; px < W * 0.8; px += 8) {
      const wy = yy + Math.sin(px * 0.08 + t * 2 + i) * 2.5;
      if (px === W * 0.2) x.moveTo(px, wy);
      else x.lineTo(px, wy);
    }
    x.stroke();
  }
  // Bridge deck
  x.strokeStyle = `rgba(${p0(pal)},0.9)`;
  x.lineWidth = 4;
  line(x, W * 0.18, waterY - 8, W * 0.82, waterY - 8);
  x.lineWidth = 2;
  for (let i = 0; i <= 8; i++) {
    const bx = W * 0.18 + (W * 0.64 * i) / 8;
    line(x, bx, waterY - 8, bx, waterY + 18);
  }
  // Arch cables
  x.strokeStyle = `rgba(${p1(pal)},0.7)`;
  x.lineWidth = 2;
  x.beginPath();
  x.moveTo(W * 0.18, waterY - 8);
  x.quadraticCurveTo(W * 0.5, waterY - 70, W * 0.82, waterY - 8);
  x.stroke();
  // Walker crossing
  const p = (t * 0.18) % 1;
  const wx = W * 0.2 + p * W * 0.6;
  person(x, wx, waterY - 8, p1(pal), t * 3);
};

/** A living creature silhouette — Anim / Vit (life, living). */
export const alive: SceneFn = (x, W, H, t, pal) => {
  const cx = W * 0.5;
  const cy = H * 0.52;
  const breath = 1 + 0.04 * Math.sin(t * 2.2);
  // Soft life glow
  glow(x, cx, cy, Math.min(W, H) * 0.32, p1(pal), 0.22);
  // Body
  x.save();
  x.translate(cx, cy);
  x.scale(breath, breath);
  x.fillStyle = `rgba(${p0(pal)},0.75)`;
  x.beginPath();
  x.ellipse(0, 4, 48, 28, 0, 0, TAU);
  x.fill();
  // Head
  disc(x, 44, -6, 16, `rgba(${p0(pal)},0.85)`);
  disc(x, 50, -10, 3.2, 'rgba(10,10,26,0.9)');
  // Ear
  x.beginPath();
  x.moveTo(38, -18);
  x.lineTo(32, -32);
  x.lineTo(46, -20);
  x.closePath();
  x.fill();
  // Legs
  x.strokeStyle = `rgba(${p0(pal)},0.9)`;
  x.lineWidth = 4;
  x.lineCap = 'round';
  const kick = Math.sin(t * 3) * 6;
  line(x, -28, 22, -34, 42);
  line(x, -10, 24, -8 + kick * 0.3, 44);
  line(x, 10, 24, 12 - kick * 0.3, 44);
  line(x, 28, 22, 36, 42);
  // Tail
  x.beginPath();
  x.moveTo(-46, 0);
  x.quadraticCurveTo(-70, -10 + Math.sin(t * 3) * 8, -78, 8);
  x.stroke();
  x.restore();
  // Heartbeat spark
  const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
  glow(x, cx + 6, cy - 2, 10 + pulse * 8, p1(pal), 0.25 + pulse * 0.35);
};

/** Thrown object arcing — Ject means throw. */
export const throwScene: SceneFn = (x, W, H, t, pal) => {
  const p = (t * 0.35) % 1;
  const x0 = W * 0.18;
  const x1 = W * 0.82;
  const px = x0 + (x1 - x0) * p;
  const py = H * 0.62 - Math.sin(p * Math.PI) * H * 0.38;
  // Thrower
  person(x, W * 0.16, H * 0.78, p0(pal), 0.4);
  x.strokeStyle = `rgba(${p0(pal)},0.85)`;
  x.lineWidth = 3;
  line(x, W * 0.16, H * 0.55, W * 0.28, H * 0.42);
  // Arc ghost
  x.setLineDash([5, 6]);
  x.strokeStyle = `rgba(${p1(pal)},0.35)`;
  x.lineWidth = 1.5;
  x.beginPath();
  for (let i = 0; i <= 20; i++) {
    const u = i / 20;
    const ax = x0 + (x1 - x0) * u;
    const ay = H * 0.62 - Math.sin(u * Math.PI) * H * 0.38;
    if (i === 0) x.moveTo(ax, ay);
    else x.lineTo(ax, ay);
  }
  x.stroke();
  x.setLineDash([]);
  disc(x, px, py, 10, `rgba(${p1(pal)},0.95)`);
  glow(x, px, py, 22, p1(pal), 0.35);
};

/** Envelope flying outward — Miss means send. */
export const send: SceneFn = (x, W, H, t, pal) => {
  const p = (t * 0.28) % 1;
  const px = W * 0.22 + p * W * 0.55;
  const py = H * 0.48 - Math.sin(p * Math.PI) * 18;
  // Source dish
  x.strokeStyle = `rgba(${p0(pal)},0.7)`;
  x.lineWidth = 3;
  x.beginPath();
  x.arc(W * 0.18, H * 0.55, 28, -1.1, 1.1);
  x.stroke();
  disc(x, W * 0.14, H * 0.55, 6, `rgba(${p0(pal)},0.9)`);
  // Envelope
  x.fillStyle = `rgba(${p1(pal)},0.85)`;
  rr(x, px - 18, py - 12, 36, 24, 3);
  x.fill();
  x.strokeStyle = `rgba(${p1(pal)},1)`;
  x.lineWidth = 2;
  rr(x, px - 18, py - 12, 36, 24, 3);
  x.stroke();
  x.beginPath();
  x.moveTo(px - 18, py - 12);
  x.lineTo(px, py + 2);
  x.lineTo(px + 18, py - 12);
  x.stroke();
  // Wake dashes
  for (let i = 1; i <= 3; i++) {
    const a = Math.max(0, 1 - p - i * 0.08);
    x.strokeStyle = `rgba(${p0(pal)},${a * 0.5})`;
    line(x, px - 22 - i * 14, py, px - 14 - i * 14, py);
  }
};

/** Birds / figures migrating — Migr means move / wander. */
export const migrate: SceneFn = (x, W, H, t, pal) => {
  // Ground path
  x.strokeStyle = `rgba(${p0(pal)},0.35)`;
  x.lineWidth = 2;
  x.setLineDash([8, 8]);
  x.beginPath();
  x.moveTo(W * 0.08, H * 0.72);
  x.quadraticCurveTo(W * 0.5, H * 0.58, W * 0.92, H * 0.72);
  x.stroke();
  x.setLineDash([]);
  for (let i = 0; i < 4; i++) {
    const p = (t * 0.15 + i * 0.22) % 1;
    const px = W * 0.1 + p * W * 0.8;
    const py = H * 0.7 - Math.sin(p * Math.PI) * H * 0.12 - i * 4;
    const col = i % 2 ? p1(pal) : p0(pal);
    // V-bird
    x.strokeStyle = `rgba(${col},0.9)`;
    x.lineWidth = 2.4;
    x.lineCap = 'round';
    const flap = Math.sin(t * 6 + i) * 6;
    line(x, px, py, px - 12, py - 4 - flap);
    line(x, px, py, px + 12, py - 4 + flap);
  }
};

/** Door opening with someone arriving — Ven means come. */
export const arrive: SceneFn = (x, W, H, t, pal) => {
  const doorX = W * 0.62;
  const doorY = H * 0.22;
  const doorW = Math.min(W * 0.22, 70);
  const doorH = H * 0.55;
  // Doorframe
  x.strokeStyle = `rgba(${p0(pal)},0.8)`;
  x.lineWidth = 3;
  rr(x, doorX, doorY, doorW, doorH, 4);
  x.stroke();
  // Opening door
  const open = 0.35 + 0.25 * Math.sin(t * 1.2);
  x.fillStyle = `rgba(${p0(pal)},0.35)`;
  x.beginPath();
  x.moveTo(doorX, doorY);
  x.lineTo(doorX + doorW * open, doorY + 6);
  x.lineTo(doorX + doorW * open, doorY + doorH - 6);
  x.lineTo(doorX, doorY + doorH);
  x.closePath();
  x.fill();
  // Person walking in
  const p = 0.35 + 0.15 * Math.sin(t * 1.2);
  person(x, doorX - 30 - p * 20, H * 0.78, p1(pal), t * 2);
  // Welcome spark
  glow(x, doorX + doorW * 0.45, doorY + doorH * 0.4, 28, p1(pal), 0.25);
};

/** Path leading away — Cede means go / yield. */
export const depart: SceneFn = (x, W, H, t, pal) => {
  const p = (t * 0.2) % 1;
  // Path tapering to horizon
  x.fillStyle = `rgba(${p0(pal)},0.2)`;
  x.beginPath();
  x.moveTo(W * 0.28, H * 0.85);
  x.lineTo(W * 0.72, H * 0.85);
  x.lineTo(W * 0.54, H * 0.28);
  x.lineTo(W * 0.46, H * 0.28);
  x.closePath();
  x.fill();
  x.strokeStyle = `rgba(${p0(pal)},0.7)`;
  x.lineWidth = 2;
  line(x, W * 0.28, H * 0.85, W * 0.46, H * 0.28);
  line(x, W * 0.72, H * 0.85, W * 0.54, H * 0.28);
  const px = W * 0.5;
  const py = H * 0.78 - p * H * 0.42;
  const sc = 1 - p * 0.55;
  x.save();
  x.translate(px, py);
  x.scale(sc, sc);
  person(x, 0, 0, p1(pal), t * 2.5);
  x.restore();
};

/** Figure bearing a load on the shoulders — Fer means carry / bear. */
export const burden: SceneFn = (x, W, H, t, pal) => {
  const bob = Math.sin(t * 2) * 2;
  const px = W * 0.5;
  const foot = H * 0.8;
  person(x, px, foot + bob * 0.1, p0(pal), t * 1.8);
  // Beam / load across shoulders
  const ly = foot - 58 + bob;
  x.strokeStyle = `rgba(${p1(pal)},0.95)`;
  x.lineWidth = 5;
  x.lineCap = 'round';
  line(x, px - 48, ly, px + 48, ly);
  // Weights
  x.fillStyle = `rgba(${p1(pal)},0.8)`;
  rr(x, px - 58, ly - 6, 16, 22, 3);
  x.fill();
  rr(x, px + 42, ly - 6, 16, 22, 3);
  x.fill();
};

/** Shaking figure with dread rays — Phobia means fear. */
export const fear: SceneFn = (x, W, H, t, pal) => {
  const shake = Math.sin(t * 18) * 3;
  const px = W * 0.38 + shake;
  person(x, px, H * 0.78, p0(pal), 0);
  // Hands up
  x.strokeStyle = `rgba(${p0(pal)},0.9)`;
  x.lineWidth = 3;
  line(x, px, H * 0.52, px - 16, H * 0.38);
  line(x, px, H * 0.52, px + 14, H * 0.36);
  // Dread shape
  const cx = W * 0.72;
  const cy = H * 0.36;
  glow(x, cx, cy, 50, p1(pal), 0.2);
  x.fillStyle = `rgba(${p1(pal)},0.55)`;
  x.beginPath();
  x.moveTo(cx, cy - 36);
  x.bezierCurveTo(cx + 34, cy - 10, cx + 28, cy + 30, cx, cy + 40);
  x.bezierCurveTo(cx - 28, cy + 30, cx - 34, cy - 10, cx, cy - 36);
  x.fill();
  disc(x, cx - 8, cy, 4, 'rgba(10,10,26,0.9)');
  disc(x, cx + 10, cy, 4, 'rgba(10,10,26,0.9)');
};

/** Spinning swirl of energy — Mania means madness / craze. */
export const craze: SceneFn = (x, W, H, t, pal) => {
  const cx = W / 2;
  const cy = H / 2;
  for (let i = 0; i < 10; i++) {
    const a = t * 2.4 + (i / 10) * TAU;
    const r = 20 + i * 10;
    x.strokeStyle = `rgba(${i % 2 ? p1(pal) : p0(pal)},${0.35 + (i % 3) * 0.15})`;
    x.lineWidth = 3;
    x.beginPath();
    x.arc(cx, cy, r, a, a + 1.4);
    x.stroke();
  }
  // Wild eyes face
  disc(x, cx, cy, 22, `rgba(${p0(pal)},0.75)`);
  disc(x, cx - 8, cy - 2, 5, 'rgba(250,250,255,0.95)');
  disc(x, cx + 8, cy - 2, 5, 'rgba(250,250,255,0.95)');
  disc(x, cx - 8, cy - 2, 2.2, 'rgba(10,10,26,0.95)');
  disc(x, cx + 8, cy - 2, 2.2, 'rgba(10,10,26,0.95)');
  x.strokeStyle = `rgba(${p1(pal)},0.9)`;
  x.lineWidth = 2;
  x.beginPath();
  x.arc(cx, cy + 8, 8, 0.15, Math.PI - 0.15);
  x.stroke();
};

/** Open book with a glowing idea — Soph means wisdom. */
export const wisdom: SceneFn = (x, W, H, t, pal) => {
  const cx = W / 2;
  const cy = H * 0.58;
  // Book
  x.fillStyle = `rgba(${p0(pal)},0.55)`;
  x.beginPath();
  x.moveTo(cx, cy - 8);
  x.quadraticCurveTo(cx - 70, cy - 20, cx - 78, cy + 36);
  x.lineTo(cx, cy + 48);
  x.closePath();
  x.fill();
  x.fillStyle = `rgba(${p1(pal)},0.45)`;
  x.beginPath();
  x.moveTo(cx, cy - 8);
  x.quadraticCurveTo(cx + 70, cy - 20, cx + 78, cy + 36);
  x.lineTo(cx, cy + 48);
  x.closePath();
  x.fill();
  x.strokeStyle = `rgba(${p0(pal)},0.9)`;
  x.lineWidth = 2;
  line(x, cx, cy - 8, cx, cy + 48);
  // Rising light / idea
  const rise = (t * 0.4) % 1;
  glow(x, cx, cy - 40 - rise * 30, 28 + rise * 10, p1(pal), 0.45 * (1 - rise * 0.5));
  disc(x, cx, cy - 48 - rise * 28, 7, `rgba(${p1(pal)},0.95)`);
};

/** Lit lamp / knowing spark — Cogn / Sci means know. */
export const know: SceneFn = (x, W, H, t, pal) => {
  const cx = W / 2;
  const cy = H * 0.58;
  // Lamp base
  x.fillStyle = `rgba(${p0(pal)},0.7)`;
  rr(x, cx - 16, cy + 10, 32, 18, 4);
  x.fill();
  x.fillStyle = `rgba(${p0(pal)},0.55)`;
  x.beginPath();
  x.moveTo(cx - 28, cy + 10);
  x.lineTo(cx + 28, cy + 10);
  x.lineTo(cx + 18, cy - 24);
  x.lineTo(cx - 18, cy - 24);
  x.closePath();
  x.fill();
  const pulse = 0.55 + 0.45 * Math.sin(t * 2.5);
  glow(x, cx, cy - 36, 40 + pulse * 12, p1(pal), 0.35 * pulse);
  disc(x, cx, cy - 36, 10, `rgba(${p1(pal)},${0.7 + pulse * 0.25})`);
};

/** Abstract psyche swirl around a head — Psych. */
export const psyche: SceneFn = (x, W, H, t, pal) => {
  const cx = W / 2;
  const cy = H * 0.48;
  disc(x, cx, cy, 28, `rgba(${p0(pal)},0.8)`);
  // Shoulders
  x.fillStyle = `rgba(${p0(pal)},0.55)`;
  rr(x, cx - 36, cy + 26, 72, 40, 20);
  x.fill();
  for (let i = 0; i < 6; i++) {
    const a = t * 1.4 + (i / 6) * TAU;
    const r = 48 + Math.sin(t * 2 + i) * 8;
    glow(x, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.7, 12, i % 2 ? p1(pal) : p0(pal), 0.4);
  }
};

/** Branching nerves — Neuro. */
export const nerve: SceneFn = (x, W, H, t, pal) => {
  const cx = W * 0.3;
  const cy = H * 0.5;
  function branch(x0: number, y0: number, ang: number, len: number, depth: number): void {
    if (depth <= 0 || len < 8) return;
    const x1 = x0 + Math.cos(ang) * len;
    const y1 = y0 + Math.sin(ang) * len;
    const pulse = 0.4 + 0.6 * Math.abs(Math.sin(t * 3 + depth + ang));
    x.strokeStyle = `rgba(${depth % 2 ? p1(pal) : p0(pal)},${0.35 + pulse * 0.5})`;
    x.lineWidth = Math.max(1, depth * 0.9);
    line(x, x0, y0, x1, y1);
    disc(x, x1, y1, 2.2, `rgba(${p1(pal)},${pulse})`);
    branch(x1, y1, ang - 0.55, len * 0.68, depth - 1);
    branch(x1, y1, ang + 0.5, len * 0.64, depth - 1);
  }
  branch(cx, cy, 0.15, 70, 4);
};

/** Linked memory nodes — Mnem means memory. */
export const memory: SceneFn = (x, W, H, t, pal) => {
  const nodes = [
    [0.28, 0.35],
    [0.55, 0.28],
    [0.72, 0.48],
    [0.48, 0.62],
    [0.3, 0.7],
    [0.62, 0.75],
  ] as const;
  for (let i = 0; i < nodes.length; i++) {
    const [ax, ay] = nodes[i]!;
    const [bx, by] = nodes[(i + 1) % nodes.length]!;
    x.strokeStyle = `rgba(${p0(pal)},0.35)`;
    x.lineWidth = 1.5;
    line(x, W * ax, H * ay, W * bx, H * by);
  }
  nodes.forEach(([nx, ny], i) => {
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2 + i);
    glow(x, W * nx, H * ny, 14 + pulse * 6, p1(pal), 0.3 * pulse);
    disc(x, W * nx, H * ny, 6, `rgba(${i % 2 ? p1(pal) : p0(pal)},0.9)`);
  });
};

/** Soft pulse of feeling — Sent / Path. */
export const feel: SceneFn = (x, W, H, t, pal) => {
  const cx = W / 2;
  const cy = H * 0.48;
  const beat = 1 + 0.08 * Math.max(0, Math.sin(t * 2.8));
  for (let i = 0; i < 3; i++) {
    const p = (t * 0.45 + i / 3) % 1;
    x.strokeStyle = `rgba(${p1(pal)},${(1 - p) * 0.55})`;
    x.lineWidth = 2;
    x.beginPath();
    x.arc(cx, cy, 30 + p * 70, 0, TAU);
    x.stroke();
  }
  x.save();
  x.translate(cx, cy);
  x.scale(beat * 0.9, beat * 0.9);
  x.fillStyle = `rgba(${p0(pal)},0.9)`;
  x.beginPath();
  x.moveTo(0, 22);
  x.bezierCurveTo(-32, -8, -30, -36, 0, -16);
  x.bezierCurveTo(30, -36, 32, -8, 0, 22);
  x.fill();
  x.restore();
};

/** Droplet of blood — Hemo / Sangu. */
export const blood: SceneFn = (x, W, H, t, pal) => {
  const cx = W / 2;
  const dropY = H * 0.22 + ((t * 40) % (H * 0.45));
  x.fillStyle = `rgba(${p0(pal)},0.9)`;
  x.beginPath();
  x.moveTo(cx, dropY - 22);
  x.bezierCurveTo(cx + 18, dropY - 4, cx + 16, dropY + 18, cx, dropY + 26);
  x.bezierCurveTo(cx - 16, dropY + 18, cx - 18, dropY - 4, cx, dropY - 22);
  x.fill();
  glow(x, cx, dropY, 28, p0(pal), 0.3);
  // Pool
  x.fillStyle = `rgba(${p0(pal)},0.45)`;
  x.beginPath();
  x.ellipse(cx, H * 0.82, 50, 12, 0, 0, TAU);
  x.fill();
};

/** Two figures linked by a heart spark — Phil means love. */
export const love: SceneFn = (x, W, H, t, pal) => {
  person(x, W * 0.32, H * 0.78, p0(pal), t);
  person(x, W * 0.68, H * 0.78, p1(pal), t + 1);
  const cx = W / 2;
  const cy = H * 0.38;
  const beat = 1 + 0.1 * Math.max(0, Math.sin(t * 3));
  x.save();
  x.translate(cx, cy);
  x.scale(beat * 0.55, beat * 0.55);
  x.fillStyle = `rgba(${p1(pal)},0.95)`;
  x.beginPath();
  x.moveTo(0, 22);
  x.bezierCurveTo(-28, -6, -26, -32, 0, -14);
  x.bezierCurveTo(26, -32, 28, -6, 0, 22);
  x.fill();
  x.restore();
};

/** Handshake / seal — Cred / Fid means trust. */
export const trust: SceneFn = (x, W, H, t, pal) => {
  const cy = H * 0.52;
  // Two hands clasping
  x.fillStyle = `rgba(${p0(pal)},0.75)`;
  rr(x, W * 0.22, cy - 10, 70, 28, 12);
  x.fill();
  x.fillStyle = `rgba(${p1(pal)},0.75)`;
  rr(x, W * 0.42, cy - 6, 70, 28, 12);
  x.fill();
  x.strokeStyle = `rgba(${p0(pal)},0.9)`;
  x.lineWidth = 2;
  rr(x, W * 0.22, cy - 10, 70, 28, 12);
  x.stroke();
  x.strokeStyle = `rgba(${p1(pal)},0.9)`;
  rr(x, W * 0.42, cy - 6, 70, 28, 12);
  x.stroke();
  const pulse = 0.5 + 0.5 * Math.sin(t * 2);
  glow(x, W * 0.5, cy, 24 + pulse * 8, p1(pal), 0.25);
};

/** Linked rings — Gam means marriage / bond. */
export const bond: SceneFn = (x, W, H, t, pal) => {
  const cx = W / 2;
  const cy = H / 2;
  const spin = t * 0.6;
  for (const [dx, col] of [
    [-22, p0(pal)],
    [22, p1(pal)],
  ] as const) {
    x.strokeStyle = `rgba(${col},0.9)`;
    x.lineWidth = 6;
    x.beginPath();
    x.ellipse(cx + dx, cy, 34, 34, spin * (dx < 0 ? 1 : -1) * 0.05, 0, TAU);
    x.stroke();
  }
  glow(x, cx, cy, 20, p1(pal), 0.25 + 0.2 * Math.sin(t * 2));
};

/** Soft halo / shrine — Sanct means holy. */
export const holy: SceneFn = (x, W, H, t, pal) => {
  const cx = W / 2;
  const cy = H * 0.55;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + t * 0.3;
    x.strokeStyle = `rgba(${p1(pal)},0.45)`;
    x.lineWidth = 2;
    line(x, cx + Math.cos(a) * 28, cy - 50 + Math.sin(a) * 8, cx + Math.cos(a) * 52, cy - 78 + Math.sin(a) * 12);
  }
  glow(x, cx, cy - 60, 40, p1(pal), 0.35);
  // Pedestal
  x.fillStyle = `rgba(${p0(pal)},0.55)`;
  rr(x, cx - 40, cy, 80, 18, 4);
  x.fill();
  rr(x, cx - 28, cy + 18, 56, 40, 4);
  x.fill();
};

/** Two figures joining — Co / Greg. */
export const together: SceneFn = (x, W, H, t, pal) => {
  const gap = 36 + Math.sin(t * 1.5) * 6;
  person(x, W / 2 - gap, H * 0.78, p0(pal), t);
  person(x, W / 2 + gap, H * 0.78, p1(pal), t + 1);
  x.strokeStyle = `rgba(${p1(pal)},0.7)`;
  x.lineWidth = 2;
  x.setLineDash([4, 4]);
  line(x, W / 2 - gap + 10, H * 0.55, W / 2 + gap - 10, H * 0.55);
  x.setLineDash([]);
};

/** Tall figure with staff — Patr means father. */
export const father: SceneFn = (x, W, H, t, pal) => {
  person(x, W * 0.45, H * 0.8, p0(pal), 0);
  // Child
  x.save();
  x.translate(W * 0.62, H * 0.8);
  x.scale(0.65, 0.65);
  person(x, 0, 0, p1(pal), t);
  x.restore();
  // Hand on shoulder feel
  x.strokeStyle = `rgba(${p0(pal)},0.8)`;
  x.lineWidth = 3;
  line(x, W * 0.45, H * 0.55, W * 0.58, H * 0.58);
};

/** Protective adult + small figure — Mater means mother. */
export const mother: SceneFn = (x, W, H, t, pal) => {
  person(x, W * 0.48, H * 0.8, p0(pal), 0);
  // Embrace arc
  x.strokeStyle = `rgba(${p1(pal)},0.7)`;
  x.lineWidth = 3;
  x.beginPath();
  x.arc(W * 0.48, H * 0.58, 34, 0.2, Math.PI - 0.2);
  x.stroke();
  x.save();
  x.translate(W * 0.48, H * 0.62);
  x.scale(0.5, 0.5);
  person(x, 0, 40, p1(pal), t);
  x.restore();
  glow(x, W * 0.48, H * 0.45, 30, p1(pal), 0.2);
};

/** Standing human silhouette — Anthro means human. */
export const human: SceneFn = (x, W, H, t, pal) => {
  const bob = Math.sin(t * 1.6) * 2;
  person(x, W / 2, H * 0.82 + bob * 0.1, p0(pal), 0);
  // Vitruvian rings
  x.strokeStyle = `rgba(${p1(pal)},0.45)`;
  x.lineWidth = 1.6;
  x.beginPath();
  x.arc(W / 2, H * 0.48, 70, 0, TAU);
  x.stroke();
  x.beginPath();
  x.arc(W / 2, H * 0.48, 48, 0, TAU);
  x.stroke();
};

/** Crowd of many figures — Dem means people. */
export const crowd: SceneFn = (x, W, H, t, pal) => {
  const rows = [
    [0.2, 0.55, 0.65],
    [0.35, 0.5, 0.78],
    [0.55, 0.58, 0.7],
    [0.7, 0.52, 0.8],
    [0.82, 0.6, 0.72],
    [0.28, 0.72, 0.85],
    [0.48, 0.75, 0.9],
    [0.66, 0.7, 0.88],
  ] as const;
  rows.forEach(([nx, sc, foot], i) => {
    x.save();
    x.translate(W * nx, H * foot);
    x.scale(sc, sc);
    person(x, 0, 0, i % 2 ? p1(pal) : p0(pal), t + i);
    x.restore();
  });
};

/** Civic building with a figure — Civ means citizen. */
export const citizen: SceneFn = (x, W, H, t, pal) => {
  const bx = W * 0.55;
  const by = H * 0.35;
  x.fillStyle = `rgba(${p0(pal)},0.45)`;
  rr(x, bx - 50, by, 100, 90, 4);
  x.fill();
  // Columns
  for (let i = 0; i < 4; i++) {
    x.fillStyle = `rgba(${p1(pal)},0.55)`;
    x.fillRect(bx - 40 + i * 24, by + 20, 10, 70);
  }
  x.fillStyle = `rgba(${p0(pal)},0.7)`;
  x.beginPath();
  x.moveTo(bx - 58, by + 20);
  x.lineTo(bx, by - 16);
  x.lineTo(bx + 58, by + 20);
  x.closePath();
  x.fill();
  person(x, W * 0.28, H * 0.8, p1(pal), t);
};

/** Sprout from an egg / seed — Gen means birth. */
export const birth: SceneFn = (x, W, H, t, pal) => {
  const cx = W / 2;
  const cy = H * 0.62;
  // Seed / egg
  x.fillStyle = `rgba(${p0(pal)},0.7)`;
  x.beginPath();
  x.ellipse(cx, cy + 16, 28, 20, 0, 0, TAU);
  x.fill();
  // Sprout
  const grow = 0.6 + 0.4 * Math.sin(t * 1.5);
  x.strokeStyle = `rgba(${p1(pal)},0.9)`;
  x.lineWidth = 3;
  line(x, cx, cy + 4, cx, cy - 30 * grow);
  x.fillStyle = `rgba(${p1(pal)},0.8)`;
  x.beginPath();
  x.ellipse(cx - 12, cy - 28 * grow, 12, 7, -0.5, 0, TAU);
  x.ellipse(cx + 12, cy - 26 * grow, 12, 7, 0.5, 0, TAU);
  x.fill();
  glow(x, cx, cy - 20, 24, p1(pal), 0.25);
};

/** Animal face — Zoo means animal. */
export const beast: SceneFn = (x, W, H, t, pal) => {
  const cx = W / 2;
  const cy = H * 0.48;
  disc(x, cx, cy, 46, `rgba(${p0(pal)},0.75)`);
  // Ears
  x.fillStyle = `rgba(${p0(pal)},0.75)`;
  x.beginPath();
  x.moveTo(cx - 36, cy - 20);
  x.lineTo(cx - 58, cy - 52);
  x.lineTo(cx - 14, cy - 36);
  x.fill();
  x.beginPath();
  x.moveTo(cx + 36, cy - 20);
  x.lineTo(cx + 58, cy - 52);
  x.lineTo(cx + 14, cy - 36);
  x.fill();
  disc(x, cx - 14, cy - 4, 6, 'rgba(10,10,26,0.9)');
  disc(x, cx + 14, cy - 4, 6, 'rgba(10,10,26,0.9)');
  x.fillStyle = `rgba(${p1(pal)},0.85)`;
  x.beginPath();
  x.ellipse(cx, cy + 14, 12, 8, 0, 0, TAU);
  x.fill();
  const blink = Math.sin(t * 2) > 0.92;
  if (blink) {
    x.strokeStyle = 'rgba(10,10,26,0.9)';
    x.lineWidth = 2;
    line(x, cx - 20, cy - 4, cx - 8, cy - 4);
    line(x, cx + 8, cy - 4, cx + 20, cy - 4);
  }
};

/** Leaf unfurling from soil — Nat means born / nature birth. */
export const born: SceneFn = (x, W, H, t, pal) => {
  const cx = W / 2;
  x.fillStyle = `rgba(${p0(pal)},0.35)`;
  x.fillRect(0, H * 0.7, W, H * 0.3);
  const grow = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.3));
  x.strokeStyle = `rgba(${p1(pal)},0.9)`;
  x.lineWidth = 3;
  line(x, cx, H * 0.7, cx, H * 0.7 - 70 * grow);
  x.fillStyle = `rgba(${p1(pal)},0.75)`;
  x.beginPath();
  x.ellipse(cx - 16, H * 0.7 - 55 * grow, 16, 9, -0.6, 0, TAU);
  x.ellipse(cx + 18, H * 0.7 - 48 * grow, 16, 9, 0.55, 0, TAU);
  x.fill();
};

/** Tiny speck vs world — Min / Micro. */
export const tiny: SceneFn = (x, W, H, t, pal) => {
  // Big frame
  x.strokeStyle = `rgba(${p0(pal)},0.5)`;
  x.lineWidth = 2;
  rr(x, W * 0.12, H * 0.18, W * 0.76, H * 0.64, 8);
  x.stroke();
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.5);
  disc(x, W * 0.5, H * 0.5, 3 + pulse, `rgba(${p1(pal)},0.95)`);
  glow(x, W * 0.5, H * 0.5, 16, p1(pal), 0.35);
  // Magnifier
  x.strokeStyle = `rgba(${p1(pal)},0.85)`;
  x.lineWidth = 3;
  x.beginPath();
  x.arc(W * 0.62, H * 0.58, 26, 0, TAU);
  x.stroke();
  line(x, W * 0.62 + 18, H * 0.58 + 18, W * 0.74, H * 0.72);
};

/** Massive block filling the frame — Magn / Macro / Mega. */
export const huge: SceneFn = (x, W, H, t, pal) => {
  const pulse = 1 + 0.03 * Math.sin(t * 1.8);
  x.save();
  x.translate(W / 2, H / 2);
  x.scale(pulse, pulse);
  x.fillStyle = `rgba(${p0(pal)},0.55)`;
  rr(x, -W * 0.38, -H * 0.32, W * 0.76, H * 0.64, 10);
  x.fill();
  x.strokeStyle = `rgba(${p1(pal)},0.85)`;
  x.lineWidth = 3;
  rr(x, -W * 0.38, -H * 0.32, W * 0.76, H * 0.64, 10);
  x.stroke();
  x.restore();
  // Tiny person for scale
  person(x, W * 0.18, H * 0.82, p1(pal), 0);
};

/** Measuring stick with ticks — Metr means measure. */
export const measure: SceneFn = (x, W, H, t, pal) => {
  const y = H * 0.55;
  x.strokeStyle = `rgba(${p0(pal)},0.9)`;
  x.lineWidth = 5;
  line(x, W * 0.12, y, W * 0.88, y);
  x.lineWidth = 2;
  for (let i = 0; i <= 12; i++) {
    const tx = W * 0.12 + (W * 0.76 * i) / 12;
    const h = i % 3 === 0 ? 18 : 10;
    line(x, tx, y, tx, y - h);
  }
  const p = 0.5 + 0.5 * Math.sin(t * 1.4);
  const mx = W * 0.12 + W * 0.76 * p;
  x.strokeStyle = `rgba(${p1(pal)},0.95)`;
  x.lineWidth = 2;
  line(x, mx, y - 28, mx, y + 16);
  disc(x, mx, y - 28, 5, `rgba(${p1(pal)},0.95)`);
};

/** Dark blot / warning — Mal / Dys means bad. */
export const bad: SceneFn = (x, W, H, t, pal) => {
  const cx = W / 2;
  const cy = H / 2;
  const pulse = 0.85 + 0.15 * Math.sin(t * 3);
  x.fillStyle = `rgba(${p0(pal)},0.55)`;
  x.beginPath();
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU - Math.PI / 2;
    const r = (i % 2 === 0 ? 54 : 28) * pulse;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) x.moveTo(px, py);
    else x.lineTo(px, py);
  }
  x.closePath();
  x.fill();
  x.strokeStyle = `rgba(${p1(pal)},0.9)`;
  x.lineWidth = 3;
  x.stroke();
  x.fillStyle = `rgba(${p1(pal)},0.95)`;
  x.font = `800 ${Math.max(28, Math.min(W, H) * 0.18)}px ui-rounded, system-ui, sans-serif`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText('!', cx, cy + 2);
};

/** Mask peeling to show another face — Pseudo means false. */
export const falseScene: SceneFn = (x, W, H, t, pal) => {
  const cx = W / 2;
  const cy = H * 0.48;
  // True face
  disc(x, cx - 10, cy, 32, `rgba(${p0(pal)},0.7)`);
  disc(x, cx - 18, cy - 4, 4, 'rgba(10,10,26,0.9)');
  disc(x, cx - 2, cy - 4, 4, 'rgba(10,10,26,0.9)');
  // Mask lifting
  const lift = 10 + Math.sin(t * 1.5) * 8;
  x.fillStyle = `rgba(${p1(pal)},0.75)`;
  x.beginPath();
  x.ellipse(cx + 18, cy - lift, 30, 34, 0.2, 0, TAU);
  x.fill();
  disc(x, cx + 10, cy - lift - 4, 4, 'rgba(10,10,26,0.85)');
  disc(x, cx + 26, cy - lift - 4, 4, 'rgba(10,10,26,0.85)');
  x.strokeStyle = `rgba(${p1(pal)},0.9)`;
  x.lineWidth = 2;
  x.beginPath();
  x.arc(cx + 18, cy - lift + 8, 10, 0.2, Math.PI - 0.2);
  x.stroke();
};

/** Jagged dissonant spikes — Caco means bad / harsh. */
export const harsh: SceneFn = (x, W, H, t, pal) => {
  const cx = W / 2;
  const cy = H / 2;
  x.fillStyle = `rgba(${p0(pal)},0.55)`;
  x.beginPath();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + t * 0.4;
    const r = i % 2 === 0 ? 60 + Math.sin(t * 4 + i) * 8 : 22;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) x.moveTo(px, py);
    else x.lineTo(px, py);
  }
  x.closePath();
  x.fill();
  x.strokeStyle = `rgba(${p1(pal)},0.9)`;
  x.lineWidth = 2.5;
  x.stroke();
};

/** A barred word — In- means not. */
export const negate: SceneFn = (x, W, H, t, pal) => {
  const cx = W / 2;
  const cy = H * 0.48;
  x.fillStyle = `rgba(${p0(pal)},0.85)`;
  rr(x, cx - 48, cy - 18, 96, 36, 8);
  x.fill();
  x.fillStyle = `rgba(255,255,255,0.92)`;
  x.font = '700 16px ui-rounded, system-ui, sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText('YES', cx, cy);
  const sweep = 0.55 + 0.45 * Math.sin(t * 2.2);
  x.strokeStyle = `rgba(${p1(pal)},${0.55 + sweep * 0.4})`;
  x.lineWidth = 7;
  x.lineCap = 'round';
  line(x, cx - 40, cy + 14, cx + 40, cy - 14);
  glow(x, cx, cy, 22, p1(pal), 0.14);
};

/** A flipped tile from yes to no — Un means not. */
export const undo: SceneFn = (x, W, H, t, pal) => {
  const flip = (t * 0.35) % 1;
  const cx = W / 2;
  const cy = H * 0.5;
  x.save();
  x.translate(cx, cy);
  const scaleX = Math.cos(flip * Math.PI);
  x.scale(Math.max(0.08, Math.abs(scaleX)), 1);
  const face = scaleX >= 0 ? p0(pal) : p1(pal);
  x.fillStyle = `rgba(${face},0.9)`;
  rr(x, -36, -28, 72, 56, 8);
  x.fill();
  x.fillStyle = 'rgba(255,255,255,0.92)';
  x.font = '700 15px ui-rounded, system-ui, sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(scaleX >= 0 ? 'ON' : 'OFF', 0, 0);
  x.restore();
  glow(x, cx, cy, 18, p1(pal), 0.12);
};

/** An open palm blocking a path — Non means not. */
export const deny: SceneFn = (x, W, H, t, pal) => {
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
  x.strokeStyle = `rgba(${p0(pal)},0.45)`;
  x.lineWidth = 4;
  x.setLineDash([6, 8]);
  line(x, W * 0.12, H * 0.55, W * 0.55, H * 0.55);
  x.setLineDash([]);
  // Palm
  disc(x, W * 0.62, H * 0.52, 22 + pulse * 2, `rgba(${p1(pal)},0.92)`);
  for (let i = 0; i < 4; i++) {
    const a = -0.7 + i * 0.35;
    x.strokeStyle = `rgba(${p0(pal)},0.9)`;
    x.lineWidth = 5;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(W * 0.62 + Math.cos(a) * 8, H * 0.4);
    x.lineTo(W * 0.62 + Math.cos(a) * 8, H * 0.28 - i);
    x.stroke();
  }
  glow(x, W * 0.62, H * 0.48, 20, p1(pal), 0.14);
};

/** An earlier bead lit on a timeline — Ante means before. */
export const prior: SceneFn = (x, W, H, t, pal) => {
  const y = H * 0.55;
  const xs = [W * 0.22, W * 0.5, W * 0.78];
  x.strokeStyle = `rgba(${p0(pal)},0.4)`;
  x.lineWidth = 3;
  line(x, W * 0.12, y, W * 0.88, y);
  const pulse = 0.5 + 0.5 * Math.sin(t * 2);
  xs.forEach((px, i) => {
    const lit = i === 0;
    disc(x, px, y, lit ? 16 + pulse * 2 : 11, `rgba(${lit ? p1(pal) : p0(pal)},${lit ? 0.95 : 0.4})`);
  });
  x.fillStyle = `rgba(${p1(pal)},0.9)`;
  x.font = '600 12px ui-rounded, system-ui, sans-serif';
  x.textAlign = 'center';
  x.fillText('earlier', xs[0] ?? W * 0.22, y - 32);
};

/** An eye looking forward — Fore means before / ahead. */
export const ahead: SceneFn = (x, W, H, t, pal) => {
  const cx = W * 0.45;
  const cy = H * 0.48;
  const look = Math.sin(t * 1.3) * 6;
  x.strokeStyle = `rgba(${p0(pal)},0.9)`;
  x.lineWidth = 4;
  x.beginPath();
  x.ellipse(cx, cy, 42, 26, 0, 0, TAU);
  x.stroke();
  disc(x, cx + look, cy, 14, `rgba(${p1(pal)},0.95)`);
  disc(x, cx + look + 3, cy - 2, 5, 'rgba(10,10,26,0.9)');
  // Gaze arrow
  x.strokeStyle = `rgba(${p1(pal)},0.7)`;
  x.lineWidth = 3;
  line(x, cx + 48, cy, W * 0.82, cy);
  x.beginPath();
  x.moveTo(W * 0.82, cy);
  x.lineTo(W * 0.76, cy - 7);
  x.lineTo(W * 0.76, cy + 7);
  x.closePath();
  x.fillStyle = `rgba(${p1(pal)},0.85)`;
  x.fill();
  glow(x, cx + look, cy, 16, p1(pal), 0.12);
};

/** A stack past the mark — Over means too much. */
export const excess: SceneFn = (x, W, H, t, pal) => {
  const base = H * 0.78;
  const mark = H * 0.42;
  x.strokeStyle = `rgba(${p0(pal)},0.5)`;
  x.lineWidth = 2;
  x.setLineDash([4, 6]);
  line(x, W * 0.2, mark, W * 0.8, mark);
  x.setLineDash([]);
  const rise = ((t * 0.25) % 1) * 0.35;
  for (let i = 0; i < 5; i++) {
    const h = 18;
    const y = base - (i + 1) * h - rise * H * 0.25;
    x.fillStyle = `rgba(${i % 2 ? p1(pal) : p0(pal)},0.85)`;
    rr(x, W * 0.38, y, W * 0.24, h - 2, 3);
    x.fill();
  }
  glow(x, W * 0.5, mark, 14, p1(pal), 0.14);
};

/** A coin under a floorboard — Under means below. */
export const beneath: SceneFn = (x, W, H, t, pal) => {
  const floor = H * 0.46;
  x.fillStyle = `rgba(${p0(pal)},0.55)`;
  rr(x, W * 0.12, floor, W * 0.76, 14, 2);
  x.fill();
  x.strokeStyle = `rgba(${p0(pal)},0.9)`;
  x.lineWidth = 2;
  for (let i = 1; i < 4; i++) line(x, W * (0.12 + i * 0.19), floor, W * (0.12 + i * 0.19), floor + 14);
  const bob = Math.sin(t * 2) * 2;
  disc(x, W * 0.5, floor + 36 + bob, 12, `rgba(${p1(pal)},0.95)`);
  disc(x, W * 0.5, floor + 36 + bob, 6, `rgba(${p0(pal)},0.85)`);
  glow(x, W * 0.5, floor + 36, 14, p1(pal), 0.12);
};

/** A flag at the halfway mark — Mid means middle. */
export const halfway: SceneFn = (x, W, H, t, pal) => {
  const y = H * 0.6;
  x.strokeStyle = `rgba(${p0(pal)},0.85)`;
  x.lineWidth = 4;
  x.lineCap = 'round';
  line(x, W * 0.12, y, W * 0.88, y);
  disc(x, W * 0.12, y, 6, `rgba(${p0(pal)},0.9)`);
  disc(x, W * 0.88, y, 6, `rgba(${p0(pal)},0.9)`);
  const wave = Math.sin(t * 2.2) * 3;
  x.strokeStyle = `rgba(${p1(pal)},0.95)`;
  x.lineWidth = 3;
  line(x, W * 0.5, y, W * 0.5, y - 48);
  x.fillStyle = `rgba(${p1(pal)},0.9)`;
  x.beginPath();
  x.moveTo(W * 0.5, y - 48);
  x.lineTo(W * 0.64, y - 40 + wave);
  x.lineTo(W * 0.5, y - 30);
  x.closePath();
  x.fill();
  glow(x, W * 0.5, y - 24, 14, p1(pal), 0.12);
};

/** A basket overflowing — Ous means full of. */
export const laden: SceneFn = (x, W, H, t, pal) => {
  const bob = Math.sin(t * 1.6) * 2;
  x.strokeStyle = `rgba(${p0(pal)},0.9)`;
  x.lineWidth = 4;
  x.lineJoin = 'round';
  x.beginPath();
  x.moveTo(W * 0.3, H * 0.48);
  x.lineTo(W * 0.34, H * 0.78);
  x.lineTo(W * 0.66, H * 0.78);
  x.lineTo(W * 0.7, H * 0.48);
  x.stroke();
  for (let i = 0; i < 5; i++) {
    const a = -0.6 + i * 0.3;
    disc(
      x,
      W * 0.5 + Math.cos(a) * 28,
      H * 0.42 + Math.sin(a) * 10 + bob,
      8 + (i % 2),
      `rgba(${i % 2 ? p1(pal) : p0(pal)},0.9)`,
    );
  }
  glow(x, W * 0.5, H * 0.4, 16, p1(pal), 0.12);
};
