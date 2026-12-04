import { useEffect, useState, type CSSProperties } from 'react';
import type { WordBuilderMoment as Moment } from '../../core/wordBuilder';

export interface WordBuilderMomentProps {
  moment: Moment;
  /** Force the static joined end-state (tests / SSR). Live UI reads prefers-reduced-motion. */
  reducedMotion?: boolean;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Decorative snap of morpheme tiles into the school word.
 * Never disables Next — animation runs beside the already-live Next tap.
 * Remount (key={moment.word}) to replay from the apart pose.
 */
export function WordBuilderMoment({ moment, reducedMotion }: WordBuilderMomentProps) {
  const staticJoin = reducedMotion ?? prefersReducedMotion();
  const [joined, setJoined] = useState(staticJoin);

  useEffect(() => {
    if (staticJoin) return;
    // Double rAF so the apart layout paints before the snap transition.
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setJoined(true));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [staticJoin]);

  const ms = moment.durationMs;

  return (
    <div
      className={`ww-wb${joined ? ' is-joined' : ' is-apart'}${staticJoin ? ' is-static' : ''}`}
      style={{ '--ww-wb-ms': `${ms}ms` } as CSSProperties}
      role="status"
      aria-live="polite"
      aria-label={`${moment.apartLabel} → ${moment.word}`}
      data-word-builder="true"
    >
      <div
        className="ww-wb-tiles"
        aria-hidden={joined && !staticJoin ? true : undefined}
      >
        {moment.tiles.map((tile, idx) => (
          <span key={`${tile.letters}-${idx}`} className="ww-wb-unit">
            {idx > 0 ? <span className="ww-wb-dot">·</span> : null}
            <span
              className={[
                'ww-wb-tile',
                tile.highlight ? 'is-hl' : '',
                `is-${tile.role}`,
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <span className="ww-wb-letters">{tile.letters}</span>
              {tile.mean ? <span className="ww-wb-mean">{tile.mean}</span> : null}
            </span>
          </span>
        ))}
      </div>
      <div className="ww-wb-word" aria-hidden={!joined ? true : undefined}>
        {moment.word}
      </div>
    </div>
  );
}
