import React, { createContext, useContext, useMemo } from 'react';
import { translate, SHOW } from './core.js';

// One language layer for every page. English text stays at the call site: t('key', 'English text').
// Spanish lives in es.js. A key missing from es.js falls back to the English text, so a page
// can never render blank. src/i18n/i18n.test.js fails the build when a Spanish key is missing.
export { LANGS, langFromPath, isDirectPath, isSmilePath, SHOW, translate } from './core.js';

const LangContext = createContext('en');

export function LangProvider({ lang = 'en', children }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export function useLang() {
  const lang = useContext(LangContext);
  return useMemo(
    () => ({
      lang,
      isEs: lang === 'es',
      show: SHOW[lang] || SHOW.en,
      t: (key, fallback, vars) => translate(lang, key, fallback, vars)
    }),
    [lang]
  );
}
