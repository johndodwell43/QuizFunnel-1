import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fitSize } from './photo.js';
import { requestPreview } from './request.js';
import { distanceHint, cropBox } from './face.js';
import { offerForAnswers } from '../lib/offerMatch.js';
import { isSmilePath, langFromPath } from '../i18n/core.js';
import { parseDataUrl, makePreview, PROMPT, MODELS, NO_GAP } from '../../api/smileCore.js';
import handler from '../../api/smile.js';

const IMG = 'data:image/jpeg;base64,' + Buffer.from('fake-jpeg').toString('base64');
const res = () => {
  const r = { code: 0, body: null, headers: {} };
  r.status = (c) => { r.code = c; return r; };
  r.json = (b) => { r.body = b; return r; };
  r.setHeader = (k, v) => { r.headers[k] = v; };
  return r;
};
const noWait = () => Promise.resolve();

test('/smile is English, /sonrisa is Spanish, both are the smile page', () => {
  assert.equal(isSmilePath('/smile'), true);
  assert.equal(isSmilePath('/sonrisa/'), true);
  assert.equal(isSmilePath('/'), false);
  assert.equal(langFromPath('/sonrisa'), 'es');
  assert.equal(langFromPath('/smile'), 'en');
});

test('vercel.json serves /smile and /sonrisa and gives the preview function 60s', () => {
  const v = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'));
  const rw = Object.fromEntries(v.rewrites.map((r) => [r.source, r.destination]));
  assert.equal(rw['/smile'], '/smile.html');
  assert.equal(rw['/sonrisa'], '/sonrisa.html');
  assert.equal(v.functions['api/smile.js'].maxDuration, 60);
});

test('prices under the preview match Shopify pricing in config', () => {
  assert.equal(offerForAnswers({ arch: 'upper', teeth: '1' }).flex.price, 459);
  assert.equal(offerForAnswers({ arch: 'lower', teeth: '2-6' }).flex.price, 489);
  assert.equal(offerForAnswers({ arch: 'upper', teeth: '2-6' }).precision.price, 788);
  assert.equal(offerForAnswers({ arch: 'both', teeth: '2-6' }).flex.price, 879);
});

test('photos shrink to 1024px and never upscale', () => {
  assert.deepEqual(fitSize(4032, 3024), { w: 1024, h: 768 });
  assert.deepEqual(fitSize(800, 600), { w: 800, h: 600 });
});

test('only image data URLs are accepted', () => {
  assert.equal(parseDataUrl('data:text/html;base64,AAAA'), null);
  assert.equal(parseDataUrl('https://x/y.jpg'), null);
  assert.equal(parseDataUrl(IMG).mime, 'image/jpeg');
});

test('the prompt keeps their own shade and does not whiten or straighten', () => {
  assert.match(PROMPT, /same shade/);
  assert.match(PROMPT, /molars/);
  assert.match(PROMPT, /do NOT whiten/);
  assert.match(PROMPT, /Do not straighten/);
});

test('falls back to the second model when the first fails', async () => {
  const seen = [];
  const fetchImpl = async (url, opts) => {
    const sent = JSON.parse(opts.body);
    const model = sent.model;
    assert.equal(sent.providerOptions.gateway.zeroDataRetention, true);
    seen.push(model);
    if (model === MODELS[0]) return { ok: false, status: 500, json: async () => ({}) };
    return { ok: true, json: async () => ({ choices: [{ message: { images: [{ image_url: { url: 'data:image/png;base64,QQ==' } }] } }] }) };
  };
  const out = await makePreview(parseDataUrl(IMG), 'tok', { fetchImpl });
  assert.deepEqual(seen, MODELS);
  assert.equal(out.model, MODELS[1]);
  assert.equal(out.image, 'data:image/png;base64,QQ==');
});

test('browser retries a busy server, then succeeds', async () => {
  let n = 0;
  const fetchImpl = async () => (++n === 1
    ? { ok: false, status: 502, json: async () => ({ ok: false }) }
    : { ok: true, status: 200, json: async () => ({ ok: true, image: 'data:image/png;base64,QQ==' }) });
  const out = await requestPreview(IMG, { fetchImpl, wait: noWait });
  assert.equal(n, 2);
  assert.equal(out.image, 'data:image/png;base64,QQ==');
});

test('browser does not retry a bad photo', async () => {
  let n = 0;
  const fetchImpl = async () => { n++; return { ok: false, status: 400, json: async () => ({ ok: false, reason: 'bad-image' }) }; };
  await assert.rejects(requestPreview(IMG, { fetchImpl, wait: noWait }), /bad-image/);
  assert.equal(n, 1);
});

test('API rejects non-images and answers 503 without a gateway token', async () => {
  const saved = { ...process.env };
  delete process.env.AI_GATEWAY_API_KEY;
  delete process.env.VERCEL_OIDC_TOKEN;
  const a = res();
  await handler({ method: 'POST', headers: {}, body: { image: 'nope' } }, a);
  assert.equal(a.code, 400);
  const b = res();
  await handler({ method: 'POST', headers: {}, body: { image: IMG } }, b);
  assert.equal(b.code, 503);
  assert.equal(b.headers['cache-control'], 'no-store');
  Object.assign(process.env, saved);
});

test('every preview carries the AI simulation label and the consent comes before upload', () => {
  const src = readFileSync(new URL('./SmileApp.jsx', import.meta.url), 'utf8');
  assert.match(src, /AI simulation · actual results vary/);
  assert.match(src, /stampLabel\(image, label\)/);
  assert.match(src, /disabled=\{!agree\}/);
  assert.match(src, /full refund minus a \$49 review fee/);
  for (const ev of ['preview_started', 'photo_added', 'preview_shown', 'price_seen']) assert.match(src, new RegExp(`'${ev}'`));
  assert.match(readFileSync(new URL('../lib/track.js', import.meta.url), 'utf8'), /'checkout_clicked'/);
});

test('a photo with no visible gap says so, without trying a second model or retrying', async () => {
  let n = 0;
  const fetchImpl = async () => { n++; return { ok: true, json: async () => ({ choices: [{ message: { content: NO_GAP } }] }) }; };
  await assert.rejects(makePreview(parseDataUrl(IMG), 'tok', { fetchImpl }), (e) => e.reason === 'no-gap');
  assert.equal(n, 1);
  let m = 0;
  const browserFetch = async () => { m++; return { ok: false, status: 422, json: async () => ({ ok: false, reason: 'no-gap' }) }; };
  await assert.rejects(requestPreview(IMG, { fetchImpl: browserFetch, wait: noWait }), /no-gap/);
  assert.equal(m, 1);
});

test('camera guidance: closer when the face is small, back when too big, good in between', () => {
  assert.equal(distanceHint(null), 'none');
  assert.equal(distanceHint(0.2), 'closer');
  assert.equal(distanceHint(0.55), 'good');
  assert.equal(distanceHint(0.9), 'back');
});

test('far-away photos are cropped in on the face; close ones are left alone', () => {
  assert.equal(cropBox({ x: 100, y: 100, width: 600, height: 700 }, 1000, 1400), null);
  const b = cropBox({ x: 1800, y: 1000, width: 400, height: 500 }, 4000, 3000);
  assert.deepEqual(b, { x: 1560, y: 710, w: 880, h: 1200 });
  const edge = cropBox({ x: 0, y: 0, width: 300, height: 300 }, 4000, 3000);
  assert.equal(edge.x, 0);
  assert.equal(edge.y, 0);
  assert.equal(cropBox(null, 4000, 3000), null);
});
