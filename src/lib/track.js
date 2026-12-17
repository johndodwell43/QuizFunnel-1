import posthog from 'posthog-js';

// PostHog is initialized once in src/main.jsx (guarded against double-init).
// If posthog isn't initialized anywhere, init once at app start:
//   posthog.init('phc_oLamCba6dgmoD8B4xsnFMtxczXvNABumYs6nKnmtBvwa', { api_host: 'https://us.i.posthog.com' });

// Storage can be blocked (Safari with cookies off, some in-app browsers). A blocked read or
// write used to throw here and leave a blank page, so every access goes through these.
const store = {
  get(area, key) {
    try { return window[area].getItem(key); } catch { return null; }
  },
  set(area, key, value) {
    try { window[area].setItem(key, value); } catch { /* blocked */ }
  },
  del(area, key) {
    try { window[area].removeItem(key); } catch { /* blocked */ }
  }
};

function getUTMs() {
  const p = new URLSearchParams(window.location.search);
  const u = {
    utm_source:  p.get('utm_source')  || store.get('sessionStorage', 'utm_source')  || '',
    utm_campaign:p.get('utm_campaign')|| store.get('sessionStorage', 'utm_campaign')|| '',
    utm_content: p.get('utm_content') || store.get('sessionStorage', 'utm_content') || '',
  };
  Object.entries(u).forEach(([k, v]) => v && store.set('sessionStorage', k, v));
  return u;
}
// Older phones and some in-app browsers have no crypto.randomUUID. Without this fallback the
// quiz showed a blank page for them, because the error stopped the app from loading.
function newId() {
  const c = typeof crypto !== 'undefined' ? crypto : null;
  if (c && typeof c.randomUUID === 'function') return c.randomUUID();
  const part = () => Math.random().toString(36).slice(2, 12);
  return Date.now().toString(36) + '-' + part() + part();
}
// One id per browser, kept across visits, so a returning visitor stays one person.
// It used to live only in sessionStorage, which made every new tab or visit a new person.
// The sessionStorage copy stays because other code reads it from there. With storage blocked
// the id lasts for this page only.
let pageId = null;
function ensureId() {
  const id = pageId || store.get('localStorage', 'klyros_did') || store.get('sessionStorage', 'klyros_did') || 'kly_' + newId();
  pageId = id;
  store.set('localStorage', 'klyros_did', id);
  store.set('sessionStorage', 'klyros_did', id);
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
// Fired when the last question is answered (a pause exit is not a completion). Count only,
// never the answers. Note: quiz_started fires on page load, so the real "started" number is
// quiz_step_completed with step_number 1.
// Once per quiz attempt: going back and answering the last question again, a double tap or a
// refresh must not count twice. "Start over" begins a new attempt (resetQuizAttempt).
const DONE_KEY = 'klyros_quiz_done';
let quizDone = false;
export function trackQuizCompleted(steps) {
  if (quizDone || store.get('sessionStorage', DONE_KEY) === '1') return;
  quizDone = true;
  store.set('sessionStorage', DONE_KEY, '1');
  posthog.capture('quiz_completed', { steps });
}
export function resetQuizAttempt() {
  quizDone = false;
  store.del('sessionStorage', DONE_KEY);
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
  const did = ensureId();
  const id = 'ic_' + did + '_' + Date.now();
  posthog.capture('send_kit_clicked', { product, arch, price });
  fb('InitiateCheckout', { value: price, currency: 'USD', content_ids: [`${product}-${arch}`] }, id);
  return { did, ...getUTMs() };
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
  const did = ensureId();
  const id = 'ic_' + did + '_' + Date.now();
  posthog.capture('checkout_clicked', { funnel: 'smile_preview', product, price, ...getUTMs() });
  fb('InitiateCheckout', { value: price, currency: 'USD', content_ids: [product] }, id);
  return { did, ...getUTMs() };
}
