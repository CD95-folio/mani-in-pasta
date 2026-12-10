/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDough,
  getPresetSaltPercent,
  getPresetFatPercent,
  calculateReadyTime,
} from '../src/utils/calculatorEngine.ts';
import { runSanityChecks } from '../src/utils/sanityCheck.ts';
import { generateReverseSchedule } from '../src/utils/scheduleCalculator.ts';
import { CalculationInput } from '../src/types/dough.ts';

test('calculateDough - 6 panetti napoletana 260g (1560g total)', () => {
  const input: CalculationInput = {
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
    fermentationHours: 24,
    fridgeHours: 18,
    roomTempCelsius: 21,
    flourTempCelsius: 20,
    targetDoughTempCelsius: 24,
    mixerType: 'spiral_low',
  };

  const result = calculateDough(input);

  assert.equal(result.totalDoughWeightGrams, 1560);
  assert.equal(result.ballCount, 6);
  assert.equal(result.ballWeightGrams, 260);

  // Baker's percentage check: 100% flour + 58% water + 2.8% salt = ~160.8%
  assert.ok(result.totalFlourGrams > 950 && result.totalFlourGrams < 990);
  const expectedWater = Math.round(result.totalFlourGrams * 0.58 * 10) / 10;
  assert.equal(result.totalWaterGrams, expectedWater);
  const expectedSalt = Math.round(result.totalFlourGrams * 0.028 * 10) / 10;
  assert.equal(result.totalSaltGrams, expectedSalt);
  assert.equal(result.totalFatGrams, 0);

  // Water temp rule: (24 * 3) - (21 + 20 + 8) = 72 - 49 = 23°C
  assert.equal(result.waterTemperatureCalculation.calculatedWaterTemp, 23);
  assert.equal(result.waterTemperatureCalculation.requiresIce, false);
});

test('calculateDough - Flour-first mode (1000g farina)', () => {
  const input: CalculationInput = {
    styleId: 'napoletana-avpn',
    workMode: 'express',
    calculationMode: 'flour',
    targetFlourGrams: 1000,
    ballCount: 4,
    ballWeight: 260,
    hydrationPercent: 60.0,
    saltPercent: 2.8,
    fatPercent: 0,
    fatType: 'none',
    prefermentType: 'direct',
    prefermentPercent: 0,
    yeastType: 'fresh',
    fermentationHours: 8,
    fridgeHours: 0,
    roomTempCelsius: 22,
    flourTempCelsius: 20,
    targetDoughTempCelsius: 24,
    mixerType: 'hand',
  };

  const result = calculateDough(input);

  assert.equal(result.totalFlourGrams, 1000);
  assert.equal(result.totalWaterGrams, 600); // 60% of 1000g
  assert.equal(result.totalSaltGrams, 28); // 2.8% of 1000g
  assert.ok(result.ballCount >= 6); // 1628g / 260g ~ 6 balls
});

test('Preset Helpers - Salt & Fat levels calculate correctly', () => {
  assert.equal(getPresetSaltPercent('nullo', 'napoletana-avpn'), 0);
  assert.equal(getPresetSaltPercent('medio', 'napoletana-avpn'), 2.8);
  assert.ok(getPresetSaltPercent('poco', 'napoletana-avpn') < 2.8);
  assert.ok(getPresetSaltPercent('molto', 'napoletana-avpn') > 2.8);

  // AVPN has no fat
  assert.equal(getPresetFatPercent('medio', 'napoletana-avpn'), 0);
  // Focaccia Genovese has EVO (5.0% nell'impasto da scheda tecnica Unioncamere Liguria)
  assert.equal(getPresetFatPercent('medio', 'focaccia-genovese'), 5.0);
  assert.equal(getPresetFatPercent('nullo', 'focaccia-genovese'), 0);
});

test('Ready Time Calculation - Impasta Subito', () => {
  const start = new Date(2026, 9, 26, 12, 0, 0); // 12:00
  const ready = calculateReadyTime(8, start); // 8 hours later = 20:00
  assert.equal(ready.formattedTime, '20:00');
});

test('calculateDough - Biga preferment breakdown (100% Biga)', () => {
  const input: CalculationInput = {
    styleId: 'pizza-contemporanea',
    workMode: 'schedule',
    calculationMode: 'balls',
    ballCount: 4,
    ballWeight: 275,
    hydrationPercent: 72.0,
    saltPercent: 2.5,
    fatPercent: 0,
    fatType: 'none',
    prefermentType: 'biga',
    prefermentPercent: 100,
    bigaHydrationPercent: 45.0,
    yeastType: 'fresh',
    fermentationHours: 24,
    fridgeHours: 0,
    roomTempCelsius: 20,
    flourTempCelsius: 20,
    targetDoughTempCelsius: 23,
    mixerType: 'spiral_high',
  };

  const result = calculateDough(input);
  assert.ok(result.prefermentBreakdown);
  const biga = result.prefermentBreakdown!;

  assert.equal(biga.prefermentFlourGrams, result.totalFlourGrams);
  assert.equal(biga.closingFlourGrams, 0);
  assert.equal(biga.prefermentWaterGrams, Math.round(result.totalFlourGrams * 0.45 * 10) / 10);
  assert.equal(biga.closingWaterGrams, Math.round((result.totalWaterGrams - biga.prefermentWaterGrams) * 10) / 10);
});

test('Sanity Check - Flag AVPN fat violation', () => {
  const input: CalculationInput = {
    styleId: 'napoletana-avpn',
    workMode: 'now',
    calculationMode: 'balls',
    ballCount: 4,
    ballWeight: 260,
    hydrationPercent: 58.0,
    saltPercent: 2.8,
    fatPercent: 3.0, // VIOLATION
    fatType: 'evo',
    prefermentType: 'direct',
    prefermentPercent: 0,
    yeastType: 'fresh',
    fermentationHours: 8,
    fridgeHours: 0,
    roomTempCelsius: 22,
    flourTempCelsius: 21,
    targetDoughTempCelsius: 24,
    mixerType: 'hand',
  };

  const result = calculateDough(input);
  const warnings = runSanityChecks(input, result);

  const fatWarning = warnings.find((w) => w.id === 'avpn_fat_forbidden');
  assert.ok(fatWarning, 'Should report AVPN fat forbidden violation');
  assert.equal(fatWarning.severity, 'error');
});

test('Reverse Scheduling - Generates correct milestones backwards', () => {
  const bakeTarget = new Date(2026, 9, 31, 20, 0, 0); // Saturday at 20:00
  const input: CalculationInput = {
    styleId: 'pizza-contemporanea',
    workMode: 'schedule',
    calculationMode: 'balls',
    ballCount: 4,
    ballWeight: 275,
    hydrationPercent: 72.0,
    saltPercent: 2.5,
    fatPercent: 0,
    fatType: 'none',
    prefermentType: 'biga',
    prefermentPercent: 100,
    yeastType: 'fresh',
    fermentationHours: 24,
    fridgeHours: 18,
    roomTempCelsius: 21,
    flourTempCelsius: 20,
    targetDoughTempCelsius: 23,
    mixerType: 'spiral_low',
  };

  const schedule = generateReverseSchedule(bakeTarget, input);
  assert.ok(schedule.length >= 4);

  const bakeMilestone = schedule[schedule.length - 1];
  assert.equal(bakeMilestone.id, 'bake');
  assert.equal(bakeMilestone.timestamp.getHours(), 20);

  const staglio = schedule.find((m) => m.id === 'staglio');
  assert.ok(staglio, 'Staglio milestone should exist');

  const biga = schedule.find((m) => m.id === 'biga_start');
  assert.ok(biga, 'Biga start milestone should exist');
  assert.ok(biga!.timestamp.getTime() < bakeMilestone.timestamp.getTime());
});

test('Reverse Scheduling - Handles string dates and invalid inputs defensibly without crashing', () => {
  const input: CalculationInput = {
    styleId: 'napoletana-avpn',
    workMode: 'schedule',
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
  };

  // String date ISO
  const scheduleFromIso = generateReverseSchedule('2026-10-31T20:00:00.000Z', input);
  assert.ok(scheduleFromIso.length >= 3);

  // Even if legacy or unexpected non-Date is passed, it should never throw TypeError
  assert.doesNotThrow(() => {
    generateReverseSchedule(null as any, input);
  });
  assert.doesNotThrow(() => {
    generateReverseSchedule({} as any, input);
  });
});

test('calculateDough - Custom Fermentation Time scaling (1.5h express vs 24h cold)', () => {
  const baseInput: CalculationInput = {
    styleId: 'napoletana-avpn',
    workMode: 'now',
    calculationMode: 'flour',
    targetFlourGrams: 1000,
    ballCount: 4,
    ballWeight: 260,
    hydrationPercent: 60.0,
    saltPercent: 2.8,
    fatPercent: 0,
    fatType: 'none',
    prefermentType: 'direct',
    prefermentPercent: 0,
    yeastType: 'fresh',
    fermentationHours: 1.5, // 1h 30m custom time
    fridgeHours: 0,
    roomTempCelsius: 21,
    flourTempCelsius: 20,
    targetDoughTempCelsius: 24,
    mixerType: 'hand',
  };

  const shortResult = calculateDough(baseInput);

  // 1.5h should require substantial fresh yeast (approx 1.2% - 2.0%)
  assert.ok(shortResult.totalYeastGrams > 10.0, 'Short fermentation should require > 10g fresh yeast per kg');

  // Compare with 24h fermentation
  const longInput: CalculationInput = {
    ...baseInput,
    fermentationHours: 24,
    fridgeHours: 18,
  };
  const longResult = calculateDough(longInput);

  // 24h cold fermentation should require much less yeast (< 5g per kg vs > 10g for express)
  assert.ok(longResult.totalYeastGrams < 5.0, '24h cold fermentation should require < 5g fresh yeast per kg');
  assert.ok(shortResult.totalYeastGrams > longResult.totalYeastGrams * 2.5, 'Yeast scales inversely with fermentation time');
});

import { applyStyleToInput } from '../src/utils/recipeDefaults.ts';

test('Panettone pilot - butter fat, extra ingredients, sanity checks, and bake schedule note', () => {
  const base: CalculationInput = {
    styleId: 'napoletana-avpn',
    workMode: 'now',
    calculationMode: 'flour',
    targetFlourGrams: 1000,
    ballCount: 2,
    ballWeight: 1000,
    hydrationPercent: 58,
    saltPercent: 2.8,
    fatPercent: 0,
    fatType: 'none',
    prefermentType: 'direct',
    prefermentPercent: 0,
    yeastType: 'fresh',
    fermentationHours: 8,
    fridgeHours: 0,
    roomTempCelsius: 22,
    flourTempCelsius: 20,
    targetDoughTempCelsius: 24,
    mixerType: 'hand',
  };

  const panInput = applyStyleToInput(base, 'panettone-milanese');
  panInput.calculationMode = 'flour';
  panInput.targetFlourGrams = 1000;

  assert.equal(panInput.fatType, 'burro');
  assert.equal(panInput.fatPercent, 50);
  assert.equal(panInput.yeastType, 'sourdough');

  const result = calculateDough(panInput);
  assert.equal(result.totalFatGrams, 500);
  const fatEntry = result.ingredients.find((i) => i.name.includes('Burro'));
  assert.ok(fatEntry, 'Should include Burro ingredient entry');
  assert.equal(fatEntry.grams, 500);

  assert.deepEqual(result.extraIngredientsGrams, {
    tuorli: 380,
    zucchero: 400,
    uvetta: 400,
    canditi: 450,
    miele: 50,
  });

  // Sourdough Panettone at 25°C for 36h should NOT trigger overfermentation_risk or panettone_yeast_not_sourdough
  const warmLongWarnings = runSanityChecks(
    { ...panInput, roomTempCelsius: 25, fermentationHours: 36, fridgeHours: 0 },
    result,
  );
  assert.equal(warmLongWarnings.some((w) => w.id === 'overfermentation_risk'), false);
  assert.equal(warmLongWarnings.some((w) => w.id === 'panettone_yeast_not_sourdough'), false);

  // Fresh yeast on Panettone triggers panettone_yeast_not_sourdough (warning)
  const freshWarnings = runSanityChecks({ ...panInput, yeastType: 'fresh' }, result);
  const yeastWarn = freshWarnings.find((w) => w.id === 'panettone_yeast_not_sourdough');
  assert.ok(yeastWarn, 'Fresh yeast on Panettone should trigger panettone_yeast_not_sourdough');
  assert.equal(yeastWarn.severity, 'warning');
  assert.equal(
    yeastWarn.message,
    "Per il panettone la normativa prevede il lievito naturale da pasta madre; il lievito di birra è ammesso solo come aggiunta fino all'1%.",
  );

  // Bake milestone ends with cooling instruction
  const schedule = generateReverseSchedule(new Date(2026, 11, 20, 18, 0, 0), panInput);
  const bakeMilestone = schedule.find((m) => m.id === 'bake');
  assert.ok(bakeMilestone);
  assert.ok(
    bakeMilestone.description.endsWith('Sforna e lascia raffreddare completamente prima di tagliare.'),
    `Expected panettone cooling note in "${bakeMilestone.description}"`,
  );
});

test('Passo 1 - Cantucci Toscani IGP at 0% salt and unleavened schedule', () => {
  const base: CalculationInput = {
    styleId: 'cantucci-toscani',
    workMode: 'now',
    calculationMode: 'flour',
    targetFlourGrams: 1000,
    ballCount: 4,
    ballWeight: 250,
    hydrationPercent: 30,
    saltPercent: 0,
    fatPercent: 0,
    fatType: 'none',
    prefermentType: 'direct',
    prefermentPercent: 0,
    yeastType: 'fresh',
    fermentationHours: 1,
    fridgeHours: 0,
    roomTempCelsius: 22,
    flourTempCelsius: 20,
    targetDoughTempCelsius: 24,
    mixerType: 'hand',
  };

  const cantucciInput = applyStyleToInput(base, 'cantucci-toscani');
  const zeroSaltInput = { ...cantucciInput, saltPercent: 0 };
  const result = calculateDough(zeroSaltInput);
  const warnings = runSanityChecks(zeroSaltInput, result);
  assert.equal(warnings.some((w) => w.id === 'salt_too_low'), false);

  const schedule = generateReverseSchedule(new Date(2026, 11, 20, 18, 0, 0), cantucciInput);
  assert.equal(schedule[0].title, 'Impasto & Mandorle Intere');
});

test('Passo 3 - Pasta Sfoglia limits (butter 70%, hydro 44-50%, salt max 2.2%), baking note, and dynamic schedule', () => {
  const base: CalculationInput = {
    styleId: 'napoletana-avpn',
    workMode: 'now',
    calculationMode: 'flour',
    targetFlourGrams: 1000,
    ballCount: 2,
    ballWeight: 600,
    hydrationPercent: 58,
    saltPercent: 2.8,
    fatPercent: 0,
    fatType: 'none',
    prefermentType: 'direct',
    prefermentPercent: 0,
    yeastType: 'fresh',
    fermentationHours: 8,
    fridgeHours: 0,
    roomTempCelsius: 20,
    flourTempCelsius: 18,
    targetDoughTempCelsius: 18,
    mixerType: 'hand',
  };

  const sfogliaInput = applyStyleToInput(base, 'pasta-sfoglia');
  sfogliaInput.calculationMode = 'flour';
  sfogliaInput.targetFlourGrams = 1000;

  assert.equal(sfogliaInput.fatType, 'burro');
  assert.equal(sfogliaInput.fatPercent, 70);
  assert.equal(sfogliaInput.hydrationPercent, 47);
  assert.equal(sfogliaInput.saltPercent, 1.8);

  const result = calculateDough(sfogliaInput);
  assert.equal(result.totalFatGrams, 700);
  assert.equal(result.totalYeastGrams, 0);
  const butterIng = result.ingredients.find((i) => i.name.includes('Burro'));
  assert.ok(butterIng, 'Should display Burro ingredient for Pasta Sfoglia');

  const warnings = runSanityChecks(sfogliaInput, result);
  assert.equal(warnings.length, 0, `Canonical Pasta Sfoglia should have 0 warnings, got: ${warnings.map((w) => w.id).join(',')}`);

  // 4h preset schedule: 60m fridge rests (3 x 60 = 180m = 3h fridge) + 4 x 15m active
  const bakeTarget = new Date(2026, 11, 20, 20, 0, 0);
  const sched4h = generateReverseSchedule(bakeTarget, sfogliaInput);
  assert.equal(sched4h.length, 6);
  assert.equal(sched4h[0].title, 'Pastello & Panetto di Burro');
  assert.ok(sched4h[0].description.includes('60 min'));
  assert.ok(sched4h.some((m) => m.id === 'folds_1_2' && m.title.includes('da 3 e da 4')));
  assert.ok(sched4h.some((m) => m.id === 'folds_3_4' && m.title.includes('da 3 e da 4')));
  assert.ok(sched4h.some((m) => m.id === 'staglio' && m.title.includes('Stesura a Freddo')));
  const bake4h = sched4h[sched4h.length - 1];
  assert.equal(bake4h.id, 'bake');
  assert.ok(bake4h.description.includes('200°C'));
  assert.ok(bake4h.description.includes('170°C'));
  assert.ok(bake4h.description.endsWith('Sforna e lascia raffreddare prima di servire.'));

  // 2h schedule (below 4h minimum): rests adapt dynamically to 20 min without blocking
  const sched2h = generateReverseSchedule(bakeTarget, { ...sfogliaInput, fermentationHours: 2, fridgeHours: 1 });
  assert.equal(sched2h[0].timestamp.getHours(), 18);
  assert.ok(sched2h[0].description.includes('20 min'));
  for (let i = 1; i < sched2h.length; i++) {
    assert.ok(sched2h[i].timestamp.getTime() >= sched2h[i - 1].timestamp.getTime(), '2h schedule timestamps must be chronological');
  }

  // 8h schedule: rests adapt dynamically to 140 min
  const sched8h = generateReverseSchedule(bakeTarget, { ...sfogliaInput, fermentationHours: 8, fridgeHours: 3 });
  assert.equal(sched8h[0].timestamp.getHours(), 12);
  assert.ok(sched8h[0].description.includes('140 min'));
});

import { getEffectiveHydration } from '../src/utils/calculatorEngine.ts';
import { getHydrationPresets, getSaltPresets } from '../src/utils/recipePresets.ts';

test('Tranche 1b - Pasta Frolla: 0% water, 1-1-2 preset, 0 warnings, and dynamic schedule', () => {
  const base: CalculationInput = {
    styleId: 'napoletana-avpn',
    workMode: 'now',
    calculationMode: 'flour',
    targetFlourGrams: 1000,
    ballCount: 1,
    ballWeight: 500,
    hydrationPercent: 58,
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
    mixerType: 'hand',
  };

  const frolla = applyStyleToInput(base, 'pasta-frolla-milano');
  frolla.calculationMode = 'flour';
  frolla.targetFlourGrams = 1000;

  assert.equal(frolla.hydrationPercent, 0);
  assert.equal(frolla.fatPercent, 50);
  assert.equal(frolla.fatType, 'burro');
  assert.equal(frolla.saltPercent, 0.4);
  assert.deepEqual(frolla.extraIngredients, { zucchero: 50, uova_intere: 20 });

  const result = calculateDough(frolla);
  assert.equal(result.totalWaterGrams, 0);
  assert.equal(result.totalYeastGrams, 0);
  assert.equal(result.totalFatGrams, 500);
  assert.equal(result.extraIngredientsGrams?.zucchero, 500);
  assert.equal(result.extraIngredientsGrams?.uova_intere, 200);
  assert.equal(result.ingredients.some((i) => i.category === 'water'), false);

  const warnings = runSanityChecks(frolla, result);
  assert.equal(warnings.length, 0, `Canonical Pasta Frolla should have 0 warnings, got: ${warnings.map((w) => w.id).join(',')}`);
  assert.equal(getHydrationPresets('pasta-frolla-milano')[0].label, 'Canone');

  // Dynamic schedule: 2h preset vs 1h below minimum vs 4h
  const bakeTarget = new Date(2026, 11, 20, 18, 0, 0);
  const sched2h = generateReverseSchedule(bakeTarget, frolla);
  assert.equal(sched2h[0].id, 'dough_close');
  assert.ok(sched2h[0].description.includes('100 min'));
  const bakeStep = sched2h[sched2h.length - 1];
  assert.equal(bakeStep.id, 'bake');
  assert.ok(bakeStep.description.endsWith('Sforna e lascia raffreddare completamente prima di tagliare o farcire.'));

  const sched1h = generateReverseSchedule(bakeTarget, { ...frolla, fermentationHours: 1, fridgeHours: 1 });
  assert.equal(sched1h[0].timestamp.getHours(), 17);
  assert.ok(sched1h[0].description.includes('40 min'));
  for (let i = 1; i < sched1h.length; i++) {
    assert.ok(sched1h[i].timestamp.getTime() >= sched1h[i - 1].timestamp.getTime());
  }
});

test('Tranche 1b - Cornetto: liquid-sum hydration (latte + uova = 55%), 0 warnings, and dynamic lamination schedule', () => {
  const base: CalculationInput = {
    styleId: 'napoletana-avpn',
    workMode: 'now',
    calculationMode: 'flour',
    targetFlourGrams: 1000,
    ballCount: 12,
    ballWeight: 65,
    hydrationPercent: 58,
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
    mixerType: 'planetary_low',
  };

  const cornetto = applyStyleToInput(base, 'cornetto-italiano');
  cornetto.calculationMode = 'flour';
  cornetto.targetFlourGrams = 1000;

  assert.equal(cornetto.hydrationPercent, 0);
  assert.equal(getEffectiveHydration(cornetto), 55);
  assert.equal(cornetto.saltPercent, 1.5);
  assert.equal(cornetto.fatPercent, 20);
  assert.equal(cornetto.fatType, 'burro');
  assert.deepEqual(cornetto.extraIngredients, {
    latte: 25,
    uova_intere: 30,
    zucchero: 16,
    miele: 3,
    malto: 1,
  });

  const result = calculateDough(cornetto);
  assert.equal(result.totalWaterGrams, 0);
  assert.equal(result.ingredients.some((i) => i.category === 'water'), false);
  const warnings = runSanityChecks(cornetto, result);
  assert.equal(warnings.length, 0, `Canonical Cornetto should have 0 warnings, got: ${warnings.map((w) => w.id).join(',')}`);

  // Adding 12% water (effective 67% > 65%) triggers hydration_too_high with 67%
  const overLiquid = { ...cornetto, hydrationPercent: 12 };
  const overWarnings = runSanityChecks(overLiquid, calculateDough(overLiquid));
  const hydroWarn = overWarnings.find((w) => w.id === 'hydration_too_high');
  assert.ok(hydroWarn && hydroWarn.title.includes('67'));

  // Dynamic schedule: 14h preset vs 4h short run
  const bakeTarget = new Date(2026, 11, 20, 9, 0, 0);
  const sched14h = generateReverseSchedule(bakeTarget, cornetto);
  assert.ok(sched14h.some((m) => m.id === 'lamination' && m.description.includes('3 pieghe da 3') && m.description.includes('burro per la sfogliatura')));
  assert.equal(sched14h[sched14h.length - 1].id, 'bake');
  assert.ok(sched14h[sched14h.length - 1].description.endsWith('Sforna e lascia raffreddare prima di servire.'));

  const sched4h = generateReverseSchedule(bakeTarget, { ...cornetto, fermentationHours: 4, fridgeHours: 2 });
  assert.equal(sched4h[0].timestamp.getHours(), 5);
  for (let i = 1; i < sched4h.length; i++) {
    assert.ok(sched4h[i].timestamp.getTime() >= sched4h[i - 1].timestamp.getTime());
  }
});

test('Tranche 1b - Cantucci Toscani IGP: Reg. UE 2016/81 compliance (>=17% almonds on dough), 12g piece weight, 0% salt preset, and two-bake schedule', () => {
  const base: CalculationInput = {
    styleId: 'napoletana-avpn',
    workMode: 'now',
    calculationMode: 'flour',
    targetFlourGrams: 1000,
    ballCount: 20,
    ballWeight: 12,
    hydrationPercent: 58,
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
    mixerType: 'hand',
  };

  const cantucci = applyStyleToInput(base, 'cantucci-toscani');
  cantucci.calculationMode = 'flour';
  cantucci.targetFlourGrams = 1000;

  assert.equal(cantucci.hydrationPercent, 0);
  assert.equal(cantucci.saltPercent, 0.3);
  assert.equal(cantucci.fatPercent, 10);
  assert.equal(cantucci.ballWeight, 12);
  assert.deepEqual(cantucci.extraIngredients, {
    mandorle: 55,
    zucchero: 80,
    uova_intere: 25,
    tuorli: 10,
    miele: 2.5,
    lievitanti: 1.0,
  });

  const result = calculateDough(cantucci);
  assert.equal(result.totalWaterGrams, 0);
  const almonds = result.extraIngredientsGrams?.mandorle ?? 0;
  const almondDoughPct = (almonds / result.totalDoughWeightGrams) * 100;
  assert.ok(almondDoughPct >= 17, `Expected Cantucci almonds >= 17% on dough per Reg. UE 2016/81, got ${almondDoughPct.toFixed(2)}%`);

  const warnings = runSanityChecks(cantucci, result);
  assert.equal(warnings.length, 0, `Canonical Cantucci should have 0 warnings, got: ${warnings.map((w) => w.id).join(',')}`);

  // Piece weight > 15g triggers warning
  const heavyWarnings = runSanityChecks(
    { ...cantucci, calculationMode: 'balls', ballWeight: 20 },
    calculateDough({ ...cantucci, calculationMode: 'balls', ballWeight: 20 }),
  );
  assert.ok(heavyWarnings.some((w) => w.id === 'cantucci_weight_out_of_range' && w.severity === 'warning'));

  // Salt presets include Senza 0%
  const saltPresets = getSaltPresets('cantucci-toscani');
  assert.equal(saltPresets[0].value, 0);
  assert.equal(saltPresets[0].label, 'Senza');

  // Dynamic schedule with two bakes & hot cut
  const bakeTarget = new Date(2026, 11, 20, 17, 0, 0);
  const sched = generateReverseSchedule(bakeTarget, cantucci);
  assert.ok(sched.some((m) => m.id === 'hot_cut' && m.title.includes('Taglio Diagonale')));
  assert.ok(sched.some((m) => m.id === 'second_bake' && m.description.includes('150°C') && m.description.endsWith('Sforna e lascia raffreddare prima di servire.')));
});

test('Tranche 2 - Rosticceria Siciliana: sugar 8% extra, strutto 10%, 0 warnings, and dynamic glaze schedule', () => {
  const seed: CalculationInput = {
    styleId: 'napoletana-avpn',
    workMode: 'now',
    calculationMode: 'flour',
    targetFlourGrams: 1000,
    ballCount: 10,
    ballWeight: 90,
    hydrationPercent: 58,
    saltPercent: 2.8,
    fatPercent: 0,
    fatType: 'none',
    prefermentType: 'direct',
    prefermentPercent: 0,
    yeastType: 'fresh',
    fermentationHours: 8,
    fridgeHours: 0,
    roomTempCelsius: 22,
    flourTempCelsius: 20,
    targetDoughTempCelsius: 25,
    mixerType: 'hand',
  };

  const rost = applyStyleToInput(seed, 'rosticceria-siciliana');
  rost.calculationMode = 'flour';
  rost.targetFlourGrams = 1000;

  assert.equal(rost.fatType, 'strutto');
  assert.equal(rost.fatPercent, 10);
  assert.equal(rost.hydrationPercent, 52);
  assert.equal(rost.saltPercent, 2.0);
  assert.deepEqual(rost.extraIngredients, { zucchero: 8 });

  const res = calculateDough(rost);
  assert.equal(res.totalFatGrams, 100);
  assert.equal(res.extraIngredientsGrams?.zucchero, 80);
  assert.equal(runSanityChecks(rost, res).length, 0);

  const bakeTarget = new Date(2026, 11, 20, 20, 0, 0);
  const sched4h = generateReverseSchedule(bakeTarget, rost);
  assert.ok(sched4h.some((m) => m.id === 'glaze' && m.title.includes('Doratura')));
  assert.equal(sched4h[sched4h.length - 1].id, 'bake');
  assert.ok(sched4h[sched4h.length - 1].description.includes('200°C'));
  for (let i = 1; i < sched4h.length; i++) {
    assert.ok(sched4h[i].timestamp.getTime() >= sched4h[i - 1].timestamp.getTime());
  }

  const sched12h = generateReverseSchedule(bakeTarget, { ...rost, fermentationHours: 12, fridgeHours: 8 });
  assert.ok(sched12h.some((m) => m.id === 'fridge_in'));
  assert.ok(sched12h.some((m) => m.id === 'fridge_out'));
});

test('Tranche 2 - Focaccia di Recco IGP: 200% cheese, yeast-free, 0.5h & 0.25h schedules', () => {
  const seed: CalculationInput = {
    styleId: 'napoletana-avpn',
    workMode: 'now',
    calculationMode: 'flour',
    targetFlourGrams: 1000,
    ballCount: 2,
    ballWeight: 300,
    hydrationPercent: 58,
    saltPercent: 2.8,
    fatPercent: 0,
    fatType: 'none',
    prefermentType: 'direct',
    prefermentPercent: 0,
    yeastType: 'fresh',
    fermentationHours: 8,
    fridgeHours: 0,
    roomTempCelsius: 22,
    flourTempCelsius: 20,
    targetDoughTempCelsius: 24,
    mixerType: 'hand',
  };

  const recco = applyStyleToInput(seed, 'focaccia-recco');
  recco.calculationMode = 'flour';
  recco.targetFlourGrams = 1000;

  assert.equal(recco.hydrationPercent, 53);
  assert.equal(recco.saltPercent, 1.8);
  assert.equal(recco.fatPercent, 8);
  assert.equal(recco.fatType, 'evo');
  assert.equal(recco.fermentationHours, 0.5);
  assert.deepEqual(recco.extraIngredients, { formaggio: 200 });

  const res = calculateDough(recco);
  assert.equal(res.totalYeastGrams, 0);
  assert.equal(res.extraIngredientsGrams?.formaggio, 2000);
  assert.equal(runSanityChecks(recco, res).length, 0);

  const bakeTarget = new Date(2026, 11, 20, 20, 0, 0);
  const sched30m = generateReverseSchedule(bakeTarget, recco);
  assert.ok(sched30m.some((m) => m.id === 'dough_close' && m.title.includes('Riposo Telo')));
  assert.ok(sched30m.some((m) => m.id === 'staglio' && m.description.includes('formaggio fresco a pasta molle da latte vaccino pastorizzato')));
  assert.ok(sched30m.some((m) => m.id === 'bake' && m.description.includes('300°C')));

  const sched15m = generateReverseSchedule(bakeTarget, { ...recco, fermentationHours: 0.25 });
  for (let i = 1; i < sched15m.length; i++) {
    assert.ok(sched15m[i].timestamp.getTime() >= sched15m[i - 1].timestamp.getTime());
  }
});

test('Tranche 2 - Focaccia Barese: patate extra without double-counting, 4h & 12h fridge schedules', () => {
  const seed: CalculationInput = {
    styleId: 'napoletana-avpn',
    workMode: 'now',
    calculationMode: 'flour',
    targetFlourGrams: 1000,
    ballCount: 2,
    ballWeight: 500,
    hydrationPercent: 58,
    saltPercent: 2.8,
    fatPercent: 0,
    fatType: 'none',
    prefermentType: 'direct',
    prefermentPercent: 0,
    yeastType: 'fresh',
    fermentationHours: 8,
    fridgeHours: 0,
    roomTempCelsius: 22,
    flourTempCelsius: 20,
    targetDoughTempCelsius: 24,
    mixerType: 'hand',
  };

  const barese = applyStyleToInput(seed, 'focaccia-barese');
  barese.calculationMode = 'flour';
  barese.targetFlourGrams = 1000;

  assert.equal(barese.potatoPercent, 0);
  assert.deepEqual(barese.extraIngredients, { patate: 18 });

  const res = calculateDough(barese);
  assert.equal(res.extraIngredientsGrams?.patate, 180);
  const potatoEntries = res.ingredients.filter((i) => i.name.toLowerCase().includes('patat'));
  assert.equal(potatoEntries.length, 1, 'Should include potato exactly once in ingredients list');
  assert.equal(potatoEntries[0].grams, 180);
  assert.equal(runSanityChecks(barese, res).length, 0);

  const bakeTarget = new Date(2026, 11, 20, 20, 0, 0);
  const sched4h = generateReverseSchedule(bakeTarget, barese);
  assert.ok(sched4h.some((m) => m.id === 'dough_close' && m.title.includes('Semola & Patate')));
  assert.ok(sched4h[sched4h.length - 1].description.includes('250°C'));

  const sched12h = generateReverseSchedule(bakeTarget, { ...barese, fermentationHours: 12, fridgeHours: 8 });
  assert.ok(sched12h.some((m) => m.id === 'fridge_in'));
  assert.ok(sched12h.some((m) => m.id === 'fridge_out'));
  for (let i = 1; i < sched12h.length; i++) {
    assert.ok(sched12h[i].timestamp.getTime() >= sched12h[i - 1].timestamp.getTime());
  }
});

test('Tranche 2 - Pane di Altamura DOP: 20% sourdough, 0 warnings, single 60 min bake note, and 6h/14h schedules', () => {
  const seed: CalculationInput = {
    styleId: 'napoletana-avpn',
    workMode: 'now',
    calculationMode: 'flour',
    targetFlourGrams: 1000,
    ballCount: 2,
    ballWeight: 1000,
    hydrationPercent: 58,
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
    targetDoughTempCelsius: 23,
    mixerType: 'hand',
  };

  const altamura = applyStyleToInput(seed, 'pane-altamura-dop');
  altamura.calculationMode = 'flour';
  altamura.targetFlourGrams = 1000;

  assert.equal(altamura.yeastType, 'sourdough');
  assert.equal(altamura.hydrationPercent, 60);
  assert.equal(altamura.saltPercent, 2.0);
  assert.equal(altamura.fatPercent, 0);

  const res = calculateDough(altamura);
  assert.equal(res.totalYeastGrams, 200);
  assert.equal(runSanityChecks(altamura, res).length, 0);

  const bakeTarget = new Date(2026, 11, 20, 18, 0, 0);
  const sched6h = generateReverseSchedule(bakeTarget, altamura);
  assert.ok(sched6h.some((m) => m.id === 'sourdough_refresh'));
  assert.ok(sched6h.some((m) => m.id === 'staglio' && m.title.includes('Prima Modellatura')));
  assert.ok(sched6h.some((m) => m.id === 'reshape' && m.title.includes('Rimodellatura')));
  const bakeStep = sched6h[sched6h.length - 1];
  assert.equal(bakeStep.id, 'bake');
  assert.ok(bakeStep.description.includes('250°C'));
  assert.ok(!bakeStep.description.includes('60 min–60 min'), 'Single bake duration must not repeat 60–60');

  const sched14h = generateReverseSchedule(bakeTarget, { ...altamura, fermentationHours: 14, fridgeHours: 8 });
  assert.ok(sched14h.some((m) => m.id === 'fridge_in'));
  assert.ok(sched14h.some((m) => m.id === 'fridge_out'));
  for (let i = 1; i < sched14h.length; i++) {
    assert.ok(sched14h[i].timestamp.getTime() >= sched14h[i - 1].timestamp.getTime());
  }
});

test('Fase 2c - Pane di Matera IGP (Reg. UE 2018/124): 80% hydration, 2.5% salt (2-3%), 25% sourdough, 0 warnings, MT stamp schedule', () => {
  const seed: CalculationInput = {
    styleId: 'napoletana-avpn',
    workMode: 'now',
    calculationMode: 'flour',
    targetFlourGrams: 1000,
    ballCount: 2,
    ballWeight: 1000,
    hydrationPercent: 58,
    saltPercent: 2.8,
    fatPercent: 0,
    fatType: 'none',
    prefermentType: 'direct',
    prefermentPercent: 0,
    yeastType: 'fresh',
    fermentationHours: 8,
    fridgeHours: 0,
    roomTempCelsius: 22,
    flourTempCelsius: 20,
    targetDoughTempCelsius: 24,
    mixerType: 'spiral_low',
  };

  const matera = applyStyleToInput(seed, 'pane-matera-igp');
  matera.calculationMode = 'flour';
  matera.targetFlourGrams = 1000;

  assert.equal(matera.yeastType, 'sourdough');
  assert.equal(matera.hydrationPercent, 80);
  assert.equal(matera.saltPercent, 2.5);
  assert.equal(matera.fatPercent, 0);
  assert.equal(matera.fermentationHours, 2);

  const res = calculateDough(matera);
  assert.equal(res.totalWaterGrams, 800);
  assert.equal(res.totalSaltGrams, 25);
  assert.equal(res.totalYeastGrams, 250);
  assert.equal(res.totalFatGrams, 0);
  assert.equal(res.ingredients.find((i) => i.id === 'water')?.percentageOnFlour, 80);
  assert.equal(res.ingredients.find((i) => i.id === 'salt')?.percentageOnFlour, 2.5);
  assert.equal(runSanityChecks(matera, res).length, 0);

  // Vigent 2018 lowered min salt from 2.5 to 2.0% -> 2.0% must produce 0 warnings
  const minSaltMatera = { ...matera, saltPercent: 2.0 };
  assert.equal(runSanityChecks(minSaltMatera, calculateDough(minSaltMatera)).length, 0);

  const bakeTarget = new Date(2026, 11, 20, 18, 0, 0);
  const sched2h = generateReverseSchedule(bakeTarget, matera);
  assert.ok(sched2h.some((m) => m.id === 'sourdough_refresh'));
  assert.ok(sched2h.some((m) => m.id === 'dough_close' && m.title.includes('Vasca')));
  assert.ok(sched2h.some((m) => m.id === 'staglio' && m.title.includes('Preforme')));
  assert.ok(sched2h.some((m) => m.id === 'reshape' && m.title.includes('Marchio MT')));
  assert.ok(sched2h[sched2h.length - 1].description.includes('250°C'));

  const sched14h = generateReverseSchedule(bakeTarget, { ...matera, fermentationHours: 14, fridgeHours: 8 });
  assert.ok(sched14h.some((m) => m.id === 'fridge_in'));
  assert.ok(sched14h.some((m) => m.id === 'fridge_out'));
  for (let i = 1; i < sched14h.length; i++) {
    assert.ok(sched14h[i].timestamp.getTime() >= sched14h[i - 1].timestamp.getTime());
  }

  const sched1h = generateReverseSchedule(bakeTarget, { ...matera, fermentationHours: 1 });
  for (let i = 1; i < sched1h.length; i++) {
    assert.ok(sched1h[i].timestamp.getTime() >= sched1h[i - 1].timestamp.getTime());
  }
});

import { DISCIPLINARY_DATABASE } from '../src/data/disciplinaryDatabase.ts';
import { evaluatePantryInventory } from '../src/utils/calculatorEngine.ts';
import { getFatPresets } from '../src/utils/recipePresets.ts';

test('Tranche 3b - Pizza Napoletana STG/AVPN: weight 180-280 (def 250), W 220-380, deck 380-430, Reg. 2022/2313, >0g oil pantry penalty, 4h Express warning, and dedicated planner', () => {
  const napStyle = DISCIPLINARY_DATABASE['napoletana-avpn'];
  assert.equal(napStyle.limits.typicalBallWeightMin, 180);
  assert.equal(napStyle.limits.typicalBallWeightMax, 280);
  assert.equal(napStyle.limits.typicalBallWeightDefault, 250);
  assert.equal(napStyle.flourRecommendations.wStrength, 'W 220 - 380');
  assert.ok(napStyle.documentReference.includes('2022/2313'));
  assert.ok(napStyle.documentReference.includes('97/2010'));
  assert.ok(napStyle.baking.notes.includes('380°C e 430°C'));
  assert.ok(napStyle.timeSlots.some((s) => s.hours === 4 && s.type === 'express'));

  const base = applyStyleToInput(
    {
      styleId: 'napoletana-avpn',
      workMode: 'now',
      calculationMode: 'flour',
      targetFlourGrams: 1000,
      ballCount: 4,
      ballWeight: 250,
      hydrationPercent: 58,
      saltPercent: 2.8,
      fatPercent: 0,
      fatType: 'none',
      prefermentType: 'direct',
      prefermentPercent: 0,
      yeastType: 'fresh',
      fermentationHours: 8,
      fridgeHours: 0,
      roomTempCelsius: 22,
      flourTempCelsius: 20,
      targetDoughTempCelsius: 24,
      mixerType: 'hand',
    },
    'napoletana-avpn',
  );
  assert.equal(base.ballWeight, 250);
  assert.equal(runSanityChecks(base, calculateDough(base)).length, 0);

  // 4h Express remains selectable and triggers ferment_too_short (< 8h official canon)
  const expressInput = { ...base, fermentationHours: 4, fridgeHours: 0 };
  const expressWarnings = runSanityChecks(expressInput, calculateDough(expressInput));
  assert.ok(expressWarnings.some((w) => w.id === 'ferment_too_short'));

  // Pantry oil penalty triggers strictly above 0g (even 5g)
  const noOilMatches = evaluatePantryInventory({ flourGrams: 1000, waterGrams: 580, yeastGrams: 2, yeastType: 'fresh', oilGrams: 0 });
  const tinyOilMatches = evaluatePantryInventory({ flourGrams: 1000, waterGrams: 580, yeastGrams: 2, yeastType: 'fresh', oilGrams: 5 });
  const napNoOil = noOilMatches.find((m) => m.disciplinary.id === 'napoletana-avpn');
  const napTinyOil = tinyOilMatches.find((m) => m.disciplinary.id === 'napoletana-avpn');
  assert.ok(napNoOil && napTinyOil);
  assert.ok(napNoOil!.compatibilityScore > napTinyOil!.compatibilityScore);

  const bakeTarget = new Date(2026, 11, 20, 20, 0, 0);
  const sched8h = generateReverseSchedule(bakeTarget, base);
  assert.equal(sched8h[0].timestamp.getHours(), 12);
  const stretchIdx = sched8h.findIndex((m) => m.id === 'stretch');
  const bakeIdx = sched8h.findIndex((m) => m.id === 'bake');
  assert.ok(stretchIdx >= 0 && stretchIdx < bakeIdx);
  assert.ok(sched8h[bakeIdx].description.includes('450°C'));
  assert.ok(sched8h[bakeIdx].description.endsWith('Sforna e gusta subito.'));

  const sched4h = generateReverseSchedule(bakeTarget, expressInput);
  assert.equal(sched4h[0].timestamp.getHours(), 16);
  for (let i = 1; i < sched4h.length; i++) {
    assert.ok(sched4h[i].timestamp.getTime() >= sched4h[i - 1].timestamp.getTime());
  }
});

test('Tranche 3b - Pizza Contemporanea: EVO optional (0-2%), clean tradition refs, and 24h biga starts at -24h (not -42h)', () => {
  const style = DISCIPLINARY_DATABASE['pizza-contemporanea'];
  assert.equal(style.certifyingBody, 'Tradizione della pizza contemporanea (tecnica con biga)');
  assert.equal(style.officialYear, undefined);
  assert.equal(style.officialUrl, undefined);
  assert.equal(style.limits.fatType, 'evo');
  assert.ok(style.shortDescription.includes('65%') && style.shortDescription.includes('78%'));

  const fatPresets = getFatPresets('pizza-contemporanea');
  assert.ok(fatPresets.some((p) => p.value === 2));

  const cont = applyStyleToInput(
    {
      styleId: 'pizza-contemporanea',
      workMode: 'schedule',
      calculationMode: 'flour',
      targetFlourGrams: 1000,
      ballCount: 4,
      ballWeight: 275,
      hydrationPercent: 70,
      saltPercent: 2.5,
      fatPercent: 0,
      fatType: 'evo',
      prefermentType: 'biga',
      prefermentPercent: 100,
      yeastType: 'fresh',
      fermentationHours: 24,
      fridgeHours: 16,
      roomTempCelsius: 21,
      flourTempCelsius: 20,
      targetDoughTempCelsius: 23,
      mixerType: 'spiral_low',
    },
    'pizza-contemporanea',
  );
  cont.calculationMode = 'flour';
  cont.targetFlourGrams = 1000;
  assert.equal(cont.fatType, 'evo');
  assert.equal(cont.fatPercent, 0);

  const withOil = { ...cont, fatPercent: 2.0 };
  const withOilRes = calculateDough(withOil);
  assert.equal(withOilRes.totalFatGrams, 20);
  assert.equal(runSanityChecks(withOil, withOilRes).length, 0);

  // Biga start on 24h must be -24h from bakeDate, not -42h
  const bakeTarget = new Date(2026, 11, 20, 20, 0, 0);
  const sched24h = generateReverseSchedule(bakeTarget, cont);
  assert.equal(sched24h[0].id, 'biga_start');
  assert.equal(sched24h[0].relativeHoursFromBake, -24);
  assert.equal(sched24h[0].timestamp.getDate(), 19);
  assert.equal(sched24h[0].timestamp.getHours(), 20);
  assert.ok(sched24h.some((m) => m.id === 'dough_close'));
  assert.ok(sched24h.some((m) => m.id === 'stretch'));
  const bake24 = sched24h[sched24h.length - 1];
  assert.equal(bake24.id, 'bake');
  assert.ok(bake24.description.includes('430°C'));
  assert.ok(bake24.description.endsWith('Sforna e gusta subito.'));
  for (let i = 1; i < sched24h.length; i++) {
    assert.ok(sched24h[i].timestamp.getTime() >= sched24h[i - 1].timestamp.getTime());
  }

  // 48h schedule starts at -48h and stays chronological
  const sched48h = generateReverseSchedule(bakeTarget, { ...cont, fermentationHours: 48, fridgeHours: 36 });
  assert.equal(sched48h[0].relativeHoursFromBake, -48);
  for (let i = 1; i < sched48h.length; i++) {
    assert.ok(sched48h[i].timestamp.getTime() >= sched48h[i - 1].timestamp.getTime());
  }
});

test('Tranche 3b - Teglia Romana (A.P.R.), Pinsa Romana (AOPR 230-250g), & Padellino Torinese: official data and dedicated planners', () => {
  const tegliaStyle = DISCIPLINARY_DATABASE['teglia-romana'];
  assert.equal(tegliaStyle.certifyingBody, 'Tradizione della pizza in teglia alla romana');
  assert.equal(tegliaStyle.officialUrl, 'https://www.associazionepizzaromana.com/disciplinare-pizza-in-teglia/');
  assert.equal(tegliaStyle.officialYear, undefined);
  assert.equal(tegliaStyle.flourRecommendations.wStrength, 'W 260 - 350');
  assert.equal(tegliaStyle.limits.typicalBallWeightDefault, 660);
  assert.equal(tegliaStyle.baking.targetTempCelsius, 300);

  const pinsaStyle = DISCIPLINARY_DATABASE['pinsa-romana'];
  assert.equal(pinsaStyle.limits.typicalBallWeightMin, 230);
  assert.equal(pinsaStyle.limits.typicalBallWeightMax, 250);
  assert.equal(pinsaStyle.limits.typicalBallWeightDefault, 250);
  assert.ok(pinsaStyle.documentReference.includes('marchio registrato'));

  const padStyle = DISCIPLINARY_DATABASE['padellino-torinese'];
  assert.equal(padStyle.certifyingBody, 'Tradizione gastronomica torinese');
  assert.equal(padStyle.officialYear, undefined);
  assert.equal(padStyle.limits.typicalBallWeightMin, 180);
  assert.equal(padStyle.baking.timeSecondsMax, 900);

  const seed: CalculationInput = {
    styleId: 'napoletana-avpn',
    workMode: 'schedule',
    calculationMode: 'flour',
    targetFlourGrams: 1000,
    ballCount: 2,
    ballWeight: 250,
    hydrationPercent: 80,
    saltPercent: 2.2,
    fatPercent: 2.5,
    fatType: 'evo',
    prefermentType: 'direct',
    prefermentPercent: 0,
    yeastType: 'fresh',
    fermentationHours: 24,
    fridgeHours: 18,
    roomTempCelsius: 21,
    flourTempCelsius: 20,
    targetDoughTempCelsius: 24,
    mixerType: 'spiral_low',
  };
  const bakeTarget = new Date(2026, 11, 20, 20, 0, 0);

  const teglia = applyStyleToInput(seed, 'teglia-romana');
  assert.equal(teglia.ballWeight, 660);
  const schedTeglia = generateReverseSchedule(bakeTarget, teglia);
  assert.ok(schedTeglia.some((m) => m.id === 'stretch' && m.title.includes('Teglia Ferro Blu')));
  assert.ok(schedTeglia[schedTeglia.length - 1].description.includes('300°C'));
  assert.ok(schedTeglia[schedTeglia.length - 1].description.endsWith('Sforna e gusta subito.'));

  const pinsa = applyStyleToInput(seed, 'pinsa-romana');
  assert.equal(pinsa.ballWeight, 250);
  const schedPinsa = generateReverseSchedule(bakeTarget, pinsa);
  assert.ok(schedPinsa.some((m) => m.id === 'stretch' && m.description.includes('farina di riso')));
  assert.ok(schedPinsa[schedPinsa.length - 1].description.includes('300°C'));
  assert.ok(schedPinsa[schedPinsa.length - 1].description.endsWith('Sforna e gusta subito.'));

  const padellino = applyStyleToInput(seed, 'padellino-torinese');
  assert.equal(padellino.ballWeight, 230);
  const schedPadellino = generateReverseSchedule(bakeTarget, padellino);
  assert.ok(schedPadellino.some((m) => m.id === 'staglio' && m.title.includes('Padellino')));
  assert.ok(schedPadellino.some((m) => m.id === 'stretch'));
  assert.ok(schedPadellino[schedPadellino.length - 1].description.includes('250°C'));
  assert.ok(schedPadellino[schedPadellino.length - 1].description.endsWith('Sforna e gusta subito.'));

  // Untouched recipe sanity check (Pane di Altamura DOP)
  const altamura = applyStyleToInput(seed, 'pane-altamura-dop');
  assert.equal(altamura.hydrationPercent, 60);
  assert.equal(altamura.ballWeight, 1000);
  assert.equal(runSanityChecks(altamura, calculateDough(altamura)).length, 0);
});

test('Tranche 4 — Tonda Romana, Focaccia Genovese, Sfincione Palermitano e Ciabatta presets and dedicated schedules', () => {
  const seed: CalculationInput = {
    styleId: 'napoletana-avpn',
    workMode: 'schedule',
    calculationMode: 'balls',
    ballCount: 4,
    ballWeight: 250,
    hydrationPercent: 58,
    saltPercent: 2.8,
    fatPercent: 0,
    fatType: 'none',
    prefermentType: 'direct',
    prefermentPercent: 0,
    bigaHydrationPercent: 45,
    yeastType: 'fresh',
    fermentationHours: 8,
    fridgeHours: 0,
    isWholeWheat: false,
    roomTempCelsius: 22,
    flourTempCelsius: 20,
    targetDoughTempCelsius: 24,
    mixerType: 'hand',
  };
  const bakeTarget = new Date(2026, 9, 26, 20, 0, 0);

  // 1) Pizza Tonda Romana (Scrocchiarella) — A.P.R.
  const tonda = applyStyleToInput(seed, 'tonda-romana');
  assert.equal(tonda.hydrationPercent, 55.0);
  assert.equal(tonda.saltPercent, 2.5);
  assert.equal(tonda.fatPercent, 2.5);
  assert.equal(tonda.fatType, 'evo');
  assert.equal(tonda.ballWeight, 180);
  assert.equal(DISCIPLINARY_DATABASE['tonda-romana'].certifyingBody, 'Tradizione romana');
  assert.equal(DISCIPLINARY_DATABASE['tonda-romana'].flourRecommendations.wStrength, 'W 260 - 350');
  assert.equal(runSanityChecks(tonda, calculateDough(tonda)).length, 0);

  const schedTonda24 = generateReverseSchedule(bakeTarget, tonda);
  assert.ok(schedTonda24.some((m) => m.id === 'stretch' && m.description.includes('matterello')));
  assert.ok(schedTonda24.some((m) => m.id === 'fridge_in'));
  assert.ok(schedTonda24[schedTonda24.length - 1].description.includes('340°C'));
  assert.ok(schedTonda24[schedTonda24.length - 1].description.endsWith('Sforna e gusta subito.'));
  assert.ok(schedTonda24[0].relativeHoursFromBake >= -24);

  const schedTonda8 = generateReverseSchedule(bakeTarget, { ...tonda, fermentationHours: 8, fridgeHours: 0 });
  assert.equal(schedTonda8.some((m) => m.id === 'fridge_in'), false);
  assert.ok(schedTonda8[schedTonda8.length - 1].description.endsWith('Sforna e gusta subito.'));

  // 2) Focaccia Genovese (Fügassa) — PAT Liguria + Unioncamere Liguria
  const genovese = applyStyleToInput(seed, 'focaccia-genovese');
  assert.equal(genovese.hydrationPercent, 55.0);
  assert.equal(genovese.saltPercent, 2.0);
  assert.equal(genovese.fatPercent, 5.0);
  assert.equal(genovese.fatType, 'evo');
  assert.equal(genovese.ballWeight, 600);
  assert.equal(DISCIPLINARY_DATABASE['focaccia-genovese'].certifyingBody, 'Tradizione genovese (PAT Liguria)');
  assert.equal(runSanityChecks(genovese, calculateDough(genovese)).length, 0);

  const schedGenovese6 = generateReverseSchedule(bakeTarget, genovese);
  assert.ok(schedGenovese6.some((m) => m.id === 'stretch' && m.description.includes('fossette')));
  assert.ok(schedGenovese6[schedGenovese6.length - 1].description.includes('230°C'));
  assert.ok(schedGenovese6[schedGenovese6.length - 1].description.endsWith('Sforna e gusta subito.'));

  const schedGenovese18 = generateReverseSchedule(bakeTarget, { ...genovese, fermentationHours: 18, fridgeHours: 12 });
  assert.ok(schedGenovese18.some((m) => m.id === 'fridge_in'));
  // Ensure sequential timestamps after stretch/staglio alignment fix
  for (let i = 1; i < schedGenovese18.length; i++) {
    assert.ok(schedGenovese18[i].timestamp.getTime() >= schedGenovese18[i - 1].timestamp.getTime());
  }

  // 3) Sfincione Palermitano — PAT Sicilia
  const sfincione = applyStyleToInput(seed, 'sfincione-palermitano');
  assert.equal(sfincione.fatType, 'evo');
  assert.equal(DISCIPLINARY_DATABASE['sfincione-palermitano'].certifyingBody, 'Tradizione palermitana (PAT Sicilia)');
  assert.equal(runSanityChecks(sfincione, calculateDough(sfincione)).length, 0);

  const schedSfincione6 = generateReverseSchedule(bakeTarget, sfincione);
  assert.ok(schedSfincione6.some((m) => m.id === 'stretch' && m.description.includes('caciocavallo')));
  assert.ok(schedSfincione6[schedSfincione6.length - 1].description.includes('200°C'));
  assert.ok(schedSfincione6[schedSfincione6.length - 1].description.endsWith('Sforna e gusta subito.'));

  const schedSfincione18 = generateReverseSchedule(bakeTarget, { ...sfincione, fermentationHours: 18, fridgeHours: 12 });
  assert.ok(schedSfincione18.some((m) => m.id === 'fridge_in'));

  // 4) Ciabatta Polesana — Mulino Padano & BURV Veneto PAT
  const ciabatta = applyStyleToInput(seed, 'ciabatta-italiana');
  assert.equal(ciabatta.hydrationPercent, 70.0);
  assert.equal(ciabatta.saltPercent, 2.25);
  assert.equal(ciabatta.fatPercent, 0);
  assert.equal(ciabatta.fatType, 'none');
  assert.equal(ciabatta.ballWeight, 350);
  assert.equal(ciabatta.prefermentType, 'biga');
  assert.equal(ciabatta.prefermentPercent, 100);
  assert.equal(ciabatta.bigaHydrationPercent, 50);
  assert.equal(DISCIPLINARY_DATABASE['ciabatta-italiana'].officialYear, '1982');
  assert.equal(runSanityChecks(ciabatta, calculateDough(ciabatta)).length, 0);

  const schedCiabatta18 = generateReverseSchedule(bakeTarget, ciabatta);
  const bigaMilestone = schedCiabatta18.find((m) => m.id === 'biga_start');
  assert.ok(bigaMilestone);
  assert.equal(bigaMilestone.relativeHoursFromBake, -18);
  assert.ok(bigaMilestone.description.includes('50%'));
  assert.ok(schedCiabatta18.some((m) => m.id === 'staglio' && m.description.includes('350 g')));
  assert.ok(schedCiabatta18[schedCiabatta18.length - 1].description.includes('240°C'));
  assert.ok(schedCiabatta18[schedCiabatta18.length - 1].description.endsWith('Sforna e gusta subito.'));

  const schedCiabatta24 = generateReverseSchedule(bakeTarget, { ...ciabatta, fermentationHours: 24, fridgeHours: 18 });
  assert.ok(schedCiabatta24.some((m) => m.id === 'fridge_in'));
  assert.equal(schedCiabatta24[0].relativeHoursFromBake, -24);

  const schedCiabatta6 = generateReverseSchedule(bakeTarget, { ...ciabatta, fermentationHours: 6, fridgeHours: 0 });
  assert.equal(schedCiabatta6[0].relativeHoursFromBake, -6);
});

