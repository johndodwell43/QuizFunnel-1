import { ES } from './es.js';

export const LANGS = ['en', 'es'];

// /es and /newes are the Spanish twins of / (the quiz) and /new (the direct lander).
export function langFromPath(pathname = '') {
  return /^\/(es|newes)\/?$/.test(pathname) ? 'es' : 'en';
}
export function isDirectPath(pathname = '') {
  return /^\/(new|newes)\/?$/.test(pathname);
}

// Things the English pages show that the Spanish pages leave out on purpose (red lines:
// no savings, timeline, or warranty claims). Flip a flag here to bring one back.
export const SHOW = {
  en: { tradPrice: true, savingsNote: true, warranty: true, fitBody: true },
  es: { tradPrice: false, savingsNote: false, warranty: false, fitBody: false }
};

export function translate(lang, key, fallback, vars) {
  const hit = lang === 'es' && Object.prototype.hasOwnProperty.call(ES, key) ? ES[key] : fallback;
  if (!vars) return hit;
  return String(hit).replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m));
}

