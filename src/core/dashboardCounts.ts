/**
 * Stale-while-revalidate cache for parent-dashboard "roots learned" counts.
 * The roster can paint last-known numbers immediately, then refresh from
 * lesson_progress in the background.
 */

const KEY_BASE = 'wondral:dashCounts:v1';

export function dashboardCountsKey(parentId: string): string {
  return `${KEY_BASE}:${parentId}`;
}

export function readDashboardCounts(parentId: string): Record<string, number> | null {
  if (typeof localStorage === 'undefined' || !parentId) return null;
  try {
    const raw = localStorage.getItem(dashboardCountsKey(parentId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const out: Record<string, number> = {};
    for (const [id, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
        out[id] = Math.floor(value);
      }
    }
    return out;
  } catch {
    return null;
  }
}

export function writeDashboardCounts(parentId: string, counts: Record<string, number>): void {
  if (typeof localStorage === 'undefined' || !parentId) return;
  try {
    localStorage.setItem(dashboardCountsKey(parentId), JSON.stringify(counts));
  } catch {
    // quota / private mode
  }
}
