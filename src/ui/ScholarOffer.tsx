import { useWondralStore } from '../app/store';
import { SCHOLAR_VALUE_NEXT, scholarIncludes, scholarValueLead } from '../core/scholarOffer';
import { ROOTS, isRootFree, rootId } from '../data/roots';
import { Button } from './components/Button';
import { Card } from './components/Card';
import { LinkRow } from './components/LinkRow';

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
    <div className="ww-stack ww-offer" data-screen="scholar-offer">
      <div>
        <p className="ww-eyebrow">For grown-ups</p>
        <h1 className="text-gradient-hero">The full set</h1>
        <p className="ww-muted">{scholarValueLead(freeCount, ROOTS.length)}</p>
      </div>
      <Card jewel="jade" className="ww-stack ww-offer-includes">
        <p className="ww-eyebrow">What you unlock</p>
        <ul className="ww-includes" data-screen="scholar-includes">
          {includes.map((item) => (
            <li key={item.id}>{item.text}</li>
          ))}
        </ul>
      </Card>
      <p className="ww-muted">{SCHOLAR_VALUE_NEXT}</p>
      <Button block onClick={() => setView('paywall')}>
        Continue
      </Button>
      <LinkRow onClick={() => setView('home')}>Back to learning</LinkRow>
    </div>
  );
}
