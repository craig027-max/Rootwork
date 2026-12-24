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
  sampleRoot: string | null;
  pal: [string, string];
  still: FrameMetrics;
  mid: FrameMetrics;
  flags: string[];
  duplicateOf: string | null;
};

function paletteForScene(key: string): [string, string] {
  const root = ROOTS.find((r) => sceneForRoot(r) === key) ?? ROOTS.find((r) => r.scene === key);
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

function auditAll(): SceneAuditRow[] {
  const phone = SIZES[0]!;
  const keys = Object.keys(SCENES).sort();
  const rows: SceneAuditRow[] = [];

  for (const key of keys) {
    const fn = SCENES[key]!;
    const pal = paletteForScene(key);
    let stillData: ImageData;
    let midData: ImageData;
    try {
      stillData = drawFrame(fn, phone.w, phone.h, 0, pal, true);
      midData = drawFrame(fn, phone.w, phone.h, 2.5, pal, false);
    } catch (err) {
      rows.push({
        key,
        sampleRoot: ROOTS.find((r) => sceneForRoot(r) === key)?.root ?? null,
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
    const sample = ROOTS.find((r) => sceneForRoot(r) === key);
    rows.push({
      key,
      sampleRoot: sample?.root ?? null,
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
      const d = fingerprintDistance(fpStill[i]!, fpStill[j]!);
      if (
        d <= 4 &&
        rows[i]!.still.coverage < 0.92 &&
        rows[j]!.still.coverage < 0.92 &&
        rows[i]!.key !== rows[j]!.key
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
  for (const key of keys) {
    const fn = SCENES[key]!;
    const pal = paletteForScene(key);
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
    __sceneAuditContact: (keys: string[]) => string;
  }
}

window.__sceneAuditReady = false;
window.__sceneAuditRows = auditAll;
window.__sceneAuditShots = exportCaptures;
window.__sceneAuditContact = (keys: string[]) => {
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

  keys.forEach((key, i) => {
    const fn = SCENES[key]!;
    const pal = paletteForScene(key);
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
  status.textContent = `Ready — ${Object.keys(SCENES).length} scenes registered`;
}
window.__sceneAuditReady = true;