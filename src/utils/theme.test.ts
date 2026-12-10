import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveEffectiveDark } from './theme';

test('saved light preference wins over system dark mode even before data-theme attribute is set', () => {
  assert.equal(
    resolveEffectiveDark({ domAttr: null, savedPref: 'light', systemDark: true }),
    false
  );
});

test('saved dark preference wins over system light mode even before data-theme attribute is set', () => {
  assert.equal(
    resolveEffectiveDark({ domAttr: null, savedPref: 'dark', systemDark: false }),
    true
  );
});

test('auto preference follows system dark mode when data-theme is unset', () => {
  assert.equal(
    resolveEffectiveDark({ domAttr: null, savedPref: 'auto', systemDark: true }),
    true
  );
  assert.equal(
    resolveEffectiveDark({ domAttr: null, savedPref: 'auto', systemDark: false }),
    false
  );
});

test('explicit DOM data-theme attribute takes precedence over savedPref and systemDark', () => {
  assert.equal(
    resolveEffectiveDark({ domAttr: 'light', savedPref: 'dark', systemDark: true }),
    false
  );
  assert.equal(
    resolveEffectiveDark({ domAttr: 'dark', savedPref: 'light', systemDark: false }),
    true
  );
});
