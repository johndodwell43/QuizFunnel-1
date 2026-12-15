import posthog from 'posthog-js';

// PostHog is initialized once in src/main.jsx (guarded against double-init).
// If posthog isn't initialized anywhere, init once at app start:
//   posthog.init('phc_oLamCba6dgmoD8B4xsnFMtxczXvNABumYs6nKnmtBvwa', { api_host: 'https://us.i.posthog.com' });

function getUTMs() {
  const p = new URLSearchParams(window.location.search);
  const u = {
    utm_source:  p.get('utm_source')  || sessionStorage.getItem('utm_source')  || '',
    utm_campaign:p.get('utm_campaign')|| sessionStorage.getItem('utm_campaign')|| '',
    utm_content: p.get('utm_content') || sessionStorage.getItem('utm_content') || '',
  };
  Object.entries(u).forEach(([k, v]) => v && sessionStorage.setItem(k, v));
  return u;
}
function ensureId() {
  let id = sessionStorage.getItem('klyros_did');
  if (!id) { id = 'kly_' + crypto.randomUUID(); sessionStorage.setItem('klyros_did', id); }
  posthog.identify(id);
  return id;
}
const fb = (name, params = {}, id) =>
  window.fbq && window.fbq('track', name, params, id ? { eventID: id } : undefined);

// PRIVACY: never send quiz answers, health details, or typed notes to PostHog
// or Meta. Steps are identified by number only.

export function trackQuizStarted() {
  ensureId();
  posthog.capture('quiz_started', getUTMs());
  // No Meta 'Lead' here: landing on the quiz isn't a lead. Lead fires when an email is given.
}
export function trackStep(n) {
  posthog.capture('quiz_step_completed', { step_number: n, step_name: `step_${n}` });
}
export function trackEmailGateViewed() {
  posthog.capture('quiz_email_gate_viewed');
}
export function trackLeadCaptured() {
  // No email, name, or quiz answers — those stay off PostHog and Meta.
  posthog.capture('quiz_email_submitted');
  fb('Lead');
}
export function trackEmailSkipped() {
  posthog.capture('quiz_email_skipped');
}
export function trackLeadSaveFailed(reason) {
  // Reason is our own short code (no email). Lets the dashboards see a broken save the same day.
  posthog.capture('quiz_lead_save_failed', { reason: String(reason || 'unknown').slice(0, 40) });
}
export function trackOfferPageViewed() {
  posthog.capture('offer_page_viewed');
  fb('ViewContent');
}
export function setupScrollTracking() {
  const fired = {};
  const marks = [{ id:'proof-section', ev:'proof_section_viewed' }, { id:'offer-cards', ev:'offer_cards_viewed' }];
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const m = marks.find((x) => x.id === e.target.id);
    if (e.isIntersecting && m && !fired[m.ev]) { fired[m.ev] = true; posthog.capture(m.ev); }
  }), { threshold: 0.4 });
  marks.forEach((m) => { const el = document.getElementById(m.id); if (el) io.observe(el); });
}
export function trackSendKitClicked(product, arch, price) {
  const id = 'ic_' + ensureId() + '_' + Date.now();
  posthog.capture('send_kit_clicked', { product, arch, price });
  fb('InitiateCheckout', { value: price, currency: 'USD', content_ids: [`${product}-${arch}`] }, id);
  return { did: sessionStorage.getItem('klyros_did'), ...getUTMs() };
}
export function trackSmsScreenViewed(rewardOffered) {
  posthog.capture('sms_screen_viewed', { reward_offered: rewardOffered });
}
export function trackSmsOptIn(rewardOffered) {
  // No phone number goes to PostHog or Meta.
  posthog.capture('sms_opt_in', { reward_offered: rewardOffered });
}

// /new and /newes popup (where + how many teeth). Only that it opened, finished or was
// closed. Never which arch or how many teeth.
export function trackPickerOpened() {
  posthog.capture('picker_popup_opened');
}
export function trackPickerDone() {
  posthog.capture('picker_popup_done');
}
export function trackPickerClosed() {
  posthog.capture('picker_popup_closed');
}

// Smile preview (/smile, /sonrisa). Step names only: never the photo, arch or tooth count.
// UTMs ride on every smile event so the scoreboard can compare this entry with the quiz.
export function trackSmile(event, props = {}) {
  if (event === 'preview_started') ensureId();
  posthog.capture(event, { funnel: 'smile_preview', ...getUTMs(), ...props });
}
export function smileCheckoutTracking(product, price) {
  const id = 'ic_' + ensureId() + '_' + Date.now();
  posthog.capture('checkout_clicked', { funnel: 'smile_preview', product, price, ...getUTMs() });
  fb('InitiateCheckout', { value: price, currency: 'USD', content_ids: [product] }, id);
  return { did: sessionStorage.getItem('klyros_did'), ...getUTMs() };
}
