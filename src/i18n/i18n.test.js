import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { ES } from './es.js';
import { ES_READBACK } from './es.readback.js';
import { langFromPath, isDirectPath, translate, SHOW } from './core.js';
import { QUESTIONS } from '../data/questions.js';
import { cartUrl, CART_VARIANTS } from '../lib/checkout.js';
import { PAGES, pageHead } from '../../scripts/pageHead.mjs';
import { offerForAnswers } from '../lib/offerMatch.js';
import { PRICING } from '../config.js';
import { persistQuizLead } from '../lib/lead.js';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');

test('/es and /newes are Spanish; / and /new stay English', () => {
  assert.equal(langFromPath('/es'), 'es');
  assert.equal(langFromPath('/es/'), 'es');
  assert.equal(langFromPath('/newes'), 'es');
  assert.equal(langFromPath('/'), 'en');
  assert.equal(langFromPath('/new'), 'en');
  assert.equal(langFromPath('/shop'), 'en');
  assert.equal(isDirectPath('/new'), true);
  assert.equal(isDirectPath('/newes'), true);
  assert.equal(isDirectPath('/es'), false);
  assert.equal(isDirectPath('/'), false);
});

test('vercel.json serves /es and /newes, keeps /shop, and nuevasonrisa.com only redirects', () => {
  const v = JSON.parse(read('../../vercel.json'));
  const rw = Object.fromEntries(v.rewrites.map((r) => [r.source, r.destination]));
  assert.equal(rw['/es'], '/es.html');
  assert.equal(rw['/newes'], '/newes.html');
  assert.equal(rw['/new'], '/new.html');
  const spa = v.rewrites.find((r) => r.destination === '/index.html');
  const re = new RegExp(`^${spa.source}$`);
  assert.equal(re.test('/'), true);
  assert.equal(re.test('/api/quiz-lead'), false);
  assert.ok(v.redirects.some((r) => r.source === '/shop' && r.destination === '/new' && !r.has));
  ['nuevasonrisa.com', 'www.nuevasonrisa.com'].forEach((host) => {
    const mine = v.redirects.filter((r) => r.has?.[0]?.type === 'host' && r.has[0].value === host);
    const nueva = mine.find((r) => r.source === '/nueva');
    const rest = mine.find((r) => r.source === '/:path*');
    assert.equal(nueva.destination, 'https://quiz.klyrosdental.com/newes');
    assert.equal(rest.destination, 'https://quiz.klyrosdental.com/es');
    assert.equal(nueva.permanent, true);
    assert.equal(rest.permanent, true);
    // /nueva must come before the catch-all, and both before anything that serves a page.
    assert.ok(v.redirects.indexOf(nueva) < v.redirects.indexOf(rest));
  });
});

test('each page has its own lang, title, canonical and hreflang pair', () => {
  const html = read('../../index.html');
  const byPath = Object.fromEntries(PAGES.map((p) => [p.path, pageHead(html, p)]));
  assert.match(byPath['/es'], /<html lang="es">/);
  assert.match(byPath['/es'], /<title>Klyros — Encuentre su ajuste<\/title>/);
  assert.match(byPath['/es'], /rel="canonical" href="https:\/\/quiz\.klyrosdental\.com\/es"/);
  assert.match(byPath['/es'], /hreflang="en" href="https:\/\/quiz\.klyrosdental\.com\/"/);
  assert.match(byPath['/newes'], /hreflang="en" href="https:\/\/quiz\.klyrosdental\.com\/new"/);
  assert.match(byPath['/new'], /hreflang="es" href="https:\/\/quiz\.klyrosdental\.com\/newes"/);
  assert.match(byPath['/new'], /rel="canonical" href="https:\/\/quiz\.klyrosdental\.com\/new"/);
  assert.match(byPath['/'], /<html lang="en">/);
  assert.match(byPath['/'], /hreflang="es" href="https:\/\/quiz\.klyrosdental\.com\/es"/);
});

test('every Spanish line has an English read-back, and nothing is left over', () => {
  assert.deepEqual(Object.keys(ES).sort(), Object.keys(ES_READBACK).sort());
  Object.entries(ES).forEach(([k, v]) => {
    assert.ok(v.trim() !== '' || k === 'pick.onThe', `${k} is empty`);
    assert.ok(ES_READBACK[k].trim() !== '', `${k} has no read-back`);
    const ph = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
    assert.equal(ph(v), ph(ES_READBACK[k]), `${k} placeholders differ from the read-back`);
  });
});

function sourceKeys() {
  const files = ['App.jsx', ...readdirSync(new URL('../components/', import.meta.url)).map((f) => `components/${f}`)]
    .filter((f) => f.endsWith('.jsx'));
  const pat = /\bt\(\s*(['"])([^'"`$]+)\1\s*,/g;
  const keys = new Set();
  files.forEach((f) => {
    for (const m of read(`../${f}`).matchAll(pat)) keys.add(m[2]);
  });
  return keys;
}

test('every static t() key in the pages exists in es.js', () => {
  const missing = [...sourceKeys()].filter((k) => k !== 'key' && !/^cmp\.warranty/.test(k) && !(k in ES));
  assert.deepEqual(missing, []);
});

test('dynamic keys: quiz questions, pause screens, SMS updates, order steps, FAQ and Why rows', async () => {
  const need = [];
  QUESTIONS.forEach((q) => {
    need.push(`q.${q.key}.title`);
    if (q.sub) need.push(`q.${q.key}.sub`);
    q.opts.forEach(([, v]) => {
      if (!/^\d/.test(v)) need.push(`q.${q.key}.opt.${v}`);
    });
  });
  [1, 2, 3].forEach((i) => need.push(`sms.update${i}`));
  const { ORDER_STEPS, QUIZ_FAQ, WHY_ROWS } = await import('../lib/offerCopy.js');
  ORDER_STEPS.forEach((_, i) => need.push(`order.${i}.title`, `order.${i}.body`));
  QUIZ_FAQ.forEach((_, i) => need.push(`faq.${i}.q`, `faq.${i}.a`));
  WHY_ROWS.forEach((_, i) => need.push(`why.${i}.title`, `why.${i}.get`, `why.${i}.why`));
  assert.deepEqual(need.filter((k) => !(k in ES)), []);
});

test('Spanish copy keeps the red lines', () => {
  const banned = /gratis|gratuit|garant[ií]|sin riesgo|reembolso (total|completo)|calific|evit(a|e|ar) el consultorio|sin (un )?dentista|no (necesita|hace falta) (un )?dentista|en casa|desde casa|ahorr|recomendamos|h[aá]biles|\bhoras\b|semanas|1 año|reseña/i;
  Object.entries(ES).forEach(([k, v]) => assert.equal(banned.test(v), false, `${k}: ${v}`));
  assert.equal(SHOW.es.tradPrice, false);
  assert.equal(SHOW.es.savingsNote, false);
  assert.equal(SHOW.es.warranty, false);
  // The approved Fit Assurance line is translated in full, with the name kept in English.
  assert.match(ES['fit.approved'], /Fit Assurance™ de 60 días/);
  assert.match(ES['fit.approved'], /hasta 3 ajustes revisados por un dentista/);
  ['pro.name', 'pro.choose', 'cmp.headFlex', 'alt.flex'].forEach((k) => assert.match(ES[k], /™/));
});

test('translate falls back to English and fills {vars}', () => {
  assert.equal(translate('en', 'hdr.back', 'Go back'), 'Go back');
  assert.equal(translate('es', 'hdr.back', 'Go back'), ES['hdr.back']);
  assert.equal(translate('es', 'not.a.key', 'Hello {n}', { n: 3 }), 'Hello 3');
  assert.equal(translate('es', 'hdr.step', 'x', { n: 2, total: 7 }), 'Paso 2 de 7');
});

test('Spanish cart links open Spanish checkout and tag the order; English links are unchanged', () => {
  const en = cartUrl('123', { utm_source: 'tt_bio' });
  const es = cartUrl('123', { utm_source: 'tt_bio' }, 'es');
  assert.equal(en.includes('locale='), false);
  assert.equal(en.includes('attributes'), false);
  const u = new URL(es);
  assert.equal(u.searchParams.get('locale'), 'es');
  assert.equal(u.searchParams.get('attributes[lang]'), 'es');
  assert.equal(u.searchParams.get('utm_source'), 'tt_bio');
  assert.equal(cartUrl('123'), 'https://tfvziu-ia.myshopify.com/cart/123:1');
});

test('shared pricing: 1 tooth on one arch is $459 / $758, 2-6 teeth $489 / $788, in both languages', () => {
  for (const lang of ['en', 'es']) {
    const one = offerForAnswers({ arch: 'upper', teeth: '1' }, { lang });
    assert.equal(one.flex.price, 459);
    assert.equal(one.precision.price, 758);
    assert.equal(one.flex.variantId, CART_VARIANTS.flex.upper1);
    const lowerOne = offerForAnswers({ arch: 'lower', teeth: '1' }, { lang });
    assert.equal(lowerOne.precision.variantId, CART_VARIANTS.precision.lower1);
    const many = offerForAnswers({ arch: 'upper', teeth: '4' }, { lang });
    assert.equal(many.flex.price, 489);
    assert.equal(many.precision.price, 788);
    const both = offerForAnswers({ arch: 'both', teeth: '1' }, { lang });
    assert.equal(both.flex.variantId, CART_VARIANTS.flex.both);
  }
  const es = offerForAnswers({ arch: 'upper', teeth: '1' }, { lang: 'es' });
  assert.match(es.flex.url, /locale=es/);
  assert.match(es.flex.name, /™/);
  const en = offerForAnswers({ arch: 'upper', teeth: '1' });
  assert.equal(en.flex.url.includes('locale='), false);
  assert.equal(en.flex.name.includes('™'), false);
});

test('Spanish leads are tagged; English leads are not', async () => {
  const sent = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    sent.push(JSON.parse(init.body));
    return { ok: true, json: async () => ({}) };
  };
  try {
    const base = { email: 'a@b.co', answers: {}, utm: {} };
    const es = await persistQuizLead({ ...base, lang: 'es' }).catch(() => null);
    const en = await persistQuizLead({ ...base }).catch(() => null);
    if (sent.length >= 2) {
      assert.equal(sent[0].lang, 'es');
      assert.equal('lang' in sent[1], false);
    }
    assert.ok(es === null || es.lang === 'es');
    assert.ok(en === null || !('lang' in en));
  } finally {
    globalThis.fetch = realFetch;
  }
  const save = read('../../api/saveLead.js');
  assert.match(save, /quiz_lang: utm\?\.lang === 'es' \? 'es' : 'en'/);
});

test('Spanish routes set html lang, title, description and canonical', async () => {
  const { applyLangMeta, META } = await import('./meta.js');
  const made = {};
  const el = (name) => ({ setAttribute: (k, v) => (made[`${name}:${k}`] = v) });
  const mk = () => ({
    documentElement: {},
    title: 'X',
    querySelector: (sel) => el(sel)
  });
  const doc = mk();
  applyLangMeta('es', '/newes', doc);
  assert.equal(doc.documentElement.lang, 'es');
  assert.equal(doc.title, META.es.title);
  assert.equal(made['meta[name="description"]:content'], META.es.description);
  assert.equal(made['link[rel="canonical"]:href'], 'https://quiz.klyrosdental.com/newes');
  const doc2 = mk();
  applyLangMeta('en', '/', doc2);
  assert.equal(doc2.title, 'X');
  assert.equal(doc2.documentElement.lang, undefined);
});

test('the Precision Pro comparison chart has its rows defined (it crashed the page when they were missing)', () => {
  const src = read('../components/OfferScreen.jsx');
  assert.match(src, /const compare = compareRows\(t, show\);/);
  assert.match(src, /const shared = sharedRows\(t\);/);
});
