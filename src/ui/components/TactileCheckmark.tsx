/** Inline SVG check with stroke-draw animation (tactile.css). */
export function TactileCheckmark({ className = '' }: { className?: string }) {
  return (
    <svg className={`ww-tactile-check ${className}`.trim()} viewBox="0 0 24 24" aria-hidden="true">
      <path
        className="ww-tactile-check-path"
        d="M5 13l4 4L19 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}