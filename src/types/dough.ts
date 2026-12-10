/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type DoughStyleId =
  | 'napoletana-avpn'
  | 'teglia-romana'
  | 'pinsa-romana'
  | 'tonda-romana'
  | 'focaccia-genovese'
  | 'focaccia-recco'
  | 'focaccia-barese'
  | 'pizza-contemporanea'
  | 'sfincione-palermitano'
  | 'ciabatta-italiana'
  | 'padellino-torinese'
  | 'rosticceria-siciliana'
  | 'pane-altamura-dop'
  | 'pane-matera-igp'
  | 'cornetto-italiano'
  | 'pasta-sfoglia'
  | 'pasta-frolla-milano'
  | 'cantucci-toscani'
  | 'panettone-milanese';

export type RecipeCategory =
  | 'Pizzeria & Rosticceria'
  | 'Focacce & Pani Regionali'
  | 'Pasticceria Tradizionale & Sfoglia'
  | 'Grandi Lievitati';

export type TasteType = 'salato' | 'dolce' | 'entrambi';

export type PrefermentType = 'direct' | 'biga' | 'poolish' | 'licoli' | 'pasta_madre';

export type YeastType = 'fresh' | 'dry' | 'sourdough';

export type MixerType = 'hand' | 'planetary_low' | 'planetary_high' | 'spiral_low' | 'spiral_high' | 'fork' | 'diving_arms';

export type WorkMode = 'now' | 'schedule' | 'express';

export type PresetLevel = 'nullo' | 'poco' | 'medio' | 'molto' | 'custom';

export interface DoughTimeSlot {
  hours: number;
  fridgeHours: number;
  label: string;
  isOfficialRecommended: boolean;
  type: 'express' | 'recommended' | 'slow_maturation';
  description: string;
}

export interface ExtraIngredientSpec {
  id: string;
  minPct: number;
  maxPct: number;
  defaultPct: number;
  optional?: boolean;
}

export interface DoughDisciplinary {
  id: DoughStyleId;
  name: string;
  category: RecipeCategory;
  tasteType: TasteType;
  regionalOrigin: string;
  certifyingBody: string;
  documentReference: string;
  officialYear?: string;
  officialUrl?: string;
  imageUrl: string;
  shortDescription: string;
  historyAndTradition: string;
  festivalsAndCelebrations?: string;
  timeSlots: DoughTimeSlot[];
  flourRecommendations: {
    flourTypes: string[];
    wStrength: string;
    plRatio: string;
    proteinPercent: string;
    notes: string;
  };
  wholeWheatSupport: {
    allowedInOriginal: boolean;
    statusLabel: string;
    advice: string;
    hydrationDeltaPct?: number;
    suggestedW?: string;
  };
  missingFlourAdvice: string;
  limits: {
    hydrationMin: number;
    hydrationMax: number;
    hydrationDefault: number;
    saltMin: number;
    saltMax: number;
    saltDefault: number;
    fatMin: number;
    fatMax: number;
    fatDefault: number;
    fatType: 'none' | 'evo' | 'strutto' | 'burro' | 'both';
    typicalBallWeightMin: number;
    typicalBallWeightMax: number;
    typicalBallWeightDefault: number;
    isYeastFree?: boolean;
    potatoPercentDefault?: number;
    sugarMaltAllowed?: boolean;
    extraIngredients?: ExtraIngredientSpec[];
  };
  baking: {
    ovenType: string;
    targetTempCelsius: number;
    timeSecondsMin: number;
    timeSecondsMax: number;
    notes: string;
  };
  sensoryProfile: {
    visualAppearance: string;
    biteAndTexture: string;
    aromaAndFlavour: string;
  };
  videoTutorials: {
    title: string;
    channel: string;
    url: string;
    notes: string;
  }[];
}

export interface CalculationInput {
  styleId: DoughStyleId;
  workMode: WorkMode;
  calculationMode: 'flour' | 'balls' | 'pan' | 'total_weight';
  targetFlourGrams?: number;
  ballCount: number;
  ballWeight: number; // in grams
  panWidthCm?: number;
  panLengthCm?: number;
  panDiameterCm?: number;
  panShape?: 'rect' | 'round';
  panThicknessFactor?: number; // e.g. 0.55 g/cm²
  customTotalWeight?: number; // in grams

  hydrationPercent: number; // % on flour
  saltPercent: number; // % on flour
  fatPercent: number; // % on flour
  fatType: 'none' | 'evo' | 'strutto' | 'burro';
  potatoPercent?: number; // for Barese
  extraIngredients?: Record<string, number>;
  isWholeWheat?: boolean; // toggle for whole wheat flour variant

  prefermentType: PrefermentType;
  prefermentPercent: number; // % of total flour used in preferment (e.g. 100% biga, 30% poolish)
  bigaHydrationPercent?: number; // usually 44% - 50%
  poolishHydrationPercent?: number; // 100%

  yeastType: YeastType;
  fermentationHours: number; // total hours
  fridgeHours: number; // hours at 4°C
  roomTempCelsius: number; // ambient temp
  flourTempCelsius: number; // room/storage temp of flour
  targetDoughTempCelsius: number; // typically 23-25°C
  mixerType: MixerType;
}

export interface IngredientBreakdown {
  id?: string;
  name: string;
  grams: number;
  percentageOnFlour: number;
  category: 'flour' | 'water' | 'salt' | 'yeast' | 'fat' | 'preferment' | 'other';
  notes?: string;
}

export interface PrefermentBreakdown {
  type: PrefermentType;
  totalPrefermentGrams: number;
  prefermentFlourGrams: number;
  prefermentWaterGrams: number;
  prefermentYeastGrams: number;
  fermentationTimeHours: number;
  fermentationTempCelsius: number;
  closingFlourGrams: number;
  closingWaterGrams: number;
  closingSaltGrams: number;
  closingFatGrams: number;
  closingYeastGrams: number;
}

export interface CalculationResult {
  totalDoughWeightGrams: number;
  ballCount: number;
  ballWeightGrams: number;
  totalFlourGrams: number;
  totalWaterGrams: number;
  totalSaltGrams: number;
  totalYeastGrams: number;
  totalFatGrams: number;
  totalPotatoGrams?: number;
  extraIngredientsGrams?: Record<string, number>;
  ingredients: IngredientBreakdown[];
  prefermentBreakdown?: PrefermentBreakdown;
  waterTemperatureCalculation: {
    targetDoughTemp: number;
    roomTemp: number;
    flourTemp: number;
    mixerFrictionTemp: number;
    calculatedWaterTemp: number;
    requiresIce: boolean;
    iceGramsNeeded?: number;
    coldWaterGramsNeeded?: number;
  };
}

export interface SanityCheckWarning {
  id: string;
  severity: 'warning' | 'error' | 'info';
  title: string;
  message: string;
  suggestedAction?: string;
}

export interface ScheduleMilestone {
  id: string;
  title: string;
  phase: 'preferment' | 'autolyse' | 'knead' | 'bulk_ambient' | 'bulk_fridge' | 'shaping' | 'proof_ambient' | 'bake';
  timestamp: Date;
  relativeHoursFromBake: number;
  description: string;
  temperatureTarget: string;
  isActionRequired: boolean;
}

export interface SavedRecipe {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  styleId: DoughStyleId;
  input: CalculationInput;
  result: CalculationResult;
  notes?: string;
}
