import test from 'node:test';
import assert from 'node:assert/strict';
import { nf, setCurrentLocale, dateLocale } from '../src/i18n/format';

test('i numeri seguono la lingua scelta', () => {
  setCurrentLocale('it');
  assert.equal(nf(1234.5), '1234,5');
  assert.equal(nf(12345.5), '12.345,5');
  assert.equal(nf(62.5, 1), '62,5');
  setCurrentLocale('it-intl');
  assert.equal(nf(12345.5), '12,345.5');
  assert.equal(dateLocale(), 'it-IT');
  for (const id of ['en', 'zh', 'ja'] as const) {
    setCurrentLocale(id);
    assert.equal(nf(12345.5), '12,345.5');
    assert.equal(nf(0.5, 2), '0.50');
  }
});

test('i valori che non sono numeri restano invariati', () => {
  setCurrentLocale('it');
  assert.equal(nf('abc'), 'abc');
  assert.equal(nf(undefined), undefined);
  assert.equal(nf(NaN), NaN);
});
