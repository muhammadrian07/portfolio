import { useState } from 'react';
import { site } from '../site.config';

const emailJs = {
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID,
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
};
const emailJsConfigured = Boolean(emailJs.serviceId && emailJs.templateId && emailJs.publicKey);

/**
 * Newsletter sign-up.
 * - With EmailJS keys set (see .env.example) the address is sent to you by email.
 * - Without them, the visitor's email app opens with a pre-filled subscribe request,
 *   so no sign-up is ever silently lost.
 */
function Newsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | sending | success | mailto | error

  async function handleSubmit(event) {
    event.preventDefault();

    if (!emailJsConfigured) {
      const subject = encodeURIComponent('Newsletter subscription');
      const body = encodeURIComponent(`Please add ${email} to your newsletter.`);
      window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`;
      setStatus('mailto');
      setEmail('');
      return;
    }

    setStatus('sending');
    try {
      const { default: emailjs } = await import('@emailjs/browser');
      await emailjs.send(
        emailJs.serviceId,
        emailJs.templateId,
        { subscriber_email: email },
        { publicKey: emailJs.publicKey },
      );
      setStatus('success');
      setEmail('');
    } catch {
      setStatus('error');
    }
  }

  const messages = {
    success: { text: "You're subscribed. Thanks for joining!", tone: 'text-accent-green' },
    mailto: { text: 'Your email app should open. Just press send to finish subscribing.', tone: 'text-text-tertiary' },
    error: { text: `Something went wrong. Please try again or email ${site.email}.`, tone: 'text-red-400' },
  };
  const message = messages[status];

  return (
    <section aria-labelledby="newsletter-heading" className="border-t border-border-dark">
      <div className="mx-auto max-w-content px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl rounded-2xl border border-border-dark bg-surface px-6 py-10 text-center sm:px-10">
          <h2 id="newsletter-heading" className="text-2xl font-bold text-text-primary sm:text-3xl">
            Stay in the loop
          </h2>
          <p className="mt-3 text-text-secondary">
            Practical updates on AI, LLMs and building smart systems. No spam, unsubscribe anytime.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status !== 'sending') setStatus('idle');
              }}
              required
              className="min-w-0 flex-1 rounded-lg border border-border-dark bg-bg-dark px-4 py-3 text-text-primary placeholder-text-secondary outline-none transition focus:border-accent-green focus:ring-2 focus:ring-accent-green/30"
            />
            <button
              type="submit"
              disabled={status === 'sending'}
              className="rounded-lg bg-accent-green px-6 py-3 font-semibold text-bg-dark transition hover:bg-accent-green-dark hover:text-white disabled:cursor-wait disabled:opacity-70"
            >
              {status === 'sending' ? 'Subscribing…' : 'Subscribe'}
            </button>
          </form>

          <p role="status" aria-live="polite" className={`mt-4 min-h-6 text-sm ${message ? message.tone : ''}`}>
            {message ? message.text : ''}
          </p>
        </div>
      </div>
    </section>
  );
}

export default Newsletter;
