import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

/**
 * GPU-composited sliding highlight for segmented chip rows (Root Rush tier picker).
 * `signal` should change when the active segment changes.
 */
export function SegmentPillTrack({
  className = '',
  children,
  signal,
}: {
  className?: string;
  children: ReactNode;
  signal: unknown;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<CSSProperties>({ opacity: 0 });

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const measure = () => {
      const active = track.querySelector<HTMLElement>(
        '.q-chip.on:not(.locked), [aria-pressed="true"]:not(.locked)',
      );
      if (!active) {
        setPill({ opacity: 0 });
        return;
      }
      setPill({
        width: active.offsetWidth,
        height: active.offsetHeight,
        transform: `translate3d(${active.offsetLeft}px, ${active.offsetTop}px, 0)`,
        opacity: 1,
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [signal, children]);

  return (
    <div ref={trackRef} className={`ww-segment ${className}`.trim()}>
      <span className="ww-segment-pill" style={pill} aria-hidden="true" />
      {children}
    </div>
  );
}