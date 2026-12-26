import { useId, useState } from 'react';
import '../styles/report.css';

/**
 * The shared "how it works" note on a new root card. Collapsed by default so
 * the card shows only the root's own origin line and "Say it ___.".
 */
export function HowRootsWork({ text, label }: { text: string; label: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="ww-how">
      <button
        type="button"
        className="ww-how-toggle"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((cur) => !cur)}
      >
        <span className="ww-how-toggle__label">{label}</span>
        <span className="ww-how-chevron" aria-hidden="true">
          ›
        </span>
      </button>
      {open ? (
        <p className="ww-how-body" id={id}>
          {text}
        </p>
      ) : null}
    </div>
  );
}
