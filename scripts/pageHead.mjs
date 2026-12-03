// Head tags for each page. English: / and /new. Spanish: /es and /newes.
// Each page names its twin in the other language with hreflang, and itself as canonical.
const SITE = 'https://quiz.klyrosdental.com';

const EN = {
  title: 'Klyros — Find Your Fit',
  description: 'Find your fit. Custom partials reviewed by a licensed dentist and made in a U.S. lab.'
};
const ES = {
  title: 'Klyros — Encuentre su ajuste',
  description:
    'Encuentre su ajuste. Prótesis parciales a su medida, revisadas por un dentista con licencia y hechas en un laboratorio de EE. UU.'
};

export const PAGES = [
  { file: 'index.html', path: '/', lang: 'en', en: '/', es: '/es', meta: EN },
  { file: 'new.html', path: '/new', lang: 'en', en: '/new', es: '/newes', meta: EN },
  { file: 'es.html', path: '/es', lang: 'es', en: '/', es: '/es', meta: ES },
  { file: 'newes.html', path: '/newes', lang: 'es', en: '/new', es: '/newes', meta: ES }
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function pageHead(html, page) {
  const { meta } = page;
  const alt = [
    `<link rel="alternate" hreflang="en" href="${SITE}${page.en}" />`,
    `<link rel="alternate" hreflang="es" href="${SITE}${page.es}" />`,
    `<link rel="alternate" hreflang="x-default" href="${SITE}${page.en}" />`
  ].join('\n    ');
  const og = [
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${SITE}${page.path}" />`,
    `<meta property="og:locale" content="${page.lang === 'es' ? 'es_US' : 'en_US'}" />`
  ].join('\n    ');
  let out = html
    .replace(/<html lang="[^"]*">/, `<html lang="${page.lang}">`)
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(meta.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(meta.description)}" />`)
    .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${SITE}${page.path}" />\n    ${alt}\n    ${og}`);
  return out;
}
