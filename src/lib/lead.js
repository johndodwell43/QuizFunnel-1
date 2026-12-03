import {
  isValidEmail,
  phoneForLead,
  resolveEmailMarketingConsent,
  resolveSmsConsent
} from './email.js';

function readUtm(name) {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get(name) || '';
    const stored = sessionStorage.getItem(name) || '';
    const value = (fromUrl || stored).trim();
    if (!value || value.length > 80) return '';
    if (!/^[a-zA-Z0-9._~:-]+$/.test(value)) return '';
    return value;
  } catch {
    return '';
  }
}

// Same-origin save. api/quiz-lead.js forwards email, optional phone,
// and the consent checkbox states. Quiz answers stay in the browser.
export async function persistQuizLead({ email, phone, emailMarketingConsent, smsConsent, lang }) {
  const trimmedEmail = String(email || '').trim();
  const normalizedPhone = phoneForLead(phone);
  if (!isValidEmail(trimmedEmail)) throw new Error('invalid-lead');
  const emailConsent = resolveEmailMarketingConsent(emailMarketingConsent);
  const textConsent = resolveSmsConsent(smsConsent, normalizedPhone);

  const response = await fetch('/api/quiz-lead', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      email: trimmedEmail,
      phone: normalizedPhone,
      emailMarketingConsent: emailConsent,
      smsConsent: textConsent,
      // Spanish leads are tagged so Klaviyo and Shopify can tell them apart. English sends nothing extra.
      ...(lang === 'es' ? { lang: 'es' } : {}),
      utm_source: readUtm('utm_source'),
      utm_campaign: readUtm('utm_campaign'),
      utm_content: readUtm('utm_content')
    })
  });

  if (!response.ok) throw new Error('lead-save-failed');
  return {
    email: trimmedEmail,
    phone: normalizedPhone,
    emailMarketingConsent: emailConsent,
    smsConsent: textConsent,
    ...(lang === 'es' ? { lang: 'es' } : {})
  };
}
