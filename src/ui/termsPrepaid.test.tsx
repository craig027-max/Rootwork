/** @vitest-environment happy-dom */
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { TermsOfService } from './TermsOfService';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('Terms wording for prepaid activation codes', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;

  afterEach(async () => {
    await act(async () => {
      reactRoot?.unmount();
    });
    reactRoot = null;
    host?.remove();
    host = null;
  });

  async function renderTerms(): Promise<string> {
    host = document.createElement('div');
    document.body.appendChild(host);
    reactRoot = createRoot(host);
    await act(async () => {
      reactRoot!.render(<TermsOfService />);
    });
    return host.textContent ?? '';
  }

  it('describes prepaid codes: one year from activation, no renewal, single use, non-transferable, support email', async () => {
    const text = await renderTerms();
    expect(text).toContain('Prepaid activation codes');
    expect(text).toContain('The year starts on the day the code is activated and then ends automatically. There is no renewal.');
    expect(text).toContain('Each code can be used only once, and once a code is redeemed it cannot be transferred to another account.');
    expect(text).toContain('with no payment on our site');
    const mails = [...host!.querySelectorAll('a[href="mailto:support@thompsoneducationapps.com"]')];
    expect(mails.length).toBeGreaterThan(0);
  });

  it('leaves the refund wording and the purchase wording as they were, and never says subscription', async () => {
    const text = await renderTerms();
    expect(text).toContain('Try the free starter set first. Paid plans are nonrefundable.');
    expect(text).toContain('For direct purchases, access lasts one year from purchase and then ends automatically. There is no renewal.');
    expect(text).toContain('An unredeemed code expires 12 months after it is issued.');
    expect(text).toContain("An unredeemed activation code bought through MyScholarShop can be refunded through MyScholarShop's credit-memo process. A redeemed code is nonrefundable, the same as direct buys.");
    expect(text).toContain('By creating an account, making a purchase, or redeeming an activation code you agree to');
    expect(text).toContain('For direct buys, your purchase also serves as verifiable parental consent under COPPA; for activation codes, email-plus confirmation does');
    expect(text.toLowerCase()).not.toContain('subscription');
    expect(text.toLowerCase()).not.toContain('auto-renew');
  });
});
