/**
 * Sending the confirmation email. Server side only.
 *
 * The app has no email provider today (Supabase Auth only sends its own
 * sign-up and password emails, and cannot send an arbitrary message). So this
 * is one small interface with one implementation, Resend's HTTPS API, and a
 * safe "not configured" path: with no RESEND_API_KEY and EMAIL_FROM the
 * mailer is null and /redeem answers "not available yet". Nothing is sent.
 */
export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  replyTo: string;
}

export interface Mailer {
  send(message: MailMessage): Promise<void>;
}

export interface MailEnv {
  RESEND_API_KEY?: string;
  /** For example: Wondral Words <support@thompsoneducationapps.com> */
  EMAIL_FROM?: string;
}

/** The mailer for this environment, or null when email is not set up. */
export function mailerFromEnv(env: MailEnv, fetchImpl: typeof fetch = fetch): Mailer | null {
  const key = env.RESEND_API_KEY;
  const from = env.EMAIL_FROM;
  if (!key || !from) return null;
  return {
    async send(m) {
      const res = await fetchImpl('https://api.resend.com/emails', {
        method: 'POST',
        headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
        body: JSON.stringify({ from, to: [m.to], subject: m.subject, text: m.text, reply_to: m.replyTo }),
      });
      // The status only. The body can echo the address.
      if (!res.ok) throw new Error(`mail provider answered ${res.status}`);
    },
  };
}

/** The one email this feature sends. Plain text, no tracking, no code in it. */
export function confirmationEmail(args: { to: string; link: string; supportEmail: string; hours: number }): MailMessage {
  return {
    to: args.to,
    replyTo: args.supportEmail,
    subject: 'Confirm your Wondral Words activation code',
    text: [
      'Hello,',
      '',
      'Someone asked to use a Wondral Words activation code with this email address.',
      `To finish, open this link within ${args.hours} hours:`,
      '',
      args.link,
      '',
      'The link works once. Until you open it, the code is not used.',
      'Opening it unlocks Single Scholar for one year on the Wondral Words account that entered the code.',
      'It ends on its own. Nothing renews, and no payment is needed.',
      '',
      'If you did not ask for this, ignore this email and nothing will happen.',
      '',
      `Questions? Write to ${args.supportEmail}.`,
      '',
      'Wondral Words',
      '',
    ].join('\n'),
  };
}
