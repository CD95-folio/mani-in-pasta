/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CalculationInput, CalculationResult, DoughStyleId } from '../types/dough';
import { getEffectiveHydration } from './calculatorEngine';
import { getLocalizedStyleById } from '../i18n/domainData';
import { nf } from '../i18n/format';
import { t } from '../i18n/messages';

/**
 * Valori nutrizionali calcolati per 100g e per singola porzione cotta
 * Fonti di riferimento scientifiche:
 * - Tabelle di Composizione degli Alimenti CREA (Centro di Ricerca Alimenti e Nutrizione, ex INRAN)
 * - USDA FoodData Central (Foundation Foods)
 * - Regolamento UE 1169/2011 relativo alla fornitura di informazioni sugli alimenti ai consumatori
 */
export interface NutritionalValues {
  energyKcal: number;
  energyKj: number;
  carbohydratesGrams: number;
  sugarsGrams: number;
  proteinGrams: number;
  fatGrams: number;
  saturatedFatGrams: number;
  monounsaturatedFatGrams: number;
  polyunsaturatedFatGrams: number;
  fiberGrams: number;
  saltGrams: number;
  sodiumMg: number;
}

export interface TraditionCanonInsight {
  title: string;
  certifyingBody: string;
  documentReference: string;
  summary: string;
  certifiedRationale: string;
  scientificReference: string;
  iconType: 'shield' | 'enzyme' | 'heart' | 'wheat' | 'flame' | 'gut' | 'mineral' | 'glycemic';
  badge: string;
}

export interface NutritionalReport {
  bakingLossFactorPercent: number; // Percentuale calo peso in cottura per evaporazione dell'acqua
  rawBatchWeightGrams: number; // Peso crudo totale impasto
  cookedBatchWeightGrams: number; // Peso cotto stimato totale
  cookedBallWeightGrams: number; // Peso cotto stimato singola porzione / panetto
  per100gCooked: NutritionalValues; // Dati per 100g di prodotto finito cotto a base bianca
  perBallCooked: NutritionalValues; // Dati per singola porzione cotta (senza farcitura)
  traditionCanonBenefits: TraditionCanonInsight[]; // Spiegazioni certificate dall'ente del perché fa bene seguire la tradizione
  healthInsights: TraditionCanonInsight[]; // Alias per retrocompatibilità test e componenti
  isCanonCompliant: boolean; // True se i parametri rispettano i canoni ufficiali del disciplinare
  canonComplianceNotes: string[]; // Note esplicative sulla conformità al disciplinare
  methodologyNotes: string; // Riferimenti metodologici e fonti
}

/**
 * Coefficiente medio di calo peso in cottura (% di acqua evaporata sotto forma di vapore)
 * Differenziato per tipologia di cottura e idratazione:
 * - Pizza napoletana: 12-13% (forno 430-480°C per 60-90 secondi, rapida evaporazione solo crosta)
 * - Teglia / Pinsa: 15% (forno 250-300°C per 12-15 minuti)
 * - Pani e grandi forme: 18% (cottura prolungata 200-240°C per 35-50 min con spessa crosta)
 * - Focacce: 14%
 */
export function getBakingLossFactor(styleId: DoughStyleId): number {
  switch (styleId) {
    case 'napoletana-avpn':
    case 'pizza-contemporanea':
      return 13.0;
    case 'pane-altamura-dop':
    case 'pane-matera-igp':
    case 'ciabatta-italiana':
      return 18.0;
    case 'teglia-romana':
    case 'pinsa-romana':
    case 'tonda-romana':
    case 'padellino-torinese':
      return 15.0;
    case 'focaccia-recco':
      return 12.0;
    case 'focaccia-genovese':
    case 'focaccia-barese':
    case 'sfincione-palermitano':
      return 14.0;
    case 'cornetto-italiano':
    case 'pasta-sfoglia':
    case 'pasta-frolla-milano':
    case 'cantucci-toscani':
    case 'panettone-milanese':
      return 13.0;
    default:
      return 14.0;
  }
}

/**
 * Valuta l'aderenza ai canoni ufficiali certificati dal disciplinare
 */
function evaluateCanonAdherence(
  input: CalculationInput,
  styleId: DoughStyleId
): { isCompliant: boolean; notes: string[] } {
  const disciplinary = getLocalizedStyleById(styleId);
  if (!disciplinary) return { isCompliant: true, notes: [] };

  const notes: string[] = [];

  // 1. Idratazione effettiva (include latte + uova per Cornetto)
  const effectiveHydration = getEffectiveHydration(input);
  if (effectiveHydration < disciplinary.limits.hydrationMin || effectiveHydration > disciplinary.limits.hydrationMax) {
    notes.push(
      t('nutr.eng.hydro_out', {
        val: nf(effectiveHydration),
        min: nf(disciplinary.limits.hydrationMin),
        max: nf(disciplinary.limits.hydrationMax),
      })
    );
  }

  // 2. Sale (confronto esatto; Cantucci IGP sale facoltativo)
  const isCantucciSaltZero = styleId === 'cantucci-toscani' && input.saltPercent === 0;
  if (
    !isCantucciSaltZero &&
    (input.saltPercent < disciplinary.limits.saltMin || input.saltPercent > disciplinary.limits.saltMax)
  ) {
    notes.push(
      t('nutr.eng.salt_out', {
        val: nf(input.saltPercent),
        min: nf(disciplinary.limits.saltMin),
        max: nf(disciplinary.limits.saltMax),
      })
    );
  }

  // 3. Grassi
  if (disciplinary.limits.fatType === 'none' && input.fatPercent > 0) {
    notes.push(
      t('nutr.eng.fat_out', {
        val: nf(input.fatPercent),
        min: nf(disciplinary.limits.fatMin),
        max: nf(disciplinary.limits.fatMax),
      })
    );
  }

  // 4. Lievito tipico
  if (
    (styleId === 'pane-altamura-dop' || styleId === 'pane-matera-igp' || styleId === 'panettone-milanese') &&
    input.yeastType !== 'sourdough'
  ) {
    notes.push(t('nutr.eng.yeast_not_sourdough'));
  }

  // 5. Tempo minimo di maturazione (esclusi gli impasti non lievitati e gli slot express)
  const canonicalSlots = disciplinary.timeSlots.filter((slot) => slot.type !== 'express');
  const minRefSlots = canonicalSlots.length > 0 ? canonicalSlots : disciplinary.timeSlots;
  const minOfficialTime = Math.min(...minRefSlots.map((slot) => slot.hours));
  if (!disciplinary.limits.isYeastFree && input.fermentationHours < minOfficialTime * 0.75) {
    notes.push(t('sanity.ferment_short.title'));
  }

  // 6. Peso singolo pezzo per Cantucci Toscani IGP (max 15 g da disciplinare Reg. UE 2016/81)
  if (
    styleId === 'cantucci-toscani' &&
    (input.ballWeight < disciplinary.limits.typicalBallWeightMin ||
      input.ballWeight > disciplinary.limits.typicalBallWeightMax)
  ) {
    notes.push(
      t('nutr.eng.piece_weight_out', {
        val: nf(input.ballWeight),
        min: nf(disciplinary.limits.typicalBallWeightMin),
        max: nf(disciplinary.limits.typicalBallWeightMax),
      })
    );
  }

  return {
    isCompliant: notes.length === 0,
    notes,
  };
}

/**
 * Genera gli approfondimenti "Perché fa bene seguire questa tradizione"
 * basati unicamente su fonti e disciplinari ufficiali
 */
function getCanonTraditionInsights(
  input: CalculationInput,
  _isCompliant: boolean,
  styleId: DoughStyleId
): TraditionCanonInsight[] {
  const disciplinary = getLocalizedStyleById(styleId);
  if (!disciplinary) return [];

  const insights: TraditionCanonInsight[] = [];
  const body = disciplinary.certifyingBody || t('nutr.eng.body_default');
  const doc = disciplinary.documentReference || t('nutr.eng.doc_default');

  switch (styleId) {
    case 'napoletana-avpn':
    case 'pizza-contemporanea':
      insights.push({
        title: t('nutr.eng.insight.avpn.title'),
        certifyingBody: body,
        documentReference: doc,
        badge: t('nutr.eng.insight.avpn.badge'),
        summary: t('nutr.eng.insight.avpn.sum'),
        certifiedRationale: t('nutr.eng.insight.avpn.rat'),
        scientificReference: doc,
        iconType: 'enzyme',
      });
      break;

    case 'teglia-romana':
      insights.push({
        title: t('nutr.eng.insight.teglia.title'),
        certifyingBody: body,
        documentReference: doc,
        badge: t('nutr.eng.insight.teglia.badge'),
        summary: t('nutr.eng.insight.teglia.sum'),
        certifiedRationale: t('nutr.eng.insight.teglia.rat'),
        scientificReference: doc,
        iconType: 'enzyme',
      });
      break;

    case 'pinsa-romana':
      insights.push({
        title: t('nutr.eng.insight.pinsa.title'),
        certifyingBody: body,
        documentReference: doc,
        badge: t('nutr.eng.insight.pinsa.badge'),
        summary: t('nutr.eng.insight.pinsa.sum'),
        certifiedRationale: t('nutr.eng.insight.pinsa.rat'),
        scientificReference: doc,
        iconType: 'wheat',
      });
      break;

    case 'focaccia-genovese':
    case 'focaccia-barese':
    case 'sfincione-palermitano':
      insights.push({
        title: t('nutr.eng.insight.focaccia.title'),
        certifyingBody: body,
        documentReference: doc,
        badge: t('nutr.eng.insight.focaccia.badge'),
        summary: t('nutr.eng.insight.focaccia.sum'),
        certifiedRationale: t('nutr.eng.insight.focaccia.rat'),
        scientificReference: doc,
        iconType: 'heart',
      });
      break;

    case 'cornetto-italiano':
    case 'pasta-sfoglia':
    case 'pasta-frolla-milano':
    case 'cantucci-toscani':
      insights.push({
        title: t('nutr.eng.insight.pastry.title'),
        certifyingBody: body,
        documentReference: doc,
        badge: t('nutr.eng.insight.pastry.badge'),
        summary: t('nutr.eng.insight.pastry.sum'),
        certifiedRationale: t('nutr.eng.insight.pastry.rat'),
        scientificReference: doc,
        iconType: 'shield',
      });
      break;

    case 'panettone-milanese':
      insights.push({
        title: t('nutr.eng.insight.panettone.title'),
        certifyingBody: body,
        documentReference: doc,
        badge: t('nutr.eng.insight.panettone.badge'),
        summary: t('nutr.eng.insight.panettone.sum'),
        certifiedRationale: t('nutr.eng.insight.panettone.rat'),
        scientificReference: doc,
        iconType: 'shield',
      });
      break;

    default:
      insights.push({
        title: t('nutr.eng.insight.default.title'),
        certifyingBody: body,
        documentReference: doc,
        badge: t('nutr.eng.insight.default.badge'),
        summary: t('nutr.eng.insight.default.sum'),
        certifiedRationale: t('nutr.eng.insight.default.rat'),
        scientificReference: doc,
        iconType: 'flame',
      });
      break;
  }

  if (input.fermentationHours >= 12 || input.prefermentType !== 'direct' || input.yeastType === 'sourdough') {
    insights.push({
      title: t('nutr.eng.long_ferment.title', { h: nf(input.fermentationHours) }),
      certifyingBody: t('nutr.eng.body_default'),
      documentReference: t('nutr.eng.doc_default'),
      badge: t('nutr.eng.long_ferment.badge'),
      summary: t('nutr.eng.long_ferment.sum', { h: nf(input.fermentationHours) }),
      certifiedRationale: t('nutr.eng.long_ferment.rat'),
      scientificReference: t('nutr.eng.doc_default'),
      iconType: 'enzyme',
    });
  }

  return insights;
}

/**
 * Calcola i valori nutrizionali completi del prodotto cotto senza condimento
 */
export function calculateNutritionalReport(
  input: CalculationInput,
  result: CalculationResult
): NutritionalReport {
  const disciplinary = getLocalizedStyleById(input.styleId);
  const lossFactorPct = getBakingLossFactor(input.styleId);
  const retentionMultiplier = (100 - lossFactorPct) / 100;

  const rawBatchWeightGrams = result.totalDoughWeightGrams;
  const cookedBatchWeightGrams = Math.round(rawBatchWeightGrams * retentionMultiplier);
  const cookedBallWeightGrams = Math.round(result.ballWeightGrams * retentionMultiplier);

  // 1. Profilo nutrizionale Farina (per 100g di materia prima cruda)
  // Fonti: CREA Tabelle Nutrizionali Farina 00 / 0 / Integrale / Semola di grano duro
  let flourKcal = 340;
  let flourCarbs = 72.0;
  let flourSugars = 1.0;
  let flourProtein = 12.0;
  let flourFat = 1.0;
  let flourSatFat = 0.22;
  let flourMonoFat = 0.12;
  let flourPolyFat = 0.56;
  let flourFiber = 2.5;
  let flourSodiumMg = 0;

  const isSemolina =
    input.styleId === 'pane-altamura-dop' ||
    input.styleId === 'pane-matera-igp' ||
    input.styleId === 'focaccia-barese';

  if (input.isWholeWheat) {
    flourKcal = 319;
    flourCarbs = 65.0;
    flourSugars = 2.1;
    flourProtein = 13.0;
    flourFat = 2.2;
    flourSatFat = 0.4;
    flourMonoFat = 0.3;
    flourPolyFat = 1.2;
    flourFiber = 8.4;

    if (input.styleId === 'pinsa-romana') {
      // Variante integrale Pinsa: 80% frumento integrale + 12% farina di riso (CREA 000270) + 8% farina di soia (CREA 000290)
      flourKcal = 0.8 * 319 + 0.12 * 332 + 0.08 * 469;
      flourCarbs = 0.8 * 65.0 + 0.12 * 79.1 + 0.08 * 23.4;
      flourSugars = 0.8 * 2.1 + 0.12 * 0 + 0.08 * 11.2;
      flourProtein = 0.8 * 13.0 + 0.12 * 7.3 + 0.08 * 36.8;
      flourFat = 0.8 * 2.2 + 0.12 * 0.5 + 0.08 * 23.5;
      flourSatFat = 0.8 * 0.4 + 0.08 * (23.5 * 0.1494);
      flourMonoFat = 0.8 * 0.3 + 0.08 * (23.5 * 0.258);
      flourPolyFat = 0.8 * 1.2 + 0.08 * (23.5 * 0.6039);
      flourFiber = 0.8 * 8.4 + 0.12 * 1.0 + 0.08 * 11.2;
      flourSodiumMg = 0.12 * 4 + 0.08 * 9;
    }
  } else if (
    input.styleId === 'napoletana-avpn' ||
    input.styleId === 'tonda-romana' ||
    input.styleId === 'focaccia-genovese'
  ) {
    // Farina di frumento, tipo 00 (CREA 000220): https://www.alimentinutrizione.it/tabelle-nutrizionali/000220
    // Frazioni acidi grassi saturi/monoinsaturi/polinsaturi non presenti sulla scheda CREA -> 0
    flourKcal = 323;
    flourCarbs = 71.6;
    flourSugars = 1.7;
    flourProtein = 11.0;
    flourFat = 0.7;
    flourSatFat = 0;
    flourMonoFat = 0;
    flourPolyFat = 0;
    flourFiber = 2.2;
    flourSodiumMg = 3;
  } else if (
    input.styleId === 'pizza-contemporanea' ||
    input.styleId === 'teglia-romana' ||
    input.styleId === 'padellino-torinese' ||
    input.styleId === 'ciabatta-italiana'
  ) {
    // Farina di frumento, tipo 0 (CREA 000230): https://www.alimentinutrizione.it/tabelle-nutrizionali/000230
    // Frazioni acidi grassi saturi/monoinsaturi/polinsaturi non presenti sulla scheda CREA -> 0
    flourKcal = 321;
    flourCarbs = 69.5;
    flourSugars = 1.8;
    flourProtein = 11.5;
    flourFat = 1.0;
    flourSatFat = 0;
    flourMonoFat = 0;
    flourPolyFat = 0;
    flourFiber = 2.9;
    flourSodiumMg = 2;
  } else if (input.styleId === 'pinsa-romana') {
    // Miscela 100 g frumento tipo 0 (80%, CREA 000230) + 15 g riso (12%, CREA 000270) + 10 g soia (8%, CREA 000290)
    // - CREA 000230: https://www.alimentinutrizione.it/tabelle-nutrizionali/000230 (frazioni lipidiche mancanti -> 0)
    // - CREA 000270: https://www.alimentinutrizione.it/tabelle-nutrizionali/000270 (zuccheri 'tr' -> 0; frazioni lipidiche mancanti -> 0)
    // - CREA 000290: https://www.alimentinutrizione.it/tabelle-nutrizionali/000290 (14,94% sat, 25,80% mono, 60,39% poli su 23,5 g lipidi)
    flourKcal = 0.8 * 321 + 0.12 * 332 + 0.08 * 469;
    flourCarbs = 0.8 * 69.5 + 0.12 * 79.1 + 0.08 * 23.4;
    flourSugars = 0.8 * 1.8 + 0.12 * 0 + 0.08 * 11.2;
    flourProtein = 0.8 * 11.5 + 0.12 * 7.3 + 0.08 * 36.8;
    flourFat = 0.8 * 1.0 + 0.12 * 0.5 + 0.08 * 23.5;
    flourSatFat = 0.08 * (23.5 * 0.1494);
    flourMonoFat = 0.08 * (23.5 * 0.258);
    flourPolyFat = 0.08 * (23.5 * 0.6039);
    flourFiber = 0.8 * 2.9 + 0.12 * 1.0 + 0.08 * 11.2;
    flourSodiumMg = 0.8 * 2 + 0.12 * 4 + 0.08 * 9;
  } else if (
    input.styleId === 'pane-altamura-dop' ||
    input.styleId === 'pane-matera-igp' ||
    input.styleId === 'sfincione-palermitano'
  ) {
    // Semola (CREA 000310): https://www.alimentinutrizione.it/tabelle-nutrizionali/000310
    // Acidi grassi espressi su CREA in %: 28,57% sat, 14,29% mono, 57,14% poli su 0,5 g lipidi -> 0.14 / 0.07 / 0.29
    flourKcal = 346;
    flourCarbs = 76.9;
    flourSugars = 1.9;
    flourProtein = 11.5;
    flourFat = 0.5;
    flourSatFat = 0.14;
    flourMonoFat = 0.07;
    flourPolyFat = 0.29;
    flourFiber = 3.6;
    flourSodiumMg = 12;
  } else if (isSemolina) {
    flourKcal = 338;
    flourCarbs = 70.2;
    flourSugars = 1.4;
    flourProtein = 12.8;
    flourFat = 1.2;
    flourSatFat = 0.25;
    flourMonoFat = 0.15;
    flourPolyFat = 0.6;
    flourFiber = 3.6;
  }

  // Somma totale dei macronutrienti crudi nel batch
  const flourMultiplier = result.totalFlourGrams / 100;
  let totalKcal = flourKcal * flourMultiplier;
  let totalCarbs = flourCarbs * flourMultiplier;
  let totalSugars = flourSugars * flourMultiplier;
  let totalProtein = flourProtein * flourMultiplier;
  let totalFat = flourFat * flourMultiplier;
  let totalSatFat = flourSatFat * flourMultiplier;
  let totalMonoFat = flourMonoFat * flourMultiplier;
  let totalPolyFat = flourPolyFat * flourMultiplier;
  let totalFiber = flourFiber * flourMultiplier;
  let totalSodiumMg = flourSodiumMg * flourMultiplier;

  // 2. Aggiunta Grassi (EVO, Strutto o Burro previsti nel calcolo)
  const fatGrams = result.totalFatGrams;
  if (fatGrams > 0) {
    const effectiveFatType =
      input.fatType && input.fatType !== 'none'
        ? input.fatType
        : disciplinary?.limits.fatType === 'both'
          ? 'evo'
          : disciplinary?.limits.fatType;

    if (effectiveFatType === 'burro') {
      // Burro (CREA 190010: 758 kcal/100g, 1.1g carb/zuccheri, 0.8g prot, 83.4g lipidi, 7mg sodio;
      // acidi grassi espressi su CREA solo in %: 64,99% saturi, 31,6% mono, 3,66% poli -> 48.8/23.7/2.7g con fattore lipidico 0,90)
      const m = fatGrams / 100;
      totalKcal += m * 758;
      totalCarbs += m * 1.1;
      totalSugars += m * 1.1;
      totalProtein += m * 0.8;
      totalFat += m * 83.4;
      totalSatFat += m * 48.8;
      totalMonoFat += m * 23.7;
      totalPolyFat += m * 2.7;
      totalSodiumMg += m * 7;
    } else if (effectiveFatType === 'evo') {
      // Olio Extravergine di Oliva (CREA: 884 kcal/100g, 14.4% saturi, 73% monoinsaturi acido oleico, 8.2% polinsaturi)
      totalKcal += (fatGrams / 100) * 884;
      totalFat += fatGrams;
      totalSatFat += (fatGrams / 100) * 14.4;
      totalMonoFat += (fatGrams / 100) * 73.0;
      totalPolyFat += (fatGrams / 100) * 8.2;
    } else {
      // Strutto o sugna (CREA 193010: https://www.alimentinutrizione.it/tabelle-nutrizionali/193010)
      // 892 kcal/100g, 0.3g prot, 99.0g lipidi, 0 carb/zuccheri/fibra, sodio assente su scheda CREA -> 0;
      // acidi grassi espressi su CREA in %: 43,77% sat, 44,43% mono, 12,06% poli su 99,0 g -> 43.3 / 44.0 / 11.9
      const m = fatGrams / 100;
      totalKcal += m * 892;
      totalProtein += m * 0.3;
      totalFat += m * 99.0;
      totalSatFat += m * 43.3;
      totalMonoFat += m * 44.0;
      totalPolyFat += m * 11.9;
    }
  }

  // 3. Patata se presente (es. Focaccia Barese)
  if (result.totalPotatoGrams && result.totalPotatoGrams > 0) {
    const potMulti = result.totalPotatoGrams / 100;
    totalKcal += 85 * potMulti;
    totalCarbs += 17.5 * potMulti;
    totalSugars += 0.8 * potMulti;
    totalProtein += 2.0 * potMulti;
    totalFat += 0.1 * potMulti;
    totalFiber += 1.6 * potMulti;
  }

  // 3b. Ingredienti extra della ricetta (tuorli, zucchero, uvetta, canditi, miele) - Fonti CREA (alimentinutrizione.it)
  const extraNutritionPer100g: Record<
    string,
    {
      kcal: number;
      carbs: number;
      sugars: number;
      protein: number;
      fat: number;
      satFat: number;
      monoFat: number;
      polyFat: number;
      fiber: number;
      sodiumMg: number;
    }
  > = {
    // Uova di gallina, tuorlo (CREA 183010): carb/zuccheri "tr" -> 0; frazioni lipidiche in % su CREA (43,26% sat, 36,52% mono, 20,4% poli)
    tuorli: {
      kcal: 325,
      carbs: 0,
      sugars: 0,
      protein: 15.8,
      fat: 29.1,
      satFat: 12.6,
      monoFat: 10.6,
      polyFat: 5.9,
      fiber: 0,
      sodiumMg: 43,
    },
    // Zucchero, saccarosio: 100 g/100 g carboidrati e zuccheri, 400 kcal (Reg. UE n. 1169/2011 All. XIV, 4 kcal/g);
    // sodio 1 mg da CREA 201500 (dove CREA riporta 104,5 g equivalenti monosaccaridi e 392 kcal)
    zucchero: {
      kcal: 400,
      carbs: 100,
      sugars: 100,
      protein: 0,
      fat: 0,
      satFat: 0,
      monoFat: 0,
      polyFat: 0,
      fiber: 0,
      sodiumMg: 1,
    },
    // Uova di gallina, intero (CREA 181100): carb/zuccheri "tr" -> 0; frazioni lipidiche in % su CREA (45,55% sat, 37,07% mono, 18,1% poli su 8,7 g)
    uova_intere: {
      kcal: 128,
      carbs: 0,
      sugars: 0,
      protein: 12.4,
      fat: 8.7,
      satFat: 4.0,
      monoFat: 3.2,
      polyFat: 1.6,
      fiber: 0,
      sodiumMg: 137,
    },
    // Latte di vacca, intero, pastorizzato (CREA 135010): frazioni lipidiche in % su CREA (63,02% sat, 32,86% mono, 3,58% poli su 3,6 g)
    latte: {
      kcal: 64,
      carbs: 4.9,
      sugars: 4.9,
      protein: 3.3,
      fat: 3.6,
      satFat: 2.3,
      monoFat: 1.2,
      polyFat: 0.1,
      fiber: 0,
      sodiumMg: 50,
    },
    // Mandorle dolci, secche (CREA 008540): frazioni lipidiche in % su CREA (8,38% sat, 72,04% mono, 19,82% poli su 55,3 g)
    mandorle: {
      kcal: 628,
      carbs: 4.6,
      sugars: 3.7,
      protein: 22.0,
      fat: 55.3,
      satFat: 4.6,
      monoFat: 39.8,
      polyFat: 11.0,
      fiber: 12.7,
      sodiumMg: 14,
    },
    // Uva, secca / uvetta (CREA 007410): acidi grassi sat/mono/poli non riportati sulla scheda CREA -> 0
    uvetta: {
      kcal: 293,
      carbs: 72.0,
      sugars: 72.0,
      protein: 1.9,
      fat: 0.6,
      satFat: 0,
      monoFat: 0,
      polyFat: 0,
      fiber: 5.2,
      sodiumMg: 52,
    },
    // Canditi (CREA 204010): sodio e frazioni acidi grassi non indicati sulla scheda CREA -> 0
    canditi: {
      kcal: 292,
      carbs: 75.0,
      sugars: 75.0,
      protein: 0.5,
      fat: 0,
      satFat: 0,
      monoFat: 0,
      polyFat: 0,
      fiber: 4.5,
      sodiumMg: 0,
    },
    // Miele (CREA 210010)
    miele: {
      kcal: 304,
      carbs: 80.3,
      sugars: 80.3,
      protein: 0.6,
      fat: 0,
      satFat: 0,
      monoFat: 0,
      polyFat: 0,
      fiber: 0,
      sodiumMg: 11,
    },
    // Formaggio fresco a pasta molle / Crescenza (CREA 160890: https://www.alimentinutrizione.it/tabelle-nutrizionali/160890)
    // Acidi grassi sat/mono/poli non riportati sulla scheda CREA -> 0
    formaggio: {
      kcal: 281,
      carbs: 1.9,
      sugars: 1.9,
      protein: 16.1,
      fat: 23.3,
      satFat: 0,
      monoFat: 0,
      polyFat: 0,
      fiber: 0,
      sodiumMg: 350,
    },
    // Patate bollite senza sale (CREA 006505: https://www.alimentinutrizione.it/tabelle-nutrizionali/006505)
    // Acidi grassi sat/mono/poli non riportati sulla scheda CREA -> 0
    patate: {
      kcal: 88,
      carbs: 17.9,
      sugars: 0.4,
      protein: 2.1,
      fat: 1.0,
      satFat: 0,
      monoFat: 0,
      polyFat: 0,
      fiber: 1.6,
      sodiumMg: 7,
    },
    // Malto e agenti lievitanti chimici: assenti nelle tabelle CREA -> 0 (nessun dato inventato)
  };

  if (result.extraIngredientsGrams) {
    for (const [id, grams] of Object.entries(result.extraIngredientsGrams)) {
      if (grams <= 0) continue;
      const profile = extraNutritionPer100g[id];
      if (!profile) continue;
      const m = grams / 100;
      totalKcal += profile.kcal * m;
      totalCarbs += profile.carbs * m;
      totalSugars += profile.sugars * m;
      totalProtein += profile.protein * m;
      totalFat += profile.fat * m;
      totalSatFat += profile.satFat * m;
      totalMonoFat += profile.monoFat * m;
      totalPolyFat += profile.polyFat * m;
      totalFiber += profile.fiber * m;
      totalSodiumMg += profile.sodiumMg * m;
    }
  }

  // 4. Lievito (minima quota energetica e proteica)
  if (result.totalYeastGrams > 0) {
    const yeastMulti = result.totalYeastGrams / 100;
    totalKcal += 105 * yeastMulti;
    totalProtein += 12.0 * yeastMulti;
    totalCarbs += 11.0 * yeastMulti;
    totalFiber += 6.0 * yeastMulti;
  }

  // 5. Sale & Sodio (1g NaCl = 0.3934g di Sodio)
  const totalSalt = result.totalSaltGrams;
  totalSodiumMg += totalSalt * 393.4;

  // Calcolo per 100g di prodotto finito cotto
  const per100Multiplier = 100 / (cookedBatchWeightGrams || 1);
  const per100gCooked: NutritionalValues = {
    energyKcal: Math.round(totalKcal * per100Multiplier),
    energyKj: Math.round(totalKcal * per100Multiplier * 4.184),
    carbohydratesGrams: Math.round(totalCarbs * per100Multiplier * 10) / 10,
    sugarsGrams: Math.round(totalSugars * per100Multiplier * 10) / 10,
    proteinGrams: Math.round(totalProtein * per100Multiplier * 10) / 10,
    fatGrams: Math.round(totalFat * per100Multiplier * 10) / 10,
    saturatedFatGrams: Math.round(totalSatFat * per100Multiplier * 10) / 10,
    monounsaturatedFatGrams: Math.round(totalMonoFat * per100Multiplier * 10) / 10,
    polyunsaturatedFatGrams: Math.round(totalPolyFat * per100Multiplier * 10) / 10,
    fiberGrams: Math.round(totalFiber * per100Multiplier * 10) / 10,
    saltGrams: Math.round(totalSalt * per100Multiplier * 100) / 100,
    sodiumMg: Math.round(totalSodiumMg * per100Multiplier),
  };

  // Calcolo per singola porzione cotta (panetto cotto)
  const ballCount = Math.max(1, result.ballCount);
  const perBallCooked: NutritionalValues = {
    energyKcal: Math.round(totalKcal / ballCount),
    energyKj: Math.round((totalKcal / ballCount) * 4.184),
    carbohydratesGrams: Math.round((totalCarbs / ballCount) * 10) / 10,
    sugarsGrams: Math.round((totalSugars / ballCount) * 10) / 10,
    proteinGrams: Math.round((totalProtein / ballCount) * 10) / 10,
    fatGrams: Math.round((totalFat / ballCount) * 10) / 10,
    saturatedFatGrams: Math.round((totalSatFat / ballCount) * 10) / 10,
    monounsaturatedFatGrams: Math.round((totalMonoFat / ballCount) * 10) / 10,
    polyunsaturatedFatGrams: Math.round((totalPolyFat / ballCount) * 10) / 10,
    fiberGrams: Math.round((totalFiber / ballCount) * 10) / 10,
    saltGrams: Math.round((totalSalt / ballCount) * 100) / 100,
    sodiumMg: Math.round(totalSodiumMg / ballCount),
  };

  // 6. Verifica conformità ai canoni ufficiali del disciplinare
  const adherence = evaluateCanonAdherence(input, input.styleId);
  const traditionCanonBenefits = getCanonTraditionInsights(input, adherence.isCompliant, input.styleId);

  const methodologyNotes = t('nutr.eng.method_notes', {
    rawWeight: nf(rawBatchWeightGrams),
    loss: nf(lossFactorPct),
    cookedWeight: nf(cookedBatchWeightGrams),
  });

  return {
    bakingLossFactorPercent: lossFactorPct,
    rawBatchWeightGrams,
    cookedBatchWeightGrams,
    cookedBallWeightGrams,
    per100gCooked,
    perBallCooked,
    traditionCanonBenefits,
    healthInsights: traditionCanonBenefits,
    isCanonCompliant: adherence.isCompliant,
    canonComplianceNotes: adherence.notes,
    methodologyNotes,
  };
}
