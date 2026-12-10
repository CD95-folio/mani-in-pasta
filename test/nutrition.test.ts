/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateDough } from '../src/utils/calculatorEngine.ts';
import { calculateNutritionalReport, getBakingLossFactor } from '../src/utils/nutritionEngine.ts';
import { CalculationInput } from '../src/types/dough.ts';

test('Nutritional Engine - Pizza Napoletana AVPN (no fat)', () => {
  const input: CalculationInput = {
    styleId: 'napoletana-avpn',
    workMode: 'now',
    calculationMode: 'balls',
    ballCount: 4,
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
    mixerType: 'hand',
  };

  const doughResult = calculateDough(input);
  const nutrition = calculateNutritionalReport(input, doughResult);

  // Evaporation factor for Napoletana is 13%
  assert.equal(getBakingLossFactor('napoletana-avpn'), 13);
  assert.equal(nutrition.bakingLossFactorPercent, 13);

  // Cooked weight is ~87% of raw weight
  const expectedCookedBall = Math.round(260 * 0.87);
  assert.equal(nutrition.cookedBallWeightGrams, expectedCookedBall);

  // Per 100g cooked values for white flour dough
  assert.ok(nutrition.per100gCooked.energyKcal >= 200 && nutrition.per100gCooked.energyKcal <= 250);
  assert.ok(nutrition.per100gCooked.carbohydratesGrams >= 40 && nutrition.per100gCooked.carbohydratesGrams <= 55);
  assert.ok(nutrition.per100gCooked.proteinGrams >= 6 && nutrition.per100gCooked.proteinGrams <= 10);
  assert.ok(nutrition.per100gCooked.fatGrams <= 1.5); // Naturally very low fat

  // Salt and sodium
  assert.ok(nutrition.per100gCooked.saltGrams >= 1.4 && nutrition.per100gCooked.saltGrams <= 2.2);
  assert.ok(nutrition.per100gCooked.sodiumMg > 0);

  // Disciplinary tradition benefits
  assert.ok(nutrition.traditionCanonBenefits.length >= 1);
  assert.equal(nutrition.isCanonCompliant, true);
  const enzymeInsight = nutrition.traditionCanonBenefits.find((h) => h.iconType === 'enzyme');
  assert.ok(enzymeInsight);
  assert.match(enzymeInsight.certifiedRationale, /mollica/);
});

test('Nutritional Engine - Focaccia Genovese with EVOO', () => {
  const input: CalculationInput = {
    styleId: 'focaccia-genovese',
    workMode: 'now',
    calculationMode: 'balls',
    ballCount: 2,
    ballWeight: 500,
    hydrationPercent: 60.0,
    saltPercent: 2.4,
    fatPercent: 7.0,
    fatType: 'evo',
    prefermentType: 'direct',
    prefermentPercent: 0,
    yeastType: 'fresh',
    fermentationHours: 8,
    fridgeHours: 0,
    roomTempCelsius: 22,
    flourTempCelsius: 20,
    targetDoughTempCelsius: 24,
    mixerType: 'planetary_low',
  };

  const doughResult = calculateDough(input);
  const nutrition = calculateNutritionalReport(input, doughResult);

  // Fat grams should be substantial
  assert.ok(nutrition.per100gCooked.fatGrams >= 3.5);
  assert.ok(nutrition.per100gCooked.monounsaturatedFatGrams > nutrition.per100gCooked.saturatedFatGrams);

  // EVOO certified tradition insight present
  const heartInsight = nutrition.traditionCanonBenefits.find((h) => h.iconType === 'heart');
  assert.ok(heartInsight);
  assert.match(heartInsight.title, /Olio Extravergine/);
});

test('Nutritional Engine - Whole wheat flour boosts fiber', () => {
  const inputStandard: CalculationInput = {
    styleId: 'teglia-romana',
    workMode: 'now',
    calculationMode: 'flour',
    targetFlourGrams: 1000,
    ballCount: 2,
    ballWeight: 800,
    hydrationPercent: 80.0,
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
    mixerType: 'spiral_high',
    isWholeWheat: false,
  };

  const standardReport = calculateNutritionalReport(inputStandard, calculateDough(inputStandard));

  const inputWholeWheat: CalculationInput = {
    ...inputStandard,
    isWholeWheat: true,
  };
  const wholeWheatReport = calculateNutritionalReport(inputWholeWheat, calculateDough(inputWholeWheat));

  // Whole wheat has more fiber and slightly lower kcal per 100g
  assert.ok(wholeWheatReport.per100gCooked.fiberGrams > standardReport.per100gCooked.fiberGrams);
});

test('Nutritional Engine - Canon Compliance Non-Compliance Detection', () => {
  // Adding fat to Pizza Napoletana AVPN (prohibited by AVPN)
  const inputDeviated: CalculationInput = {
    styleId: 'napoletana-avpn',
    workMode: 'now',
    calculationMode: 'balls',
    ballCount: 4,
    ballWeight: 260,
    hydrationPercent: 58.0,
    saltPercent: 2.8,
    fatPercent: 5.0, // Non compliant
    fatType: 'evo',
    prefermentType: 'direct',
    prefermentPercent: 0,
    yeastType: 'fresh',
    fermentationHours: 2, // Non compliant (< 6-8h)
    fridgeHours: 0,
    roomTempCelsius: 21,
    flourTempCelsius: 20,
    targetDoughTempCelsius: 24,
    mixerType: 'hand',
  };

  const report = calculateNutritionalReport(inputDeviated, calculateDough(inputDeviated));
  assert.equal(report.isCanonCompliant, false);
  assert.ok(report.canonComplianceNotes.length >= 2);
});

import { applyStyleToInput } from '../src/utils/recipeDefaults.ts';

test('Nutritional Engine - Panettone pilot models butter and extra ingredients with CREA values', () => {
  const base: CalculationInput = {
    styleId: 'panettone-milanese',
    workMode: 'now',
    calculationMode: 'flour',
    targetFlourGrams: 1000,
    ballCount: 2,
    ballWeight: 1000,
    hydrationPercent: 52,
    saltPercent: 1.5,
    fatPercent: 50,
    fatType: 'burro',
    prefermentType: 'direct',
    prefermentPercent: 0,
    yeastType: 'sourdough',
    fermentationHours: 24,
    fridgeHours: 0,
    roomTempCelsius: 25,
    flourTempCelsius: 20,
    targetDoughTempCelsius: 26,
    mixerType: 'planetary_low',
  };

  const panInput = applyStyleToInput(base, 'panettone-milanese');
  panInput.calculationMode = 'flour';
  panInput.targetFlourGrams = 1000;

  const dough = calculateDough(panInput);
  const report = calculateNutritionalReport(panInput, dough);

  assert.equal(report.isCanonCompliant, true);
  assert.ok(report.per100gCooked.energyKcal > 320, `Expected panettone energy > 320 kcal, got ${report.per100gCooked.energyKcal}`);
  assert.ok(report.per100gCooked.sugarsGrams > 20, `Expected panettone sugars > 20g, got ${report.per100gCooked.sugarsGrams}`);
  assert.ok(report.per100gCooked.saturatedFatGrams > 7, `Expected panettone sat fat > 7g, got ${report.per100gCooked.saturatedFatGrams}`);
  assert.ok(report.per100gCooked.fatGrams > 14, `Expected panettone fat > 14g, got ${report.per100gCooked.fatGrams}`);
});

test('Nutritional Engine - Pasta Sfoglia models CREA 70% butter accurately', () => {
  const base: CalculationInput = {
    styleId: 'pasta-sfoglia',
    workMode: 'now',
    calculationMode: 'flour',
    targetFlourGrams: 1000,
    ballCount: 2,
    ballWeight: 600,
    hydrationPercent: 47,
    saltPercent: 1.8,
    fatPercent: 70,
    fatType: 'burro',
    prefermentType: 'direct',
    prefermentPercent: 0,
    yeastType: 'fresh',
    fermentationHours: 4,
    fridgeHours: 3,
    roomTempCelsius: 20,
    flourTempCelsius: 18,
    targetDoughTempCelsius: 18,
    mixerType: 'hand',
  };

  const sfogliaInput = applyStyleToInput(base, 'pasta-sfoglia');
  sfogliaInput.calculationMode = 'flour';
  sfogliaInput.targetFlourGrams = 1000;

  const dough = calculateDough(sfogliaInput);
  const report = calculateNutritionalReport(sfogliaInput, dough);

  assert.equal(report.isCanonCompliant, true);
  assert.ok(report.per100gCooked.fatGrams > 28, `Expected pasta sfoglia fat > 28g/100g, got ${report.per100gCooked.fatGrams}`);
  assert.ok(report.per100gCooked.saturatedFatGrams > 15, `Expected pasta sfoglia sat fat > 15g/100g, got ${report.per100gCooked.saturatedFatGrams}`);
});

test('Passo 1 Canon Adherence - exact salt tolerance & Cantucci 0% salt exemption', () => {
  const cantucciInput = applyStyleToInput(
    {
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
    },
    'cantucci-toscani',
  );
  cantucciInput.saltPercent = 0;

  const cantucciAdherence = calculateNutritionalReport(cantucciInput, calculateDough(cantucciInput));
  assert.equal(cantucciAdherence.isCanonCompliant, true);

  // Exact salt limits without ±0.3% tolerance on AVPN (min 2.5%, max 3.1%)
  const napBase = applyStyleToInput(cantucciInput, 'napoletana-avpn');
  const napLow = { ...napBase, saltPercent: 2.3 };
  const napHigh = { ...napBase, saltPercent: 3.3 };
  assert.equal(calculateNutritionalReport(napLow, calculateDough(napLow)).isCanonCompliant, false);
  assert.equal(calculateNutritionalReport(napHigh, calculateDough(napHigh)).isCanonCompliant, false);
});

test('Tranche 1b Nutrition - Pasta Frolla, Cornetto & Cantucci use CREA eggs/milk/almonds and Reg. UE 1169/2011 sugar (100g/400 kcal)', () => {
  const seed: CalculationInput = {
    styleId: 'napoletana-avpn',
    workMode: 'now',
    calculationMode: 'flour',
    targetFlourGrams: 1000,
    ballCount: 10,
    ballWeight: 50,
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

  const frolla = { ...applyStyleToInput(seed, 'pasta-frolla-milano'), calculationMode: 'flour' as const, targetFlourGrams: 1000 };
  const frollaNutr = calculateNutritionalReport(frolla, calculateDough(frolla));
  assert.equal(frollaNutr.isCanonCompliant, true);
  assert.ok(frollaNutr.per100gCooked.sugarsGrams >= 25 && frollaNutr.per100gCooked.sugarsGrams <= 30, `Frolla sugars: ${frollaNutr.per100gCooked.sugarsGrams}`);
  assert.ok(frollaNutr.per100gCooked.fatGrams >= 20, `Frolla fat: ${frollaNutr.per100gCooked.fatGrams}`);

  const cornetto = { ...applyStyleToInput(seed, 'cornetto-italiano'), calculationMode: 'flour' as const, targetFlourGrams: 1000 };
  const cornettoNutr = calculateNutritionalReport(cornetto, calculateDough(cornetto));
  assert.equal(cornettoNutr.isCanonCompliant, true);
  assert.ok(cornettoNutr.per100gCooked.proteinGrams >= 8, `Cornetto protein: ${cornettoNutr.per100gCooked.proteinGrams}`);
  assert.ok(cornettoNutr.per100gCooked.fatGrams >= 9, `Cornetto fat: ${cornettoNutr.per100gCooked.fatGrams}`);

  const cantucci = { ...applyStyleToInput(seed, 'cantucci-toscani'), calculationMode: 'flour' as const, targetFlourGrams: 1000 };
  const cantucciNutr = calculateNutritionalReport(cantucci, calculateDough(cantucci));
  assert.equal(cantucciNutr.isCanonCompliant, true);
  assert.ok(cantucciNutr.per100gCooked.fiberGrams >= 3.5, `Cantucci almonds should raise fiber: ${cantucciNutr.per100gCooked.fiberGrams}`);
  assert.ok(cantucciNutr.per100gCooked.monounsaturatedFatGrams > cantucciNutr.per100gCooked.saturatedFatGrams);

  const bigCantucci = { ...cantucci, ballWeight: 20 };
  assert.equal(calculateNutritionalReport(bigCantucci, calculateDough(bigCantucci)).isCanonCompliant, false);
});

test('Tranche 2 Nutrition - Recco cheese (CREA 160890), Barese potatoes (CREA 006505), Rosticceria lard/sugar, and Altamura semolina (CREA 000310)', () => {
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

  const recco = { ...applyStyleToInput(seed, 'focaccia-recco'), calculationMode: 'flour' as const, targetFlourGrams: 1000 };
  const reccoNutr = calculateNutritionalReport(recco, calculateDough(recco));
  assert.equal(reccoNutr.isCanonCompliant, true);
  assert.ok(reccoNutr.per100gCooked.fatGrams >= 13 && reccoNutr.per100gCooked.fatGrams <= 20, `Recco fat: ${reccoNutr.per100gCooked.fatGrams}`);
  assert.ok(reccoNutr.per100gCooked.proteinGrams >= 11, `Recco protein from cheese: ${reccoNutr.per100gCooked.proteinGrams}`);

  const barese = { ...applyStyleToInput(seed, 'focaccia-barese'), calculationMode: 'flour' as const, targetFlourGrams: 1000 };
  const bareseNutr = calculateNutritionalReport(barese, calculateDough(barese));
  assert.equal(bareseNutr.isCanonCompliant, true);
  assert.ok(bareseNutr.per100gCooked.energyKcal >= 220 && bareseNutr.per100gCooked.energyKcal <= 270, `Barese kcal: ${bareseNutr.per100gCooked.energyKcal}`);

  const rost = { ...applyStyleToInput(seed, 'rosticceria-siciliana'), calculationMode: 'flour' as const, targetFlourGrams: 1000 };
  const rostNutr = calculateNutritionalReport(rost, calculateDough(rost));
  assert.equal(rostNutr.isCanonCompliant, true);
  assert.ok(rostNutr.per100gCooked.sugarsGrams >= 4.5, `Rosticceria sugars: ${rostNutr.per100gCooked.sugarsGrams}`);
  assert.ok(rostNutr.per100gCooked.fatGrams >= 5.5, `Rosticceria strutto fat: ${rostNutr.per100gCooked.fatGrams}`);

  const altamura = { ...applyStyleToInput(seed, 'pane-altamura-dop'), calculationMode: 'flour' as const, targetFlourGrams: 1000 };
  const altamuraNutr = calculateNutritionalReport(altamura, calculateDough(altamura));
  assert.equal(altamuraNutr.isCanonCompliant, true);
  assert.ok(altamuraNutr.per100gCooked.fatGrams < 1.0, `Altamura fat: ${altamuraNutr.per100gCooked.fatGrams}`);
  assert.ok(altamuraNutr.per100gCooked.carbohydratesGrams >= 49, `Altamura CREA 000310 carbs: ${altamuraNutr.per100gCooked.carbohydratesGrams}`);

  const matera = { ...applyStyleToInput(seed, 'pane-matera-igp'), calculationMode: 'flour' as const, targetFlourGrams: 1000 };
  const materaNutr = calculateNutritionalReport(matera, calculateDough(matera));
  assert.equal(materaNutr.isCanonCompliant, true);
  assert.ok(materaNutr.per100gCooked.fatGrams < 1.0, `Matera fat: ${materaNutr.per100gCooked.fatGrams}`);
  assert.ok(materaNutr.per100gCooked.carbohydratesGrams >= 45, `Matera CREA 000310 carbs: ${materaNutr.per100gCooked.carbohydratesGrams}`);
});

test('Tranche 3b Nutrition - CREA 000220/000230/000270/000290, missing lipid fractions=0, Contemporanea EVO, and Napoletana 4h Express canon warning', () => {
  const seed: CalculationInput = {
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
  };

  // Napoletana CREA 000220: missing sat/mono/poly remain 0 (and 4h Express is flagged non-compliant)
  const nap = { ...applyStyleToInput(seed, 'napoletana-avpn'), calculationMode: 'flour' as const, targetFlourGrams: 1000 };
  const napNutr = calculateNutritionalReport(nap, calculateDough(nap));
  assert.equal(napNutr.isCanonCompliant, true);
  assert.equal(napNutr.per100gCooked.saturatedFatGrams, 0);
  assert.equal(napNutr.per100gCooked.monounsaturatedFatGrams, 0);
  assert.equal(napNutr.per100gCooked.polyunsaturatedFatGrams, 0);

  const nap4h = { ...nap, fermentationHours: 4 };
  const nap4hNutr = calculateNutritionalReport(nap4h, calculateDough(nap4h));
  assert.equal(nap4hNutr.isCanonCompliant, false);

  // Pizza Contemporanea CREA 000230 + optional 2% EVO
  const cont0 = { ...applyStyleToInput(seed, 'pizza-contemporanea'), calculationMode: 'flour' as const, targetFlourGrams: 1000 };
  const cont2 = { ...cont0, fatPercent: 2.0, fatType: 'evo' as const };
  const cont0Nutr = calculateNutritionalReport(cont0, calculateDough(cont0));
  const cont2Nutr = calculateNutritionalReport(cont2, calculateDough(cont2));
  assert.equal(cont0Nutr.per100gCooked.saturatedFatGrams, 0);
  assert.ok(cont2Nutr.per100gCooked.fatGrams > cont0Nutr.per100gCooked.fatGrams);
  assert.ok(cont2Nutr.per100gCooked.monounsaturatedFatGrams > cont2Nutr.per100gCooked.saturatedFatGrams);

  // Pinsa Romana 3-flour CREA blend (80% 000230 + 12% 000270 + 8% 000290)
  const pinsaNoOil = {
    ...applyStyleToInput(seed, 'pinsa-romana'),
    calculationMode: 'flour' as const,
    targetFlourGrams: 1000,
    fatPercent: 0,
  };
  const pinsaNutr = calculateNutritionalReport(pinsaNoOil, calculateDough(pinsaNoOil));
  // Soy flour (8%) raises protein and polyunsaturated fat vs pure Type 0 dough even at 0% added oil
  const tegliaNoOil = {
    ...applyStyleToInput(seed, 'teglia-romana'),
    calculationMode: 'flour' as const,
    targetFlourGrams: 1000,
    fatPercent: 0,
  };
  const tegliaNoOilNutr = calculateNutritionalReport(tegliaNoOil, calculateDough(tegliaNoOil));
  assert.ok(pinsaNutr.per100gCooked.proteinGrams > tegliaNoOilNutr.per100gCooked.proteinGrams);
  assert.ok(pinsaNutr.per100gCooked.polyunsaturatedFatGrams > 0.5);
  assert.equal(tegliaNoOilNutr.per100gCooked.saturatedFatGrams, 0);
});

test('Tranche 4 — CREA 000220, 000230, 000310 nutrition routing and zero-invented lipid fractions', () => {
  const seed: CalculationInput = {
    styleId: 'napoletana-avpn',
    workMode: 'schedule',
    calculationMode: 'flour',
    ballCount: 4,
    ballWeight: 250,
    targetFlourGrams: 1000,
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

  // Tonda Romana & Focaccia Genovese use CREA 000220 (sat/mono/poly missing -> 0 when fatPercent === 0)
  const tondaNoOil = { ...applyStyleToInput(seed, 'tonda-romana'), fatPercent: 0, fatType: 'none' as const };
  const tondaNoOilNutr = calculateNutritionalReport(tondaNoOil, calculateDough(tondaNoOil));
  assert.equal(tondaNoOilNutr.per100gCooked.saturatedFatGrams, 0);
  assert.equal(tondaNoOilNutr.per100gCooked.monounsaturatedFatGrams, 0);
  assert.equal(tondaNoOilNutr.per100gCooked.polyunsaturatedFatGrams, 0);

  const genoveseNoOil = { ...applyStyleToInput(seed, 'focaccia-genovese'), fatPercent: 0, fatType: 'none' as const };
  const genoveseNoOilNutr = calculateNutritionalReport(genoveseNoOil, calculateDough(genoveseNoOil));
  assert.equal(genoveseNoOilNutr.per100gCooked.saturatedFatGrams, 0);

  // Ciabatta uses CREA 000230 with 0% fat -> missing lipid fractions stay 0 on canonical preset
  const ciabatta = applyStyleToInput(seed, 'ciabatta-italiana');
  const ciabattaNutr = calculateNutritionalReport(ciabatta, calculateDough(ciabatta));
  assert.equal(ciabattaNutr.isCanonCompliant, true);
  assert.equal(ciabattaNutr.per100gCooked.saturatedFatGrams, 0);
  assert.equal(ciabattaNutr.per100gCooked.monounsaturatedFatGrams, 0);
  assert.equal(ciabattaNutr.per100gCooked.polyunsaturatedFatGrams, 0);

  // Sfincione Palermitano uses CREA 000310 Semola (nonzero CREA fatty acid fractions) + EVOO
  const sfincioneNoOil = { ...applyStyleToInput(seed, 'sfincione-palermitano'), fatPercent: 0, fatType: 'none' as const };
  const sfincioneNoOilNutr = calculateNutritionalReport(sfincioneNoOil, calculateDough(sfincioneNoOil));
  assert.ok(sfincioneNoOilNutr.per100gCooked.polyunsaturatedFatGrams > 0);
  const sfincioneCanonical = applyStyleToInput(seed, 'sfincione-palermitano');
  const sfincioneCanonNutr = calculateNutritionalReport(sfincioneCanonical, calculateDough(sfincioneCanonical));
  assert.equal(sfincioneCanonNutr.isCanonCompliant, true);
  assert.ok(sfincioneCanonNutr.per100gCooked.monounsaturatedFatGrams > sfincioneNoOilNutr.per100gCooked.monounsaturatedFatGrams);
});


