import React, { useEffect, useId, useRef, useState } from 'react';
import { LINKS } from '../config.js';
import { useLang } from '../i18n/index.jsx';
import { EMAIL_CONSENT_DEFAULT, EMAIL_CONSENT_TEXT } from '../lib/consent.js';
import { isValidEmail, resolveEmailMarketingConsent } from '../lib/email.js';
import { persistQuizLead } from '../lib/lead.js';
import { clearPendingQuizLead, rememberPendingQuizLead, scheduleLeadRetry } from '../lib/pendingLead.js';
import { trackEmailGateViewed, trackEmailSkipped, trackLeadCaptured, trackLeadSaveFailed } from '../lib/track.js';

export default function EmailGate({
  initialEmail = '',
  initialEmailConsent = EMAIL_CONSENT_DEFAULT,
  onSuccess,
  onSkip
}) {
  const { t, lang } = useLang();
  const emailId = useId();
  const emailConsentId = useId();
  const [email, setEmail] = useState(initialEmail);
  const [emailChecked, setEmailChecked] = useState(initialEmailConsent === true);
  const [submitting, setSubmitting] = useState(false);
  const lock = useRef(false);
  const emailReady = isValidEmail(email);

  useEffect(() => {
    trackEmailGateViewed();
  }, []);

  async function onSubmit(event) {
    event.preventDefault();
    if (lock.current) return;

    const nextEmail = email.trim();
    if (!isValidEmail(nextEmail)) return;
    const localLead = {
      email: nextEmail,
      phone: '',
      emailMarketingConsent: resolveEmailMarketingConsent(emailChecked),
      smsConsent: false,
      ...(lang === 'es' ? { lang: 'es' } : {})
    };

    lock.current = true;
    setSubmitting(true);
    rememberPendingQuizLead(localLead);
    // They gave an email: that's the lead, whether or not the save to Klaviyo works on the first try.
    trackLeadCaptured();
    try {
      const saved = await persistQuizLead(localLead);
      clearPendingQuizLead();
      onSuccess(saved);
    } catch (error) {
      console.error('Lead save failed', error);
      trackLeadSaveFailed(error && error.message);
      onSuccess(localLead);
      scheduleLeadRetry(localLead);
    }
  }

  return (
    <main className="email-gate" data-screen-label="Email">
      <section className="gate-card">
        <h1 className="email-gate-title">{t('gate.title', 'Your options are ready.')}</h1>
        <p className="email-gate-sub">
          {t('gate.sub', 'Want a copy sent to your email? This step is optional.')}
        </p>

        <form onSubmit={onSubmit} noValidate>
          <label htmlFor={emailId} className="sr-only">
            {t('gate.emailLabel', 'Email')}
          </label>
          <input
            id={emailId}
            className="email-gate-input"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            required
            placeholder={t('gate.placeholder', 'you@email.com')}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <button type="submit" className="email-gate-submit" disabled={!emailReady || submitting}>
            {submitting ? t('gate.sending', 'Sending…') : t('gate.continue', 'Show my options')}
          </button>
          <button
            type="button"
            className="email-gate-skip"
            disabled={submitting}
            onClick={() => {
              trackEmailSkipped();
              onSkip && onSkip();
            }}
          >
            {t('gate.skip', 'No email — just show my options →')}
          </button>
          <label htmlFor={emailConsentId} className="email-gate-consent">
            <input
              id={emailConsentId}
              className="email-gate-check"
              name="email-marketing-consent"
              type="checkbox"
              checked={emailChecked}
              onChange={(event) => setEmailChecked(event.target.checked)}
            />
            <span className="email-gate-consent-copy">{t('gate.consent', EMAIL_CONSENT_TEXT)}</span>
          </label>
        </form>
      </section>
      <nav className="gate-links" aria-label={t('gate.more', 'More')}>
        <a className="gate-row" href={`${LINKS.home}/#how`} target="_blank" rel="noopener">
          <span>{t('gate.how', 'How it works')}</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
        </a>
        <a className="gate-row" href={lang === 'es' ? LINKS.contactEs : LINKS.contact} target="_blank" rel="noopener">
          <span>{t('gate.question', 'Have a question?')}</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
        </a>
      </nav>
    </main>
  );
}
