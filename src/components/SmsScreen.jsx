import React, { useEffect, useId, useState } from 'react';
import { SMS_REWARD, money } from '../config.js';
import { phoneForLead } from '../lib/email.js';
import { persistQuizLead } from '../lib/lead.js';
import { scheduleLeadRetry } from '../lib/pendingLead.js';
import { markRewardEarned, textRewardOffered } from '../lib/reward.js';
import { trackSmsOptIn, trackSmsScreenViewed } from '../lib/track.js';
import { burstConfetti, clearConfetti } from '../lib/confetti.js';
import { useLang } from '../i18n/index.jsx';

// Shown after the last question, right before the result.
// Visitors from our own tagged links get $50 off for texts; everyone else is offered case updates.
export const SMS_TERMS =
  'Optional. By tapping, you agree to get recurring automated marketing texts from Klyros Dental at this number. Consent is not a condition of purchase. Msg & data rates may apply. Msg frequency varies. Reply HELP for help, STOP to cancel.';

const UPDATES = [
  'When your impression kit ships',
  'When a dentist in our network has reviewed your photos',
  'When your finished partial leaves the lab'
];

export default function SmsScreen({ lead, onDone, inPersonFirst = false }) {
  const { t, show } = useLang();
  const phoneId = useId();
  const [phone, setPhone] = useState('');
  const [sending, setSending] = useState(false);
  const reward = show.textReward && textRewardOffered();
  const ready = phoneForLead(phone) !== '';
  const off = money(SMS_REWARD.amount);

  useEffect(() => {
    trackSmsScreenViewed(reward);
  }, [reward]);

  useEffect(() => {
    if (!inPersonFirst) burstConfetti();
    return clearConfetti;
  }, [inPersonFirst]);

  async function submit(event) {
    event.preventDefault();
    if (!ready || sending) return;
    setSending(true);
    const next = { ...lead, phone: phoneForLead(phone), smsConsent: true };
    trackSmsOptIn(reward);
    if (reward) markRewardEarned();
    try {
      await persistQuizLead(next);
    } catch {
      scheduleLeadRetry(next);
    }
    onDone(next);
  }

  return (
    <main className="sms-screen" data-screen-label="SMS">
      <div className="sms-card">
        <h1 className="sms-title">
          {inPersonFirst ? (
            t('sms.answersIn', 'Your answers are in.')
          ) : (
            <>
              <span className="sms-great">{t('sms.great', 'Great news!')}</span> {t('sms.eligible1', "You're eligible for an official")} <span className="sms-brand">Klyros</span> {t('sms.eligible2', 'case review.')}
            </>
          )}
        </h1>
        <p className="sms-kicker">
          {reward ? (
            <>
              {t('sms.take', 'Take')} <span className="sms-off">{t('sms.off', '{off} off', { off })}</span> {t('sms.yourPartial', 'your partial.')}
            </>
          ) : (
            t('sms.know', 'Know where your case is, every step.')
          )}
        </p>
        <p className="sms-sub">
          {reward
            ? t('sms.subReward', "Add your number and {off} comes off at checkout. We'll text you:", { off })
            : t('sms.sub', "Add your number and we'll text you:")}
        </p>
        <ul className="sms-list">
          {UPDATES.map((line, i) => (
            <li key={line}>
              <span className="sms-check" aria-hidden="true">✓</span>
              {t(`sms.update${i + 1}`, line)}
            </li>
          ))}
        </ul>

        <form onSubmit={submit} noValidate>
          <label htmlFor={phoneId} className="sr-only">
            {t('sms.phone', 'Phone')}
          </label>
          <div className="sms-phone">
            <span className="sms-flag" aria-hidden="true">
              🇺🇸 +1
            </span>
            <input
              id={phoneId}
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={24}
              placeholder="(555) 555-5555"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
            />
          </div>
          <button type="submit" className="email-gate-submit sms-submit" disabled={!ready || sending}>
            {sending ? t('sms.saving', 'Saving…') : reward ? t('sms.apply', 'Apply my {off} off', { off }) : t('sms.yes', 'Yes, text me updates')}
          </button>
          <button type="button" className="sms-skip" onClick={() => onDone(null)}>
            {t('sms.skip', 'No thanks, show my case results')}
          </button>
          <p className="sms-terms">{t('sms.terms', SMS_TERMS)}</p>
        </form>
      </div>
    </main>
  );
}
