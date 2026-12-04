/** Persistent polite live region. Stays mounted so answer changes are announced. */
export function LiveStatus({ text }: { text: string }) {
  return (
    <div className="ww-sr" role="status" aria-live="polite" aria-atomic="true">
      {text}
    </div>
  );
}
