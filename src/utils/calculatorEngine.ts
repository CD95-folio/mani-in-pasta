/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  CalculationInput,
  CalculationResult,
  DoughDisciplinary,
  DoughStyleId,
  IngredientBreakdown,
  MixerType,
  PrefermentBreakdown,
  PresetLevel,
  YeastType,
} from '../types/dough';
import { DISCIPLINARY_DATABASE } from '../data/disciplinaryDatabase';
import { getLocalizedStyleById } from '../i18n/domainData';
import { dateLocale, nf } from '../i18n/format';
import { t } from '../i18n/messages';

export const MIXER_FRICTION_MAP: Record<MixerType, number> = {
  hand: 1.0,
  planetary_low: 6.0,
  planetary_high: 9.0,
  spiral_low: 8.0,
  spiral_high: 11.0,
  fork: 3.5,
  diving_arms: 2.5,
};

export const MIXER_LABELS: Record<MixerType, string> = {
  hand: 'A Mano (Frizione +1°C)',
  planetary_low: 'Planetaria 1ª Velocità (Frizione +6°C)',
  planetary_high: 'Planetaria 2ª Velocità (Frizione +9°C)',
  spiral_low: 'Spirale 1ª Velocità (Frizione +8°C)',
  spiral_high: 'Spirale 2ª Velocità (Frizione +11°C)',
  fork: 'Forcella (Frizione +3.5°C)',
  diving_arms: 'Tuffanti (Frizione +2.5°C)',
};

export function getLocalizedMixerLabels(): Record<MixerType, string> {
  return {
    hand: t('mixer.hand'),
    planetary_low: t('mixer.planetary_low'),
    planetary_high: t('mixer.planetary_high'),
    spiral_low: t('mixer.spiral_low'),
    spiral_high: t('mixer.spiral_high'),
    fork: t('mixer.fork'),
    diving_arms: t('mixer.diving_arms'),
  };
}

/**
 * Calculates optimal fresh yeast percentage on total flour
 * based on fermentation time, fridge hours, and room temperature.
 */
export function calculateYeastPercentage(
  fermentationHours: number,
  fridgeHours: number,
  roomTemp: number,
  yeastType: YeastType,
  isYeastFree?: boolean,
  styleId?: DoughStyleId
): number {
  if (isYeastFree) return 0;
  if (yeastType === 'sourdough') {
    if (styleId === 'pane-altamura-dop') return 20.0;
    if (styleId === 'pane-matera-igp') return 25.0;
    return 18.0;
  }

  // Effective room temperature hours (fridge at 4°C slows yeast activity by ~factor of 5)
  const roomHours = Math.max(0.5, fermentationHours - fridgeHours);
  const effectiveHours = roomHours + fridgeHours * 0.2;

  // Temperature factor (reference 21°C)
  // Warmer room temp requires less yeast; colder requires more
  const tempDelta = roomTemp - 21;
  const tempMultiplier = Math.pow(0.93, tempDelta);

  // Time curve: base formula ~ 2.2g per 1000g flour at 8h (0.22%)
  // Yeast % decreases logarithmically with total fermentation time
  let freshPercent = (1.8 / Math.pow(effectiveHours, 0.65)) * tempMultiplier;

  // Clamp within realistic artisanal bounds (0.04% to 1.2% for normal fermentations, up to 2.5% for express short fermentations)
  const maxCap = effectiveHours < 3.5 ? 2.5 : 1.2;
  freshPercent = Math.max(0.04, Math.min(maxCap, freshPercent));

  if (yeastType === 'dry') {
    return freshPercent / 3.0; // Dry yeast is 3x more concentrated than fresh
  }

  return freshPercent;
}

/**
 * Preset Helper Functions for Salt & Fats (Nullo / Poco / Medio / Molto)
 */
export function getPresetSaltPercent(level: PresetLevel, styleId: DoughStyleId): number {
  const disc = DISCIPLINARY_DATABASE[styleId];
  const def = disc?.limits.saltDefault ?? 2.5;
  switch (level) {
    case 'nullo':
      return 0;
    case 'poco':
      return Math.max(1.5, Math.round(def * 0.75 * 10) / 10);
    case 'medio':
      return def;
    case 'molto':
      return Math.min(3.4, Math.round(def * 1.25 * 10) / 10);
    default:
      return def;
  }
}

export function getPresetFatPercent(level: PresetLevel, styleId: DoughStyleId): number {
  const disc = DISCIPLINARY_DATABASE[styleId];
  if (!disc || disc.limits.fatType === 'none') return 0;
  const def = disc.limits.fatDefault;
  switch (level) {
    case 'nullo':
      return 0;
    case 'poco':
      return Math.max(1.0, Math.round(def * 0.6 * 10) / 10);
    case 'medio':
      return def;
    case 'molto':
      return Math.round(disc.limits.fatMax * 10) / 10;
    default:
      return def;
  }
}

/**
 * Calculates completion time for "Impasta Subito" mode
 */
export function calculateReadyTime(
  fermentationHours: number,
  startDate: Date = new Date()
): { readyDate: Date; formattedTime: string; formattedDay: string } {
  const readyDate = new Date(startDate.getTime() + fermentationHours * 3600 * 1000);
  const today = new Date();
  const isToday =
    today.getDate() === readyDate.getDate() &&
    today.getMonth() === readyDate.getMonth() &&
    today.getFullYear() === readyDate.getFullYear();
  const tom = new Date(today.getTime() + 86400000);
  const isTomorrow =
    tom.getDate() === readyDate.getDate() &&
    tom.getMonth() === readyDate.getMonth() &&
    tom.getFullYear() === readyDate.getFullYear();

  let formattedDay = new Intl.DateTimeFormat(dateLocale(), { weekday: 'long' }).format(readyDate);
  if (formattedDay.length > 0) {
    formattedDay = formattedDay.charAt(0).toUpperCase() + formattedDay.slice(1);
  }
  if (isToday) formattedDay = t('schedcal.today');
  else if (isTomorrow) formattedDay = t('schedcal.tomorrow');

  const hh = readyDate.getHours().toString().padStart(2, '0');
  const mm = readyDate.getMinutes().toString().padStart(2, '0');

  return {
    readyDate,
    formattedTime: `${hh}:${mm}`,
    formattedDay,
  };
}

/**
 * Idratazione effettiva sulla farina: per il Cornetto include acqua + latte + uova intere.
 */
export function getEffectiveHydration(input: CalculationInput): number {
  if (input.styleId === 'cornetto-italiano') {
    const milk = input.extraIngredients?.latte ?? 25;
    const eggs = input.extraIngredients?.uova_intere ?? 30;
    return Math.round((input.hydrationPercent + milk + eggs) * 10) / 10;
  }
  return input.hydrationPercent;
}

export function getExtraIngredientDisplay(
  id: string,
  pct: number
): { name: string; notes: string } {
  const pctStr = nf(pct);
  switch (id) {
    case 'tuorli':
      return { name: t('ing.extra.tuorli'), notes: t('ing.extra.tuorli_note', { pct: pctStr }) };
    case 'uova_intere':
      return { name: t('ing.extra.uova_intere'), notes: t('ing.extra.uova_intere_note', { pct: pctStr }) };
    case 'latte':
      return { name: t('ing.extra.latte'), notes: t('ing.extra.latte_note', { pct: pctStr }) };
    case 'zucchero':
      return { name: t('ing.extra.zucchero'), notes: t('ing.extra.zucchero_note', { pct: pctStr }) };
    case 'uvetta':
      return { name: t('ing.extra.uvetta'), notes: t('ing.extra.uvetta_note', { pct: pctStr }) };
    case 'canditi':
      return { name: t('ing.extra.canditi'), notes: t('ing.extra.canditi_note', { pct: pctStr }) };
    case 'miele':
      return { name: t('ing.extra.miele'), notes: t('ing.extra.miele_note', { pct: pctStr }) };
    case 'malto':
      return { name: t('ing.extra.malto'), notes: t('ing.extra.malto_note', { pct: pctStr }) };
    case 'mandorle':
      return { name: t('ing.extra.mandorle'), notes: t('ing.extra.mandorle_note', { pct: pctStr }) };
    case 'lievitanti':
      return { name: t('ing.extra.lievitanti'), notes: t('ing.extra.lievitanti_note', { pct: pctStr }) };
    case 'formaggio':
      return { name: t('ing.extra.formaggio'), notes: t('ing.extra.formaggio_note', { pct: pctStr }) };
    case 'patate':
      return { name: t('ing.extra.patate'), notes: t('ing.extra.patate_note', { pct: pctStr }) };
    default:
      return { name: id, notes: `${pctStr}%` };
  }
}

/**
 * Main calculation engine with precision to 0.1g
 */
export function calculateDough(input: CalculationInput): CalculationResult {
  const disciplinary = getLocalizedStyleById(input.styleId);

  // 1. Compute Yeast Percentage
  const isYeastFree = disciplinary?.limits.isYeastFree ?? false;
  const yeastPercent = calculateYeastPercentage(
    input.fermentationHours,
    input.fridgeHours,
    input.roomTempCelsius,
    input.yeastType,
    isYeastFree,
    input.styleId
  );

  // 2. Baker's Percentages
  const hydration = input.hydrationPercent;
  const salt = input.saltPercent;
  const fat = input.fatPercent;
  const extraSpecs = disciplinary?.limits.extraIngredients ?? [];
  const hasExtraPatate = extraSpecs.some((spec) => spec.id === 'patate');
  const potato = hasExtraPatate ? 0 : (input.potatoPercent || 0);
  const extraEntries = extraSpecs.map((spec) => ({
    spec,
    pct:
      input.extraIngredients?.[spec.id] ??
      (spec.id === 'patate' && input.potatoPercent ? input.potatoPercent : spec.defaultPct),
  }));
  const extraTotalPct = extraEntries.reduce((sum, entry) => sum + entry.pct, 0);

  // Total Percentage sum on flour = 100
  let bakerTotal = 100 + hydration + salt + fat + potato + extraTotalPct;
  if (input.yeastType !== 'sourdough' && !isYeastFree) {
    bakerTotal += yeastPercent;
  }

  // 3. Determine Total Target Dough Weight
  let totalDoughWeight = 0;
  let finalBallCount = input.ballCount;
  let finalBallWeight = input.ballWeight;

  if (input.calculationMode === 'flour' && input.targetFlourGrams && input.targetFlourGrams > 0) {
    totalDoughWeight = Math.round(input.targetFlourGrams * (bakerTotal / 100));
    finalBallCount = Math.max(1, Math.round(totalDoughWeight / input.ballWeight));
    finalBallWeight = Math.round(totalDoughWeight / finalBallCount);
  } else if (input.calculationMode === 'balls') {
    totalDoughWeight = input.ballCount * input.ballWeight;
  } else if (input.calculationMode === 'pan') {
    const factor = input.panThicknessFactor || (input.styleId === 'teglia-romana' ? 0.55 : 0.6);
    let areaCm2 = 0;
    if (input.panShape === 'round' && input.panDiameterCm) {
      const radius = input.panDiameterCm / 2;
      areaCm2 = Math.PI * radius * radius;
    } else if (input.panLengthCm && input.panWidthCm) {
      areaCm2 = input.panLengthCm * input.panWidthCm;
    } else {
      areaCm2 = 30 * 40; // fallback standard 30x40
    }
    totalDoughWeight = Math.round(areaCm2 * factor);
    finalBallCount = 1;
    finalBallWeight = totalDoughWeight;
  } else if (input.calculationMode === 'total_weight') {
    totalDoughWeight = input.customTotalWeight || 1000;
    finalBallCount = Math.max(1, Math.round(totalDoughWeight / input.ballWeight));
    finalBallWeight = Math.round(totalDoughWeight / finalBallCount);
  } else {
    totalDoughWeight = input.ballCount * input.ballWeight;
  }

  // 4. Calculate Master Ingredient Weights (precision to 0.1g)
  const totalFlour =
    input.calculationMode === 'flour' && input.targetFlourGrams && input.targetFlourGrams > 0
      ? input.targetFlourGrams
      : Math.round(((totalDoughWeight * 100) / bakerTotal) * 10) / 10;
  const totalWater = Math.round((totalFlour * (hydration / 100)) * 10) / 10;
  const totalSalt = Math.round((totalFlour * (salt / 100)) * 10) / 10;
  const totalFat = Math.round((totalFlour * (fat / 100)) * 10) / 10;
  const totalPotato = potato > 0 ? Math.round((totalFlour * (potato / 100)) * 10) / 10 : undefined;
  let extraIngredientsGrams: Record<string, number> | undefined;
  if (extraEntries.length > 0) {
    extraIngredientsGrams = {};
    for (const entry of extraEntries) {
      extraIngredientsGrams[entry.spec.id] =
        Math.round((totalFlour * (entry.pct / 100)) * 10) / 10;
    }
  }

  let totalYeast = 0;
  if (!isYeastFree) {
    if (input.yeastType === 'sourdough') {
      totalYeast = Math.round((totalFlour * (yeastPercent / 100)) * 10) / 10;
    } else {
      totalYeast = Math.max(0.1, Math.round((totalFlour * (yeastPercent / 100)) * 10) / 10);
    }
  }

  // 5. Water Temperature Calculation (Regola del Calore)
  const friction = MIXER_FRICTION_MAP[input.mixerType] ?? 1.0;
  const calculatedWaterTemp = Math.round(((input.targetDoughTempCelsius * 3) - (input.roomTempCelsius + input.flourTempCelsius + friction)) * 10) / 10;
  const requiresIce = totalWater > 0 && calculatedWaterTemp < 3.0;

  let iceGramsNeeded: number | undefined;
  let coldWaterGramsNeeded: number | undefined;

  if (requiresIce && totalWater > 0) {
    // Standard ice calculation:
    // Ice Grams = Total Water * (Tap Water Temp - Desired Water Temp) / (Tap Water Temp + 80)
    // Assuming tap water is at ~18°C
    const tapTemp = Math.max(16, input.roomTempCelsius - 4);
    const ice = (totalWater * (tapTemp - Math.max(0, calculatedWaterTemp))) / (tapTemp + 80);
    iceGramsNeeded = Math.round(ice * 10) / 10;
    coldWaterGramsNeeded = Math.round((totalWater - iceGramsNeeded) * 10) / 10;
  }

  // 6. Pre-ferment Breakdown
  let prefermentBreakdown: PrefermentBreakdown | undefined;

  if (input.prefermentType === 'biga') {
    const prefRatio = Math.max(10, Math.min(100, input.prefermentPercent)) / 100;
    const prefFlour = Math.round((totalFlour * prefRatio) * 10) / 10;
    const bigaHydration = input.bigaHydrationPercent || 45.0; // standard 44-48%
    const prefWater = Math.round((prefFlour * (bigaHydration / 100)) * 10) / 10;
    const prefYeast = Math.max(0.1, Math.round((prefFlour * 0.01) * 10) / 10); // standard 1% fresh yeast on biga flour

    const closingFlour = Math.round((totalFlour - prefFlour) * 10) / 10;
    const closingWater = Math.round((totalWater - prefWater) * 10) / 10;
    const closingSalt = totalSalt;
    const closingFat = totalFat;
    const closingYeast = prefRatio >= 0.95 ? 0 : Math.max(0, Math.round((totalYeast * (1 - prefRatio)) * 10) / 10);

    prefermentBreakdown = {
      type: 'biga',
      totalPrefermentGrams: Math.round((prefFlour + prefWater + prefYeast) * 10) / 10,
      prefermentFlourGrams: prefFlour,
      prefermentWaterGrams: prefWater,
      prefermentYeastGrams: prefYeast,
      fermentationTimeHours: 16, // classic 16-24h
      fermentationTempCelsius: 18, // 16-18°C
      closingFlourGrams: closingFlour,
      closingWaterGrams: closingWater,
      closingSaltGrams: closingSalt,
      closingFatGrams: closingFat,
      closingYeastGrams: closingYeast,
    };
  } else if (input.prefermentType === 'poolish') {
    const prefRatio = Math.max(10, Math.min(60, input.prefermentPercent)) / 100;
    const prefFlour = Math.round((totalFlour * prefRatio) * 10) / 10;
    const prefWater = prefFlour; // 100% hydration
    // Yeast for poolish: ~0.1% to 0.3% depending on time (8-16h)
    const poolishYeastRate = input.fermentationHours > 12 ? 0.001 : 0.003;
    const prefYeast = Math.max(0.1, Math.round((prefFlour * poolishYeastRate) * 10) / 10);

    const closingFlour = Math.round((totalFlour - prefFlour) * 10) / 10;
    const closingWater = Math.round((totalWater - prefWater) * 10) / 10;
    const closingSalt = totalSalt;
    const closingFat = totalFat;
    const closingYeast = Math.max(0, Math.round((totalYeast - prefYeast) * 10) / 10);

    prefermentBreakdown = {
      type: 'poolish',
      totalPrefermentGrams: Math.round((prefFlour + prefWater + prefYeast) * 10) / 10,
      prefermentFlourGrams: prefFlour,
      prefermentWaterGrams: prefWater,
      prefermentYeastGrams: prefYeast,
      fermentationTimeHours: 12,
      fermentationTempCelsius: 20,
      closingFlourGrams: closingFlour,
      closingWaterGrams: closingWater,
      closingSaltGrams: closingSalt,
      closingFatGrams: closingFat,
      closingYeastGrams: closingYeast,
    };
  } else if (input.prefermentType === 'licoli') {
    // Licoli (liquid sourdough at 100% hydration): 50% flour, 50% water
    const licoliTotal = totalYeast;
    const licoliFlour = Math.round((licoliTotal / 2) * 10) / 10;
    const licoliWater = Math.round((licoliTotal / 2) * 10) / 10;

    prefermentBreakdown = {
      type: 'licoli',
      totalPrefermentGrams: licoliTotal,
      prefermentFlourGrams: licoliFlour,
      prefermentWaterGrams: licoliWater,
      prefermentYeastGrams: 0,
      fermentationTimeHours: 4, // refresh peak time
      fermentationTempCelsius: 26,
      closingFlourGrams: Math.round((totalFlour - licoliFlour) * 10) / 10,
      closingWaterGrams: Math.round((totalWater - licoliWater) * 10) / 10,
      closingSaltGrams: totalSalt,
      closingFatGrams: totalFat,
      closingYeastGrams: 0,
    };
  }

  // 7. Format Clean Ingredients List
  const mixerLabels = getLocalizedMixerLabels();
  const mixerName = mixerLabels[input.mixerType] || mixerLabels.hand;
  const flourName = disciplinary?.flourRecommendations.flourTypes[0];
  const ingredients: IngredientBreakdown[] = [
    {
      id: 'flour',
      name: flourName ? t('ing.flour_base', { name: flourName }) : t('ing.flour_generic'),
      grams: totalFlour,
      percentageOnFlour: 100.0,
      category: 'flour',
      notes: disciplinary?.flourRecommendations.wStrength
        ? t('ing.flour_strength', { w: disciplinary.flourRecommendations.wStrength })
        : undefined,
    },
  ];

  if (totalWater > 0) {
    ingredients.push({
      id: 'water',
      name: requiresIce
        ? t('ing.water_iced', { g: nf(iceGramsNeeded || 0) })
        : t('ing.water_plain'),
      grams: totalWater,
      percentageOnFlour: hydration,
      category: 'water',
      notes:
        t('ing.water_temp_note', {
          temp: nf(calculatedWaterTemp),
          target: nf(input.targetDoughTempCelsius),
          mixer: mixerName,
        }) +
        (calculatedWaterTemp < 10
          ? t('ing.water_cold_note')
          : calculatedWaterTemp > 28
            ? t('ing.water_warm_note')
            : ''),
    });
  }

  ingredients.push({
    id: 'salt',
    name: t('ing.salt'),
    grams: totalSalt,
    percentageOnFlour: salt,
    category: 'salt',
    notes: t('ing.salt_note', { pct: nf(salt) }),
  });

  if (!isYeastFree && totalYeast > 0) {
    let yeastLabel = t('ing.yeast_fresh');
    let yeastNotes = t('ing.yeast_fresh_note', {
      hours: nf(input.fermentationHours),
      temp: nf(input.roomTempCelsius),
    });
    if (input.yeastType === 'dry') {
      yeastLabel = t('ing.yeast_dry');
      yeastNotes = t('ing.yeast_dry_note');
    } else if (input.yeastType === 'sourdough') {
      yeastLabel = t('ing.yeast_sourdough');
      yeastNotes = t('ing.yeast_sourdough_note', {
        hours: nf(input.fermentationHours),
        temp: nf(input.roomTempCelsius),
        fridge: input.fridgeHours > 0 ? t('ing.fridge_suffix', { h: nf(input.fridgeHours) }) : '',
      });
    }

    ingredients.push({
      id: 'yeast',
      name: yeastLabel,
      grams: totalYeast,
      percentageOnFlour: Math.round((totalYeast / totalFlour) * 1000) / 10,
      category: 'yeast',
      notes: yeastNotes,
    });
  }

  if (totalFat > 0) {
    const isButter =
      input.fatType === 'burro' ||
      (input.fatType !== 'evo' && input.fatType !== 'strutto' && disciplinary?.limits.fatType === 'burro');
    const isLard = !isButter && input.fatType === 'strutto';
    ingredients.push({
      id: 'fat',
      name: isButter ? t('ing.butter') : isLard ? t('ing.lard') : t('ing.evoo'),
      grams: totalFat,
      percentageOnFlour: fat,
      category: 'fat',
      notes: isButter
        ? t('ing.butter_note', { pct: nf(fat) })
        : isLard
          ? t('ing.lard_note', { pct: nf(fat) })
          : t('ing.evoo_note', { pct: nf(fat) }),
    });
  }

  if (totalPotato && totalPotato > 0) {
    ingredients.push({
      id: 'potato',
      name: t('ing.potato'),
      grams: totalPotato,
      percentageOnFlour: potato,
      category: 'other',
      notes: t('ing.potato_note', { pct: nf(potato) }),
    });
  }

  if (extraIngredientsGrams) {
    for (const entry of extraEntries) {
      const grams = extraIngredientsGrams[entry.spec.id] ?? 0;
      if (grams > 0) {
        const display = getExtraIngredientDisplay(entry.spec.id, entry.pct);
        ingredients.push({
          id: entry.spec.id,
          name: display.name,
          grams,
          percentageOnFlour: entry.pct,
          category: 'other',
          notes: display.notes,
        });
      }
    }
  }

  return {
    totalDoughWeightGrams: totalDoughWeight,
    ballCount: finalBallCount,
    ballWeightGrams: finalBallWeight,
    totalFlourGrams: totalFlour,
    totalWaterGrams: totalWater,
    totalSaltGrams: totalSalt,
    totalYeastGrams: totalYeast,
    totalFatGrams: totalFat,
    totalPotatoGrams: totalPotato,
    ...(extraIngredientsGrams ? { extraIngredientsGrams } : {}),
    ingredients,
    prefermentBreakdown,
    waterTemperatureCalculation: {
      targetDoughTemp: input.targetDoughTempCelsius,
      roomTemp: input.roomTempCelsius,
      flourTemp: input.flourTempCelsius,
      mixerFrictionTemp: friction,
      calculatedWaterTemp,
      requiresIce,
      iceGramsNeeded,
      coldWaterGramsNeeded,
    },
  };
}

/**
 * Pantry Mode (Dalla dispensa al risultato)
 * Determines matching Italian styles, panetti counts, and fermentation advice
 * based on ingredients the user has on hand.
 */
export interface PantryInput {
  flourGrams: number;
  waterGrams: number;
  yeastGrams: number;
  yeastType: YeastType;
  saltGrams?: number;
  oilGrams?: number;
  hasPotatoes?: boolean;
}

export interface PantryMatchResult {
  disciplinary: DoughDisciplinary;
  compatibilityScore: number; // 0 to 100%
  hydrationResult: number;
  possibleBallsCount: number;
  ballWeightGrams: number;
  notes: string;
  recommendedFermentationHours: number;
}

export function evaluatePantryInventory(pantry: PantryInput): PantryMatchResult[] {
  if (pantry.flourGrams <= 0 || pantry.waterGrams <= 0) return [];

  const actualHydration = Math.round((pantry.waterGrams / pantry.flourGrams) * 1000) / 10;
  const totalDough = pantry.flourGrams + pantry.waterGrams + (pantry.saltGrams || 0) + (pantry.oilGrams || 0);

  const results: PantryMatchResult[] = [];

  for (const baseDisc of Object.values(DISCIPLINARY_DATABASE)) {
    const disc = getLocalizedStyleById(baseDisc.id);
    let score = 100;
    const hydMin = disc.limits.hydrationMin;
    const hydMax = disc.limits.hydrationMax;

    // Check Hydration compatibility
    if (actualHydration < hydMin) {
      const diff = hydMin - actualHydration;
      score -= Math.min(60, diff * 6);
    } else if (actualHydration > hydMax) {
      const diff = actualHydration - hydMax;
      score -= Math.min(60, diff * 6);
    }

    // Check Yeast compatibility
    if (disc.limits.isYeastFree && pantry.yeastGrams > 0.5) {
      score -= 50; // Recco is yeast-free!
    } else if (!disc.limits.isYeastFree && pantry.yeastGrams <= 0.05) {
      score -= 60; // Needs yeast
    }

    // Check Fat compatibility
    if (disc.limits.fatType === 'none' && (pantry.oilGrams || 0) > 0) {
      score -= 20; // AVPN forbids oil
    }

    if (score < 30) continue; // Skip incompatible styles

    // Calculate possible dough balls
    const ballWeight = disc.limits.typicalBallWeightDefault;
    const possibleBalls = Math.max(1, Math.round(totalDough / ballWeight));
    const exactBallWeight = Math.round(totalDough / possibleBalls);

    // Fermentation recommendation based on yeast ratio
    const yeastRatio = pantry.yeastGrams / pantry.flourGrams;
    let recHours = 12;
    if (yeastRatio > 0.01) recHours = 4;
    else if (yeastRatio > 0.003) recHours = 8;
    else if (yeastRatio > 0.001) recHours = 18;
    else recHours = 24;

    let notes = t('pantry.hydro_obtained', { pct: nf(actualHydration) });
    if (Math.abs(actualHydration - disc.limits.hydrationDefault) <= 2) {
      notes += t('pantry.hydro_exact');
    } else if (actualHydration < hydMin) {
      notes += t('pantry.hydro_low', { min: nf(hydMin) });
    } else if (actualHydration > hydMax) {
      notes += t('pantry.hydro_high', { max: nf(hydMax) });
    }

    results.push({
      disciplinary: disc,
      compatibilityScore: Math.max(30, Math.min(100, Math.round(score))),
      hydrationResult: actualHydration,
      possibleBallsCount: possibleBalls,
      ballWeightGrams: exactBallWeight,
      notes,
      recommendedFermentationHours: recHours,
    });
  }

  return results.sort((a, b) => b.compatibilityScore - a.compatibilityScore);
}
