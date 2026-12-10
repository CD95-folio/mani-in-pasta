import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectAndroidDevice,
  detectIOSDevice,
  isStandaloneDisplayMode,
} from '../src/hooks/usePWAInstall';

test('isStandaloneDisplayMode rileva correttamente app installata vs browser', () => {
  assert.equal(isStandaloneDisplayMode({ matchStandalone: false }), false);
  assert.equal(
    isStandaloneDisplayMode({
      matchStandalone: false,
      matchFullscreen: false,
      matchMinimalUi: false,
      navigatorStandalone: false,
      referrer: 'https://google.com/',
    }),
    false
  );

  assert.equal(isStandaloneDisplayMode({ matchStandalone: true }), true);
  assert.equal(isStandaloneDisplayMode({ matchStandalone: false, matchFullscreen: true }), true);
  assert.equal(isStandaloneDisplayMode({ matchStandalone: false, matchMinimalUi: true }), true);
  assert.equal(isStandaloneDisplayMode({ matchStandalone: false, navigatorStandalone: true }), true);
  assert.equal(
    isStandaloneDisplayMode({
      matchStandalone: false,
      referrer: 'android-app://com.google.android.gm',
    }),
    true
  );
});

test('detectIOSDevice riconosce iPhone, iPad classico e iPadOS 13+ touch', () => {
  assert.equal(
    detectIOSDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15'),
    true
  );
  assert.equal(
    detectIOSDevice('Mozilla/5.0 (iPad; CPU OS 12_5 like Mac OS X) AppleWebKit/605.1.15'),
    true
  );
  assert.equal(
    detectIOSDevice('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15', 'MacIntel', 5),
    true
  );
  assert.equal(
    detectIOSDevice('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15', 'MacIntel', 0),
    false
  );
});

test('detectAndroidDevice riconosce telefoni e tablet Android', () => {
  assert.equal(
    detectAndroidDevice('Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 Chrome/130.0 Mobile Safari/537.36'),
    true
  );
  assert.equal(
    detectAndroidDevice('Mozilla/5.0 (Linux; Android 14; SM-X810) AppleWebKit/537.36 Chrome/130.0 Safari/537.36'),
    true
  );
  assert.equal(
    detectAndroidDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X)'),
    false
  );
});
