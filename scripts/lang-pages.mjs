// After `vite build`: write one HTML file per page so search engines and link previews
// (WhatsApp, Facebook, iMessage) see the right language, title, description, canonical and
// hreflang without running JavaScript. vercel.json points /new, /es and /newes at these files.
import { readFileSync, writeFileSync } from 'node:fs';
import { pageHead, PAGES } from './pageHead.mjs';

const dist = new URL('../dist/', import.meta.url);
const base = readFileSync(new URL('index.html', dist), 'utf8');

for (const page of PAGES) {
  const html = pageHead(base, page);
  writeFileSync(new URL(page.file, dist), html);
}
console.log('lang pages:', PAGES.map((p) => p.file).join(', '));
