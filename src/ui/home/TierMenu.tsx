import { useEffect, useRef, type CSSProperties, type KeyboardEvent } from 'react';
import { PALETTES } from '../../data/roots';
import { paletteVars } from '../components/styleVars';
import { peekChipDone } from '../../core/rushRecap';
import {
  gardenBedName,
  gardenBedSub,
  gardenRingLabel,
  gardenTierBeds,
} from './gardenMap';
import { listAria, type MenuItem, type ModeItem, type TierItem } from './menu';

function jewelVarsOf(jewel: string) {
  const p = PALETTES[jewel] ?? PALETTES.green!;
  return paletteVars(p.c1rgb, p.grad);
}

/**
 * Home master column: Daily + Root Rush stay first-class tiles; the five
 * tiers render as garden beds along a path, each with a progress ring.
 * Locked beds show a clear lock — no price or buy button. First-run still
 * leads with one Play bed (phone CSS hides the mode tiles).
 */
export function TierMenu({
  items,
  tucked = [],
  selectedIndex,
  nextPlay = false,
  missWaiting = false,
  onSelect,
  onActivate,
}: {
  items: MenuItem[];
  tucked?: TierItem[];
  selectedIndex: number;
  /** Next-Play board: one fat Play bed, PLAY pill, no progress bar dump. */
  nextPlay?: boolean;
  /** Path-done Rush miss — listbox is Remember, not Choose what to play. */
  missWaiting?: boolean;
  onSelect: (index: number) => void;
  onActivate: (item: MenuItem) => void;
}) {
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const beds = gardenTierBeds(items, tucked);
  const allItems: MenuItem[] = [...items, ...tucked];
  // Preserve buildMenu order: first-run leads with the Play bed then
  // Daily/Rush; returning dashboard keeps modes above the garden path.
  const leadingModes: ModeItem[] = [];
  const trailingModes: ModeItem[] = [];
  let sawTier = false;
  for (const it of items) {
    if (it.kind === 'tier') {
      sawTier = true;
      continue;
    }
    if (sawTier) trailingModes.push(it);
    else leadingModes.push(it);
  }

  const seenIndex = useRef<number | null>(null);
  useEffect(() => {
    // Stay put on the first paint, including Strict Mode's second effect run.
    // Scrolling the Play bed into view on load pushed For grown-ups off a phone.
    if (seenIndex.current === null || seenIndex.current === selectedIndex) {
      seenIndex.current = selectedIndex;
      return;
    }
    seenIndex.current = selectedIndex;
    rowRefs.current[selectedIndex]?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  function move(delta: number) {
    const next = (selectedIndex + delta + allItems.length) % allItems.length;
    onSelect(next);
    rowRefs.current[next]?.focus();
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      move(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      move(-1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onActivate(allItems[selectedIndex]!);
    }
  }

  function indexOf(it: MenuItem): number {
    return allItems.findIndex((row) => row.key === it.key);
  }

  function renderMode(it: ModeItem, modeIndex: number) {
    const i = indexOf(it);
    if (i < 0) return null;
    const sel = i === selectedIndex;
    const resumeLong = (it.resumeName?.length ?? 0) >= 12;
    return (
      <button
        key={it.key}
        ref={(el) => {
          rowRefs.current[i] = el;
        }}
        type="button"
        role="option"
        aria-selected={sel}
        tabIndex={sel ? 0 : -1}
        className={`ww-menu-row is-mode${sel ? ' sel' : ''}${
          it.preview && it.preview.length > 0 ? ' has-preview' : ''
        }${it.missName ? ' is-miss' : ''}`}
        style={
          { ...jewelVarsOf(it.jewel), '--mode-i': modeIndex } as CSSProperties
        }
        onClick={() => {
          if (sel) onActivate(it);
          else onSelect(i);
        }}
      >
        <span className="ww-menu-chip" aria-hidden="true">
          {it.icon}
        </span>
        <span className="ww-menu-body">
          <span className="t">
            {it.title}
            {it.badge ? <span className="ww-tag">{it.badge}</span> : null}
          </span>
          <span className={`sub${it.sub.length >= 26 ? ' is-long' : ''}`}>{it.sub}</span>
          {it.preview && it.preview.length > 0 ? (
            <span className={`ww-daily-lines${it.previewDone ? ' is-done' : ''}`}>
              {it.preview.map((p, idx) => {
                const lineDone = peekChipDone({ done: it.previewDone, ok: p.ok });
                const lineMiss = p.ok === false;
                return (
                  <span
                    className={`ww-daily-line${lineDone ? ' is-done' : ''}${
                      lineMiss ? ' is-miss' : ''
                    }${it.previewResume && idx === 0 && !lineDone ? ' is-next' : ''}${
                      p.asked ? ' is-asked' : ''
                    }`}
                    key={`${p.root}-${idx}`}
                  >
                    {lineDone ? (
                      <span className="ww-daily-mark" aria-hidden="true">
                        ✓
                      </span>
                    ) : null}
                    {lineMiss ? (
                      <span className="ww-daily-mark is-miss" aria-hidden="true">
                        !
                      </span>
                    ) : null}
                    {p.asked ? <b>{p.asked}</b> : <b>{p.root}</b>}
                    {p.mean ? <span>{p.mean}</span> : null}
                  </span>
                );
              })}
            </span>
          ) : null}
        </span>
        <span className="ww-menu-meta">
          {it.resumeName ? (
            <>
              <span className={`pct${resumeLong ? ' is-long' : ''}`}>{it.resumeName} ›</span>
              {it.best ? <span className="stars">{it.best}</span> : null}
            </>
          ) : it.disabled ? (
            <span className="locklbl">Soon</span>
          ) : it.best ? (
            <>
              <span className="pct">{it.best}</span>
              <span className="stars">best</span>
            </>
          ) : (
            <span className="pct" aria-hidden="true">
              ›
            </span>
          )}
        </span>
      </button>
    );
  }

  function renderBed(it: TierItem, bedIndex: number) {
    const i = indexOf(it);
    if (i < 0) return null;
    const sel = i === selectedIndex;
    const locked = it.locked;
    const playNow = nextPlay && it.current;
    const name = gardenBedName(it.t);
    const sub = gardenBedSub(it, { playNow });
    const ringLabel = gardenRingLabel(it);
    const ringPct = locked || playNow ? 0 : it.pct;
    return (
      <button
        key={it.key}
        ref={(el) => {
          rowRefs.current[i] = el;
        }}
        type="button"
        role="option"
        aria-selected={sel}
        tabIndex={sel ? 0 : -1}
        className={`ww-garden-bed${sel ? ' sel' : ''}${playNow ? ' play' : ''}${
          locked ? ' is-locked' : ''
        }${it.current && !playNow && !it.missName ? ' is-here' : ''}${
          it.missName ? ' is-miss' : ''
        } bed-${bedIndex % 2 === 0 ? 'a' : 'b'}`}
        style={
          {
            ...jewelVarsOf(it.jewel),
            '--garden-i': bedIndex,
          } as CSSProperties
        }
        onClick={() => {
          if (sel) onActivate(it);
          else onSelect(i);
        }}
      >
        <span className="ww-garden-soil" aria-hidden="true" />
        <span className={`ww-garden-ring${locked ? ' is-locked' : ''}`} style={{ '--p': ringPct } as CSSProperties}>
          <i>{ringLabel}</i>
        </span>
        <span className="ww-garden-face">
          <span className="ww-garden-icon" aria-hidden="true">
            {locked ? '🔒' : it.icon}
          </span>
          <span className="ww-garden-name">
            {name}
            {it.t === 1 && !it.missName && !locked ? <span className="ww-tag">FREE</span> : null}
            {playNow ? <span className="ww-tag here">PLAY</span> : null}
            {it.current && !playNow && !it.missName && !locked ? (
              <span className="ww-tag here">HERE</span>
            ) : null}
          </span>
          <span className="ww-garden-sub">{sub}</span>
        </span>
        {!it.locked && !playNow && !it.missName && it.pct === 100 ? (
          <span className="ww-garden-stars">
            <span className="ww-sr">{`${it.stars} of 5 stars`}</span>
            <span aria-hidden="true">
              {'★'.repeat(it.stars)}
              {'☆'.repeat(5 - it.stars)}
            </span>
          </span>
        ) : null}
        {locked ? (
          <span className="ww-garden-locklbl">Locked</span>
        ) : playNow ? (
          <span className="ww-garden-go">Play ›</span>
        ) : (
          <span className="ww-garden-go" aria-hidden="true">
            ›
          </span>
        )}
      </button>
    );
  }

  return (
    <div className="ww-menu" role="listbox" aria-label={listAria({ missWaiting })} onKeyDown={onKeyDown}>
      {leadingModes.map((it, modeIndex) => renderMode(it, modeIndex))}
      <div
        className={`ww-garden${nextPlay ? ' is-first' : ''}${beds.length === 1 ? ' is-solo' : ''}`}
        data-screen="root-garden"
      >
        <div className="ww-garden-path" aria-hidden="true">
          <span className="ww-garden-trail" />
        </div>
        <div className="ww-garden-beds">
          {beds.map((it, bedIndex) => renderBed(it, bedIndex))}
        </div>
      </div>
      {trailingModes.map((it, ti) => renderMode(it, leadingModes.length + ti))}
    </div>
  );
}
