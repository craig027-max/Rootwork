import type { HTMLAttributes } from 'react';

/**
 * Layout-matching placeholder for async parent surfaces. Shimmer respects
 * prefers-reduced-motion (static block in CSS).
 */
export function Skeleton({
  className = '',
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={`ww-skel ${className}`.trim()} aria-hidden="true" {...rest} />;
}