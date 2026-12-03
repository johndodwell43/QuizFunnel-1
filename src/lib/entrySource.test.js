import test from 'node:test';
import assert from 'node:assert/strict';
import { entrySourceFrom } from './entrySource.js';

test('utm_source wins', () => {
  assert.equal(entrySourceFrom('?utm_source=IG&src=ns', null), 'ig');
});
test('typed nuevasonrisa.com visit is labelled', () => {
  assert.equal(entrySourceFrom('?src=ns', null), 'nuevasonrisa');
});
test('later pages in the same tab keep the first source', () => {
  assert.equal(entrySourceFrom('', 'nuevasonrisa'), 'nuevasonrisa');
});
test('no tag at all is direct', () => {
  assert.equal(entrySourceFrom('', null), 'direct');
});
