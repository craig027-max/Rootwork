/**
 * Root garden map helpers — tier islands along a path on Home.
 * Face labels use the tier name only (Starter / Builder / …), never
 * Wondral year labels or "Tier N ·" chrome on the bed itself.
 */
import { TIERS, type TierNum } from '../../data/roots';
import type { MenuItem, TierItem } from './menu';

/** Ordered tier beds from the live menu (main list + tucked). */
export function gardenTierBeds(items: MenuItem[], tucked: TierItem[] = []): TierItem[] {
  const beds: TierItem[] = [];
  for (const it of [...items, ...tucked]) {
    if (it.kind === 'tier') beds.push(it);
  }
  return beds.sort((a, b) => a.t - b.t);
}

/** Mode tiles that stay first-class above the garden path. */
export function gardenModeTiles(items: MenuItem[]): MenuItem[] {
  return items.filter((it) => it.kind === 'mode');
}

/** Kid-facing bed title — tier name only (Starter, Builder, …). */
export function gardenBedName(t: TierNum): string {
  return TIERS[t - 1]?.n ?? 'Starter';
}

/** Progress ring face — owned/total, or a lock mark. */
export function gardenRingLabel(bed: TierItem): string {
  if (bed.locked) return '🔒';
  if (bed.pct === 100) return '✓';
  return `${bed.done}/${bed.total}`;
}

/** Progress copy under the ring — never a price or buy CTA. */
export function gardenBedSub(bed: TierItem, opts: { playNow?: boolean } = {}): string {
  if (bed.missName) return `Missed ${bed.missName} · remember`;
  if (bed.locked) return 'Locked';
  if (opts.playNow) return 'Play here';
  if (bed.resumeName) return `Next · ${bed.resumeName}`;
  if (bed.pct === 100) return `${bed.done} of ${bed.total} · done`;
  if (bed.done === 0) return `${bed.total} roots`;
  return `${bed.done} of ${bed.total}`;
}

/** True when the bed chrome must not mention money or store CTAs. */
export function gardenBedIsKidSafe(text: string): boolean {
  return !/\$\d|add to cart|choose single|stripe/i.test(text);
}
