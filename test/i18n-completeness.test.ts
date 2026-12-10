/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { MESSAGES, t, type UiLocale } from '../src/i18n/messages.ts';
import { setCurrentLocale } from '../src/i18n/format.ts';
import {
  getLocalizedStyleById,
  getLocalizedAllStyles,
  getLocalizedTechniques,
  getLocalizedTheme,
  getLocalizedToppings,
  getLocalizedGlossaryTerm,
  getSourdoughMethods,
} from '../src/i18n/domainData.ts';
import { STYLES_I18N, THEMES_I18N } from '../src/i18n/stylesData.ts';
import { TECHNIQUES_I18N, TOPPINGS_I18N, GLOSSARY_I18N } from '../src/i18n/catalogData.ts';
import { ALL_DOUGH_STYLES } from '../src/data/disciplinaryDatabase.ts';
import { TECHNIQUES_DATABASE } from '../src/data/techniquesDatabase.ts';
import { TOPPINGS_DATABASE } from '../src/data/toppingsDatabase.ts';
import { calculateDough } from '../src/utils/calculatorEngine.ts';
import { runSanityChecks } from '../src/utils/sanityCheck.ts';
import { calculateNutritionalReport } from '../src/utils/nutritionEngine.ts';
import { generateReverseSchedule } from '../src/utils/scheduleCalculator.ts';
import { CalculationInput } from '../src/types/dough.ts';

const LOCALES: UiLocale[] = ['it', 'en', 'zh', 'ja'];

function collectSourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectSourceFiles(full));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function extractStaticKeys(): string[] {
  const srcRoot = path.resolve(process.cwd(), 'src');
  const files = collectSourceFiles(srcRoot).filter(
    (f) => !f.endsWith('messages.ts') && !f.endsWith('extraMessages.ts') && !f.endsWith('.test.ts')
  );
  const found = new Set<string>();
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    for (const m of content.matchAll(/\bt\(\s*['"]([^'"]+)['"]/g)) {
      found.add(m[1]);
    }
  }
  // Dynamic key families rendered via template strings
  for (const sec of ['why', 'how', 'me']) {
    found.add(`about.${sec}.title`);
    found.add(`about.${sec}.text`);
  }
  found.add('privacy.link.google');
  found.add('privacy.link.github');
  for (let d = 1; d <= 14; d++) {
    found.add(`sdcal.day${d}.title`);
    found.add(`sdcal.day${d}.action`);
    found.add(`sdcal.day${d}.sci`);
  }
  for (const p of ['jar', 'bag', 'bath', 'licoli']) {
    for (const f of ['name', 'tagline', 'ratio', 'rec', 'ideal', 'flour', 'inst', 'p1', 'p2', 'p3', 'c1', 'c2']) {
      found.add(`sd.m.${p}.${f}`);
    }
  }
  return [...found].sort();
}

function extractPlaceholders(s: string): string[] {
  return [...new Set([...s.matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map((m) => m[1]))].sort();
}

test('Ogni chiave t(...) del codice sorgente esiste ed è valorizzata in it, en, zh, ja', () => {
  const usedKeys = extractStaticKeys();
  assert.ok(usedKeys.length > 600, `Expected 600+ keys, found ${usedKeys.length}`);

  for (const locale of LOCALES) {
    const dict = MESSAGES[locale];
    const missing: string[] = [];
    for (const k of usedKeys) {
      if (typeof dict[k] !== 'string' || dict[k].trim().length === 0) {
        missing.push(k);
      }
    }
    assert.deepEqual(missing, [], `Chiavi mancanti o vuote in MESSAGES.${locale}: ${missing.join(', ')}`);
  }
});

test('Tutti i dizionari MESSAGES (it, en, zh, ja) hanno esattamente le stesse chiavi e gli stessi segnaposto', () => {
  const baseKeys = Object.keys(MESSAGES.it).sort();
  for (const locale of LOCALES) {
    const keys = Object.keys(MESSAGES[locale]).sort();
    const extraInLocale = keys.filter((k) => !MESSAGES.it[k]);
    const missingFromLocale = baseKeys.filter((k) => !MESSAGES[locale][k]);
    assert.deepEqual(extraInLocale, [], `Chiavi extra in ${locale}: ${extraInLocale.join(', ')}`);
    assert.deepEqual(missingFromLocale, [], `Chiavi mancanti in ${locale}: ${missingFromLocale.join(', ')}`);

    const badPlaceholders: string[] = [];
    for (const k of baseKeys) {
      const pIt = extractPlaceholders(MESSAGES.it[k]);
      const pLoc = extractPlaceholders(MESSAGES[locale][k]);
      if (JSON.stringify(pIt) !== JSON.stringify(pLoc)) {
        badPlaceholders.push(`${k}: it=[${pIt.join(',')}] vs ${locale}=[${pLoc.join(',')}]`);
      }
    }
    assert.deepEqual(badPlaceholders, [], `Placeholder mismatch in ${locale}:\n${badPlaceholders.join('\n')}`);
  }
});

test('Database di dominio (19 stili, temi, tecniche, condimenti, glossario, 4 metodi madre) completi in en, zh, ja', () => {
  for (const locale of ['en', 'zh', 'ja'] as const) {
    setCurrentLocale(locale);
    assert.equal(getLocalizedAllStyles().length, ALL_DOUGH_STYLES.length);
    for (const s of ALL_DOUGH_STYLES) {
      assert.ok(STYLES_I18N[locale][s.id]?.name, `Missing style ${s.id} in ${locale}`);
      assert.ok(THEMES_I18N[locale][s.id]?.shortName, `Missing theme ${s.id} in ${locale}`);
      const locStyle = getLocalizedStyleById(s.id);
      assert.ok(locStyle.name.length > 0);
      assert.ok(locStyle.timeSlots.length > 0);
      const theme = getLocalizedTheme(s.id);
      assert.ok(theme.shortName.length > 0 && theme.tagline.length > 0);
    }
    assert.equal(getLocalizedTechniques().length, TECHNIQUES_DATABASE.length);
    for (const tech of TECHNIQUES_DATABASE) {
      assert.ok(TECHNIQUES_I18N[locale][tech.id]?.title, `Missing technique ${tech.id} in ${locale}`);
    }
    assert.equal(getLocalizedToppings().length, TOPPINGS_DATABASE.length);
    for (const top of TOPPINGS_DATABASE) {
      assert.ok(TOPPINGS_I18N[locale][top.id]?.name, `Missing topping ${top.id} in ${locale}`);
    }
    for (const gk of Object.keys(GLOSSARY_I18N.en)) {
      const entry = getLocalizedGlossaryTerm(gk);
      assert.ok(entry?.term && entry?.detailedExplanation, `Missing glossary ${gk} in ${locale}`);
    }
    const methods = getSourdoughMethods();
    assert.equal(methods.length, 4);
    methods.forEach((m) => assert.ok(m.name && m.pros.length >= 3 && m.cons.length >= 2));
  }
  setCurrentLocale('it');
});

test('Motori di calcolo, sanity check, nutrizione e timeline generano testo localizzato senza residui', () => {
  const input: CalculationInput = {
    styleId: 'napoletana-avpn',
    workMode: 'now',
    calculationMode: 'balls',
    ballCount: 4,
    ballWeight: 260,
    hydrationPercent: 60,
    saltPercent: 2.8,
    fatPercent: 0,
    fatType: 'none',
    prefermentType: 'direct',
    prefermentPercent: 0,
    yeastType: 'fresh',
    fermentationHours: 24,
    fridgeHours: 16,
    roomTempCelsius: 22,
    flourTempCelsius: 21,
    targetDoughTempCelsius: 24,
    mixerType: 'hand',
  };

  for (const locale of LOCALES) {
    setCurrentLocale(locale);
    const calc = calculateDough(input);
    assert.ok(calc.ingredients.length >= 4);
    calc.ingredients.forEach((ing) => {
      assert.ok(!ing.name.includes('{'), `Unreplaced brace in ingredient name (${locale}): ${ing.name}`);
      if (ing.notes) assert.ok(!ing.notes.includes('{'), `Unreplaced brace in ingredient notes (${locale}): ${ing.notes}`);
    });

    const badInput: CalculationInput = { ...input, hydrationPercent: 40, fatPercent: 5, fatType: 'evo' };
    const badCalc = calculateDough(badInput);
    const sanity = runSanityChecks(badInput, badCalc);
    assert.ok(sanity.length > 0);
    sanity.forEach((w) => {
      assert.ok(!w.title.includes('{') && !w.message.includes('{'));
    });

    const nutr = calculateNutritionalReport(input, calc);
    assert.ok(nutr.traditionCanonBenefits.length > 0);
    assert.ok(!nutr.methodologyNotes.includes('{'));

    const sched = generateReverseSchedule(new Date(Date.now() + 24 * 3600_000), input);
    assert.ok(sched.length >= 3);
    sched.forEach((m) => {
      assert.ok(!m.title.includes('{') && !m.description.includes('{'));
    });
    assert.ok(t('nav.home').length > 0);
  }
  setCurrentLocale('it');
});
