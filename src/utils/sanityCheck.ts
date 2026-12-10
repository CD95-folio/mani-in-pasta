/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DISCIPLINARY_DATABASE } from '../data/disciplinaryDatabase';
import { getLocalizedStyleById } from '../i18n/domainData';
import { nf } from '../i18n/format';
import { t } from '../i18n/messages';
import {
  CalculationInput,
  CalculationResult,
  DoughStyleId,
  SanityCheckWarning,
} from '../types/dough';
import { getEffectiveHydration } from './calculatorEngine';

const SALT_MANDATORY_AT_ZERO_STYLES = new Set<DoughStyleId>([
  'napoletana-avpn',
  'focaccia-recco',
  'pane-altamura-dop',
  'pane-matera-igp',
  'panettone-milanese',
]);

/**
 * Controlli tecnici in tempo reale rispetto ai limiti del disciplinare scelto
 * e alle soglie fisico-chimiche di panificazione.
 */
export function runSanityChecks(
  input: CalculationInput,
  result: CalculationResult
): SanityCheckWarning[] {
  const warnings: SanityCheckWarning[] = [];
  const style = getLocalizedStyleById(input.styleId) ?? DISCIPLINARY_DATABASE[input.styleId];
  const { limits } = style;
  const isUnleavened = Boolean(limits.isYeastFree);
  const effectiveHydration = getEffectiveHydration(input);

  // 1. Divieto assoluto grassi nella Pizza Napoletana AVPN
  if (input.styleId === 'napoletana-avpn' && input.fatPercent > 0) {
    warnings.push({
      id: 'avpn_fat_forbidden',
      severity: 'error',
      title: t('sanity.fat_forbidden.title'),
      message: t('sanity.fat_forbidden.msg'),
      suggestedAction: t('sanity.fat_forbidden.act'),
    });
  }

  // 1b. Divieto lievito nella Focaccia di Recco IGP (regola ripristinata da A)
  if (input.styleId === 'focaccia-recco' && result.totalYeastGrams > 0) {
    warnings.push({
      id: 'recco_yeast_forbidden',
      severity: 'error',
      title: t('sanity.recco_yeast.title'),
      message: t('sanity.recco_yeast.msg'),
      suggestedAction: t('sanity.recco_yeast.act'),
    });
  }

  // 1c. Lievito naturale da pasta madre previsto per Panettone Tradizionale Milanese (D.M. 2005/2017)
  if (input.styleId === 'panettone-milanese' && input.yeastType !== 'sourdough') {
    warnings.push({
      id: 'panettone_yeast_not_sourdough',
      severity: 'warning',
      title: t('sanity.panettone_yeast.title'),
      message: t('sanity.panettone_yeast.msg'),
      suggestedAction: t('sanity.panettone_yeast.act'),
    });
  }

  // 2. Idratazione fuori scala rispetto ai limiti esatti del disciplinare
  if (effectiveHydration < limits.hydrationMin) {
    warnings.push({
      id: 'hydration_too_low',
      severity: 'warning',
      title: t('sanity.hydro_low.title', { h: nf(effectiveHydration) }),
      message: t('sanity.hydro_low.msg', {
        name: style.name,
        min: nf(limits.hydrationMin),
        max: nf(limits.hydrationMax),
      }),
      suggestedAction: t('sanity.hydro_low.act', { def: nf(limits.hydrationDefault) }),
    });
  } else if (effectiveHydration > limits.hydrationMax) {
    warnings.push({
      id: 'hydration_too_high',
      severity: 'warning',
      title: t('sanity.hydro_high.title', { h: nf(effectiveHydration) }),
      message: t('sanity.hydro_high.msg', {
        name: style.name,
        max: nf(limits.hydrationMax),
        w: style.flourRecommendations.wStrength,
      }),
      suggestedAction: t('sanity.hydro_high.act'),
    });
  }

  // 3. Controllo Sale (confronto con limits.saltMin / limits.saltMax esatti; Cantucci IGP sale facoltativo)
  const isSaltOptional = input.styleId === 'cantucci-toscani';
  if (
    !isSaltOptional &&
    ((input.saltPercent > 0 && input.saltPercent < limits.saltMin) ||
      (input.saltPercent === 0 && SALT_MANDATORY_AT_ZERO_STYLES.has(input.styleId)))
  ) {
    warnings.push({
      id: 'salt_too_low',
      severity: 'warning',
      title: t('sanity.salt_low.title', { s: nf(input.saltPercent) }),
      message: t('sanity.salt_low.msg'),
      suggestedAction: t('sanity.salt_low.act', { def: nf(limits.saltDefault) }),
    });
  } else if (input.saltPercent > limits.saltMax) {
    warnings.push({
      id: 'salt_too_high',
      severity: 'warning',
      title: t('sanity.salt_high.title', { s: nf(input.saltPercent) }),
      message: isUnleavened
        ? t('sanity.salt_high_unleavened.msg')
        : t('sanity.salt_high.msg', { max: nf(limits.saltMax) }),
      suggestedAction: t('sanity.salt_high.act', { def: nf(limits.saltDefault) }),
    });
  }

  // 4. Maturazione troppo rapida rispetto al minimo tra gli slot ufficiali dello stile (esclusi slot express)
  const canonicalSlots = style.timeSlots.filter((slot) => slot.type !== 'express');
  const minReferenceSlots = canonicalSlots.length > 0 ? canonicalSlots : style.timeSlots;
  const minOfficialHours =
    minReferenceSlots.length > 0 ? Math.min(...minReferenceSlots.map((slot) => slot.hours)) : 0;
  if (!isUnleavened && minOfficialHours > 0 && input.fermentationHours < minOfficialHours) {
    warnings.push({
      id: 'ferment_too_short',
      severity: 'warning',
      title: t('sanity.ferment_short.title'),
      message: t('sanity.ferment_short.msg'),
      suggestedAction: t('sanity.ferment_short.act'),
    });
  }

  // 5. Ghiaccio necessario per attrito impastatrice o acqua troppo calda (> 38°C su impasti lievitati)
  if (result.totalWaterGrams > 0) {
    if (result.waterTemperatureCalculation.requiresIce) {
      warnings.push({
        id: 'requires_ice_water',
        severity: 'warning',
        title: t('sanity.ice.title', {
          t: nf(result.waterTemperatureCalculation.calculatedWaterTemp),
        }),
        message: t('sanity.ice.msg', { g: nf(result.waterTemperatureCalculation.iceGramsNeeded ?? 0) }),
        suggestedAction: t('sanity.ice.act'),
      });
    } else if (!isUnleavened && result.waterTemperatureCalculation.calculatedWaterTemp > 38.0) {
      warnings.push({
        id: 'water_temp_too_hot',
        severity: 'error',
        title: t('sanity.water_hot.title'),
        message: t('sanity.water_hot.msg', {
          t: nf(result.waterTemperatureCalculation.calculatedWaterTemp),
        }),
        suggestedAction: t('sanity.water_hot.act'),
      });
    }
  }

  // 6. Temperatura ambiente estiva critica in fermentazione mista/lunga senza frigo (>= 28°C)
  const warmAmbientTriggered =
    !isUnleavened && input.roomTempCelsius >= 28 && input.fridgeHours === 0 && input.fermentationHours >= 8;
  if (warmAmbientTriggered) {
    warnings.push({
      id: 'warm_ambient_risk',
      severity: 'warning',
      title: t('sanity.warm.title', { t: nf(input.roomTempCelsius) }),
      message: t('sanity.warm.msg'),
      suggestedAction: t('sanity.warm.act'),
    });
  }

  // 7. Rischio sovralievitazione oltre 24h con poco frigo a temperatura ambiente calda (ripristinata da A; escluso panettone)
  if (
    !warmAmbientTriggered &&
    !isUnleavened &&
    input.styleId !== 'panettone-milanese' &&
    input.fermentationHours > 24 &&
    input.fridgeHours < 12 &&
    input.roomTempCelsius > 22
  ) {
    warnings.push({
      id: 'overfermentation_risk',
      severity: 'warning',
      title: t('sanity.overferment.title'),
      message: t('sanity.overferment.msg', {
        h: nf(input.fermentationHours),
        f: nf(input.fridgeHours),
        t: nf(input.roomTempCelsius),
      }),
      suggestedAction: t('sanity.overferment.act'),
    });
  }

  // 8. Consiglio tecnico per impasto a mano oltre il 74% di idratazione (ripristinata da A)
  if (input.mixerType === 'hand' && effectiveHydration > 74) {
    warnings.push({
      id: 'hand_high_hydration_advice',
      severity: 'info',
      title: t('sanity.hand_hydration.title'),
      message: t('sanity.hand_hydration.msg'),
      suggestedAction: t('sanity.hand_hydration.act'),
    });
  }

  // 9. Peso singolo cantuccio fuori dal limite del disciplinare (8-15 g)
  if (
    input.styleId === 'cantucci-toscani' &&
    (result.ballWeightGrams < limits.typicalBallWeightMin ||
      result.ballWeightGrams > limits.typicalBallWeightMax)
  ) {
    warnings.push({
      id: 'cantucci_weight_out_of_range',
      severity: 'warning',
      title: t('sanity.cantucci_weight.title', { g: nf(result.ballWeightGrams) }),
      message: t('sanity.cantucci_weight.msg', {
        min: nf(limits.typicalBallWeightMin),
        max: nf(limits.typicalBallWeightMax),
      }),
      suggestedAction: t('sanity.cantucci_weight.act', {
        def: nf(limits.typicalBallWeightDefault),
      }),
    });
  }

  return warnings;
}
