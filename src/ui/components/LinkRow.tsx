import type { ButtonHTMLAttributes, ReactNode } from 'react';

/**
 * Full-width secondary row: entire surface is tappable with a trailing chevron.
 */
export function LinkRow({
  children,
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button type="button" className={`ww-link-row ${className}`.trim()} {...rest}>
      <span className="ww-link-row__label">{children}</span>
      <span className="ww-link-row__chev" aria-hidden="true">
        ›
      </span>
    </button>
  );
}