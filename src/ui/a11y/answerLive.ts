/**
 * One polite sentence for the quiz live region.
 * Sighted copy stays as it is; this only adds Right / Not quite / the hint
 * so a screen reader hears the outcome.
 */
export function answerLiveText(opts: {
  hint?: string | null;
  lessonTitle?: string | null;
  lessonBody?: string | null;
  correct?: string | null;
  wrong?: string | null;
}): string {
  const title = opts.lessonTitle?.trim();
  const body = opts.lessonBody?.trim();
  if (title && body) return `${title}. ${body}`;
  const correct = opts.correct?.trim();
  if (correct) return `Right. ${correct}`;
  const wrong = opts.wrong?.trim();
  if (wrong) return `Not quite. ${wrong}`;
  return opts.hint?.trim() ?? '';
}
