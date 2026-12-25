import { useEffect, useRef } from 'react';
import { useFocusTrap } from '../a11y/useFocusTrap';
import { useWondralStore } from '../../app/store';
import {
  ROOTS,
  ROOTS_BY_ID,
  TIERS,
  PALETTES,
  rootId,
  rootsInTier,
  isRootOpenable,
  type Root,
} from '../../data/roots';
import { paletteVars } from '../components/styleVars';
import {
  indexChipKind,
  indexChipMark,
  indexChipTestAria,
  indexHeading,
  indexRootsMissFirst,
  indexSub,
  indexTierHeading,
  indexTierProgress,
  indexTiersMissFirst,
  indexTierSub,
} from './indexChip';
import { SCENE_EMOJI } from '../scenes';
import { TESTED_PILL, isTestedRoot } from '../../data/testedRoots';
import { sceneForRoot } from '../sceneForRoot';
import {
  INDEX_SEARCH_PLACEHOLDER,
  buildIndexBrowseSections,
  cleanSearchQuery,
  indexChipAria,
  indexChipFace,
  indexChipHint,
  indexChipWordLong,
  indexMatchCount,
  indexRootMatch,
  indexSearchEmptyHint,
  indexSearchEscape,
  indexSearchHeading,
  indexSearchSub,
} from './indexSearch';

function palRgb(root: Root): string {
  return (PALETTES[root.pal] ?? PALETTES.green!).c1rgb;
}

/**
 * Full-screen index overlay: every root grouped by tier as jewel-tinted chips.
 * Picking a chip jumps the deck to that card. Owned chips are Remember —
 * hold the meaning, then Home — so Browse / See all cannot dump Bio → Geo.
 * A waiting Rush miss stays Missed Geo — the catalog must not paint a
 * fake ✓ over the same coral miss Home already named. Browse chrome
 * now matches — All Roots / 183 roots / Bio ✓ first must not sit
 * over Geo. Deck strip / nav now matches — Starter / Card 02 /
 * 183 must not sit over that same miss. Browse sections now
 * match — Tier 1 — Starter / everyday roots must not sit over
 * Geo. Deck card / Prev now match — prove you know it /
 * Geo · ? / Prev → Bio must not sit over that same miss.
 * Home list row titles now match — Tier 1 · Starter must
 * not sit over Geo when the sub already says Missed · remember.
 * Locked (paid) roots still appear but are dimmed — opening
 * one routes through the deck's existing upgrade guard.
 * Find matches a root, a meaning, or a school word (biology)
 * so All Roots is not a 183-chip scroll. A word tap opens that
 * word on the card — Biology, not a closed chip / Remember quiz.
 */
export function RootIndex({
  entitled,
  completed,
  rememberMissIds,
  onPick,
  onClose,
}: {
  entitled: boolean;
  completed?: ReadonlySet<string>;
  /** Today's unreviewed owned Rush misses — catalog chips stay Missed, not ✓. */
  rememberMissIds?: Iterable<string>;
  onPick: (id: string, focusWord?: string) => void;
  onClose: () => void;
}) {
  const query = useWondralStore((s) => s.browseQuery);
  const setBrowseQuery = useWondralStore((s) => s.setBrowseQuery);
  const queryRef = useRef(query);
  // Escape reads the query from a stable listener. The ref has to match this
  // render so a typed letter is cleared before the effect re-subscribes.
  queryRef.current = query; // eslint-disable-line react-hooks/refs -- latest query for Escape
  const missIds = [...(rememberMissIds ?? [])].filter(
    (id): id is string => typeof id === 'string' && id.length > 0,
  );
  const missed = new Set(missIds);
  const missNames = missIds
    .map((id) => ROOTS_BY_ID[id]?.root)
    .filter((name): name is string => Boolean(name));
  const searching = Boolean(cleanSearchQuery(query));
  const playedIds = completed ?? new Set<string>();
  const sections = buildIndexBrowseSections({ query, missed, played: playedIds });
  const matchCount = indexMatchCount(sections);
  const heading = searching ? indexSearchHeading() : indexHeading(missNames);
  const sub = searching
    ? indexSearchSub(query, matchCount)
    : indexSub(missNames, { rootCount: ROOTS.length, tierCount: TIERS.length });
  const missHero = !searching && missNames.length > 0;

  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(dialogRef);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (indexSearchEscape(queryRef.current) === 'clear') {
        setBrowseQuery('');
        return;
      }
      onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, setBrowseQuery]);

  return (
    <div
      ref={dialogRef}
      className={`ww-index ww-overlay-stage${missHero ? ' is-miss' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={heading}
      tabIndex={-1}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ww-index-inner">
        <div className={`ww-index-head${missHero ? ' is-miss' : ''}`}>
          <h2>{heading}</h2>
          <span className="sub">{sub}</span>
          <button type="button" className="ww-index-x" aria-label="Close index" onClick={onClose}>
            ✕
          </button>
          <div className="ww-index-find">
            <input
              id="ww-index-q"
              className="ww-index-q"
              type="search"
              value={query}
              placeholder={INDEX_SEARCH_PLACEHOLDER}
              aria-label={INDEX_SEARCH_PLACEHOLDER}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="search"
              onChange={(e) => setBrowseQuery(e.target.value)}
            />
            {searching ? (
              <button
                type="button"
                className="ww-index-clear"
                aria-label="Clear search"
                onClick={() => setBrowseQuery('')}
              >
                Clear
              </button>
            ) : null}
          </div>
        </div>

        {searching && matchCount === 0 ? (
          <div className="ww-index-empty" role="status">
            <p>{indexSearchSub(query, 0)}</p>
            <p className="hint">{indexSearchEmptyHint()}</p>
          </div>
        ) : null}

        {indexTiersMissFirst(sections, (section) => section.missNames.length > 0).map(
          ({ t, name, sub: tierSub, roots: tierRoots, missNames: tierMissNames }) => {
            const missSec = !searching && tierMissNames.length > 0;
            const shownRoots = indexRootsMissFirst(tierRoots, missed, rootId);
            return (
            <section className={`ww-tier-sec${missSec ? ' is-miss' : ''}`} key={name}>
              <div className={`th${missSec ? ' is-miss' : ''}`}>
                <span className="n">
                  {indexTierHeading({ t, name, missNames: missSec ? tierMissNames : [] })}
                </span>
                <span className="s">
                  {indexTierSub({ sub: tierSub, missNames: missSec ? tierMissNames : [] })}
                </span>
                <span className="line" />
              </div>
              {(() => {
                const allInTier = rootsInTier(t);
                const tierDone = allInTier.filter((r) => playedIds.has(rootId(r))).length;
                const tierTotal = allInTier.length;
                const tierPct = tierTotal > 0 ? Math.round((tierDone / tierTotal) * 100) : 0;
                return (
                  <div
                    className="ww-tier-prog"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={tierPct}
                    aria-label={`${name} progress ${indexTierProgress({ done: tierDone, total: tierTotal })}`}
                  >
                    <span className="ww-tier-prog-label">
                      {indexTierProgress({ done: tierDone, total: tierTotal })}
                    </span>
                    <span className="ww-tier-prog-track" aria-hidden="true">
                      <i style={{ width: `${tierPct}%` }} />
                    </span>
                  </div>
                );
              })()}
              <div className="ww-igrid">
                {shownRoots.map((root) => {
                  const id = rootId(root);
                  const locked = !isRootOpenable(id, entitled, completed);
                  const owned = Boolean(completed?.has(id));
                  const kind = indexChipKind({ missed: missed.has(id), owned, locked });
                  const match = indexRootMatch(root, query, { played: playedIds });
                  const face = indexChipFace({
                    root: root.root,
                    mean: root.mean,
                    match,
                    played: owned,
                  });
                  const wordHit = Boolean(face.word);
                  // A word hit opens that word. ✓ / ! would say the word is
                  // Remembered or Missed, and the tap is not that visit.
                  const mark = wordHit ? null : indexChipMark(kind);
                  const hint = wordHit ? null : indexChipHint(match);
                  const emoji = SCENE_EMOJI[sceneForRoot(root)] ?? '✨';
                  // ★ Test: open chips only — never on a locked chip, never on a word hit.
                  const tested = !locked && !wordHit && isTestedRoot(root.root);
                  return (
                    <button
                      key={id}
                      type="button"
                      className={`ww-ichip${locked ? ' lockchip' : ''}${
                        !wordHit && kind === 'done' ? ' is-done' : ''
                      }${!wordHit && kind === 'miss' ? ' is-miss' : ''}${
                        wordHit ? ' is-word' : ''
                      }${wordHit && indexChipWordLong(face.title) ? ' is-long' : ''}${
                        hint ? ' is-hit' : ''
                      }${tested ? ' has-test' : ''}`}
                      style={paletteVars(palRgb(root), (PALETTES[root.pal] ?? PALETTES.green!).grad)}
                      onClick={() => onPick(id, face.word ?? undefined)}
                      aria-label={indexChipTestAria(
                        indexChipAria({
                          root: root.root,
                          kind,
                          word: face.word,
                          locked,
                        }),
                        tested,
                      )}
                    >
                      {tested ? (
                        <span className="ww-ichip-test" aria-hidden="true">
                          {TESTED_PILL}
                        </span>
                      ) : null}
                      <div className="ir">
                        <span className="ww-ichip-emoji" aria-hidden="true">
                          {emoji}
                        </span>
                        {mark ? (
                          <span
                            className={`ww-daily-mark${kind === 'miss' ? ' is-miss' : ''}${
                              kind === 'lock' ? ' is-lock' : ''
                            }`}
                            aria-hidden="true"
                          >
                            {mark}
                          </span>
                        ) : null}
                        {face.title}
                      </div>
                      {locked ? <div className="ww-ichip-lock">Locked</div> : null}
                      {face.sub ? <div className="im">{face.sub}</div> : null}
                      {hint ? <div className="ih">{hint}</div> : null}
                    </button>
                  );
                })}
              </div>
            </section>
            );
          },
        )}
      </div>
    </div>
  );
}
