import { PALETTES, ROOTS } from '../../src/data/roots';
import { SCENES, type SceneFn } from '../../src/ui/scenes';
import { sceneForRoot } from '../../src/ui/sceneForRoot';
import { fingerprintDistance, metricsFromImageData, type FrameMetrics } from './metrics';

const BG = '#07060f';

type Size = { name: string; w: number; h: number };

const SIZES: Size[] = [
  { name: 'phone', w: 320, h: 180 },
  { name: 'tablet', w: 480, h: 270 },
];

export type SceneAuditRow = {
  key: string;
  roots: string[];
  pal: [string, string];
  still: FrameMetrics;
  mid: FrameMetrics;
  flags: string[];
  duplicateOf: string | null;
};

function usedSceneMap(): Map<string, string[]> {
  const map = new Map<string, string[]>();
  for (const r of ROOTS) {
    const key = sceneForRoot(r);
    map.set(key, [...(map.get(key) ?? []), r.root]);
  }
  return map;
}

function paletteForRoots(roots: string[]): [string, string] {
  const root = ROOTS.find((r) => roots.includes(r.root));
  const palKey = root?.pal ?? 'violet';
  const p = PALETTES[palKey] ?? PALETTES.violet ?? PALETTES.green!;
  return p.pal as [string, string];
}

function drawFrame(
  fn: SceneFn,
  w: number,
  h: number,
  t: number,
  pal: [string, string],
  still: boolean,
): ImageData {
  const canvas = document.createElement('canvas');
  const dpr = 2;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  fn(ctx, w, h, t, pal, { still });
  ctx.restore();
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

function downsampleMetrics(data: ImageData, srcW: number, srcH: number): FrameMetrics {
  const canvas = document.createElement('canvas');
  canvas.width = srcW;
  canvas.height = srcH;
  const ctx = canvas.getContext('2d')!;
  const tmp = document.createElement('canvas');
  tmp.width = data.width;
  tmp.height = data.height;
  tmp.getContext('2d')!.putImageData(data, 0, 0);
  ctx.drawImage(tmp, 0, 0, srcW, srcH);
  return metricsFromImageData(ctx.getImageData(0, 0, srcW, srcH), srcW, srcH);
}

function capturePng(
  fn: SceneFn,
  w: number,
  h: number,
  t: number,
  pal: [string, string],
  still: boolean,
): string {
  const canvas = document.createElement('canvas');
  const dpr = 2;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, w, h);
  fn(ctx, w, h, t, pal, { still });
  return canvas.toDataURL('image/png');
}

function emptyMetrics(flags: string[]): FrameMetrics {
  return { coverage: 0, meanLumaDelta: 0, centerOffset: 0, fingerprint: '', flags };
}

const BG_RGB = { r: 7, g: 6, b: 15 };

function visibleBounds(data: ImageData, w: number, h: number): { minX: number; minY: number; maxX: number; maxY: number } | null {
  const bgL = 0.2126 * BG_RGB.r + 0.7152 * BG_RGB.g + 0.0722 * BG_RGB.b;
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  let any = false;
  const dw = data.width;
  const dh = data.height;
  for (let y = 0; y < dh; y++) {
    for (let x = 0; x < dw; x++) {
      const i = (y * dw + x) * 4;
      const a = data.data[i + 3]! / 255;
      const cr = data.data[i]! * a + BG_RGB.r * (1 - a);
      const cg = data.data[i + 1]! * a + BG_RGB.g * (1 - a);
      const cb = data.data[i + 2]! * a + BG_RGB.b * (1 - a);
      const delta = Math.abs(0.2126 * cr + 0.7152 * cg + 0.0722 * cb - bgL);
      if (delta < 10) continue;
      any = true;
      const lx = (x / dw) * w;
      const ly = (y / dh) * h;
      if (lx < minX) minX = lx;
      if (ly < minY) minY = ly;
      if (lx > maxX) maxX = lx;
      if (ly > maxY) maxY = ly;
    }
  }
  if (!any) return null;
  return { minX, minY, maxX, maxY };
}

export type EdgeClipRow = {
  key: string;
  size: string;
  edges: string[];
  bounds: { minX: number; minY: number; maxX: number; maxY: number };
};

function scanEdgeClips(): EdgeClipRow[] {
  const used = usedSceneMap();
  const out: EdgeClipRow[] = [];
  const margin = 1.5;
  for (const key of [...used.keys()].sort()) {
    const fn = SCENES[key];
    if (!fn) continue;
    const pal = paletteForRoots(used.get(key) ?? []);
    for (const size of SIZES) {
      const data = drawFrame(fn, size.w, size.h, 0, pal, true);
      const b = visibleBounds(data, size.w, size.h);
      if (!b) continue;
      const spanX = b.maxX - b.minX;
      const spanY = b.maxY - b.minY;
      if (spanX < size.w * 0.12 || spanY < size.h * 0.12) continue;
      const edges: string[] = [];
      if (b.minY < margin && spanY < size.h * 0.9) edges.push('top');
      if (b.maxY > size.h - margin && spanY < size.h * 0.9) edges.push('bottom');
      if (b.minX < margin && spanX < size.w * 0.9) edges.push('left');
      if (b.maxX > size.w - margin && spanX < size.w * 0.9) edges.push('right');
      if (edges.length) out.push({ key, size: size.name, edges, bounds: b });
    }
  }
  return out;
}

function auditUsedScenes(): SceneAuditRow[] {
  const phone = SIZES[0]!;
  const used = usedSceneMap();
  const keys = [...used.keys()].sort();
  const rows: SceneAuditRow[] = [];

  for (const key of keys) {
    const fn = SCENES[key];
    if (!fn) continue;
    const roots = used.get(key) ?? [];
    const pal = paletteForRoots(roots);
    let stillData: ImageData;
    let midData: ImageData;
    try {
      stillData = drawFrame(fn, phone.w, phone.h, 0, pal, true);
      midData = drawFrame(fn, phone.w, phone.h, 2.5, pal, false);
    } catch (err) {
      rows.push({
        key,
        roots,
        pal,
        still: emptyMetrics(['error']),
        mid: emptyMetrics(['error']),
        flags: ['error'],
        duplicateOf: null,
      });
      console.error(key, err);
      continue;
    }
    const still = downsampleMetrics(stillData, phone.w, phone.h);
    const mid = downsampleMetrics(midData, phone.w, phone.h);
    const flags = new Set<string>([
      ...still.flags.map((f) => `still:${f}`),
      ...mid.flags.map((f) => `mid:${f}`),
    ]);
    rows.push({
      key,
      roots,
      pal,
      still,
      mid,
      flags: [...flags],
      duplicateOf: null,
    });
  }

  const fpStill = rows.map((r) => r.still.fingerprint);
  for (let i = 0; i < rows.length; i++) {
    for (let j = 0; j < i; j++) {
      if (rows[i]!.key === rows[j]!.key) continue;
      const d = fingerprintDistance(fpStill[i]!, fpStill[j]!);
      if (
        d <= 4 &&
        rows[i]!.still.coverage < 0.92 &&
        rows[j]!.still.coverage < 0.92
      ) {
        rows[i]!.flags.push('still:near-duplicate');
        rows[i]!.duplicateOf = rows[j]!.key;
        break;
      }
    }
  }

  return rows;
}

async function exportCaptures(keys: string[], mode: 'still' | 'mid'): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  const t = mode === 'still' ? 0 : 2.5;
  const still = mode === 'still';
  const used = usedSceneMap();
  for (const key of keys) {
    const fn = SCENES[key];
    if (!fn) continue;
    const pal = paletteForRoots(used.get(key) ?? []);
    for (const size of SIZES) {
      out[`${key}__${size.name}__${mode}`] = capturePng(fn, size.w, size.h, t, pal, still);
    }
  }
  return out;
}

declare global {
  interface Window {
    __sceneAuditReady: boolean;
    __sceneAuditRows: () => SceneAuditRow[];
    __sceneAuditShots: (keys: string[], mode: 'still' | 'mid') => Promise<Record<string, string>>;
    __sceneAuditContact: () => string;
    __sceneAuditUsedCount: () => number;
    __sceneAuditEdgeClips: () => EdgeClipRow[];
  }
}

window.__sceneAuditReady = false;
window.__sceneAuditRows = auditUsedScenes;
window.__sceneAuditShots = exportCaptures;
window.__sceneAuditUsedCount = () => usedSceneMap().size;
window.__sceneAuditEdgeClips = scanEdgeClips;
window.__sceneAuditContact = () => {
  const keys = [...usedSceneMap().keys()].sort();
  const cols = 8;
  const thumbW = 160;
  const thumbH = 90;
  const labelH = 18;
  const rows = Math.ceil(keys.length / cols);
  const canvas = document.createElement('canvas');
  canvas.width = cols * thumbW;
  canvas.height = rows * (thumbH + labelH);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#c8c4d8';
  ctx.font = '11px system-ui,sans-serif';
  ctx.textAlign = 'center';
  const used = usedSceneMap();

  keys.forEach((key, i) => {
    const fn = SCENES[key];
    if (!fn) return;
    const pal = paletteForRoots(used.get(key) ?? []);
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = col * thumbW;
    const y = row * (thumbH + labelH);
    const shot = document.createElement('canvas');
    shot.width = thumbW * 2;
    shot.height = thumbH * 2;
    const sctx = shot.getContext('2d')!;
    sctx.setTransform(2, 0, 0, 2, 0, 0);
    sctx.fillStyle = BG;
    sctx.fillRect(0, 0, thumbW, thumbH);
    fn(sctx, thumbW, thumbH, 0, pal, { still: true });
    ctx.drawImage(shot, x, y, thumbW, thumbH);
    ctx.fillText(key, x + thumbW / 2, y + thumbH + 14);
  });
  return canvas.toDataURL('image/png');
};

const status = document.getElementById('status');
if (status) {
  status.textContent = `Ready — ${usedSceneMap().size} used scenes (${ROOTS.length} roots)`;
}
window.__sceneAuditReady = true;