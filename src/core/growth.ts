/**
 * Sprout growth reward — the kid's plant avatar climbs seed → tree as they
 * own (complete) more roots. Thresholds scale with the live catalog size so
 * a 26-root trial and a 350-root catalog both feel paced. Pure + Date-free
 * so unit tests lock the math without I/O. Stage is derived from owned count;
 * no extra storage keys.
 */

export const GROWTH_STAGES = ['seed', 'sprout', 'sapling', 'young-tree', 'tree'] as const;

export type GrowthStageId = (typeof GROWTH_STAGES)[number];

export interface GrowthStageDef {
  id: GrowthStageId;
  label: string;
  emoji: string;
}

/** Kid-facing plant marks — emoji is the icon system (see DESIGN_SYSTEM). */
export const GROWTH_STAGE_DEFS: readonly GrowthStageDef[] = [
  { id: 'seed', label: 'Seed', emoji: '🌰' },
  { id: 'sprout', label: 'Sprout', emoji: '🌱' },
  { id: 'sapling', label: 'Sapling', emoji: '🪴' },
  { id: 'young-tree', label: 'Young tree', emoji: '🌲' },
  { id: 'tree', label: 'Tree', emoji: '🌳' },
] as const;

/**
 * Owned-root counts that unlock each stage, scaled to `catalogSize`.
 *
 * - seed: 0 (everyone starts here)
 * - sprout: first owned root (matches "Grow your first root 🌱")
 * - sapling / young-tree / tree: ~8% / ~30% / ~70% of the catalog,
 *   floored so a tiny catalog still spreads the five beats
 */
export function growthThresholds(catalogSize: number): readonly number[] {
  const n = Math.max(1, Math.floor(catalogSize));
  const sapling = Math.max(5, Math.round(n * 0.08));
  const young = Math.max(sapling + 1, Math.round(n * 0.3));
  const tree = Math.max(young + 1, Math.round(n * 0.7));
  return [0, 1, sapling, young, tree] as const;
}

export interface GrowthProgress {
  stage: GrowthStageDef;
  /** Index into GROWTH_STAGES (0–4). */
  stageIndex: number;
  /** Owned roots counted toward growth. */
  owned: number;
  /** Catalog size the thresholds were built from. */
  catalogSize: number;
  /** Absolute owned count required for this stage. */
  threshold: number;
  /** Next stage, or null at the top. */
  next: GrowthStageDef | null;
  /** Owned count required for the next stage (null at the top). */
  nextThreshold: number | null;
  /** Roots still needed to reach the next stage (0 at the top). */
  remaining: number;
  /** 0–1 progress within the current → next band (1 at the top). */
  ratio: number;
  /** Short status line for the profile band. */
  status: string;
}

function clampOwned(owned: number): number {
  if (!Number.isFinite(owned) || owned < 0) return 0;
  return Math.floor(owned);
}

/**
 * Current growth stage + progress toward the next one for an owned-root count.
 */
export function growthForOwned(ownedRaw: number, catalogSize: number): GrowthProgress {
  const owned = clampOwned(ownedRaw);
  const n = Math.max(1, Math.floor(catalogSize));
  const thresholds = growthThresholds(n);

  let stageIndex = 0;
  for (let i = thresholds.length - 1; i >= 0; i--) {
    if (owned >= (thresholds[i] ?? 0)) {
      stageIndex = i;
      break;
    }
  }

  const stage = GROWTH_STAGE_DEFS[stageIndex]!;
  const threshold = thresholds[stageIndex]!;
  const nextIndex = stageIndex + 1;
  const next = nextIndex < GROWTH_STAGE_DEFS.length ? GROWTH_STAGE_DEFS[nextIndex]! : null;
  const nextThreshold = next ? thresholds[nextIndex]! : null;

  let remaining = 0;
  let ratio = 1;
  if (next && nextThreshold != null) {
    remaining = Math.max(0, nextThreshold - owned);
    const span = Math.max(1, nextThreshold - threshold);
    ratio = Math.min(1, Math.max(0, (owned - threshold) / span));
  }

  const status = next
    ? remaining === 1
      ? `${stage.emoji} ${stage.label} · 1 more to ${next.label}`
      : `${stage.emoji} ${stage.label} · ${remaining} more to ${next.label}`
    : `${stage.emoji} ${stage.label} · fully grown`;

  return {
    stage,
    stageIndex,
    owned,
    catalogSize: n,
    threshold,
    next,
    nextThreshold,
    remaining,
    ratio,
    status,
  };
}

/** True when owning one more root (from `before` → `after`) crosses a stage. */
export function growthStageChanged(
  beforeOwned: number,
  afterOwned: number,
  catalogSize: number,
): GrowthStageDef | null {
  const before = growthForOwned(beforeOwned, catalogSize);
  const after = growthForOwned(afterOwned, catalogSize);
  if (after.stageIndex <= before.stageIndex) return null;
  return after.stage;
}
