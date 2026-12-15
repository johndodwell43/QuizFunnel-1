// <html lang>, page title, description and canonical for each language. Runs before React renders.
export const META = {
  en: {
    title: 'Klyros — Smile again',
    description: 'Find your fit. Custom partials reviewed by a licensed dentist and made in a U.S. lab.'
  },
  es: {
    title: 'Klyros — Vuelva a sonreír',
    description:
      'Prótesis parciales a su medida, revisadas por un dentista con licencia y hechas en un laboratorio de EE. UU.'
  }
};

export function applyLangMeta(lang, pathname = '/', doc = document) {
  // /sonrisa ships its own Spanish head from the build (scripts/pageHead.mjs).
  if (lang !== 'es' || /^\/sonrisa\/?$/.test(pathname)) return;
  const meta = META.es;
  doc.documentElement.lang = 'es';
  doc.title = meta.title;
  const desc = doc.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', meta.description);
  const canonical = doc.querySelector('link[rel="canonical"]');
  if (canonical) canonical.setAttribute('href', `https://quiz.klyrosdental.com${pathname.replace(/\/$/, '') || '/es'}`);
}
