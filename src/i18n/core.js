import { ES } from './es.js';

export const LANGS = ['en', 'es'];

// /es and /newes are the Spanish twins of / (the quiz) and /new (the direct lander).
export function langFromPath(pathname = '') {
  return /^\/(es|newes|sonrisa)\/?$/.test(pathname) ? 'es' : 'en';
}
// /smile and /sonrisa: the AI smile preview entry.
export function isSmilePath(pathname = '') {
  return /^\/(smile|sonrisa)\/?$/.test(pathname);
}
export function isDirectPath(pathname = '') {
  return /^\/(new|newes)\/?$/.test(pathname);
}

// Things the English pages show that the Spanish pages leave out on purpose (red lines:
// no savings, timeline, warranty or durability claims; no text-for-a-discount offer; no text
// support line until Spanish support exists). Flip a flag here to bring one back.
export const SHOW = {
  en: { tradPrice: true, savingsNote: true, warranty: true, fitBody: true, lifespan: true, secondArch: true, textReward: true, textSupport: true, placeholderDetails: true },
  es: { tradPrice: false, savingsNote: false, warranty: false, fitBody: false, lifespan: false, secondArch: false, textReward: false, textSupport: false, placeholderDetails: false }
};

export function translate(lang, key, fallback, vars) {
  const hit = lang === 'es' && Object.prototype.hasOwnProperty.call(ES, key) ? ES[key] : fallback;
  if (!vars) return hit;
  return String(hit).replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m));
}

