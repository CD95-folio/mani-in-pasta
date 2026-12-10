/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DISCIPLINARY_DATABASE } from '../data/disciplinaryDatabase';
import { CalculationInput, DoughStyleId } from '../types/dough';

/**
 * Applica i valori canonici del disciplinare scelto mantenendo l'impostazione
 * ambientale dell'utente (temperatura stanza/farina, impastatrice, modalità calcolo).
 */
export function applyStyleToInput(prev: CalculationInput, styleId: DoughStyleId): CalculationInput {
  const style = DISCIPLINARY_DATABASE[styleId];
  const recommendedSlot =
    style.timeSlots.find((s) => s.isOfficialRecommended) ?? style.timeSlots[0];

  const defaultPrefermentType =
    styleId === 'pizza-contemporanea' || styleId === 'ciabatta-italiana'
      ? 'biga'
      : 'direct';

  const defaultPrefermentPercent =
    styleId === 'pizza-contemporanea' || styleId === 'ciabatta-italiana'
      ? 100
      : 0;

  const isSourdoughDefault =
    styleId === 'pane-altamura-dop' ||
    styleId === 'pane-matera-igp' ||
    styleId === 'panettone-milanese';

  const isUnleavened =
    styleId === 'focaccia-recco' ||
    styleId === 'pasta-sfoglia' ||
    styleId === 'pasta-frolla-milano' ||
    styleId === 'cantucci-toscani';

  const extraIngredients = style.limits.extraIngredients?.length
    ? Object.fromEntries(style.limits.extraIngredients.map((item) => [item.id, item.defaultPct]))
    : undefined;

  return {
    ...prev,
    styleId,
    hydrationPercent: styleId === 'cornetto-italiano' ? 0 : style.limits.hydrationDefault,
    saltPercent: style.limits.saltDefault,
    fatPercent: style.limits.fatDefault,
    fatType: style.limits.fatType === 'both' ? 'evo' : style.limits.fatType,
    ballWeight: style.limits.typicalBallWeightDefault,
    // Patate della ricetta certificata (es. Focaccia Barese 18%): vanno sempre riapplicate alla scelta dell'impasto.
    potatoPercent: style.limits.potatoPercentDefault ?? 0,
    extraIngredients,
    prefermentType: defaultPrefermentType,
    prefermentPercent: defaultPrefermentPercent,
    bigaHydrationPercent:
      styleId === 'pizza-contemporanea'
        ? 45
        : styleId === 'ciabatta-italiana'
        ? 50
        : prev.bigaHydrationPercent,
    yeastType: isSourdoughDefault
      ? 'sourdough'
      : isUnleavened
      ? 'fresh'
      : prev.yeastType === 'sourdough' && style.category === 'Grandi Lievitati'
      ? 'sourdough'
      : 'fresh',
    fermentationHours: recommendedSlot ? recommendedSlot.hours : prev.fermentationHours,
    fridgeHours: recommendedSlot ? recommendedSlot.fridgeHours : 0,
    isWholeWheat: false,
  };
}
