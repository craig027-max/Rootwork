import { useWondralStore } from '../app/store';
import { SCHOLAR_VALUE_NEXT, scholarIncludes, scholarValueLead } from '../core/scholarOffer';
import { ROOTS, isRootFree, rootId } from '../data/roots';
import { Button } from './components/Button';

/**
 * Price-free full-set screen. It sits in front of the grown-up check so a
 * parent can see what Single Scholar includes before answering the sum.
 * No price, no buy button, and no account form — those stay behind the check.
 */
export function ScholarOffer() {
  const setView = useWondralStore((s) => s.setView);
  const freeCount = ROOTS.filter((root) => isRootFree(rootId(root))).length;
  const includes = scholarIncludes(ROOTS.length);

  return (
    <div className="ww-stack" data-screen="scholar-offer" style={{ maxWidth: 760, margin: '0 auto' }}>
      <div>
        <p className="ww-eyebrow">For grown-ups</p>
        <h1 className="text-gradient-hero">The full set</h1>
        <p className="ww-muted">{scholarValueLead(freeCount, ROOTS.length)}</p>
      </div>
      <ul className="ww-includes" data-screen="scholar-includes">
        {includes.map((item) => (
          <li key={item.id}>{item.text}</li>
        ))}
      </ul>
      <p className="ww-muted">{SCHOLAR_VALUE_NEXT}</p>
      <div className="ww-row">
        <Button onClick={() => setView('paywall')}>Continue</Button>
        <Button variant="ghost" onClick={() => setView('home')}>
          Back to learning
        </Button>
      </div>
    </div>
  );
}
