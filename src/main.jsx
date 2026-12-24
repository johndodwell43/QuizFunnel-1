import React from 'react';
import { createRoot } from 'react-dom/client';
import posthog from 'posthog-js';
import App from './App.jsx';
import '@fontsource-variable/plus-jakarta-sans';
import './styles.css';
import { langFromPath } from './i18n/index.jsx';
import { applyLangMeta } from './i18n/meta.js';
import { rememberEntrySource } from './lib/entrySource.js';
import { startTabIcon } from './lib/tabIcon.js';

// Initialize PostHog once, before the app renders. Guarded so we never double-init
// if PostHog was already loaded elsewhere (e.g. an inline snippet).
if (!posthog.__loaded) {
  posthog.init('phc_oLamCba6dgmoD8B4xsnFMtxczXvNABumYs6nKnmtBvwa', {
    // Same-origin path, proxied to PostHog by vercel.json, so ad blockers don't drop events.
    api_host: '/ingest',
    ui_host: 'https://us.posthog.com',
    // Autocapture, rage clicks and dead clicks send the clicked element's
    // text, i.e. the quiz answer ("Yes, I have pain or swelling"). Only the
    // explicit events in src/lib/track.js are sent.
    autocapture: false,
    rageclick: false,
    capture_dead_clicks: false,
    // If session replay is enabled for the project, mask all text and inputs
    // so recordings can't show questions or answers.
    session_recording: { maskAllInputs: true, maskTextSelector: '*' }
  });
}

// Spanish routes (/es, /newes): <html lang="es">, Spanish title and description. Events carry the language.
// Every event also carries entry_source (utm_source, or "nuevasonrisa" for typed visits) so the
// Spanish dashboard can split by where people came from.
const SITE_LANG = langFromPath(window.location.pathname);
applyLangMeta(SITE_LANG, window.location.pathname);

// Internal and test traffic. Open any page once with ?internal=1 on each of your own devices
// and browsers (?internal=0 undoes it). Local and preview hosts always count as internal.
// Events still send, tagged is_internal, so the scoreboards can leave them out.
function isInternalVisit() {
  const host = window.location.hostname;
  const testHost = host === 'localhost' || host === '127.0.0.1' || host.endsWith('.vercel.app');
  let flagged = false;
  try {
    const p = new URLSearchParams(window.location.search).get('internal');
    if (p === '1') window.localStorage.setItem('klyros_internal', '1');
    if (p === '0') window.localStorage.removeItem('klyros_internal');
    flagged = window.localStorage.getItem('klyros_internal') === '1';
  } catch {
    /* storage blocked: only the host check applies */
  }
  return testHost || flagged;
}
posthog.register({ site_lang: SITE_LANG, entry_source: rememberEntrySource(), is_internal: isInternalVisit() });

startTabIcon();

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
