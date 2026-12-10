/**
 * Scale e preset specifici per ogni ricetta.
 * Tutto deriva dai limiti del disciplinare (hydrationMin/Max/Default, saltMin/Max/Default,
 * fatMin/Max/Default, timeSlots): niente soglie "generali" valide per tutti gli impasti.
 */

import { DoughDisciplinary, DoughStyleId, DoughTimeSlot, ExtraIngredientSpec } from '../types/dough';
import { DISCIPLINARY_DATABASE } from '../data/disciplinaryDatabase';
import { RecipeTheme, RECIPE_THEMES, mixHex } from '../data/recipeThemes';

import { getLocalizedStyleById, getLocalizedTheme } from '../i18n/domainData';

import { nf } from '../i18n/format';
import { t } from '../i18n/messages';
/* ------------------------------------------------------------------ */
/* Idratazione                                                         */
/* ------------------------------------------------------------------ */

export type HydrationZoneId = 'under' | 'low' | 'high' | 'over';

export interface HydrationZone {
  id: HydrationZoneId;
  from: number;
  to: number;
  label: string;
  color: string;
}

export interface HydrationScale {
  min: number;
  max: number;
  step: number;
  zones: HydrationZone[];
  /** Tacche sotto lo slider: minimo, canone, massimo del disciplinare. */
  ticks: { value: number; label: string }[];
}

/**
 * Scala dello slider: il canone della ricetta più un margine abbondante da entrambi i lati,
 * così si possono esplorare anche valori fuori disciplinare. Se un valore (es. una ricetta salvata)
 * cade comunque fuori, la scala si allarga per contenerlo.
 */
export function getHydrationScale(styleId: DoughStyleId, includeValue?: number): HydrationScale {
  const { limits } = DISCIPLINARY_DATABASE[styleId];
  const theme = RECIPE_THEMES[styleId];
  const span = Math.max(6, limits.hydrationMax - limits.hydrationMin);
  const margin = Math.max(10, span);

  const floorMin = limits.hydrationMin === 0 ? 0 : 5;
  let min = Math.max(floorMin, Math.floor(limits.hydrationMin - margin));
  let max = Math.min(100, Math.max(min + 15, Math.ceil(limits.hydrationMax + margin)));
  if (includeValue !== undefined) {
    min = Math.min(min, Math.max(floorMin, Math.floor(includeValue) - 1));
    max = Math.max(max, Math.min(110, Math.ceil(includeValue) + 1));
  }

  const zones: HydrationZone[] = [
    {
      id: 'under',
      from: min,
      to: limits.hydrationMin,
      label: t('hydro.zone.under'),
      color: mixHex(theme.accent, '#E6E2D9', 0.82),
    },
    {
      id: 'low',
      from: limits.hydrationMin,
      to: limits.hydrationDefault,
      label: t('hydro.zone.low'),
      color: mixHex(theme.accent, '#ffffff', 0.5),
    },
    {
      id: 'high',
      from: limits.hydrationDefault,
      to: limits.hydrationMax,
      label: t('hydro.zone.high'),
      color: theme.accent,
    },
    {
      id: 'over',
      from: limits.hydrationMax,
      to: max,
      label: t('hydro.zone.over'),
      color: mixHex(theme.accent, '#000000', 0.62),
    },
  ];

  return {
    min,
    max,
    step: 0.5,
    zones,
    ticks: [
      { value: limits.hydrationMin, label: `${nf(limits.hydrationMin)}%` },
      { value: limits.hydrationDefault, label: `${nf(limits.hydrationDefault)}% ${t('hydro.tick.canon')}` },
      { value: limits.hydrationMax, label: `${nf(limits.hydrationMax)}%` },
    ],
  };
}

export function getHydrationZone(styleId: DoughStyleId, hydration: number): HydrationZoneId {
  const { limits } = DISCIPLINARY_DATABASE[styleId];
  if (hydration < limits.hydrationMin) return 'under';
  if (hydration > limits.hydrationMax) return 'over';
  return hydration < limits.hydrationDefault ? 'low' : 'high';
}

export interface HydrationFeedback {
  zone: HydrationZoneId;
  /** true se il valore rispetta il disciplinare della ricetta scelta */
  inCanon: boolean;
  pill: string;
  description: string;
}

export function describeHydration(style: DoughDisciplinary, hydration: number): HydrationFeedback {
  const theme: RecipeTheme = getLocalizedTheme(style.id);
  const zone = getHydrationZone(style.id, hydration);
  const { hydrationMin, hydrationMax } = style.limits;
  const range = `${nf(hydrationMin)}–${nf(hydrationMax)}%`;

  switch (zone) {
    case 'under':
      return {
        zone,
        inCanon: false,
        pill: t('hydro.under.pill'),
        description: `${t('hydro.under.desc')} (${range} · ${theme.shortName}).`,
      };
    case 'low':
      return {
        zone,
        inCanon: true,
        pill: t('hydro.low.pill'),
        description: `${t('hydro.low.desc')} (${range} · ${theme.shortName}).`,
      };
    case 'high':
      return {
        zone,
        inCanon: true,
        pill: t('hydro.high.pill'),
        description: `${t('hydro.high.desc')} (${range} · ${theme.shortName}).`,
      };
    default:
      return {
        zone,
        inCanon: false,
        pill: t('hydro.over.pill'),
        description: `${t('hydro.over.desc')} (${range} · ${theme.shortName}).`,
      };
  }
}

/* ------------------------------------------------------------------ */
/* Preset: idratazione, sale, grassi                                   */
/* ------------------------------------------------------------------ */

export interface RecipePreset {
  id: string;
  label: string;
  value: number;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Elimina preset con lo stesso valore, tenendo l'etichetta del primo. */
function dedupe(presets: RecipePreset[]): RecipePreset[] {
  const seen = new Set<number>();
  return presets.filter((p) => {
    const key = round1(p.value);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function getHydrationPresets(styleId: DoughStyleId): RecipePreset[] {
  const { limits } = DISCIPLINARY_DATABASE[styleId];
  const items: RecipePreset[] =
    limits.hydrationDefault === limits.hydrationMin
      ? [
          { id: 'def', label: t('preset.canon'), value: limits.hydrationDefault },
          { id: 'min', label: t('preset.stiffer'), value: limits.hydrationMin },
          { id: 'max', label: t('preset.more_hydrated'), value: limits.hydrationMax },
        ]
      : [
          { id: 'min', label: t('preset.stiffer'), value: limits.hydrationMin },
          { id: 'def', label: t('preset.canon'), value: limits.hydrationDefault },
          { id: 'max', label: t('preset.more_hydrated'), value: limits.hydrationMax },
        ];
  return dedupe(items);
}

export function getSaltPresets(styleId: DoughStyleId): RecipePreset[] {
  const { limits } = DISCIPLINARY_DATABASE[styleId];
  const list: RecipePreset[] = [];
  if (limits.saltMin === 0) list.push({ id: 'zero', label: t('preset.none'), value: 0 });
  list.push(
    { id: 'min', label: t('preset.low'), value: limits.saltMin },
    { id: 'def', label: t('preset.canon'), value: limits.saltDefault },
    { id: 'max', label: t('preset.high'), value: limits.saltMax }
  );
  return dedupe(list);
}

/** Grassi: lista vuota se il disciplinare non li prevede. */
export function getFatPresets(styleId: DoughStyleId): RecipePreset[] {
  const { limits } = DISCIPLINARY_DATABASE[styleId];
  if (limits.fatType === 'none') return [];
  const list: RecipePreset[] = [];
  if (limits.fatMin === 0) list.push({ id: 'zero', label: t('preset.none'), value: 0 });
  list.push(
    { id: 'min', label: t('preset.low'), value: limits.fatMin },
    { id: 'def', label: t('preset.canon'), value: limits.fatDefault },
    { id: 'max', label: t('preset.high'), value: limits.fatMax }
  );
  return dedupe(list);
}

/** Ingredienti extra della ricetta (es. tuorli, zucchero, uvetta, canditi, miele). */
export function getExtraIngredientPresets(spec: ExtraIngredientSpec): RecipePreset[] {
  const list: RecipePreset[] = [];
  if (spec.optional || spec.minPct === 0) {
    list.push({ id: 'zero', label: t('preset.none'), value: 0 });
  }
  list.push(
    { id: 'min', label: t('preset.low'), value: spec.minPct },
    { id: 'def', label: t('preset.canon'), value: spec.defaultPct },
    { id: 'max', label: t('preset.high'), value: spec.maxPct }
  );
  return dedupe(list);
}

export function findActivePreset(presets: RecipePreset[], value: number): RecipePreset | undefined {
  return presets.find((p) => Math.abs(p.value - value) < 0.05);
}

/* ------------------------------------------------------------------ */
/* Tempo disponibile (Pianifica)                                       */
/* ------------------------------------------------------------------ */

export interface TimeScale {
  min: number;
  max: number;
  step: number;
  /** Fascia verde: il tempo ideale della ricetta */
  ideal: { from: number; to: number };
  recommended: DoughTimeSlot;
  slots: DoughTimeSlot[];
}

export function getTimeScale(styleId: DoughStyleId): TimeScale {
  const style = getLocalizedStyleById(styleId);
  const slots = [...style.timeSlots].sort((a, b) => a.hours - b.hours);
  const recommended = slots.find((s) => s.isOfficialRecommended) ?? slots[0];
  const tol =
    recommended.hours < 1
      ? Math.max(0.25, Math.round(recommended.hours * 0.25 * 4) / 4)
      : Math.max(1, Math.round(recommended.hours * 0.15));
  const lowest = slots[0].hours;
  const highest = slots[slots.length - 1].hours;

  const min =
    lowest < 1
      ? Math.max(0.25, Math.round(lowest * 0.5 * 4) / 4)
      : Math.max(1, Math.floor(lowest * 0.5));
  const max = Math.ceil(highest * 1.15);
  const idealFrom =
    recommended.hours < 1
      ? Math.max(0.25, recommended.hours)
      : Math.max(1, recommended.hours - tol);
  const idealTo = Math.min(max, recommended.hours + tol);

  return {
    min,
    max,
    step: lowest < 1 ? 0.25 : 1,
    ideal: { from: idealFrom, to: idealTo },
    recommended,
    slots,
  };
}

export type TimeVerdict = 'too_short' | 'ok' | 'ideal';

/**
 * Sceglie lo schema di lievitazione più lungo che entra nel tempo disponibile.
 * Se il tempo è inferiore al minimo della ricetta, restituisce lo schema più breve
 * con verdict 'too_short', così l'interfaccia può avvisare senza bloccare.
 */
export function pickSlotForHours(
  styleId: DoughStyleId,
  hours: number
): { slot: DoughTimeSlot; verdict: TimeVerdict; spareHours: number } {
  const scale = getTimeScale(styleId);
  const fitting = scale.slots.filter((s) => s.hours <= hours);
  if (fitting.length === 0) {
    return { slot: scale.slots[0], verdict: 'too_short', spareHours: 0 };
  }
  const slot = fitting[fitting.length - 1];
  const inIdealBand = hours >= scale.ideal.from && hours <= scale.ideal.to;
  return {
    slot,
    verdict: inIdealBand ? 'ideal' : 'ok',
    spareHours: Math.max(0, hours - slot.hours),
  };
}
