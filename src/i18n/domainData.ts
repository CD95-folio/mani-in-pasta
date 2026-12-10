import { DoughDisciplinary, DoughStyleId } from '../types/dough';
import { getTheme, NEUTRAL_THEME, RecipeTheme } from '../data/recipeThemes';
import { ALL_DOUGH_STYLES, DISCIPLINARY_DATABASE } from '../data/disciplinaryDatabase';
import { TECHNIQUES_DATABASE, KneadingTechniqueDetail } from '../data/techniquesDatabase';
import { TOPPINGS_DATABASE, ToppingFormula } from '../data/toppingsDatabase';
import { BAKER_GLOSSARY, GlossaryTerm } from '../data/glossaryDatabase';
import { TechniqueClip } from '../data/mediaCatalog';
import { SOURDOUGH_METHODS, SourdoughMethodDetail } from '../utils/sourdoughCalendar';
import { currentLocale } from './format';
import { t } from './messages';
import {
  CATEGORY_I18N,
  FAT_TYPE_I18N,
  STYLES_I18N,
  TASTE_I18N,
  THEMES_I18N,
  type TranslatedLocale,
} from './stylesData';
import {
  CLIPS_I18N,
  GLOSSARY_CATEGORY_I18N,
  GLOSSARY_I18N,
  TECHNIQUES_I18N,
  TOPPING_CATEGORY_I18N,
  TOPPINGS_I18N,
} from './catalogData';

function activeTrLocale(): TranslatedLocale | null {
  const id = currentLocale().id;
  if (id === 'en' || id === 'zh' || id === 'ja') return id;
  return null;
}

export function translateCategory(category: string): string {
  const tr = activeTrLocale();
  if (!tr) return category;
  return CATEGORY_I18N[tr][category] ?? category;
}

export function translateTaste(taste: 'salato' | 'dolce' | 'entrambi'): string {
  const tr = activeTrLocale();
  if (!tr) return taste;
  return TASTE_I18N[tr][taste] ?? taste;
}

export function translateFatType(fatType: 'evo' | 'strutto' | 'burro' | 'none' | 'both'): string {
  const tr = activeTrLocale();
  if (!tr) {
    if (fatType === 'evo') return 'Olio EVO';
    if (fatType === 'strutto') return 'Strutto raffinato';
    if (fatType === 'burro') return 'Burro';
    if (fatType === 'both') return 'Olio EVO o Strutto';
    return 'Assente (0%)';
  }
  return FAT_TYPE_I18N[tr][fatType] ?? fatType;
}

export function translateToppingCategory(cat: ToppingFormula['category']): string {
  const tr = activeTrLocale();
  if (!tr) return cat;
  return TOPPING_CATEGORY_I18N[tr][cat] ?? cat;
}

export function translateGlossaryCategory(cat: GlossaryTerm['category']): string {
  const tr = activeTrLocale();
  if (!tr) return cat;
  return GLOSSARY_CATEGORY_I18N[tr][cat] ?? cat;
}

export function getLocalizedTheme(styleId: DoughStyleId | null | undefined): RecipeTheme {
  const base = styleId ? getTheme(styleId) : NEUTRAL_THEME;
  const tr = activeTrLocale();
  if (!tr) return base;
  const key = styleId ?? 'neutral';
  const entry = THEMES_I18N[tr][key];
  if (!entry) return base;
  return {
    ...base,
    shortName: entry.shortName,
    tagline: entry.tagline,
  };
}

export function getLocalizedStyle(style: DoughDisciplinary): DoughDisciplinary {
  const tr = activeTrLocale();
  if (!tr) return style;
  const entry = STYLES_I18N[tr][style.id];
  if (!entry) return style;

  return {
    ...style,
    name: entry.name,
    regionalOrigin: entry.regionalOrigin,
    certifyingBody: entry.certifyingBody,
    documentReference: entry.documentReference,
    officialYear: entry.officialYear,
    shortDescription: entry.shortDescription,
    historyAndTradition: entry.historyAndTradition,
    festivalsAndCelebrations: entry.festivalsAndCelebrations,
    timeSlots: style.timeSlots.map((slot, i) => ({
      ...slot,
      label: entry.timeSlots[i]?.label ?? slot.label,
      description: entry.timeSlots[i]?.description ?? slot.description,
    })),
    flourRecommendations: {
      ...style.flourRecommendations,
      flourTypes: entry.flourTypes,
      ...(entry.wStrength ? { wStrength: entry.wStrength } : {}),
      ...(entry.plRatio ? { plRatio: entry.plRatio } : {}),
      ...(entry.proteinPercent ? { proteinPercent: entry.proteinPercent } : {}),
      notes: entry.flourNotes,
    },
    wholeWheatSupport: {
      ...style.wholeWheatSupport,
      statusLabel: entry.wholeWheatStatus,
      advice: entry.wholeWheatAdvice,
    },
    missingFlourAdvice: entry.missingFlourAdvice,
    baking: {
      ...style.baking,
      ovenType: entry.ovenType,
      notes: entry.bakingNotes,
    },
    sensoryProfile: {
      visualAppearance: entry.visualAppearance,
      biteAndTexture: entry.biteAndTexture,
      aromaAndFlavour: entry.aromaAndFlavour,
    },
    videoTutorials: style.videoTutorials.map((vid, i) => ({
      ...vid,
      title: entry.videoTutorials[i]?.title ?? vid.title,
      notes: entry.videoTutorials[i]?.notes ?? vid.notes,
    })),
  };
}

export function getLocalizedAllStyles(): DoughDisciplinary[] {
  return ALL_DOUGH_STYLES.map(getLocalizedStyle);
}

export function getLocalizedStyleById(styleId: DoughStyleId): DoughDisciplinary {
  return getLocalizedStyle(DISCIPLINARY_DATABASE[styleId]);
}

const SD_METHOD_KEY_PREFIX: Record<SourdoughMethodDetail['id'], string> = {
  solida_libera: 'sd.m.jar',
  legata_ampi: 'sd.m.bag',
  bagnetto_morandin: 'sd.m.bath',
  licoli_100: 'sd.m.licoli',
};

export function getSourdoughMethods(): SourdoughMethodDetail[] {
  const tr = activeTrLocale();
  if (!tr) return SOURDOUGH_METHODS;
  return SOURDOUGH_METHODS.map((m) => {
    const p = SD_METHOD_KEY_PREFIX[m.id];
    return {
      ...m,
      name: t(`${p}.name`),
      tagline: t(`${p}.tagline`),
      ratioLabel: t(`${p}.ratio`),
      recommendedBy: t(`${p}.rec`),
      idealFor: t(`${p}.ideal`),
      flourRequirement: t(`${p}.flour`),
      instructions: t(`${p}.inst`),
      pros: [t(`${p}.p1`), t(`${p}.p2`), t(`${p}.p3`)],
      cons: [t(`${p}.c1`), t(`${p}.c2`)],
    };
  });
}

export function getLocalizedTechniques(): KneadingTechniqueDetail[] {
  const tr = activeTrLocale();
  if (!tr) return TECHNIQUES_DATABASE;
  return TECHNIQUES_DATABASE.map((tech) => {
    const entry = TECHNIQUES_I18N[tr][tech.id];
    if (!entry) return tech;
    return {
      ...tech,
      hydrationRangeLabel: entry.hydrationRangeLabel,
      title: entry.title,
      subtitle: entry.subtitle,
      toolsNeeded: entry.toolsNeeded,
      recommendedFlours: entry.recommendedFlours,
      phases: tech.phases.map((p, i) => ({
        ...p,
        title: entry.phases[i]?.title ?? p.title,
        duration: entry.phases[i]?.duration ?? p.duration,
        description: entry.phases[i]?.description ?? p.description,
        proTips: entry.phases[i]?.proTips ?? p.proTips,
      })),
      temperatureAndFrictionControl: {
        estimatedFriction: entry.estimatedFriction,
        overheatingRisk: entry.overheatingRisk,
        preventativeMeasures: entry.preventativeMeasures,
      },
    };
  });
}

export function getLocalizedToppings(): ToppingFormula[] {
  const tr = activeTrLocale();
  if (!tr) return TOPPINGS_DATABASE;
  return TOPPINGS_DATABASE.map((top) => {
    const entry = TOPPINGS_I18N[tr][top.id];
    if (!entry) return top;
    return {
      ...top,
      name: entry.name,
      description: entry.description,
      officialSource: entry.officialSource,
      ingredients: top.ingredients.map((ing, i) => ({
        ...ing,
        name: entry.ingredients[i]?.name ?? ing.name,
        notes: entry.ingredients[i]?.notes ?? ing.notes,
      })),
      assemblyInstructions: entry.assemblyInstructions,
    };
  });
}

export function getLocalizedGlossaryTerm(key: string): GlossaryTerm | undefined {
  const base = BAKER_GLOSSARY[key];
  if (!base) return undefined;
  const tr = activeTrLocale();
  if (!tr) return base;
  const entry = GLOSSARY_I18N[tr][key];
  if (!entry) return base;
  return {
    ...base,
    term: entry.term,
    shortDefinition: entry.shortDefinition,
    detailedExplanation: entry.detailedExplanation,
    proTip: entry.proTip ?? base.proTip,
  };
}

export function getLocalizedClip(clipKey: string, baseClip: TechniqueClip): TechniqueClip {
  const tr = activeTrLocale();
  if (!tr) return baseClip;
  const entry = CLIPS_I18N[tr][clipKey];
  if (!entry) return baseClip;
  return {
    ...baseClip,
    caption: entry.caption ?? baseClip.caption,
  };
}
