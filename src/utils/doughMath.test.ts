import test from 'node:test';
import assert from 'node:assert';
import { calculateDough } from './calculatorEngine.ts';
import { ALL_DOUGH_STYLES } from '../data/disciplinaryDatabase.ts';

test('Pizza Napoletana Verace STG standard batch', () => {
  const result = calculateDough({
    styleId: 'napoletana-avpn',
    workMode: 'now',
    calculationMode: 'balls',
    ballCount: 6,
    ballWeight: 260,
    hydrationPercent: 58.0,
    saltPercent: 2.8,
    fatPercent: 0,
    fatType: 'none',
    prefermentType: 'direct',
    prefermentPercent: 0,
    yeastType: 'fresh',
    fermentationHours: 8,
    fridgeHours: 0,
    roomTempCelsius: 21,
    flourTempCelsius: 20,
    targetDoughTempCelsius: 24,
    mixerType: 'spiral_low',
  });

  assert.strictEqual(result.ballCount, 6);
  assert.strictEqual(result.ballWeightGrams, 260);
  assert.strictEqual(result.totalDoughWeightGrams, 1560);
  assert.ok(result.totalFlourGrams > 960 && result.totalFlourGrams < 1000);
  assert.ok(result.totalWaterGrams > 550 && result.totalWaterGrams < 600);
  assert.ok(result.totalYeastGrams > 0 && result.totalYeastGrams < 5);
});

test('All styles have valid limits and time slots', () => {
  for (const style of ALL_DOUGH_STYLES) {
    assert.ok(style.limits.hydrationMin <= style.limits.hydrationDefault);
    assert.ok(style.limits.hydrationDefault <= style.limits.hydrationMax);
    assert.ok(style.limits.typicalBallWeightMin <= style.limits.typicalBallWeightDefault);
    assert.ok(style.limits.typicalBallWeightDefault <= style.limits.typicalBallWeightMax);
    assert.ok(style.timeSlots.length > 0);
  }
});
