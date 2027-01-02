import { describe, expect, it } from 'vitest';
import {
  isLessonView,
  lessonHistoryAction,
  lessonHistoryState,
  viewFromHistoryState,
} from './lessonHistory';

describe('lesson history so phone Back stays in the app', () => {
  it('treats deck, Daily, and Root Rush as lesson views', () => {
    expect(isLessonView('deck')).toBe(true);
    expect(isLessonView('daily')).toBe(true);
    expect(isLessonView('quiz')).toBe(true);
    expect(isLessonView('home')).toBe(false);
    expect(isLessonView('privacy')).toBe(false);
  });

  it('pushes a lesson entry from Home and pops it when Home returns', () => {
    expect(lessonHistoryAction({ view: 'deck', historyView: null })).toEqual({
      type: 'push',
      view: 'deck',
    });
    expect(lessonHistoryAction({ view: 'deck', historyView: 'deck' })).toEqual({ type: 'none' });
    expect(lessonHistoryAction({ view: 'home', historyView: 'deck' })).toEqual({ type: 'back' });
    expect(lessonHistoryAction({ view: 'home', historyView: null })).toEqual({ type: 'none' });
  });

  it('replaces one lesson view with another instead of stacking Back taps', () => {
    expect(lessonHistoryAction({ view: 'quiz', historyView: 'deck' })).toEqual({
      type: 'replace',
      view: 'quiz',
    });
  });

  it('reads the lesson stamp from history.state', () => {
    expect(viewFromHistoryState(lessonHistoryState('deck'))).toBe('deck');
    expect(viewFromHistoryState(null)).toBeNull();
    expect(viewFromHistoryState({})).toBeNull();
  });
});
