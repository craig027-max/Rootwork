import { useWondralStore } from '../app/store';
import { SUPPORT_EMAIL } from '../core/receipt';
import { LegalLink } from './components/LegalLink';
import { LinkRow } from './components/LinkRow';

/**
 * Support — static, URL-addressable at /support. The customer-support URL
 * Stripe live public details link to. Plain contact copy; no new policy,
 * refund-term, or pricing language.
 */
export function Support() {
  const setView = useWondralStore((s) => s.setView);

  return (
    <article className="ww-legal">
      <p className="ww-eyebrow">Wondral Words · Support</p>
      <h1 className="text-gradient-hero">Need help?</h1>
      <p>
        Email us at <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
      </p>
      <p>We reply within 1–2 business days.</p>
      <p>
        For billing or refund questions, email the same address with your receipt number
        (WW-XXXX-XXXX).
      </p>
      <p>
        See also our <LegalLink page="privacy" /> and <LegalLink page="terms" />.
      </p>
      <div className="ww-grownups-actions" data-screen="support-exits">
        <LinkRow onClick={() => setView('home')}>Back to learning</LinkRow>
      </div>
    </article>
  );
}
