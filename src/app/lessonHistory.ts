import type { AppView } from './store';

/** Lesson surfaces a kid can open from Home. Phone Back must stay inside these. */
export function isLessonView(view: AppView): boolean {
  return view === 'deck' || view === 'quiz' || view === 'daily';
}

export type LessonHistoryState = {
  wwView: AppView;
};

export function lessonHistoryState(view: AppView): LessonHistoryState {
  return { wwView: view };
}

export function viewFromHistoryState(state: unknown): AppView | null {
  if (!state || typeof state !== 'object') return null;
  const view = (state as { wwView?: unknown }).wwView;
  return typeof view === 'string' ? (view as AppView) : null;
}

/**
 * What the address-bar effect should do when the in-app view changes.
 * Lesson views stay at `/` (same as Home) but occupy a history entry so
 * the phone Back button returns to Home instead of leaving the app.
 */
export type LessonHistoryAction =
  | { type: 'none' }
  | { type: 'push'; view: AppView }
  | { type: 'replace'; view: AppView }
  | { type: 'back' };

export function lessonHistoryAction(opts: {
  view: AppView;
  historyView: AppView | null;
}): LessonHistoryAction {
  const { view, historyView } = opts;
  if (isLessonView(view)) {
    if (historyView === view) return { type: 'none' };
    if (historyView && isLessonView(historyView)) return { type: 'replace', view };
    return { type: 'push', view };
  }
  if (view === 'home' && historyView && isLessonView(historyView)) {
    return { type: 'back' };
  }
  return { type: 'none' };
}
