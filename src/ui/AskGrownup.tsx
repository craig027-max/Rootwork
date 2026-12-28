import { useEffect, useRef } from 'react';
import { useWondralStore } from '../app/store';
import { isEntitlementActive } from '../core/entitlement';
import {
  LOCK_GROWNUP_BUTTON,
  LOCK_KEEP_BUTTON,
  LOCK_KID_LINE,
  grownupFromLock,
} from '../core/lockHandoff';
import { purchaseReturnView } from '../core/parentPath';
import { Button } from './components/Button';

/**
 * What a kid sees after tapping something locked. Keep playing goes back.
 * I’m a grown-up opens the price-free full set (or the learners, if this
 * account already paid). After Checkout returns, that button stays on the
 * purchase path instead of the unpaid full set. The math check still sits
 * in front of the plan. No price, no purchase, no account form, no outbound link.
 */
export function AskGrownup({ onBack }: { onBack: () => void }) {
  const cardRef = useRef<HTMLDivElement>(null);

  function openFullSet() {
    const store = useWondralStore.getState();
    const signedIn = Boolean(store.authUser && !store.authUser.isAnonymous);
    const purchase = purchaseReturnView(store.checkoutNotice, signedIn);
    store.setView(purchase ?? grownupFromLock(isEntitlementActive(store.entitlement)));
  }

  useEffect(() => {
    cardRef.current?.querySelector('button')?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onBack();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onBack]);

  return (
    <div
      className="ww-ask ww-overlay-stage"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ww-ask-title"
      data-screen="ask-grownup"
    >
      <div className="ww-ask-card" ref={cardRef}>
        <h1 id="ww-ask-title">Ask a grown-up</h1>
        <p>{LOCK_KID_LINE}</p>
        <div className="ww-ask-actions">
          <Button type="button" data-action="keep-playing" onClick={onBack}>
            {LOCK_KEEP_BUTTON}
          </Button>
          <Button type="button" variant="ghost" data-action="grownup" onClick={openFullSet}>
            {LOCK_GROWNUP_BUTTON}
          </Button>
        </div>
      </div>
    </div>
  );
}
