/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DISCIPLINARY_DATABASE } from '../data/disciplinaryDatabase';
import { getLocalizedStyleById } from '../i18n/domainData';
import { dateLocale, nf } from '../i18n/format';
import { t } from '../i18n/messages';
import { CalculationInput, ScheduleMilestone } from '../types/dough';

/**
 * Converte in modo difensivo una data potenzialmente stringa/null/malformata
 * in un oggetto Date valido.
 */
function ensureValidDate(input: Date | string | number | null | undefined): Date {
  if (input instanceof Date && !Number.isNaN(input.getTime())) {
    return new Date(input.getTime());
  }
  if (typeof input === 'string' || typeof input === 'number') {
    const parsed = new Date(input);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  const fallback = new Date();
  fallback.setHours(20, 0, 0, 0);
  return fallback;
}

function addHours(base: Date, deltaHours: number): Date {
  return new Date(base.getTime() + deltaHours * 3600 * 1000);
}

function formatBakeBound(seconds: number): string {
  return seconds < 120
    ? `${nf(seconds)} ${t('disc.sec')}`
    : `${nf(Math.round(seconds / 60))} ${t('disc.min')}`;
}

function relHours(ts: Date, bakeDate: Date): number {
  return Math.round(((ts.getTime() - bakeDate.getTime()) / 3600000) * 10) / 10;
}

/**
 * Genera la tabella di marcia a ritroso partendo dall'ora di infornata target.
 */
export function generateReverseSchedule(
  targetBakeDate: Date | string,
  input: CalculationInput
): ScheduleMilestone[] {
  const bakeDate = ensureValidDate(targetBakeDate);
  const style = getLocalizedStyleById(input.styleId) ?? DISCIPLINARY_DATABASE[input.styleId];
  const milestones: ScheduleMilestone[] = [];

  const isUnleavened =
    input.styleId === 'focaccia-recco' ||
    input.styleId === 'pasta-sfoglia' ||
    input.styleId === 'pasta-frolla-milano' ||
    input.styleId === 'cantucci-toscani';

  const totalFermentHours =
    input.styleId === 'focaccia-recco'
      ? Math.max(0.25, input.fermentationHours || 0.5)
      : Math.max(0.5, input.fermentationHours || 4);
  const fridgeHours = Math.max(0, Math.min(totalFermentHours, input.fridgeHours || 0));
  const useFridge = fridgeHours > 0;
  const hasPreferment = input.prefermentType === 'biga' || input.prefermentType === 'poolish';
  const preheatLeadHours = 0.75; // 45 minuti prima della cottura
  const bakeMinStr = formatBakeBound(style.baking.timeSecondsMin);
  const bakeMaxStr = formatBakeBound(style.baking.timeSecondsMax);

  const fmtMin = (m: number) => `${nf(m)} ${t('disc.min')}`;
  const fmtDuration = (m: number) => {
    if (m >= 120) {
      const h = Math.floor(m / 60);
      const rem = m % 60;
      return rem === 0 ? `${nf(h)} ${t('sched.time.hours_unit')}` : `${nf(h)}h ${nf(rem)} ${t('disc.min')}`;
    }
    return `${nf(m)} ${t('disc.min')}`;
  };

  if (input.styleId === 'pasta-frolla-milano') {
    const totalMinutes = Math.max(25, Math.round(totalFermentHours * 60));
    const mixDate = addHours(bakeDate, -totalFermentHours);
    const activeMixMin = totalMinutes >= 40 ? 10 : Math.max(5, Math.round(totalMinutes * 0.25));
    const activeRollMin = totalMinutes >= 40 ? 10 : Math.max(5, Math.round(totalMinutes * 0.25));
    const restMin = Math.max(5, totalMinutes - activeMixMin - activeRollMin);

    const rollingTime = new Date(bakeDate.getTime() - activeRollMin * 60_000);
    const preheatTime = addHours(bakeDate, -preheatLeadHours);

    milestones.push({
      id: 'dough_close',
      phase: 'knead',
      title: t('schedcal.frolla.mix_title'),
      description: t('schedcal.frolla.mix_desc', { active: fmtMin(activeMixMin), rest: fmtDuration(restMin) }),
      timestamp: mixDate,
      relativeHoursFromBake: relHours(mixDate, bakeDate),
      temperatureTarget: '4°C',
      isActionRequired: true,
    });
    if (preheatTime.getTime() > mixDate.getTime()) {
      milestones.push({
        id: 'preheat',
        phase: 'bake',
        title: t('schedcal.preheat_title', { t: nf(style.baking.targetTempCelsius) }),
        description: t('schedcal.preheat_desc', { oven: style.baking.ovenType }),
        timestamp: preheatTime,
        relativeHoursFromBake: relHours(preheatTime, bakeDate),
        temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
        isActionRequired: true,
      });
    }
    milestones.push({
      id: 'staglio',
      phase: 'shaping',
      title: t('schedcal.frolla.rolling_title'),
      description: t('schedcal.frolla.rolling_desc', { active: fmtMin(activeRollMin) }),
      timestamp: rollingTime,
      relativeHoursFromBake: relHours(rollingTime, bakeDate),
      temperatureTarget: '14–16°C',
      isActionRequired: true,
    });
    milestones.push({
      id: 'bake',
      phase: 'bake',
      title: t('schedcal.bake_title', { name: style.name }),
      description: t('schedcal.frolla.bake_desc', {
        min: bakeMinStr,
        max: bakeMaxStr,
      }),
      timestamp: bakeDate,
      relativeHoursFromBake: 0,
      temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    return milestones;
  }

  if (input.styleId === 'cornetto-italiano') {
    const totalMinutes = Math.max(90, Math.round(totalFermentHours * 60));
    const mixDate = addHours(bakeDate, -totalFermentHours);

    let activeMixMin = 15;
    let laminationMin = 60;
    let shapingMin = 20;
    if (totalMinutes < 180) {
      const activeBudget = Math.max(36, Math.round(totalMinutes * 0.4));
      activeMixMin = Math.max(8, Math.round(activeBudget * 0.16));
      laminationMin = Math.max(18, Math.round(activeBudget * 0.63));
      shapingMin = Math.max(10, activeBudget - activeMixMin - laminationMin);
    }
    const restBudget = Math.max(15, totalMinutes - activeMixMin - laminationMin - shapingMin);
    const fridgeRestMin =
      fridgeHours > 0
        ? Math.min(restBudget - 10, Math.max(10, Math.round(fridgeHours * 60)))
        : Math.max(10, Math.round(restBudget * 0.45));
    const apprettoMin = Math.max(5, restBudget - fridgeRestMin);

    const laminationTime = new Date(mixDate.getTime() + (activeMixMin + fridgeRestMin) * 60_000);
    const shapingTime = new Date(laminationTime.getTime() + laminationMin * 60_000);
    const preheatTime = new Date(
      Math.max(mixDate.getTime() + 60_000, addHours(bakeDate, -preheatLeadHours).getTime())
    );

    milestones.push({
      id: 'dough_close',
      phase: 'knead',
      title: t('schedcal.cornetto.mix_title'),
      description: t('schedcal.cornetto.mix_desc', {
        active: fmtMin(activeMixMin),
        rest: fmtDuration(fridgeRestMin),
      }),
      timestamp: mixDate,
      relativeHoursFromBake: relHours(mixDate, bakeDate),
      temperatureTarget: '4°C',
      isActionRequired: true,
    });
    milestones.push({
      id: 'lamination',
      phase: 'bulk_fridge',
      title: t('schedcal.cornetto.lam_title'),
      description: t('schedcal.cornetto.lam_desc', { active: fmtMin(laminationMin) }),
      timestamp: laminationTime,
      relativeHoursFromBake: relHours(laminationTime, bakeDate),
      temperatureTarget: '14–16°C',
      isActionRequired: true,
    });
    milestones.push({
      id: 'staglio',
      phase: 'shaping',
      title: t('schedcal.cornetto.shape_title'),
      description: t('schedcal.cornetto.shape_desc', {
        weight: nf(input.ballWeight),
        active: fmtMin(shapingMin),
        rest: fmtDuration(apprettoMin),
      }),
      timestamp: shapingTime,
      relativeHoursFromBake: relHours(shapingTime, bakeDate),
      temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
      isActionRequired: true,
    });
    if (preheatTime.getTime() > mixDate.getTime()) {
      milestones.push({
        id: 'preheat',
        phase: 'bake',
        title: t('schedcal.preheat_title', { t: nf(style.baking.targetTempCelsius) }),
        description: t('schedcal.preheat_desc', { oven: style.baking.ovenType }),
        timestamp: preheatTime,
        relativeHoursFromBake: relHours(preheatTime, bakeDate),
        temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
        isActionRequired: true,
      });
    }
    milestones.push({
      id: 'bake',
      phase: 'bake',
      title: t('schedcal.bake_title', { name: style.name }),
      description: t('schedcal.cornetto.bake_desc', {
        min: bakeMinStr,
        max: bakeMaxStr,
      }),
      timestamp: bakeDate,
      relativeHoursFromBake: 0,
      temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    return milestones;
  }

  if (input.styleId === 'cantucci-toscani') {
    const totalMinutes = Math.max(30, Math.round(totalFermentHours * 60));
    const mixDate = addHours(bakeDate, -totalFermentHours);
    const mixActive = totalMinutes >= 55 ? 10 : Math.max(5, Math.round(totalMinutes * 0.25));
    const shapeActive = totalMinutes >= 55 ? 10 : Math.max(5, Math.round(totalMinutes * 0.25));
    const restMin = Math.max(0, totalMinutes - mixActive - shapeActive);

    const shapeTime = new Date(bakeDate.getTime() - shapeActive * 60_000);
    const preheatTime = new Date(
      Math.max(mixDate.getTime() + 60_000, addHours(bakeDate, -preheatLeadHours).getTime())
    );
    const hotCutTime = new Date(bakeDate.getTime() + 22 * 60_000);
    const secondBakeTime = new Date(bakeDate.getTime() + 27 * 60_000);

    milestones.push({
      id: 'dough_close',
      phase: 'knead',
      title: t('schedcal.cantucci.mix_title'),
      description:
        restMin > 0
          ? t('schedcal.cantucci.mix_desc_rest', {
              active: fmtMin(mixActive),
              rest: fmtDuration(restMin),
            })
          : t('schedcal.cantucci.mix_desc', { active: fmtMin(mixActive) }),
      timestamp: mixDate,
      relativeHoursFromBake: relHours(mixDate, bakeDate),
      temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
      isActionRequired: true,
    });
    if (preheatTime.getTime() > mixDate.getTime()) {
      milestones.push({
        id: 'preheat',
        phase: 'bake',
        title: t('schedcal.preheat_title', { t: nf(style.baking.targetTempCelsius) }),
        description: t('schedcal.preheat_desc', { oven: style.baking.ovenType }),
        timestamp: preheatTime,
        relativeHoursFromBake: relHours(preheatTime, bakeDate),
        temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
        isActionRequired: true,
      });
    }
    milestones.push({
      id: 'staglio',
      phase: 'shaping',
      title: t('schedcal.cantucci.shape_title'),
      description: t('schedcal.cantucci.shape_desc', {
        active: fmtMin(shapeActive),
        weight: nf(input.ballWeight),
      }),
      timestamp: shapeTime,
      relativeHoursFromBake: relHours(shapeTime, bakeDate),
      temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.push({
      id: 'bake',
      phase: 'bake',
      title: t('schedcal.cantucci.bake1_title'),
      description: t('schedcal.cantucci.bake1_desc', {
        min: bakeMinStr,
        max: bakeMaxStr,
      }),
      timestamp: bakeDate,
      relativeHoursFromBake: 0,
      temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.push({
      id: 'hot_cut',
      phase: 'shaping',
      title: t('schedcal.cantucci.cut_title'),
      description: t('schedcal.cantucci.cut_desc', { weight: nf(input.ballWeight) }),
      timestamp: hotCutTime,
      relativeHoursFromBake: relHours(hotCutTime, bakeDate),
      temperatureTarget: '70–80°C',
      isActionRequired: true,
    });
    milestones.push({
      id: 'second_bake',
      phase: 'bake',
      title: t('schedcal.cantucci.bake2_title'),
      description: t('schedcal.cantucci.bake2_desc'),
      timestamp: secondBakeTime,
      relativeHoursFromBake: relHours(secondBakeTime, bakeDate),
      temperatureTarget: '150°C',
      isActionRequired: false,
    });
    milestones.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    return milestones;
  }

  if (input.styleId === 'pasta-sfoglia') {
    const totalMinutes = Math.max(40, Math.round(totalFermentHours * 60));
    const mixDate = addHours(bakeDate, -totalFermentHours);

    // Fasi attive reali (pastello+panetto 15', incasso+giri 1-2 15', giri 3-4 15', stesura a freddo 15' = 60 min).
    // Se il tempo scelto è molto breve (< 75 min), riduciamo le fasi attive in proporzione per preservare i riposi in frigo.
    const activeTotalMin = totalMinutes >= 75 ? 60 : Math.max(20, Math.round(totalMinutes * 0.6));
    const activeStepMin = Math.round(activeTotalMin / 4);
    const totalFridgeRestMin = Math.max(15, totalMinutes - activeStepMin * 4);
    const rest1Min = Math.round(totalFridgeRestMin / 3);
    const rest2Min = Math.round(totalFridgeRestMin / 3);
    const rest3Min = Math.max(5, totalFridgeRestMin - rest1Min - rest2Min);

    const folds12Time = new Date(mixDate.getTime() + (activeStepMin + rest1Min) * 60_000);
    const folds34Time = new Date(folds12Time.getTime() + (activeStepMin + rest2Min) * 60_000);
    const rollingTime = new Date(bakeDate.getTime() - activeStepMin * 60_000);
    const preheatTime = addHours(bakeDate, -preheatLeadHours);

    milestones.push({
      id: 'dough_close',
      phase: 'knead',
      title: t('schedcal.sfoglia.mix_title'),
      description: t('schedcal.sfoglia.mix_desc', { rest: fmtMin(rest1Min) }),
      timestamp: mixDate,
      relativeHoursFromBake: relHours(mixDate, bakeDate),
      temperatureTarget: '4°C',
      isActionRequired: true,
    });
    milestones.push({
      id: 'folds_1_2',
      phase: 'bulk_fridge',
      title: t('schedcal.sfoglia.folds12_title'),
      description: t('schedcal.sfoglia.folds12_desc', { rest: fmtMin(rest2Min) }),
      timestamp: folds12Time,
      relativeHoursFromBake: relHours(folds12Time, bakeDate),
      temperatureTarget: '4°C',
      isActionRequired: true,
    });
    milestones.push({
      id: 'folds_3_4',
      phase: 'bulk_fridge',
      title: t('schedcal.sfoglia.folds34_title'),
      description: t('schedcal.sfoglia.folds34_desc', { rest: fmtMin(rest3Min) }),
      timestamp: folds34Time,
      relativeHoursFromBake: relHours(folds34Time, bakeDate),
      temperatureTarget: '4°C',
      isActionRequired: true,
    });
    if (preheatTime.getTime() > mixDate.getTime()) {
      milestones.push({
        id: 'preheat',
        phase: 'bake',
        title: t('schedcal.preheat_title', { t: nf(style.baking.targetTempCelsius) }),
        description: t('schedcal.preheat_desc', { oven: style.baking.ovenType }),
        timestamp: preheatTime,
        relativeHoursFromBake: relHours(preheatTime, bakeDate),
        temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
        isActionRequired: true,
      });
    }
    milestones.push({
      id: 'staglio',
      phase: 'shaping',
      title: t('schedcal.sfoglia.rolling_title'),
      description: t('schedcal.sfoglia.rolling_desc', { active: fmtMin(activeStepMin) }),
      timestamp: rollingTime,
      relativeHoursFromBake: relHours(rollingTime, bakeDate),
      temperatureTarget: '14–16°C',
      isActionRequired: true,
    });
    milestones.push({
      id: 'bake',
      phase: 'bake',
      title: t('schedcal.bake_title', { name: style.name }),
      description: t('schedcal.sfoglia.bake_desc', {
        min: bakeMinStr,
        max: bakeMaxStr,
        t: nf(style.baking.targetTempCelsius),
      }),
      timestamp: bakeDate,
      relativeHoursFromBake: 0,
      temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    return milestones;
  }

  if (input.styleId === 'focaccia-recco') {
    const totalMinutes = Math.max(15, Math.round(totalFermentHours * 60));
    const mixDate = addHours(bakeDate, -totalFermentHours);
    const mixActive = totalMinutes >= 45 ? 10 : Math.max(3, Math.round(totalMinutes * 0.2));
    const stretchActive = totalMinutes >= 45 ? 10 : Math.max(4, Math.round(totalMinutes * 0.25));
    const restMin = Math.max(5, totalMinutes - mixActive - stretchActive);

    const stretchTime = new Date(bakeDate.getTime() - stretchActive * 60_000);
    const preheatTime = addHours(bakeDate, -preheatLeadHours);

    milestones.push({
      id: 'preheat',
      phase: 'bake',
      title: t('schedcal.preheat_title', { t: nf(style.baking.targetTempCelsius) }),
      description: t('schedcal.preheat_desc', { oven: style.baking.ovenType }),
      timestamp: preheatTime,
      relativeHoursFromBake: relHours(preheatTime, bakeDate),
      temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.push({
      id: 'dough_close',
      phase: 'knead',
      title: t('schedcal.recco.mix_title'),
      description: t('schedcal.recco.mix_desc', {
        active: fmtMin(mixActive),
        rest: fmtDuration(restMin),
      }),
      timestamp: mixDate,
      relativeHoursFromBake: relHours(mixDate, bakeDate),
      temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.push({
      id: 'staglio',
      phase: 'shaping',
      title: t('schedcal.recco.stretch_title'),
      description: t('schedcal.recco.stretch_desc', {
        active: fmtMin(stretchActive),
      }),
      timestamp: stretchTime,
      relativeHoursFromBake: relHours(stretchTime, bakeDate),
      temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.push({
      id: 'bake',
      phase: 'bake',
      title: t('schedcal.bake_title', { name: style.name }),
      description: t('schedcal.recco.bake_desc', {
        min: bakeMinStr,
        max: bakeMaxStr,
        t: nf(style.baking.targetTempCelsius),
      }),
      timestamp: bakeDate,
      relativeHoursFromBake: 0,
      temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    return milestones;
  }

  if (input.styleId === 'focaccia-barese') {
    const totalMinutes = Math.max(30, Math.round(totalFermentHours * 60));
    const mixDate = addHours(bakeDate, -totalFermentHours);

    if (hasPreferment) {
      const prefLead = input.prefermentType === 'biga' ? 18 : 14;
      const prefId = input.prefermentType === 'biga' ? 'biga_start' : 'poolish_start';
      const prefTime = addHours(mixDate, -prefLead);
      milestones.push({
        id: prefId,
        phase: 'preferment',
        title:
          input.prefermentType === 'biga'
            ? t('schedcal.pref.biga_title')
            : t('schedcal.pref.poolish_title'),
        description:
          input.prefermentType === 'biga'
            ? t('schedcal.pref.biga_desc', { h: nf(prefLead), hyd: nf(input.bigaHydrationPercent || 45) })
            : t('schedcal.pref.poolish_desc', { h: nf(prefLead) }),
        timestamp: prefTime,
        relativeHoursFromBake: relHours(prefTime, bakeDate),
        temperatureTarget: `${nf(18)}°C`,
        isActionRequired: true,
      });
    }

    const mixActive = totalMinutes >= 90 ? 15 : Math.max(8, Math.round(totalMinutes * 0.15));
    const shapeActive = totalMinutes >= 90 ? 15 : Math.max(8, Math.round(totalMinutes * 0.15));
    const restBudget = Math.max(10, totalMinutes - mixActive - shapeActive);

    if (useFridge && restBudget >= 30) {
      const targetFridgeMin = Math.round(fridgeHours * 60);
      const actualFridgeMin = Math.min(restBudget - 20, Math.max(10, targetFridgeMin));
      const roomRest = Math.max(10, restBudget - actualFridgeMin);
      const bulkBeforeMin = Math.min(60, Math.max(5, Math.round(roomRest * 0.3)));
      const temperMin = Math.min(45, Math.max(5, Math.round((roomRest - bulkBeforeMin) * 0.3)));
      const apprettoMin = Math.max(5, roomRest - bulkBeforeMin - temperMin);

      const fridgeInTime = new Date(mixDate.getTime() + (mixActive + bulkBeforeMin) * 60_000);
      const fridgeOutTime = new Date(fridgeInTime.getTime() + actualFridgeMin * 60_000);
      const staglioTime = new Date(fridgeOutTime.getTime() + temperMin * 60_000);

      milestones.push({
        id: 'dough_close',
        phase: 'knead',
        title: t('schedcal.barese.mix_title'),
        description: t('schedcal.barese.mix_desc', {
          active: fmtMin(mixActive),
          rest: fmtDuration(bulkBeforeMin),
        }),
        timestamp: mixDate,
        relativeHoursFromBake: relHours(mixDate, bakeDate),
        temperatureTarget: `${nf(input.targetDoughTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'fridge_in',
        phase: 'bulk_fridge',
        title: t('schedcal.fridge_in.title'),
        description: t('schedcal.fridge_in.desc', { h: nf(Math.round((actualFridgeMin / 60) * 10) / 10) }),
        timestamp: fridgeInTime,
        relativeHoursFromBake: relHours(fridgeInTime, bakeDate),
        temperatureTarget: `${nf(4)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'fridge_out',
        phase: 'proof_ambient',
        title: t('schedcal.fridge_out.title'),
        description: t('schedcal.fridge_out.desc'),
        timestamp: fridgeOutTime,
        relativeHoursFromBake: relHours(fridgeOutTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'staglio',
        phase: 'shaping',
        title: t('schedcal.barese.shape_title'),
        description: t('schedcal.barese.shape_desc', {
          weight: nf(input.ballWeight),
          active: fmtMin(shapeActive),
          rest: fmtDuration(apprettoMin),
        }),
        timestamp: staglioTime,
        relativeHoursFromBake: relHours(staglioTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
    } else {
      const puntataMin = Math.max(5, Math.round(restBudget * 0.55));
      const apprettoMin = Math.max(5, restBudget - puntataMin);
      const staglioTime = new Date(mixDate.getTime() + (mixActive + puntataMin) * 60_000);

      milestones.push({
        id: 'dough_close',
        phase: 'knead',
        title: t('schedcal.barese.mix_title'),
        description: t('schedcal.barese.mix_desc', {
          active: fmtMin(mixActive),
          rest: fmtDuration(puntataMin),
        }),
        timestamp: mixDate,
        relativeHoursFromBake: relHours(mixDate, bakeDate),
        temperatureTarget: `${nf(input.targetDoughTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'staglio',
        phase: 'shaping',
        title: t('schedcal.barese.shape_title'),
        description: t('schedcal.barese.shape_desc', {
          weight: nf(input.ballWeight),
          active: fmtMin(shapeActive),
          rest: fmtDuration(apprettoMin),
        }),
        timestamp: staglioTime,
        relativeHoursFromBake: relHours(staglioTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
    }

    const preheatTime = addHours(bakeDate, -preheatLeadHours);
    if (preheatTime.getTime() > mixDate.getTime()) {
      milestones.push({
        id: 'preheat',
        phase: 'bake',
        title: t('schedcal.preheat_title', { t: nf(style.baking.targetTempCelsius) }),
        description: t('schedcal.preheat_desc', { oven: style.baking.ovenType }),
        timestamp: preheatTime,
        relativeHoursFromBake: relHours(preheatTime, bakeDate),
        temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
        isActionRequired: true,
      });
    }
    milestones.push({
      id: 'bake',
      phase: 'bake',
      title: t('schedcal.bake_title', { name: style.name }),
      description: t('schedcal.barese.bake_desc', {
        min: bakeMinStr,
        max: bakeMaxStr,
        t: nf(style.baking.targetTempCelsius),
      }),
      timestamp: bakeDate,
      relativeHoursFromBake: 0,
      temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    return milestones;
  }

  if (input.styleId === 'pane-altamura-dop') {
    const totalMinutes = Math.max(45, Math.round(totalFermentHours * 60));
    const mixDate = addHours(bakeDate, -totalFermentHours);

    if (input.yeastType === 'sourdough') {
      const refreshTime = addHours(mixDate, -4);
      milestones.push({
        id: 'sourdough_refresh',
        phase: 'preferment',
        title: t('schedcal.altamura.refresh_title'),
        description: t('schedcal.altamura.refresh_desc'),
        timestamp: refreshTime,
        relativeHoursFromBake: relHours(refreshTime, bakeDate),
        temperatureTarget: `${nf(26)}°C`,
        isActionRequired: true,
      });
    } else if (hasPreferment) {
      const prefLead = input.prefermentType === 'biga' ? 18 : 14;
      const prefId = input.prefermentType === 'biga' ? 'biga_start' : 'poolish_start';
      const prefTime = addHours(mixDate, -prefLead);
      milestones.push({
        id: prefId,
        phase: 'preferment',
        title:
          input.prefermentType === 'biga'
            ? t('schedcal.pref.biga_title')
            : t('schedcal.pref.poolish_title'),
        description:
          input.prefermentType === 'biga'
            ? t('schedcal.pref.biga_desc', { h: nf(prefLead), hyd: nf(input.bigaHydrationPercent || 45) })
            : t('schedcal.pref.poolish_desc', { h: nf(prefLead) }),
        timestamp: prefTime,
        relativeHoursFromBake: relHours(prefTime, bakeDate),
        temperatureTarget: `${nf(18)}°C`,
        isActionRequired: true,
      });
    }

    const mixActive = totalMinutes >= 120 ? 20 : Math.max(8, Math.round(totalMinutes * 0.14));
    const shape1Active = totalMinutes >= 120 ? 10 : Math.max(5, Math.round(totalMinutes * 0.08));
    const shape2Active = totalMinutes >= 120 ? 10 : Math.max(5, Math.round(totalMinutes * 0.08));
    const restBudget = Math.max(15, totalMinutes - mixActive - shape1Active - shape2Active);

    if (useFridge && restBudget >= 45) {
      const targetFridgeMin = Math.round(fridgeHours * 60);
      const actualFridgeMin = Math.min(restBudget - 30, Math.max(10, targetFridgeMin));
      const roomRest = Math.max(20, restBudget - actualFridgeMin);
      const rest2Min = roomRest >= 90 ? 30 : Math.max(5, Math.round(roomRest * 0.2));
      const rest3Min = roomRest >= 90 ? Math.min(30, Math.max(15, Math.round(roomRest * 0.15))) : Math.max(5, Math.round(roomRest * 0.1));
      const remainingRoom = Math.max(10, roomRest - rest2Min - rest3Min);
      const bulkBeforeMin = Math.max(5, Math.round(remainingRoom * 0.55));
      const temperMin = Math.max(5, remainingRoom - bulkBeforeMin);

      const fridgeInTime = new Date(mixDate.getTime() + (mixActive + bulkBeforeMin) * 60_000);
      const fridgeOutTime = new Date(fridgeInTime.getTime() + actualFridgeMin * 60_000);
      const shape1Time = new Date(fridgeOutTime.getTime() + temperMin * 60_000);
      const shape2Time = new Date(shape1Time.getTime() + (shape1Active + rest2Min) * 60_000);

      milestones.push({
        id: 'dough_close',
        phase: 'knead',
        title: t('schedcal.altamura.mix_title'),
        description: t('schedcal.altamura.mix_desc', {
          active: fmtMin(mixActive),
          rest: fmtDuration(bulkBeforeMin),
        }),
        timestamp: mixDate,
        relativeHoursFromBake: relHours(mixDate, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'fridge_in',
        phase: 'bulk_fridge',
        title: t('schedcal.fridge_in.title'),
        description: t('schedcal.fridge_in.desc', { h: nf(Math.round((actualFridgeMin / 60) * 10) / 10) }),
        timestamp: fridgeInTime,
        relativeHoursFromBake: relHours(fridgeInTime, bakeDate),
        temperatureTarget: `${nf(4)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'fridge_out',
        phase: 'proof_ambient',
        title: t('schedcal.fridge_out.title'),
        description: t('schedcal.fridge_out.desc'),
        timestamp: fridgeOutTime,
        relativeHoursFromBake: relHours(fridgeOutTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'staglio',
        phase: 'shaping',
        title: t('schedcal.altamura.shape1_title'),
        description: t('schedcal.altamura.shape1_desc', {
          weight: nf(input.ballWeight),
          active: fmtMin(shape1Active),
          rest: fmtDuration(rest2Min),
        }),
        timestamp: shape1Time,
        relativeHoursFromBake: relHours(shape1Time, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'reshape',
        phase: 'shaping',
        title: t('schedcal.altamura.shape2_title'),
        description: t('schedcal.altamura.shape2_desc', {
          active: fmtMin(shape2Active),
          rest: fmtDuration(rest3Min),
        }),
        timestamp: shape2Time,
        relativeHoursFromBake: relHours(shape2Time, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
    } else {
      let rest1Min: number;
      let rest2Min: number;
      let rest3Min: number;
      if (restBudget >= 135) {
        rest2Min = 30;
        rest3Min = Math.min(45, Math.max(15, Math.round((restBudget - 90 - 30) * 0.22)));
        rest1Min = restBudget - rest2Min - rest3Min;
      } else {
        rest1Min = Math.max(5, Math.round(restBudget * (90 / 135)));
        rest2Min = Math.max(5, Math.round(restBudget * (30 / 135)));
        rest3Min = Math.max(5, restBudget - rest1Min - rest2Min);
      }

      const shape1Time = new Date(mixDate.getTime() + (mixActive + rest1Min) * 60_000);
      const shape2Time = new Date(shape1Time.getTime() + (shape1Active + rest2Min) * 60_000);

      milestones.push({
        id: 'dough_close',
        phase: 'knead',
        title: t('schedcal.altamura.mix_title'),
        description: t('schedcal.altamura.mix_desc', {
          active: fmtMin(mixActive),
          rest: fmtDuration(rest1Min),
        }),
        timestamp: mixDate,
        relativeHoursFromBake: relHours(mixDate, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'staglio',
        phase: 'shaping',
        title: t('schedcal.altamura.shape1_title'),
        description: t('schedcal.altamura.shape1_desc', {
          weight: nf(input.ballWeight),
          active: fmtMin(shape1Active),
          rest: fmtDuration(rest2Min),
        }),
        timestamp: shape1Time,
        relativeHoursFromBake: relHours(shape1Time, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'reshape',
        phase: 'shaping',
        title: t('schedcal.altamura.shape2_title'),
        description: t('schedcal.altamura.shape2_desc', {
          active: fmtMin(shape2Active),
          rest: fmtDuration(rest3Min),
        }),
        timestamp: shape2Time,
        relativeHoursFromBake: relHours(shape2Time, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
    }

    const preheatTime = addHours(bakeDate, -preheatLeadHours);
    if (preheatTime.getTime() > mixDate.getTime()) {
      milestones.push({
        id: 'preheat',
        phase: 'bake',
        title: t('schedcal.preheat_title', { t: nf(style.baking.targetTempCelsius) }),
        description: t('schedcal.preheat_desc', { oven: style.baking.ovenType }),
        timestamp: preheatTime,
        relativeHoursFromBake: relHours(preheatTime, bakeDate),
        temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
        isActionRequired: true,
      });
    }
    const bakeTimeStr =
      style.baking.timeSecondsMin === style.baking.timeSecondsMax
        ? bakeMinStr
        : `${bakeMinStr}–${bakeMaxStr}`;
    milestones.push({
      id: 'bake',
      phase: 'bake',
      title: t('schedcal.bake_title', { name: style.name }),
      description: t('schedcal.altamura.bake_desc', {
        time: bakeTimeStr,
        t: nf(style.baking.targetTempCelsius),
      }),
      timestamp: bakeDate,
      relativeHoursFromBake: 0,
      temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    return milestones;
  }

  if (input.styleId === 'pane-matera-igp') {
    const totalMinutes = Math.max(45, Math.round(totalFermentHours * 60));
    const mixDate = addHours(bakeDate, -totalFermentHours);

    if (input.yeastType === 'sourdough') {
      const refreshTime = addHours(mixDate, -4);
      milestones.push({
        id: 'sourdough_refresh',
        phase: 'preferment',
        title: t('schedcal.matera.refresh_title'),
        description: t('schedcal.matera.refresh_desc'),
        timestamp: refreshTime,
        relativeHoursFromBake: relHours(refreshTime, bakeDate),
        temperatureTarget: `${nf(26)}°C`,
        isActionRequired: true,
      });
    } else if (hasPreferment) {
      const prefLead = input.prefermentType === 'biga' ? 18 : 14;
      const prefId = input.prefermentType === 'biga' ? 'biga_start' : 'poolish_start';
      const prefTime = addHours(mixDate, -prefLead);
      milestones.push({
        id: prefId,
        phase: 'preferment',
        title:
          input.prefermentType === 'biga'
            ? t('schedcal.pref.biga_title')
            : t('schedcal.pref.poolish_title'),
        description:
          input.prefermentType === 'biga'
            ? t('schedcal.pref.biga_desc', { h: nf(prefLead), hyd: nf(input.bigaHydrationPercent || 45) })
            : t('schedcal.pref.poolish_desc', { h: nf(prefLead) }),
        timestamp: prefTime,
        relativeHoursFromBake: relHours(prefTime, bakeDate),
        temperatureTarget: `${nf(18)}°C`,
        isActionRequired: true,
      });
    }

    const mixActive = totalMinutes >= 90 ? 30 : Math.max(8, Math.round(totalMinutes * 0.25));
    const preformActive = totalMinutes >= 90 ? 10 : Math.max(5, Math.round(totalMinutes * 0.1));
    const shapeStampActive = totalMinutes >= 90 ? 10 : Math.max(5, Math.round(totalMinutes * 0.1));
    const restBudget = Math.max(10, totalMinutes - mixActive - preformActive - shapeStampActive);

    if (useFridge && restBudget >= 30) {
      const targetFridgeMin = Math.round(fridgeHours * 60);
      const actualFridgeMin = Math.min(restBudget - 20, Math.max(10, targetFridgeMin));
      const roomRest = Math.max(15, restBudget - actualFridgeMin);
      const preformRestMin = roomRest >= 60 ? 30 : Math.max(5, Math.round(roomRest * 0.35));
      const remainingRoom = Math.max(10, roomRest - preformRestMin);
      const vascaBeforeMin = Math.max(5, Math.round(remainingRoom * 0.55));
      const temperMin = Math.max(5, remainingRoom - vascaBeforeMin);

      const fridgeInTime = new Date(mixDate.getTime() + (mixActive + vascaBeforeMin) * 60_000);
      const fridgeOutTime = new Date(fridgeInTime.getTime() + actualFridgeMin * 60_000);
      const preformTime = new Date(fridgeOutTime.getTime() + temperMin * 60_000);
      const shapeStampTime = new Date(preformTime.getTime() + (preformActive + preformRestMin) * 60_000);

      milestones.push({
        id: 'dough_close',
        phase: 'knead',
        title: t('schedcal.matera.mix_title'),
        description: t('schedcal.matera.mix_desc', {
          active: fmtMin(mixActive),
          rest: fmtDuration(vascaBeforeMin),
        }),
        timestamp: mixDate,
        relativeHoursFromBake: relHours(mixDate, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'fridge_in',
        phase: 'bulk_fridge',
        title: t('schedcal.fridge_in.title'),
        description: t('schedcal.fridge_in.desc', { h: nf(Math.round((actualFridgeMin / 60) * 10) / 10) }),
        timestamp: fridgeInTime,
        relativeHoursFromBake: relHours(fridgeInTime, bakeDate),
        temperatureTarget: `${nf(4)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'fridge_out',
        phase: 'proof_ambient',
        title: t('schedcal.fridge_out.title'),
        description: t('schedcal.fridge_out.desc'),
        timestamp: fridgeOutTime,
        relativeHoursFromBake: relHours(fridgeOutTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'staglio',
        phase: 'shaping',
        title: t('schedcal.matera.preform_title'),
        description: t('schedcal.matera.preform_desc', {
          weight: nf(input.ballWeight),
          active: fmtMin(preformActive),
          rest: fmtDuration(preformRestMin),
        }),
        timestamp: preformTime,
        relativeHoursFromBake: relHours(preformTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'reshape',
        phase: 'shaping',
        title: t('schedcal.matera.shape_stamp_title'),
        description: t('schedcal.matera.shape_stamp_desc', {
          active: fmtMin(shapeStampActive),
        }),
        timestamp: shapeStampTime,
        relativeHoursFromBake: relHours(shapeStampTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
    } else {
      const vascaRestMin = Math.max(5, Math.round(restBudget * 0.5));
      const preformRestMin = Math.max(5, restBudget - vascaRestMin);
      const preformTime = new Date(mixDate.getTime() + (mixActive + vascaRestMin) * 60_000);
      const shapeStampTime = new Date(preformTime.getTime() + (preformActive + preformRestMin) * 60_000);

      milestones.push({
        id: 'dough_close',
        phase: 'knead',
        title: t('schedcal.matera.mix_title'),
        description: t('schedcal.matera.mix_desc', {
          active: fmtMin(mixActive),
          rest: fmtDuration(vascaRestMin),
        }),
        timestamp: mixDate,
        relativeHoursFromBake: relHours(mixDate, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'staglio',
        phase: 'shaping',
        title: t('schedcal.matera.preform_title'),
        description: t('schedcal.matera.preform_desc', {
          weight: nf(input.ballWeight),
          active: fmtMin(preformActive),
          rest: fmtDuration(preformRestMin),
        }),
        timestamp: preformTime,
        relativeHoursFromBake: relHours(preformTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'reshape',
        phase: 'shaping',
        title: t('schedcal.matera.shape_stamp_title'),
        description: t('schedcal.matera.shape_stamp_desc', {
          active: fmtMin(shapeStampActive),
        }),
        timestamp: shapeStampTime,
        relativeHoursFromBake: relHours(shapeStampTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
    }

    const preheatTime = addHours(bakeDate, -preheatLeadHours);
    if (preheatTime.getTime() > mixDate.getTime()) {
      milestones.push({
        id: 'preheat',
        phase: 'bake',
        title: t('schedcal.preheat_title', { t: nf(style.baking.targetTempCelsius) }),
        description: t('schedcal.preheat_desc', { oven: style.baking.ovenType }),
        timestamp: preheatTime,
        relativeHoursFromBake: relHours(preheatTime, bakeDate),
        temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
        isActionRequired: true,
      });
    }
    const bakeTimeStr =
      style.baking.timeSecondsMin === style.baking.timeSecondsMax
        ? bakeMinStr
        : `${bakeMinStr}–${bakeMaxStr}`;
    milestones.push({
      id: 'bake',
      phase: 'bake',
      title: t('schedcal.bake_title', { name: style.name }),
      description: t('schedcal.matera.bake_desc', {
        time: bakeTimeStr,
        t: nf(style.baking.targetTempCelsius),
      }),
      timestamp: bakeDate,
      relativeHoursFromBake: 0,
      temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    return milestones;
  }

  if (input.styleId === 'rosticceria-siciliana') {
    const totalMinutes = Math.max(30, Math.round(totalFermentHours * 60));
    const mixDate = addHours(bakeDate, -totalFermentHours);

    if (hasPreferment) {
      const prefLead = input.prefermentType === 'biga' ? 18 : 14;
      const prefId = input.prefermentType === 'biga' ? 'biga_start' : 'poolish_start';
      const prefTime = addHours(mixDate, -prefLead);
      milestones.push({
        id: prefId,
        phase: 'preferment',
        title:
          input.prefermentType === 'biga'
            ? t('schedcal.pref.biga_title')
            : t('schedcal.pref.poolish_title'),
        description:
          input.prefermentType === 'biga'
            ? t('schedcal.pref.biga_desc', { h: nf(prefLead), hyd: nf(input.bigaHydrationPercent || 45) })
            : t('schedcal.pref.poolish_desc', { h: nf(prefLead) }),
        timestamp: prefTime,
        relativeHoursFromBake: relHours(prefTime, bakeDate),
        temperatureTarget: `${nf(18)}°C`,
        isActionRequired: true,
      });
    }

    const mixActive = totalMinutes >= 90 ? 15 : Math.max(6, Math.round(totalMinutes * 0.15));
    const shapeActive = totalMinutes >= 90 ? 15 : Math.max(6, Math.round(totalMinutes * 0.15));
    const glazeActive = totalMinutes >= 60 ? 5 : 3;
    const restBudget = Math.max(10, totalMinutes - mixActive - shapeActive - glazeActive);

    if (useFridge && restBudget >= 30) {
      const targetFridgeMin = Math.round(fridgeHours * 60);
      const actualFridgeMin = Math.min(restBudget - 20, Math.max(10, targetFridgeMin));
      const roomRest = Math.max(10, restBudget - actualFridgeMin);
      const bulkBeforeMin = Math.min(60, Math.max(5, Math.round(roomRest * 0.25)));
      const temperMin = Math.min(45, Math.max(5, Math.round((roomRest - bulkBeforeMin) * 0.25)));
      const apprettoMin = Math.max(5, roomRest - bulkBeforeMin - temperMin);

      const fridgeInTime = new Date(mixDate.getTime() + (mixActive + bulkBeforeMin) * 60_000);
      const fridgeOutTime = new Date(fridgeInTime.getTime() + actualFridgeMin * 60_000);
      const staglioTime = new Date(fridgeOutTime.getTime() + temperMin * 60_000);

      milestones.push({
        id: 'dough_close',
        phase: 'knead',
        title: t('schedcal.rosticceria.mix_title'),
        description: t('schedcal.rosticceria.mix_desc', {
          active: fmtMin(mixActive),
          rest: fmtDuration(bulkBeforeMin),
        }),
        timestamp: mixDate,
        relativeHoursFromBake: relHours(mixDate, bakeDate),
        temperatureTarget: `${nf(input.targetDoughTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'fridge_in',
        phase: 'bulk_fridge',
        title: t('schedcal.fridge_in.title'),
        description: t('schedcal.fridge_in.desc', { h: nf(Math.round((actualFridgeMin / 60) * 10) / 10) }),
        timestamp: fridgeInTime,
        relativeHoursFromBake: relHours(fridgeInTime, bakeDate),
        temperatureTarget: `${nf(4)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'fridge_out',
        phase: 'proof_ambient',
        title: t('schedcal.fridge_out.title'),
        description: t('schedcal.fridge_out.desc'),
        timestamp: fridgeOutTime,
        relativeHoursFromBake: relHours(fridgeOutTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'staglio',
        phase: 'shaping',
        title: t('schedcal.rosticceria.shape_title'),
        description: t('schedcal.rosticceria.shape_desc', {
          weight: nf(input.ballWeight),
          active: fmtMin(shapeActive),
          rest: fmtDuration(apprettoMin),
        }),
        timestamp: staglioTime,
        relativeHoursFromBake: relHours(staglioTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
    } else {
      const puntataMin = Math.max(5, Math.round(restBudget * 0.35));
      const apprettoMin = Math.max(5, restBudget - puntataMin);
      const staglioTime = new Date(mixDate.getTime() + (mixActive + puntataMin) * 60_000);

      milestones.push({
        id: 'dough_close',
        phase: 'knead',
        title: t('schedcal.rosticceria.mix_title'),
        description: t('schedcal.rosticceria.mix_desc', {
          active: fmtMin(mixActive),
          rest: fmtDuration(puntataMin),
        }),
        timestamp: mixDate,
        relativeHoursFromBake: relHours(mixDate, bakeDate),
        temperatureTarget: `${nf(input.targetDoughTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'staglio',
        phase: 'shaping',
        title: t('schedcal.rosticceria.shape_title'),
        description: t('schedcal.rosticceria.shape_desc', {
          weight: nf(input.ballWeight),
          active: fmtMin(shapeActive),
          rest: fmtDuration(apprettoMin),
        }),
        timestamp: staglioTime,
        relativeHoursFromBake: relHours(staglioTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
    }

    const glazeTime = new Date(bakeDate.getTime() - glazeActive * 60_000);
    const preheatTime = addHours(bakeDate, -preheatLeadHours);
    if (preheatTime.getTime() > mixDate.getTime()) {
      milestones.push({
        id: 'preheat',
        phase: 'bake',
        title: t('schedcal.preheat_title', { t: nf(style.baking.targetTempCelsius) }),
        description: t('schedcal.preheat_desc', { oven: style.baking.ovenType }),
        timestamp: preheatTime,
        relativeHoursFromBake: relHours(preheatTime, bakeDate),
        temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
        isActionRequired: true,
      });
    }
    milestones.push({
      id: 'glaze',
      phase: 'shaping',
      title: t('schedcal.rosticceria.glaze_title'),
      description: t('schedcal.rosticceria.glaze_desc', { active: fmtMin(glazeActive) }),
      timestamp: glazeTime,
      relativeHoursFromBake: relHours(glazeTime, bakeDate),
      temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.push({
      id: 'bake',
      phase: 'bake',
      title: t('schedcal.bake_title', { name: style.name }),
      description: t('schedcal.rosticceria.bake_desc', {
        min: bakeMinStr,
        max: bakeMaxStr,
        t: nf(style.baking.targetTempCelsius),
      }),
      timestamp: bakeDate,
      relativeHoursFromBake: 0,
      temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    return milestones;
  }

  if (input.styleId === 'napoletana-avpn') {
    const totalMinutes = Math.max(40, Math.round(totalFermentHours * 60));
    const prefStart = addHours(bakeDate, -totalFermentHours);
    let mixDate = prefStart;

    if (hasPreferment && totalMinutes >= 90) {
      const prefRatio = input.prefermentType === 'biga' ? 0.55 : 0.45;
      const prefCapMin = input.prefermentType === 'biga' ? 16 * 60 : 12 * 60;
      const prefMin = Math.min(totalMinutes - 45, Math.min(prefCapMin, Math.max(45, Math.round(totalMinutes * prefRatio))));
      const prefHoursLabel = Math.round((prefMin / 60) * 10) / 10;
      const prefId = input.prefermentType === 'biga' ? 'biga_start' : 'poolish_start';
      milestones.push({
        id: prefId,
        phase: 'preferment',
        title:
          input.prefermentType === 'biga'
            ? t('schedcal.pref.biga_title')
            : t('schedcal.pref.poolish_title'),
        description:
          input.prefermentType === 'biga'
            ? t('schedcal.pref.biga_desc', { h: nf(prefHoursLabel), hyd: nf(input.bigaHydrationPercent || 45) })
            : t('schedcal.pref.poolish_desc', { h: nf(prefHoursLabel) }),
        timestamp: prefStart,
        relativeHoursFromBake: relHours(prefStart, bakeDate),
        temperatureTarget: `${nf(18)}°C`,
        isActionRequired: true,
      });
      mixDate = new Date(prefStart.getTime() + prefMin * 60_000);
    }

    const mainMinutes = Math.max(35, Math.round((bakeDate.getTime() - mixDate.getTime()) / 60_000));
    const mixActive = mainMinutes >= 90 ? 15 : Math.max(5, Math.round(mainMinutes * 0.15));
    const staglioActive = mainMinutes >= 90 ? 10 : Math.max(5, Math.round(mainMinutes * 0.1));
    const stretchTopActive = mainMinutes >= 60 ? 10 : Math.max(4, Math.round(mainMinutes * 0.1));
    const restBudget = Math.max(10, mainMinutes - mixActive - staglioActive - stretchTopActive);

    if (useFridge && restBudget >= 30) {
      const targetFridgeMin = Math.round(fridgeHours * 60);
      const actualFridgeMin = Math.min(restBudget - 20, Math.max(10, targetFridgeMin));
      const roomRest = Math.max(15, restBudget - actualFridgeMin);
      const bulkBeforeMin = Math.max(5, Math.round(roomRest * 0.35));
      const temperMin = roomRest >= 90 ? 30 : Math.max(5, Math.round(roomRest * 0.15));
      const apprettoMin = Math.max(5, roomRest - bulkBeforeMin - temperMin);

      const fridgeInTime = new Date(mixDate.getTime() + (mixActive + bulkBeforeMin) * 60_000);
      const fridgeOutTime = new Date(fridgeInTime.getTime() + actualFridgeMin * 60_000);
      const staglioTime = new Date(fridgeOutTime.getTime() + temperMin * 60_000);

      milestones.push({
        id: 'dough_close',
        phase: 'knead',
        title: hasPreferment ? t('schedcal.mix.refresh_title') : t('schedcal.napoletana.mix_title'),
        description: t('schedcal.napoletana.mix_desc', {
          active: fmtMin(mixActive),
          t: nf(input.targetDoughTempCelsius),
          rest: fmtDuration(bulkBeforeMin),
        }),
        timestamp: mixDate,
        relativeHoursFromBake: relHours(mixDate, bakeDate),
        temperatureTarget: `${nf(input.targetDoughTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'fridge_in',
        phase: 'bulk_fridge',
        title: t('schedcal.fridge_in.title'),
        description: t('schedcal.fridge_in.desc', { h: nf(Math.round((actualFridgeMin / 60) * 10) / 10) }),
        timestamp: fridgeInTime,
        relativeHoursFromBake: relHours(fridgeInTime, bakeDate),
        temperatureTarget: `${nf(4)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'fridge_out',
        phase: 'proof_ambient',
        title: t('schedcal.fridge_out.title'),
        description: t('schedcal.fridge_out.desc'),
        timestamp: fridgeOutTime,
        relativeHoursFromBake: relHours(fridgeOutTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'staglio',
        phase: 'shaping',
        title: t('schedcal.napoletana.staglio_title'),
        description: t('schedcal.napoletana.staglio_desc', {
          weight: nf(input.ballWeight),
          active: fmtMin(staglioActive),
          rest: fmtDuration(apprettoMin),
        }),
        timestamp: staglioTime,
        relativeHoursFromBake: relHours(staglioTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
    } else {
      const puntataMin = Math.max(5, Math.round(restBudget * 0.25));
      const apprettoMin = Math.max(5, restBudget - puntataMin);
      const staglioTime = new Date(mixDate.getTime() + (mixActive + puntataMin) * 60_000);

      milestones.push({
        id: 'dough_close',
        phase: 'knead',
        title: hasPreferment ? t('schedcal.mix.refresh_title') : t('schedcal.napoletana.mix_title'),
        description: t('schedcal.napoletana.mix_desc', {
          active: fmtMin(mixActive),
          t: nf(input.targetDoughTempCelsius),
          rest: fmtDuration(puntataMin),
        }),
        timestamp: mixDate,
        relativeHoursFromBake: relHours(mixDate, bakeDate),
        temperatureTarget: `${nf(input.targetDoughTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'staglio',
        phase: 'shaping',
        title: t('schedcal.napoletana.staglio_title'),
        description: t('schedcal.napoletana.staglio_desc', {
          weight: nf(input.ballWeight),
          active: fmtMin(staglioActive),
          rest: fmtDuration(apprettoMin),
        }),
        timestamp: staglioTime,
        relativeHoursFromBake: relHours(staglioTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
    }

    const preheatTime = addHours(bakeDate, -preheatLeadHours);
    if (preheatTime.getTime() > mixDate.getTime()) {
      milestones.push({
        id: 'preheat',
        phase: 'bake',
        title: t('schedcal.preheat_title', { t: nf(style.baking.targetTempCelsius) }),
        description: t('schedcal.preheat_desc', { oven: style.baking.ovenType }),
        timestamp: preheatTime,
        relativeHoursFromBake: relHours(preheatTime, bakeDate),
        temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
        isActionRequired: true,
      });
    }
    const stretchTime = new Date(bakeDate.getTime() - stretchTopActive * 60_000);
    milestones.push({
      id: 'stretch',
      phase: 'shaping',
      title: t('schedcal.napoletana.stretch_title'),
      description: t('schedcal.napoletana.stretch_desc', { active: fmtMin(stretchTopActive) }),
      timestamp: stretchTime,
      relativeHoursFromBake: relHours(stretchTime, bakeDate),
      temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.push({
      id: 'bake',
      phase: 'bake',
      title: t('schedcal.bake_title', { name: style.name }),
      description: t('schedcal.napoletana.bake_desc', {
        min: bakeMinStr,
        max: bakeMaxStr,
        t: nf(style.baking.targetTempCelsius),
      }),
      timestamp: bakeDate,
      relativeHoursFromBake: 0,
      temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    return milestones;
  }

  if (input.styleId === 'pizza-contemporanea') {
    const totalMinutes = Math.max(45, Math.round(totalFermentHours * 60));
    const startTime = addHours(bakeDate, -totalFermentHours);
    let mixDate = startTime;

    if (hasPreferment) {
      const prefIdealHours =
        totalFermentHours >= 24
          ? input.prefermentType === 'biga'
            ? Math.min(18, Math.round(totalFermentHours * (16 / 24)))
            : Math.min(14, Math.round(totalFermentHours * 0.5))
          : Math.max(0.5, Math.round(totalFermentHours * 0.55 * 10) / 10);
      const prefMin = Math.min(totalMinutes - 45, Math.max(20, Math.round(prefIdealHours * 60)));
      const prefHoursLabel = Math.round((prefMin / 60) * 10) / 10;
      const prefId = input.prefermentType === 'biga' ? 'biga_start' : 'poolish_start';
      milestones.push({
        id: prefId,
        phase: 'preferment',
        title:
          input.prefermentType === 'biga'
            ? t('schedcal.pref.biga_title')
            : t('schedcal.pref.poolish_title'),
        description:
          input.prefermentType === 'biga'
            ? t('schedcal.pref.biga_desc', { h: nf(prefHoursLabel), hyd: nf(input.bigaHydrationPercent || 45) })
            : t('schedcal.pref.poolish_desc', { h: nf(prefHoursLabel) }),
        timestamp: startTime,
        relativeHoursFromBake: relHours(startTime, bakeDate),
        temperatureTarget: `${nf(18)}°C`,
        isActionRequired: true,
      });
      mixDate = new Date(startTime.getTime() + prefMin * 60_000);
    }

    const mainMinutes = Math.max(40, Math.round((bakeDate.getTime() - mixDate.getTime()) / 60_000));
    const mixActive = mainMinutes >= 120 ? 20 : Math.max(6, Math.round(mainMinutes * 0.15));
    const staglioActive = mainMinutes >= 120 ? 10 : Math.max(5, Math.round(mainMinutes * 0.1));
    const stretchTopActive = mainMinutes >= 90 ? 10 : Math.max(4, Math.round(mainMinutes * 0.1));
    const restBudget = Math.max(10, mainMinutes - mixActive - staglioActive - stretchTopActive);

    if (useFridge && restBudget >= 30) {
      const roomReserve = Math.min(240, Math.max(20, Math.round(restBudget * 0.35)));
      const targetFridgeMin = Math.round(fridgeHours * 60);
      const actualFridgeMin = Math.min(restBudget - roomReserve, Math.max(10, targetFridgeMin));
      const roomRest = Math.max(20, restBudget - actualFridgeMin);
      const bulkBeforeMin = Math.min(60, Math.max(5, Math.round(roomRest * 0.25)));
      const temperMin = roomRest >= 90 ? 30 : Math.max(5, Math.round(roomRest * 0.2));
      const apprettoMin = Math.max(5, roomRest - bulkBeforeMin - temperMin);

      const fridgeInTime = new Date(mixDate.getTime() + (mixActive + bulkBeforeMin) * 60_000);
      const fridgeOutTime = new Date(fridgeInTime.getTime() + actualFridgeMin * 60_000);
      const staglioTime = new Date(fridgeOutTime.getTime() + temperMin * 60_000);

      milestones.push({
        id: 'dough_close',
        phase: 'knead',
        title: hasPreferment
          ? t('schedcal.contemporanea.mix_refresh_title')
          : t('schedcal.contemporanea.mix_direct_title'),
        description: hasPreferment
          ? t('schedcal.contemporanea.mix_refresh_desc', {
              active: fmtMin(mixActive),
              t: nf(input.targetDoughTempCelsius),
              rest: fmtDuration(bulkBeforeMin),
            })
          : t('schedcal.contemporanea.mix_direct_desc', {
              active: fmtMin(mixActive),
              t: nf(input.targetDoughTempCelsius),
              rest: fmtDuration(bulkBeforeMin),
            }),
        timestamp: mixDate,
        relativeHoursFromBake: relHours(mixDate, bakeDate),
        temperatureTarget: `${nf(input.targetDoughTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'fridge_in',
        phase: 'bulk_fridge',
        title: t('schedcal.fridge_in.title'),
        description: t('schedcal.fridge_in.desc', { h: nf(Math.round((actualFridgeMin / 60) * 10) / 10) }),
        timestamp: fridgeInTime,
        relativeHoursFromBake: relHours(fridgeInTime, bakeDate),
        temperatureTarget: `${nf(4)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'fridge_out',
        phase: 'proof_ambient',
        title: t('schedcal.fridge_out.title'),
        description: t('schedcal.fridge_out.desc'),
        timestamp: fridgeOutTime,
        relativeHoursFromBake: relHours(fridgeOutTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'staglio',
        phase: 'shaping',
        title: t('schedcal.contemporanea.staglio_title'),
        description: t('schedcal.contemporanea.staglio_desc', {
          weight: nf(input.ballWeight),
          active: fmtMin(staglioActive),
          rest: fmtDuration(apprettoMin),
        }),
        timestamp: staglioTime,
        relativeHoursFromBake: relHours(staglioTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
    } else {
      const puntataMin = Math.max(5, Math.round(restBudget * 0.35));
      const apprettoMin = Math.max(5, restBudget - puntataMin);
      const staglioTime = new Date(mixDate.getTime() + (mixActive + puntataMin) * 60_000);

      milestones.push({
        id: 'dough_close',
        phase: 'knead',
        title: hasPreferment
          ? t('schedcal.contemporanea.mix_refresh_title')
          : t('schedcal.contemporanea.mix_direct_title'),
        description: hasPreferment
          ? t('schedcal.contemporanea.mix_refresh_desc', {
              active: fmtMin(mixActive),
              t: nf(input.targetDoughTempCelsius),
              rest: fmtDuration(puntataMin),
            })
          : t('schedcal.contemporanea.mix_direct_desc', {
              active: fmtMin(mixActive),
              t: nf(input.targetDoughTempCelsius),
              rest: fmtDuration(puntataMin),
            }),
        timestamp: mixDate,
        relativeHoursFromBake: relHours(mixDate, bakeDate),
        temperatureTarget: `${nf(input.targetDoughTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'staglio',
        phase: 'shaping',
        title: t('schedcal.contemporanea.staglio_title'),
        description: t('schedcal.contemporanea.staglio_desc', {
          weight: nf(input.ballWeight),
          active: fmtMin(staglioActive),
          rest: fmtDuration(apprettoMin),
        }),
        timestamp: staglioTime,
        relativeHoursFromBake: relHours(staglioTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
    }

    const preheatTime = addHours(bakeDate, -preheatLeadHours);
    if (preheatTime.getTime() > mixDate.getTime()) {
      milestones.push({
        id: 'preheat',
        phase: 'bake',
        title: t('schedcal.preheat_title', { t: nf(style.baking.targetTempCelsius) }),
        description: t('schedcal.preheat_desc', { oven: style.baking.ovenType }),
        timestamp: preheatTime,
        relativeHoursFromBake: relHours(preheatTime, bakeDate),
        temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
        isActionRequired: true,
      });
    }
    const stretchTime = new Date(bakeDate.getTime() - stretchTopActive * 60_000);
    milestones.push({
      id: 'stretch',
      phase: 'shaping',
      title: t('schedcal.contemporanea.stretch_title'),
      description: t('schedcal.contemporanea.stretch_desc', { active: fmtMin(stretchTopActive) }),
      timestamp: stretchTime,
      relativeHoursFromBake: relHours(stretchTime, bakeDate),
      temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.push({
      id: 'bake',
      phase: 'bake',
      title: t('schedcal.bake_title', { name: style.name }),
      description: t('schedcal.contemporanea.bake_desc', {
        min: bakeMinStr,
        max: bakeMaxStr,
        t: nf(style.baking.targetTempCelsius),
      }),
      timestamp: bakeDate,
      relativeHoursFromBake: 0,
      temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    return milestones;
  }

  if (input.styleId === 'teglia-romana') {
    const totalMinutes = Math.max(45, Math.round(totalFermentHours * 60));
    const startTime = addHours(bakeDate, -totalFermentHours);
    let mixDate = startTime;

    if (hasPreferment && totalMinutes >= 120) {
      const prefCapMin = input.prefermentType === 'biga' ? 16 * 60 : 12 * 60;
      const prefMin = Math.min(totalMinutes - 60, Math.min(prefCapMin, Math.max(45, Math.round(totalMinutes * 0.35))));
      const prefHoursLabel = Math.round((prefMin / 60) * 10) / 10;
      const prefId = input.prefermentType === 'biga' ? 'biga_start' : 'poolish_start';
      milestones.push({
        id: prefId,
        phase: 'preferment',
        title:
          input.prefermentType === 'biga'
            ? t('schedcal.pref.biga_title')
            : t('schedcal.pref.poolish_title'),
        description:
          input.prefermentType === 'biga'
            ? t('schedcal.pref.biga_desc', { h: nf(prefHoursLabel), hyd: nf(input.bigaHydrationPercent || 45) })
            : t('schedcal.pref.poolish_desc', { h: nf(prefHoursLabel) }),
        timestamp: startTime,
        relativeHoursFromBake: relHours(startTime, bakeDate),
        temperatureTarget: `${nf(18)}°C`,
        isActionRequired: true,
      });
      mixDate = new Date(startTime.getTime() + prefMin * 60_000);
    }

    const mainMinutes = Math.max(40, Math.round((bakeDate.getTime() - mixDate.getTime()) / 60_000));
    const mixActive = mainMinutes >= 120 ? 25 : Math.max(8, Math.round(mainMinutes * 0.16));
    const staglioActive = mainMinutes >= 120 ? 10 : Math.max(5, Math.round(mainMinutes * 0.08));
    const stretchTopActive = mainMinutes >= 90 ? 15 : Math.max(5, Math.round(mainMinutes * 0.12));
    const restBudget = Math.max(12, mainMinutes - mixActive - staglioActive - stretchTopActive);

    if (useFridge && restBudget >= 30) {
      const targetFridgeMin = Math.round(fridgeHours * 60);
      const actualFridgeMin = Math.min(restBudget - 20, Math.max(10, targetFridgeMin));
      const roomRest = Math.max(15, restBudget - actualFridgeMin);
      const bulkBeforeMin = Math.min(45, Math.max(5, Math.round(roomRest * 0.2)));
      const temperMin = roomRest >= 90 ? 45 : Math.max(5, Math.round(roomRest * 0.2));
      const apprettoMin = Math.max(5, roomRest - bulkBeforeMin - temperMin);

      const fridgeInTime = new Date(mixDate.getTime() + (mixActive + bulkBeforeMin) * 60_000);
      const fridgeOutTime = new Date(fridgeInTime.getTime() + actualFridgeMin * 60_000);
      const staglioTime = new Date(fridgeOutTime.getTime() + temperMin * 60_000);

      milestones.push({
        id: 'dough_close',
        phase: 'knead',
        title: t('schedcal.teglia.mix_title'),
        description: t('schedcal.teglia.mix_desc', {
          active: fmtMin(mixActive),
          rest: fmtDuration(bulkBeforeMin),
        }),
        timestamp: mixDate,
        relativeHoursFromBake: relHours(mixDate, bakeDate),
        temperatureTarget: `${nf(input.targetDoughTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'fridge_in',
        phase: 'bulk_fridge',
        title: t('schedcal.fridge_in.title'),
        description: t('schedcal.fridge_in.desc', { h: nf(Math.round((actualFridgeMin / 60) * 10) / 10) }),
        timestamp: fridgeInTime,
        relativeHoursFromBake: relHours(fridgeInTime, bakeDate),
        temperatureTarget: `${nf(4)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'fridge_out',
        phase: 'proof_ambient',
        title: t('schedcal.fridge_out.title'),
        description: t('schedcal.fridge_out.desc'),
        timestamp: fridgeOutTime,
        relativeHoursFromBake: relHours(fridgeOutTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'staglio',
        phase: 'shaping',
        title: t('schedcal.teglia.staglio_title'),
        description: t('schedcal.teglia.staglio_desc', {
          weight: nf(input.ballWeight),
          active: fmtMin(staglioActive),
          rest: fmtDuration(apprettoMin),
        }),
        timestamp: staglioTime,
        relativeHoursFromBake: relHours(staglioTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
    } else {
      const puntataMin = Math.max(5, Math.round(restBudget * 0.35));
      const apprettoMin = Math.max(5, restBudget - puntataMin);
      const staglioTime = new Date(mixDate.getTime() + (mixActive + puntataMin) * 60_000);

      milestones.push({
        id: 'dough_close',
        phase: 'knead',
        title: t('schedcal.teglia.mix_title'),
        description: t('schedcal.teglia.mix_desc', {
          active: fmtMin(mixActive),
          rest: fmtDuration(puntataMin),
        }),
        timestamp: mixDate,
        relativeHoursFromBake: relHours(mixDate, bakeDate),
        temperatureTarget: `${nf(input.targetDoughTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'staglio',
        phase: 'shaping',
        title: t('schedcal.teglia.staglio_title'),
        description: t('schedcal.teglia.staglio_desc', {
          weight: nf(input.ballWeight),
          active: fmtMin(staglioActive),
          rest: fmtDuration(apprettoMin),
        }),
        timestamp: staglioTime,
        relativeHoursFromBake: relHours(staglioTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
    }

    const preheatTime = addHours(bakeDate, -preheatLeadHours);
    if (preheatTime.getTime() > mixDate.getTime()) {
      milestones.push({
        id: 'preheat',
        phase: 'bake',
        title: t('schedcal.preheat_title', { t: nf(style.baking.targetTempCelsius) }),
        description: t('schedcal.preheat_desc', { oven: style.baking.ovenType }),
        timestamp: preheatTime,
        relativeHoursFromBake: relHours(preheatTime, bakeDate),
        temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
        isActionRequired: true,
      });
    }
    const stretchTime = new Date(bakeDate.getTime() - stretchTopActive * 60_000);
    milestones.push({
      id: 'stretch',
      phase: 'shaping',
      title: t('schedcal.teglia.stretch_title'),
      description: t('schedcal.teglia.stretch_desc', { active: fmtMin(stretchTopActive) }),
      timestamp: stretchTime,
      relativeHoursFromBake: relHours(stretchTime, bakeDate),
      temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.push({
      id: 'bake',
      phase: 'bake',
      title: t('schedcal.bake_title', { name: style.name }),
      description: t('schedcal.teglia.bake_desc', {
        min: bakeMinStr,
        max: bakeMaxStr,
        t: nf(style.baking.targetTempCelsius),
      }),
      timestamp: bakeDate,
      relativeHoursFromBake: 0,
      temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    return milestones;
  }

  if (input.styleId === 'pinsa-romana') {
    const totalMinutes = Math.max(45, Math.round(totalFermentHours * 60));
    const startTime = addHours(bakeDate, -totalFermentHours);
    let mixDate = startTime;

    if (hasPreferment && totalMinutes >= 120) {
      const prefCapMin = input.prefermentType === 'biga' ? 16 * 60 : 12 * 60;
      const prefMin = Math.min(totalMinutes - 60, Math.min(prefCapMin, Math.max(45, Math.round(totalMinutes * 0.35))));
      const prefHoursLabel = Math.round((prefMin / 60) * 10) / 10;
      const prefId = input.prefermentType === 'biga' ? 'biga_start' : 'poolish_start';
      milestones.push({
        id: prefId,
        phase: 'preferment',
        title:
          input.prefermentType === 'biga'
            ? t('schedcal.pref.biga_title')
            : t('schedcal.pref.poolish_title'),
        description:
          input.prefermentType === 'biga'
            ? t('schedcal.pref.biga_desc', { h: nf(prefHoursLabel), hyd: nf(input.bigaHydrationPercent || 45) })
            : t('schedcal.pref.poolish_desc', { h: nf(prefHoursLabel) }),
        timestamp: startTime,
        relativeHoursFromBake: relHours(startTime, bakeDate),
        temperatureTarget: `${nf(18)}°C`,
        isActionRequired: true,
      });
      mixDate = new Date(startTime.getTime() + prefMin * 60_000);
    }

    const mainMinutes = Math.max(35, Math.round((bakeDate.getTime() - mixDate.getTime()) / 60_000));
    const mixActive = mainMinutes >= 120 ? 15 : Math.max(6, Math.round(mainMinutes * 0.14));
    const staglioActive = mainMinutes >= 120 ? 10 : Math.max(5, Math.round(mainMinutes * 0.08));
    const stretchTopActive = mainMinutes >= 90 ? 10 : Math.max(4, Math.round(mainMinutes * 0.1));
    const restBudget = Math.max(12, mainMinutes - mixActive - staglioActive - stretchTopActive);

    if (useFridge && restBudget >= 30) {
      const targetFridgeMin = Math.round(fridgeHours * 60);
      const actualFridgeMin = Math.min(restBudget - 20, Math.max(10, targetFridgeMin));
      const roomRest = Math.max(15, restBudget - actualFridgeMin);
      const bulkBeforeMin = Math.min(45, Math.max(5, Math.round(roomRest * 0.2)));
      const temperMin = roomRest >= 90 ? 30 : Math.max(5, Math.round(roomRest * 0.2));
      const apprettoMin = Math.max(5, roomRest - bulkBeforeMin - temperMin);

      const fridgeInTime = new Date(mixDate.getTime() + (mixActive + bulkBeforeMin) * 60_000);
      const fridgeOutTime = new Date(fridgeInTime.getTime() + actualFridgeMin * 60_000);
      const staglioTime = new Date(fridgeOutTime.getTime() + temperMin * 60_000);

      milestones.push({
        id: 'dough_close',
        phase: 'knead',
        title: t('schedcal.pinsa.mix_title'),
        description: t('schedcal.pinsa.mix_desc', {
          active: fmtMin(mixActive),
          rest: fmtDuration(bulkBeforeMin),
        }),
        timestamp: mixDate,
        relativeHoursFromBake: relHours(mixDate, bakeDate),
        temperatureTarget: `${nf(input.targetDoughTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'fridge_in',
        phase: 'bulk_fridge',
        title: t('schedcal.fridge_in.title'),
        description: t('schedcal.fridge_in.desc', { h: nf(Math.round((actualFridgeMin / 60) * 10) / 10) }),
        timestamp: fridgeInTime,
        relativeHoursFromBake: relHours(fridgeInTime, bakeDate),
        temperatureTarget: `${nf(4)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'fridge_out',
        phase: 'proof_ambient',
        title: t('schedcal.fridge_out.title'),
        description: t('schedcal.fridge_out.desc'),
        timestamp: fridgeOutTime,
        relativeHoursFromBake: relHours(fridgeOutTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'staglio',
        phase: 'shaping',
        title: t('schedcal.pinsa.staglio_title'),
        description: t('schedcal.pinsa.staglio_desc', {
          weight: nf(input.ballWeight),
          active: fmtMin(staglioActive),
          rest: fmtDuration(apprettoMin),
        }),
        timestamp: staglioTime,
        relativeHoursFromBake: relHours(staglioTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
    } else {
      const puntataMin = Math.max(5, Math.round(restBudget * 0.35));
      const apprettoMin = Math.max(5, restBudget - puntataMin);
      const staglioTime = new Date(mixDate.getTime() + (mixActive + puntataMin) * 60_000);

      milestones.push({
        id: 'dough_close',
        phase: 'knead',
        title: t('schedcal.pinsa.mix_title'),
        description: t('schedcal.pinsa.mix_desc', {
          active: fmtMin(mixActive),
          rest: fmtDuration(puntataMin),
        }),
        timestamp: mixDate,
        relativeHoursFromBake: relHours(mixDate, bakeDate),
        temperatureTarget: `${nf(input.targetDoughTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'staglio',
        phase: 'shaping',
        title: t('schedcal.pinsa.staglio_title'),
        description: t('schedcal.pinsa.staglio_desc', {
          weight: nf(input.ballWeight),
          active: fmtMin(staglioActive),
          rest: fmtDuration(apprettoMin),
        }),
        timestamp: staglioTime,
        relativeHoursFromBake: relHours(staglioTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
    }

    const preheatTime = addHours(bakeDate, -preheatLeadHours);
    if (preheatTime.getTime() > mixDate.getTime()) {
      milestones.push({
        id: 'preheat',
        phase: 'bake',
        title: t('schedcal.preheat_title', { t: nf(style.baking.targetTempCelsius) }),
        description: t('schedcal.preheat_desc', { oven: style.baking.ovenType }),
        timestamp: preheatTime,
        relativeHoursFromBake: relHours(preheatTime, bakeDate),
        temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
        isActionRequired: true,
      });
    }
    const stretchTime = new Date(bakeDate.getTime() - stretchTopActive * 60_000);
    milestones.push({
      id: 'stretch',
      phase: 'shaping',
      title: t('schedcal.pinsa.stretch_title'),
      description: t('schedcal.pinsa.stretch_desc', { active: fmtMin(stretchTopActive) }),
      timestamp: stretchTime,
      relativeHoursFromBake: relHours(stretchTime, bakeDate),
      temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.push({
      id: 'bake',
      phase: 'bake',
      title: t('schedcal.bake_title', { name: style.name }),
      description: t('schedcal.pinsa.bake_desc', {
        min: bakeMinStr,
        max: bakeMaxStr,
        t: nf(style.baking.targetTempCelsius),
      }),
      timestamp: bakeDate,
      relativeHoursFromBake: 0,
      temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    return milestones;
  }

  if (input.styleId === 'padellino-torinese') {
    const totalMinutes = Math.max(40, Math.round(totalFermentHours * 60));
    const startTime = addHours(bakeDate, -totalFermentHours);
    let mixDate = startTime;

    if (hasPreferment && totalMinutes >= 120) {
      const prefCapMin = input.prefermentType === 'biga' ? 16 * 60 : 12 * 60;
      const prefMin = Math.min(totalMinutes - 60, Math.min(prefCapMin, Math.max(45, Math.round(totalMinutes * 0.35))));
      const prefHoursLabel = Math.round((prefMin / 60) * 10) / 10;
      const prefId = input.prefermentType === 'biga' ? 'biga_start' : 'poolish_start';
      milestones.push({
        id: prefId,
        phase: 'preferment',
        title:
          input.prefermentType === 'biga'
            ? t('schedcal.pref.biga_title')
            : t('schedcal.pref.poolish_title'),
        description:
          input.prefermentType === 'biga'
            ? t('schedcal.pref.biga_desc', { h: nf(prefHoursLabel), hyd: nf(input.bigaHydrationPercent || 45) })
            : t('schedcal.pref.poolish_desc', { h: nf(prefHoursLabel) }),
        timestamp: startTime,
        relativeHoursFromBake: relHours(startTime, bakeDate),
        temperatureTarget: `${nf(18)}°C`,
        isActionRequired: true,
      });
      mixDate = new Date(startTime.getTime() + prefMin * 60_000);
    }

    const mainMinutes = Math.max(35, Math.round((bakeDate.getTime() - mixDate.getTime()) / 60_000));
    const mixActive = mainMinutes >= 120 ? 15 : Math.max(6, Math.round(mainMinutes * 0.14));
    const staglioActive = mainMinutes >= 120 ? 12 : Math.max(5, Math.round(mainMinutes * 0.1));
    const stretchTopActive = mainMinutes >= 90 ? 8 : Math.max(4, Math.round(mainMinutes * 0.08));
    const restBudget = Math.max(12, mainMinutes - mixActive - staglioActive - stretchTopActive);

    if (useFridge && restBudget >= 30) {
      const targetFridgeMin = Math.round(fridgeHours * 60);
      const actualFridgeMin = Math.min(restBudget - 20, Math.max(10, targetFridgeMin));
      const roomRest = Math.max(15, restBudget - actualFridgeMin);
      const bulkBeforeMin = Math.min(45, Math.max(5, Math.round(roomRest * 0.25)));
      const temperMin = roomRest >= 90 ? 30 : Math.max(5, Math.round(roomRest * 0.2));
      const apprettoMin = Math.max(5, roomRest - bulkBeforeMin - temperMin);

      const fridgeInTime = new Date(mixDate.getTime() + (mixActive + bulkBeforeMin) * 60_000);
      const fridgeOutTime = new Date(fridgeInTime.getTime() + actualFridgeMin * 60_000);
      const staglioTime = new Date(fridgeOutTime.getTime() + temperMin * 60_000);

      milestones.push({
        id: 'dough_close',
        phase: 'knead',
        title: t('schedcal.padellino.mix_title'),
        description: t('schedcal.padellino.mix_desc', {
          active: fmtMin(mixActive),
          rest: fmtDuration(bulkBeforeMin),
        }),
        timestamp: mixDate,
        relativeHoursFromBake: relHours(mixDate, bakeDate),
        temperatureTarget: `${nf(input.targetDoughTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'fridge_in',
        phase: 'bulk_fridge',
        title: t('schedcal.fridge_in.title'),
        description: t('schedcal.fridge_in.desc', { h: nf(Math.round((actualFridgeMin / 60) * 10) / 10) }),
        timestamp: fridgeInTime,
        relativeHoursFromBake: relHours(fridgeInTime, bakeDate),
        temperatureTarget: `${nf(4)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'fridge_out',
        phase: 'proof_ambient',
        title: t('schedcal.fridge_out.title'),
        description: t('schedcal.fridge_out.desc'),
        timestamp: fridgeOutTime,
        relativeHoursFromBake: relHours(fridgeOutTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'staglio',
        phase: 'shaping',
        title: t('schedcal.padellino.staglio_title'),
        description: t('schedcal.padellino.staglio_desc', {
          weight: nf(input.ballWeight),
          active: fmtMin(staglioActive),
          rest: fmtDuration(apprettoMin),
        }),
        timestamp: staglioTime,
        relativeHoursFromBake: relHours(staglioTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
    } else {
      const puntataMin = Math.max(5, Math.round(restBudget * 0.35));
      const apprettoMin = Math.max(5, restBudget - puntataMin);
      const staglioTime = new Date(mixDate.getTime() + (mixActive + puntataMin) * 60_000);

      milestones.push({
        id: 'dough_close',
        phase: 'knead',
        title: t('schedcal.padellino.mix_title'),
        description: t('schedcal.padellino.mix_desc', {
          active: fmtMin(mixActive),
          rest: fmtDuration(puntataMin),
        }),
        timestamp: mixDate,
        relativeHoursFromBake: relHours(mixDate, bakeDate),
        temperatureTarget: `${nf(input.targetDoughTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'staglio',
        phase: 'shaping',
        title: t('schedcal.padellino.staglio_title'),
        description: t('schedcal.padellino.staglio_desc', {
          weight: nf(input.ballWeight),
          active: fmtMin(staglioActive),
          rest: fmtDuration(apprettoMin),
        }),
        timestamp: staglioTime,
        relativeHoursFromBake: relHours(staglioTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
    }

    const preheatTime = addHours(bakeDate, -preheatLeadHours);
    if (preheatTime.getTime() > mixDate.getTime()) {
      milestones.push({
        id: 'preheat',
        phase: 'bake',
        title: t('schedcal.preheat_title', { t: nf(style.baking.targetTempCelsius) }),
        description: t('schedcal.preheat_desc', { oven: style.baking.ovenType }),
        timestamp: preheatTime,
        relativeHoursFromBake: relHours(preheatTime, bakeDate),
        temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
        isActionRequired: true,
      });
    }
    const stretchTime = new Date(bakeDate.getTime() - stretchTopActive * 60_000);
    milestones.push({
      id: 'stretch',
      phase: 'shaping',
      title: t('schedcal.padellino.stretch_title'),
      description: t('schedcal.padellino.stretch_desc', { active: fmtMin(stretchTopActive) }),
      timestamp: stretchTime,
      relativeHoursFromBake: relHours(stretchTime, bakeDate),
      temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.push({
      id: 'bake',
      phase: 'bake',
      title: t('schedcal.bake_title', { name: style.name }),
      description: t('schedcal.padellino.bake_desc', {
        min: bakeMinStr,
        max: bakeMaxStr,
        t: nf(style.baking.targetTempCelsius),
      }),
      timestamp: bakeDate,
      relativeHoursFromBake: 0,
      temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    return milestones;
  }

  if (input.styleId === 'tonda-romana') {
    const totalMinutes = Math.max(40, Math.round(totalFermentHours * 60));
    const startTime = addHours(bakeDate, -totalFermentHours);
    let mixDate = startTime;

    if (hasPreferment && totalMinutes >= 120) {
      const prefCapMin = input.prefermentType === 'biga' ? 16 * 60 : 12 * 60;
      const prefMin = Math.min(totalMinutes - 60, Math.min(prefCapMin, Math.max(45, Math.round(totalMinutes * 0.35))));
      const prefHoursLabel = Math.round((prefMin / 60) * 10) / 10;
      const prefId = input.prefermentType === 'biga' ? 'biga_start' : 'poolish_start';
      milestones.push({
        id: prefId,
        phase: 'preferment',
        title:
          input.prefermentType === 'biga'
            ? t('schedcal.pref.biga_title')
            : t('schedcal.pref.poolish_title'),
        description:
          input.prefermentType === 'biga'
            ? t('schedcal.pref.biga_desc', { h: nf(prefHoursLabel), hyd: nf(input.bigaHydrationPercent || 45) })
            : t('schedcal.pref.poolish_desc', { h: nf(prefHoursLabel) }),
        timestamp: startTime,
        relativeHoursFromBake: relHours(startTime, bakeDate),
        temperatureTarget: `${nf(18)}°C`,
        isActionRequired: true,
      });
      mixDate = new Date(startTime.getTime() + prefMin * 60_000);
    }

    const mainMinutes = Math.max(35, Math.round((bakeDate.getTime() - mixDate.getTime()) / 60_000));
    const mixActive = mainMinutes >= 120 ? 15 : Math.max(6, Math.round(mainMinutes * 0.14));
    const staglioActive = mainMinutes >= 120 ? 10 : Math.max(5, Math.round(mainMinutes * 0.1));
    const stretchTopActive = mainMinutes >= 90 ? 10 : Math.max(4, Math.round(mainMinutes * 0.1));
    const restBudget = Math.max(10, mainMinutes - mixActive - staglioActive - stretchTopActive);

    if (useFridge && restBudget >= 30) {
      const targetFridgeMin = Math.round(fridgeHours * 60);
      const actualFridgeMin = Math.min(restBudget - 20, Math.max(10, targetFridgeMin));
      const roomRest = Math.max(15, restBudget - actualFridgeMin);
      const bulkBeforeMin = roomRest >= 60 ? 20 : Math.max(5, Math.round(roomRest * 0.25));
      const postStaglioRest = Math.max(10, roomRest - bulkBeforeMin);
      const temperMin = Math.min(30, Math.round(postStaglioRest * 0.3));
      const postFridgeProof = Math.max(5, postStaglioRest - temperMin);

      // Disciplinare A.P.R.: ~20 min riposo massa -> pezzatura 170-190 g -> frigo >= 24h
      const staglioTime = new Date(mixDate.getTime() + (mixActive + bulkBeforeMin) * 60_000);
      const fridgeInTime = new Date(staglioTime.getTime() + staglioActive * 60_000);
      const fridgeOutTime = new Date(fridgeInTime.getTime() + actualFridgeMin * 60_000);

      milestones.push({
        id: 'dough_close',
        phase: 'knead',
        title: t('schedcal.tonda.mix_title'),
        description: t('schedcal.tonda.mix_desc', {
          active: fmtMin(mixActive),
          t: nf(input.targetDoughTempCelsius),
          rest: fmtDuration(bulkBeforeMin),
        }),
        timestamp: mixDate,
        relativeHoursFromBake: relHours(mixDate, bakeDate),
        temperatureTarget: `${nf(input.targetDoughTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'staglio',
        phase: 'shaping',
        title: t('schedcal.tonda.staglio_title'),
        description: t('schedcal.tonda.staglio_desc', {
          weight: nf(input.ballWeight),
          active: fmtMin(staglioActive),
          rest: fmtDuration(postFridgeProof),
        }),
        timestamp: staglioTime,
        relativeHoursFromBake: relHours(staglioTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'fridge_in',
        phase: 'bulk_fridge',
        title: t('schedcal.fridge_in.title'),
        description: t('schedcal.fridge_in.desc', { h: nf(Math.round((actualFridgeMin / 60) * 10) / 10) }),
        timestamp: fridgeInTime,
        relativeHoursFromBake: relHours(fridgeInTime, bakeDate),
        temperatureTarget: `${nf(4)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'fridge_out',
        phase: 'proof_ambient',
        title: t('schedcal.fridge_out.title'),
        description: t('schedcal.fridge_out.desc'),
        timestamp: fridgeOutTime,
        relativeHoursFromBake: relHours(fridgeOutTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
    } else {
      const puntataMin = restBudget >= 90 ? 20 : Math.max(5, Math.round(restBudget * 0.2));
      const apprettoMin = Math.max(5, restBudget - puntataMin);
      const staglioTime = new Date(mixDate.getTime() + (mixActive + puntataMin) * 60_000);

      milestones.push({
        id: 'dough_close',
        phase: 'knead',
        title: t('schedcal.tonda.mix_title'),
        description: t('schedcal.tonda.mix_desc', {
          active: fmtMin(mixActive),
          t: nf(input.targetDoughTempCelsius),
          rest: fmtDuration(puntataMin),
        }),
        timestamp: mixDate,
        relativeHoursFromBake: relHours(mixDate, bakeDate),
        temperatureTarget: `${nf(input.targetDoughTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'staglio',
        phase: 'shaping',
        title: t('schedcal.tonda.staglio_title'),
        description: t('schedcal.tonda.staglio_desc', {
          weight: nf(input.ballWeight),
          active: fmtMin(staglioActive),
          rest: fmtDuration(apprettoMin),
        }),
        timestamp: staglioTime,
        relativeHoursFromBake: relHours(staglioTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
    }

    const preheatTime = addHours(bakeDate, -preheatLeadHours);
    if (preheatTime.getTime() > mixDate.getTime()) {
      milestones.push({
        id: 'preheat',
        phase: 'bake',
        title: t('schedcal.preheat_title', { t: nf(style.baking.targetTempCelsius) }),
        description: t('schedcal.preheat_desc', { oven: style.baking.ovenType }),
        timestamp: preheatTime,
        relativeHoursFromBake: relHours(preheatTime, bakeDate),
        temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
        isActionRequired: true,
      });
    }
    const stretchTime = new Date(bakeDate.getTime() - stretchTopActive * 60_000);
    milestones.push({
      id: 'stretch',
      phase: 'shaping',
      title: t('schedcal.tonda.stretch_title'),
      description: t('schedcal.tonda.stretch_desc', { active: fmtMin(stretchTopActive) }),
      timestamp: stretchTime,
      relativeHoursFromBake: relHours(stretchTime, bakeDate),
      temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.push({
      id: 'bake',
      phase: 'bake',
      title: t('schedcal.bake_title', { name: style.name }),
      description: t('schedcal.tonda.bake_desc', {
        min: bakeMinStr,
        max: bakeMaxStr,
        t: nf(style.baking.targetTempCelsius),
      }),
      timestamp: bakeDate,
      relativeHoursFromBake: 0,
      temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    return milestones;
  }

  if (input.styleId === 'focaccia-genovese') {
    const totalMinutes = Math.max(40, Math.round(totalFermentHours * 60));
    const startTime = addHours(bakeDate, -totalFermentHours);
    let mixDate = startTime;

    if (hasPreferment && totalMinutes >= 120) {
      const prefCapMin = input.prefermentType === 'biga' ? 16 * 60 : 12 * 60;
      const prefMin = Math.min(totalMinutes - 60, Math.min(prefCapMin, Math.max(45, Math.round(totalMinutes * 0.35))));
      const prefHoursLabel = Math.round((prefMin / 60) * 10) / 10;
      const prefId = input.prefermentType === 'biga' ? 'biga_start' : 'poolish_start';
      milestones.push({
        id: prefId,
        phase: 'preferment',
        title:
          input.prefermentType === 'biga'
            ? t('schedcal.pref.biga_title')
            : t('schedcal.pref.poolish_title'),
        description:
          input.prefermentType === 'biga'
            ? t('schedcal.pref.biga_desc', { h: nf(prefHoursLabel), hyd: nf(input.bigaHydrationPercent || 45) })
            : t('schedcal.pref.poolish_desc', { h: nf(prefHoursLabel) }),
        timestamp: startTime,
        relativeHoursFromBake: relHours(startTime, bakeDate),
        temperatureTarget: `${nf(18)}°C`,
        isActionRequired: true,
      });
      mixDate = new Date(startTime.getTime() + prefMin * 60_000);
    }

    const mainMinutes = Math.max(35, Math.round((bakeDate.getTime() - mixDate.getTime()) / 60_000));
    const mixActive = mainMinutes >= 120 ? 15 : Math.max(6, Math.round(mainMinutes * 0.14));
    const staglioActive = mainMinutes >= 120 ? 10 : Math.max(5, Math.round(mainMinutes * 0.08));
    const stretchTopActive = mainMinutes >= 120 ? 10 : Math.max(4, Math.round(mainMinutes * 0.08));
    const restBudget = Math.max(12, mainMinutes - mixActive - staglioActive - stretchTopActive);

    let finalProofMin = 20;

    if (useFridge && restBudget >= 45) {
      const targetFridgeMin = Math.round(fridgeHours * 60);
      const actualFridgeMin = Math.min(restBudget - 30, Math.max(10, targetFridgeMin));
      const roomRest = Math.max(25, restBudget - actualFridgeMin);
      const firstRestMin = Math.min(45, Math.max(5, Math.round(roomRest * 0.2)));
      const temperMin = Math.min(20, Math.max(5, Math.round(roomRest * 0.12)));
      const afterFridgeRoom = Math.max(10, roomRest - firstRestMin - temperMin);
      const panRelaxMin = Math.max(5, Math.round(afterFridgeRoom * 0.4));
      finalProofMin = Math.max(5, afterFridgeRoom - panRelaxMin);

      const fridgeInTime = new Date(mixDate.getTime() + (mixActive + firstRestMin) * 60_000);
      const fridgeOutTime = new Date(fridgeInTime.getTime() + actualFridgeMin * 60_000);
      const staglioTime = new Date(fridgeOutTime.getTime() + temperMin * 60_000);

      milestones.push({
        id: 'dough_close',
        phase: 'knead',
        title: t('schedcal.genovese.mix_title'),
        description: t('schedcal.genovese.mix_desc', {
          active: fmtMin(mixActive),
          rest: fmtDuration(firstRestMin),
        }),
        timestamp: mixDate,
        relativeHoursFromBake: relHours(mixDate, bakeDate),
        temperatureTarget: `${nf(22)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'fridge_in',
        phase: 'bulk_fridge',
        title: t('schedcal.fridge_in.title'),
        description: t('schedcal.fridge_in.desc', { h: nf(Math.round((actualFridgeMin / 60) * 10) / 10) }),
        timestamp: fridgeInTime,
        relativeHoursFromBake: relHours(fridgeInTime, bakeDate),
        temperatureTarget: `${nf(4)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'fridge_out',
        phase: 'proof_ambient',
        title: t('schedcal.fridge_out.title'),
        description: t('schedcal.fridge_out.desc'),
        timestamp: fridgeOutTime,
        relativeHoursFromBake: relHours(fridgeOutTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'staglio',
        phase: 'shaping',
        title: t('schedcal.genovese.staglio_title'),
        description: t('schedcal.genovese.staglio_desc', {
          weight: nf(input.ballWeight),
          active: fmtMin(staglioActive),
          rest: fmtDuration(panRelaxMin),
        }),
        timestamp: staglioTime,
        relativeHoursFromBake: relHours(staglioTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
    } else {
      // Sequenza Unioncamere Liguria: riposo 30m con piega -> pezzatura + riposo in teglia -> spianamento/salamoia/fossette + lievitazione finale
      const firstRestMin = Math.max(5, Math.round(restBudget * 0.28));
      const panRelaxMin = Math.max(5, Math.round(restBudget * 0.22));
      finalProofMin = Math.max(5, restBudget - firstRestMin - panRelaxMin);
      const staglioTime = new Date(mixDate.getTime() + (mixActive + firstRestMin) * 60_000);

      milestones.push({
        id: 'dough_close',
        phase: 'knead',
        title: t('schedcal.genovese.mix_title'),
        description: t('schedcal.genovese.mix_desc', {
          active: fmtMin(mixActive),
          rest: fmtDuration(firstRestMin),
        }),
        timestamp: mixDate,
        relativeHoursFromBake: relHours(mixDate, bakeDate),
        temperatureTarget: `${nf(22)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'staglio',
        phase: 'shaping',
        title: t('schedcal.genovese.staglio_title'),
        description: t('schedcal.genovese.staglio_desc', {
          weight: nf(input.ballWeight),
          active: fmtMin(staglioActive),
          rest: fmtDuration(panRelaxMin),
        }),
        timestamp: staglioTime,
        relativeHoursFromBake: relHours(staglioTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
    }

    const preheatTime = addHours(bakeDate, -preheatLeadHours);
    if (preheatTime.getTime() > mixDate.getTime()) {
      milestones.push({
        id: 'preheat',
        phase: 'bake',
        title: t('schedcal.preheat_title', { t: nf(style.baking.targetTempCelsius) }),
        description: t('schedcal.preheat_desc', { oven: style.baking.ovenType }),
        timestamp: preheatTime,
        relativeHoursFromBake: relHours(preheatTime, bakeDate),
        temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
        isActionRequired: true,
      });
    }
    const stretchTime = new Date(bakeDate.getTime() - (stretchTopActive + finalProofMin) * 60_000);
    milestones.push({
      id: 'stretch',
      phase: 'shaping',
      title: t('schedcal.genovese.stretch_title'),
      description: t('schedcal.genovese.stretch_desc', {
        active: fmtMin(stretchTopActive),
        rest: fmtDuration(finalProofMin),
      }),
      timestamp: stretchTime,
      relativeHoursFromBake: relHours(stretchTime, bakeDate),
      temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.push({
      id: 'bake',
      phase: 'bake',
      title: t('schedcal.bake_title', { name: style.name }),
      description: t('schedcal.genovese.bake_desc', {
        min: bakeMinStr,
        max: bakeMaxStr,
        t: nf(style.baking.targetTempCelsius),
      }),
      timestamp: bakeDate,
      relativeHoursFromBake: 0,
      temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    return milestones;
  }

  if (input.styleId === 'sfincione-palermitano') {
    const totalMinutes = Math.max(40, Math.round(totalFermentHours * 60));
    const startTime = addHours(bakeDate, -totalFermentHours);
    let mixDate = startTime;

    if (hasPreferment && totalMinutes >= 120) {
      const prefCapMin = input.prefermentType === 'biga' ? 16 * 60 : 12 * 60;
      const prefMin = Math.min(totalMinutes - 60, Math.min(prefCapMin, Math.max(45, Math.round(totalMinutes * 0.35))));
      const prefHoursLabel = Math.round((prefMin / 60) * 10) / 10;
      const prefId = input.prefermentType === 'biga' ? 'biga_start' : 'poolish_start';
      milestones.push({
        id: prefId,
        phase: 'preferment',
        title:
          input.prefermentType === 'biga'
            ? t('schedcal.pref.biga_title')
            : t('schedcal.pref.poolish_title'),
        description:
          input.prefermentType === 'biga'
            ? t('schedcal.pref.biga_desc', { h: nf(prefHoursLabel), hyd: nf(input.bigaHydrationPercent || 45) })
            : t('schedcal.pref.poolish_desc', { h: nf(prefHoursLabel) }),
        timestamp: startTime,
        relativeHoursFromBake: relHours(startTime, bakeDate),
        temperatureTarget: `${nf(18)}°C`,
        isActionRequired: true,
      });
      mixDate = new Date(startTime.getTime() + prefMin * 60_000);
    }

    const mainMinutes = Math.max(35, Math.round((bakeDate.getTime() - mixDate.getTime()) / 60_000));
    const mixActive = mainMinutes >= 120 ? 15 : Math.max(6, Math.round(mainMinutes * 0.14));
    const stretchTopActive = mainMinutes >= 120 ? 15 : Math.max(6, Math.round(mainMinutes * 0.12));
    const restBudget = Math.max(12, mainMinutes - mixActive - stretchTopActive);

    let panRestAfterTopMin = 30;

    if (useFridge && restBudget >= 45) {
      const targetFridgeMin = Math.round(fridgeHours * 60);
      const actualFridgeMin = Math.min(restBudget - 30, Math.max(10, targetFridgeMin));
      const roomRest = Math.max(25, restBudget - actualFridgeMin);
      const bulkBeforeMin = Math.min(60, Math.max(5, Math.round(roomRest * 0.35)));
      const temperMin = roomRest >= 90 ? 30 : Math.max(5, Math.round(roomRest * 0.25));
      panRestAfterTopMin = Math.max(10, roomRest - bulkBeforeMin - temperMin);

      const fridgeInTime = new Date(mixDate.getTime() + (mixActive + bulkBeforeMin) * 60_000);
      const fridgeOutTime = new Date(fridgeInTime.getTime() + actualFridgeMin * 60_000);

      milestones.push({
        id: 'dough_close',
        phase: 'knead',
        title: t('schedcal.sfincione.mix_title'),
        description: t('schedcal.sfincione.mix_desc', {
          active: fmtMin(mixActive),
          rest: fmtDuration(bulkBeforeMin),
        }),
        timestamp: mixDate,
        relativeHoursFromBake: relHours(mixDate, bakeDate),
        temperatureTarget: `${nf(input.targetDoughTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'fridge_in',
        phase: 'bulk_fridge',
        title: t('schedcal.fridge_in.title'),
        description: t('schedcal.fridge_in.desc', { h: nf(Math.round((actualFridgeMin / 60) * 10) / 10) }),
        timestamp: fridgeInTime,
        relativeHoursFromBake: relHours(fridgeInTime, bakeDate),
        temperatureTarget: `${nf(4)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'fridge_out',
        phase: 'proof_ambient',
        title: t('schedcal.fridge_out.title'),
        description: t('schedcal.fridge_out.desc'),
        timestamp: fridgeOutTime,
        relativeHoursFromBake: relHours(fridgeOutTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
    } else {
      // Scheda PAT Sicilia: lievitazione in massa >= 3 ore, poi stesura/condimento e riposo 30 min prima di infornare
      panRestAfterTopMin = restBudget >= 90 ? 30 : Math.max(5, Math.round(restBudget * 0.2));
      const bulkMin = Math.max(5, restBudget - panRestAfterTopMin);

      milestones.push({
        id: 'dough_close',
        phase: 'knead',
        title: t('schedcal.sfincione.mix_title'),
        description: t('schedcal.sfincione.mix_desc', {
          active: fmtMin(mixActive),
          rest: fmtDuration(bulkMin),
        }),
        timestamp: mixDate,
        relativeHoursFromBake: relHours(mixDate, bakeDate),
        temperatureTarget: `${nf(input.targetDoughTempCelsius)}°C`,
        isActionRequired: true,
      });
    }

    const preheatTime = addHours(bakeDate, -preheatLeadHours);
    if (preheatTime.getTime() > mixDate.getTime()) {
      milestones.push({
        id: 'preheat',
        phase: 'bake',
        title: t('schedcal.preheat_title', { t: nf(style.baking.targetTempCelsius) }),
        description: t('schedcal.preheat_desc', { oven: style.baking.ovenType }),
        timestamp: preheatTime,
        relativeHoursFromBake: relHours(preheatTime, bakeDate),
        temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
        isActionRequired: true,
      });
    }
    const stretchTime = new Date(bakeDate.getTime() - (stretchTopActive + panRestAfterTopMin) * 60_000);
    milestones.push({
      id: 'stretch',
      phase: 'shaping',
      title: t('schedcal.sfincione.stretch_title'),
      description: t('schedcal.sfincione.stretch_desc', {
        weight: nf(input.ballWeight),
        active: fmtMin(stretchTopActive),
        rest: fmtDuration(panRestAfterTopMin),
      }),
      timestamp: stretchTime,
      relativeHoursFromBake: relHours(stretchTime, bakeDate),
      temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.push({
      id: 'bake',
      phase: 'bake',
      title: t('schedcal.bake_title', { name: style.name }),
      description: t('schedcal.sfincione.bake_desc', {
        min: bakeMinStr,
        max: bakeMaxStr,
        t: nf(style.baking.targetTempCelsius),
      }),
      timestamp: bakeDate,
      relativeHoursFromBake: 0,
      temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    return milestones;
  }

  if (input.styleId === 'ciabatta-italiana') {
    const totalMinutes = Math.max(45, Math.round(totalFermentHours * 60));
    const startTime = addHours(bakeDate, -totalFermentHours);
    let mixDate = startTime;

    if (hasPreferment && totalMinutes >= 120) {
      // Mulino Padano: biga 16-22 ore a 18-19°C dentro la finestra scelta dall'utente
      const prefCapMin = input.prefermentType === 'biga' ? 20 * 60 : 14 * 60;
      const prefShare = useFridge ? 0.35 : 0.85;
      const minMainReserve = totalMinutes >= 210 ? 120 : 60;
      const prefMin = Math.min(
        totalMinutes - minMainReserve,
        Math.min(prefCapMin, Math.max(45, Math.round(totalMinutes * prefShare)))
      );
      const prefHoursLabel = Math.round((prefMin / 60) * 10) / 10;
      const prefId = input.prefermentType === 'biga' ? 'biga_start' : 'poolish_start';
      milestones.push({
        id: prefId,
        phase: 'preferment',
        title:
          input.prefermentType === 'biga'
            ? t('schedcal.pref.biga_title')
            : t('schedcal.pref.poolish_title'),
        description:
          input.prefermentType === 'biga'
            ? t('schedcal.pref.biga_desc', { h: nf(prefHoursLabel), hyd: nf(input.bigaHydrationPercent || 45) })
            : t('schedcal.pref.poolish_desc', { h: nf(prefHoursLabel) }),
        timestamp: startTime,
        relativeHoursFromBake: relHours(startTime, bakeDate),
        temperatureTarget: `${nf(18)}°C`,
        isActionRequired: true,
      });
      mixDate = new Date(startTime.getTime() + prefMin * 60_000);
    }

    const mainMinutes = Math.max(40, Math.round((bakeDate.getTime() - mixDate.getTime()) / 60_000));
    const mixActive = mainMinutes >= 90 ? 17 : Math.max(8, Math.round(mainMinutes * 0.16));
    const staglioActive = mainMinutes >= 90 ? 10 : Math.max(5, Math.round(mainMinutes * 0.1));
    const restBudget = Math.max(12, mainMinutes - mixActive - staglioActive);

    if (useFridge && restBudget >= 30) {
      const targetFridgeMin = Math.round(fridgeHours * 60);
      const actualFridgeMin = Math.min(restBudget - 20, Math.max(10, targetFridgeMin));
      const roomRest = Math.max(15, restBudget - actualFridgeMin);
      const bulkBeforeMin = Math.min(50, Math.max(5, Math.round(roomRest * 0.3)));
      const temperMin = roomRest >= 90 ? 30 : Math.max(5, Math.round(roomRest * 0.2));
      const apprettoMin = Math.max(5, roomRest - bulkBeforeMin - temperMin);

      const fridgeInTime = new Date(mixDate.getTime() + (mixActive + bulkBeforeMin) * 60_000);
      const fridgeOutTime = new Date(fridgeInTime.getTime() + actualFridgeMin * 60_000);
      const staglioTime = new Date(fridgeOutTime.getTime() + temperMin * 60_000);

      milestones.push({
        id: 'dough_close',
        phase: 'knead',
        title: hasPreferment ? t('schedcal.ciabatta.mix_refresh_title') : t('schedcal.ciabatta.mix_direct_title'),
        description: hasPreferment
          ? t('schedcal.ciabatta.mix_refresh_desc', {
              active: fmtMin(mixActive),
              t: nf(input.targetDoughTempCelsius),
              rest: fmtDuration(bulkBeforeMin),
            })
          : t('schedcal.ciabatta.mix_direct_desc', {
              active: fmtMin(mixActive),
              t: nf(input.targetDoughTempCelsius),
              rest: fmtDuration(bulkBeforeMin),
            }),
        timestamp: mixDate,
        relativeHoursFromBake: relHours(mixDate, bakeDate),
        temperatureTarget: `${nf(input.targetDoughTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'fridge_in',
        phase: 'bulk_fridge',
        title: t('schedcal.fridge_in.title'),
        description: t('schedcal.fridge_in.desc', { h: nf(Math.round((actualFridgeMin / 60) * 10) / 10) }),
        timestamp: fridgeInTime,
        relativeHoursFromBake: relHours(fridgeInTime, bakeDate),
        temperatureTarget: `${nf(4)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'fridge_out',
        phase: 'proof_ambient',
        title: t('schedcal.fridge_out.title'),
        description: t('schedcal.fridge_out.desc'),
        timestamp: fridgeOutTime,
        relativeHoursFromBake: relHours(fridgeOutTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'staglio',
        phase: 'shaping',
        title: t('schedcal.ciabatta.staglio_title'),
        description: t('schedcal.ciabatta.staglio_desc', {
          weight: nf(input.ballWeight),
          active: fmtMin(staglioActive),
          rest: fmtDuration(apprettoMin),
        }),
        timestamp: staglioTime,
        relativeHoursFromBake: relHours(staglioTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
    } else {
      // Mulino Padano: puntata 45-60 min -> taglio su banco infarinato -> appretto 45-60 min
      const puntataMin = Math.max(5, Math.round(restBudget * 0.5));
      const apprettoMin = Math.max(5, restBudget - puntataMin);
      const staglioTime = new Date(mixDate.getTime() + (mixActive + puntataMin) * 60_000);

      milestones.push({
        id: 'dough_close',
        phase: 'knead',
        title: hasPreferment ? t('schedcal.ciabatta.mix_refresh_title') : t('schedcal.ciabatta.mix_direct_title'),
        description: hasPreferment
          ? t('schedcal.ciabatta.mix_refresh_desc', {
              active: fmtMin(mixActive),
              t: nf(input.targetDoughTempCelsius),
              rest: fmtDuration(puntataMin),
            })
          : t('schedcal.ciabatta.mix_direct_desc', {
              active: fmtMin(mixActive),
              t: nf(input.targetDoughTempCelsius),
              rest: fmtDuration(puntataMin),
            }),
        timestamp: mixDate,
        relativeHoursFromBake: relHours(mixDate, bakeDate),
        temperatureTarget: `${nf(input.targetDoughTempCelsius)}°C`,
        isActionRequired: true,
      });
      milestones.push({
        id: 'staglio',
        phase: 'shaping',
        title: t('schedcal.ciabatta.staglio_title'),
        description: t('schedcal.ciabatta.staglio_desc', {
          weight: nf(input.ballWeight),
          active: fmtMin(staglioActive),
          rest: fmtDuration(apprettoMin),
        }),
        timestamp: staglioTime,
        relativeHoursFromBake: relHours(staglioTime, bakeDate),
        temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
        isActionRequired: true,
      });
    }

    const preheatTime = addHours(bakeDate, -preheatLeadHours);
    if (preheatTime.getTime() > mixDate.getTime()) {
      milestones.push({
        id: 'preheat',
        phase: 'bake',
        title: t('schedcal.preheat_title', { t: nf(style.baking.targetTempCelsius) }),
        description: t('schedcal.preheat_desc', { oven: style.baking.ovenType }),
        timestamp: preheatTime,
        relativeHoursFromBake: relHours(preheatTime, bakeDate),
        temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
        isActionRequired: true,
      });
    }
    milestones.push({
      id: 'bake',
      phase: 'bake',
      title: t('schedcal.bake_title', { name: style.name }),
      description: t('schedcal.ciabatta.bake_desc', {
        min: bakeMinStr,
        max: bakeMaxStr,
        t: nf(style.baking.targetTempCelsius),
      }),
      timestamp: bakeDate,
      relativeHoursFromBake: 0,
      temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    return milestones;
  }

  if (isUnleavened) {
    const mixTime = addHours(bakeDate, -Math.max(1, totalFermentHours));
    const restTime = addHours(mixTime, Math.max(0.25, totalFermentHours * 0.6));
    const preheatTime = addHours(bakeDate, -preheatLeadHours);

    milestones.push({
      id: 'dough_close',
      phase: 'knead',
      title: t('schedcal.unleavened.mix_title'),
      description: t('schedcal.unleavened.mix_desc', { name: style.name }),
      timestamp: mixTime,
      relativeHoursFromBake: relHours(mixTime, bakeDate),
      temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.push({
      id: 'staglio',
      phase: 'proof_ambient',
      title: t('schedcal.unleavened.rest_title'),
      description: t('schedcal.unleavened.rest_desc'),
      timestamp: restTime,
      relativeHoursFromBake: relHours(restTime, bakeDate),
      temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
      isActionRequired: false,
    });
    milestones.push({
      id: 'preheat',
      phase: 'bake',
      title: t('schedcal.preheat_title', { t: nf(style.baking.targetTempCelsius) }),
      description: t('schedcal.preheat_desc', { oven: style.baking.ovenType }),
      timestamp: preheatTime,
      relativeHoursFromBake: relHours(preheatTime, bakeDate),
      temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
      isActionRequired: true,
    });
    milestones.push({
      id: 'bake',
      phase: 'bake',
      title: t('schedcal.bake_title', { name: style.name }),
      description: t('schedcal.bake_desc', { min: bakeMinStr, max: bakeMaxStr }),
      timestamp: bakeDate,
      relativeHoursFromBake: 0,
      temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
      isActionRequired: true,
    });
    return milestones;
  }

  const mixDate = addHours(bakeDate, -totalFermentHours);

  // Eventuale prefermento (14-18h prima dell'impasto principale)
  if (hasPreferment) {
    const prefLead = input.prefermentType === 'biga' ? 18 : 14;
    const prefId = input.prefermentType === 'biga' ? 'biga_start' : 'poolish_start';
    const prefTime = addHours(mixDate, -prefLead);
    milestones.push({
      id: prefId,
      phase: 'preferment',
      title:
        input.prefermentType === 'biga'
          ? t('schedcal.pref.biga_title')
          : t('schedcal.pref.poolish_title'),
      description:
        input.prefermentType === 'biga'
          ? t('schedcal.pref.biga_desc', { h: nf(prefLead), hyd: nf(input.bigaHydrationPercent || 45) })
          : t('schedcal.pref.poolish_desc', { h: nf(prefLead) }),
      timestamp: prefTime,
      relativeHoursFromBake: relHours(prefTime, bakeDate),
      temperatureTarget: `${nf(18)}°C`,
      isActionRequired: true,
    });
  }

  // Impasto principale / chiusura
  milestones.push({
    id: 'dough_close',
    phase: 'knead',
    title: hasPreferment ? t('schedcal.mix.refresh_title') : t('schedcal.mix.direct_title'),
    description: hasPreferment
      ? t('schedcal.mix.refresh_desc', { t: nf(input.targetDoughTempCelsius) })
      : t('schedcal.mix.direct_desc', { t: nf(input.targetDoughTempCelsius) }),
    timestamp: mixDate,
    relativeHoursFromBake: relHours(mixDate, bakeDate),
    temperatureTarget: `${nf(input.targetDoughTempCelsius)}°C`,
    isActionRequired: true,
  });

  if (useFridge) {
    const bulkBeforeFridgeHours = Math.min(2, Math.max(0.5, (totalFermentHours - fridgeHours) * 0.3));
    const fridgeInTime = addHours(mixDate, bulkBeforeFridgeHours);
    const fridgeOutTime = addHours(fridgeInTime, fridgeHours);

    milestones.push({
      id: 'fridge_in',
      phase: 'bulk_fridge',
      title: t('schedcal.fridge_in.title'),
      description: t('schedcal.fridge_in.desc', { h: nf(fridgeHours) }),
      timestamp: fridgeInTime,
      relativeHoursFromBake: relHours(fridgeInTime, bakeDate),
      temperatureTarget: `${nf(4)}°C`,
      isActionRequired: true,
    });

    const remainAfterFridge = Math.max(1.5, totalFermentHours - bulkBeforeFridgeHours - fridgeHours);
    const staglioTime = addHours(fridgeOutTime, Math.min(1, remainAfterFridge * 0.25));

    milestones.push({
      id: 'fridge_out',
      phase: 'proof_ambient',
      title: t('schedcal.fridge_out.title'),
      description: t('schedcal.fridge_out.desc'),
      timestamp: fridgeOutTime,
      relativeHoursFromBake: relHours(fridgeOutTime, bakeDate),
      temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
      isActionRequired: true,
    });

    milestones.push({
      id: 'staglio',
      phase: 'shaping',
      title: t('schedcal.staglio.title'),
      description: t('schedcal.staglio.desc', { weight: nf(input.ballWeight) }),
      timestamp: staglioTime,
      relativeHoursFromBake: relHours(staglioTime, bakeDate),
      temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
      isActionRequired: true,
    });
  } else {
    const bulkHours = Math.max(0.5, totalFermentHours * 0.35);
    const staglioTime = addHours(mixDate, bulkHours);

    milestones.push({
      id: 'staglio',
      phase: 'shaping',
      title: t('schedcal.staglio.title'),
      description: t('schedcal.staglio.desc', { weight: nf(input.ballWeight) }),
      timestamp: staglioTime,
      relativeHoursFromBake: relHours(staglioTime, bakeDate),
      temperatureTarget: `${nf(input.roomTempCelsius)}°C`,
      isActionRequired: true,
    });
  }

  const preheatTime = addHours(bakeDate, -preheatLeadHours);
  if (preheatTime.getTime() > mixDate.getTime()) {
    milestones.push({
      id: 'preheat',
      phase: 'bake',
      title: t('schedcal.preheat_title', { t: nf(style.baking.targetTempCelsius) }),
      description: t('schedcal.preheat_desc', { oven: style.baking.ovenType }),
      timestamp: preheatTime,
      relativeHoursFromBake: relHours(preheatTime, bakeDate),
      temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
      isActionRequired: true,
    });
  }

  milestones.push({
    id: 'bake',
    phase: 'bake',
    title: t('schedcal.bake_title', { name: style.name }),
    description:
      input.styleId === 'panettone-milanese'
        ? t('schedcal.bake_desc_panettone', { min: bakeMinStr, max: bakeMaxStr })
        : t('schedcal.bake_desc', { min: bakeMinStr, max: bakeMaxStr }),
    timestamp: bakeDate,
    relativeHoursFromBake: 0,
    temperatureTarget: `${nf(style.baking.targetTempCelsius)}°C`,
    isActionRequired: true,
  });

  milestones.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  return milestones;
}

/** Formatta giorno relativo (Oggi/Domani/Data) e orario HH:mm localizzato */
export function formatMilestoneTime(date: Date | string): { dayStr: string; timeStr: string } {
  const d = ensureValidDate(date);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const target = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((target - today) / (24 * 3600 * 1000));

  let dayStr: string;
  if (diffDays === 0) {
    dayStr = t('schedcal.today');
  } else if (diffDays === 1) {
    dayStr = t('schedcal.tomorrow');
  } else {
    dayStr = d.toLocaleDateString(dateLocale(), {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
    });
  }

  const timeStr = d.toLocaleTimeString(dateLocale(), {
    hour: '2-digit',
    minute: '2-digit',
  });

  return { dayStr, timeStr };
}

function toIcsUtc(date: Date): string {
  return date.toISOString().replace(/-|:|\.\d+/g, '');
}

function escapeIcsText(val: string): string {
  return val.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
}

/** Genera file .ics con tutte le tappe della pianificazione a ritroso */
export function generateIcsCalendar(milestones: ScheduleMilestone[], styleName: string): string {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mani in Pasta//Reverse Schedule Planner//IT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(`${styleName} — Mani in Pasta`)}`,
  ];

  milestones.forEach((m, idx) => {
    const start = ensureValidDate(m.timestamp);
    const end = new Date(start.getTime() + 20 * 60 * 1000);
    lines.push(
      'BEGIN:VEVENT',
      `UID:mip-sched-${idx}-${start.getTime()}@maniinpasta.app`,
      `DTSTAMP:${toIcsUtc(new Date())}`,
      `DTSTART:${toIcsUtc(start)}`,
      `DTEND:${toIcsUtc(end)}`,
      `SUMMARY:${escapeIcsText(`${styleName}: ${m.title}`)}`,
      `DESCRIPTION:${escapeIcsText(m.description)}`,
      'STATUS:CONFIRMED',
      'BEGIN:VALARM',
      'TRIGGER:-PT15M',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcsText(m.title)}`,
      'END:VALARM',
      'END:VEVENT'
    );
  });

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

/** Genera URL Outlook / Microsoft 365 per l'evento di cottura/inizio impasto */
export function generateOutlookCalendarUrl(
  start: Date,
  title: string,
  details: string
): string {
  const s = ensureValidDate(start);
  const e = new Date(s.getTime() + 45 * 60 * 1000);
  return `https://outlook.live.com/calendar/0/deeplink/compose?path=/calendar/action/compose&rru=addevent&startdt=${encodeURIComponent(s.toISOString())}&enddt=${encodeURIComponent(e.toISOString())}&subject=${encodeURIComponent(title)}&body=${encodeURIComponent(details)}`;
}

/** Condivide tramite Web Share API (se supportata con file) oppure avvia il download del .ics */
export async function shareOrDownloadIcs({
  title,
  text,
  icsContent,
  fileName,
}: {
  title: string;
  text: string;
  icsContent: string;
  fileName: string;
}): Promise<'shared' | 'downloaded'> {
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function' && typeof File !== 'undefined') {
    try {
      const file = new File([blob], fileName, { type: 'text/calendar' });
      if (!navigator.canShare || navigator.canShare({ files: [file] })) {
        await navigator.share({ title, text, files: [file] });
        return 'shared';
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return 'downloaded';
    }
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return 'downloaded';
}
