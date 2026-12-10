/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  CalculationInput,
  CalculationResult,
  DoughTimeSlot,
  MixerType,
  PrefermentType,
  SavedRecipe,
} from '../types/dough';
import { getExtraIngredientPresets, getFatPresets, getSaltPresets } from '../utils/recipePresets';
import {
  calculateDough,
  calculateReadyTime,
  getEffectiveHydration,
  getExtraIngredientDisplay,
  getLocalizedMixerLabels,
} from '../utils/calculatorEngine';
import { runSanityChecks } from '../utils/sanityCheck';
import { saveRecipeToStorage } from '../utils/storage';
import { DisciplinaryBadgeModal } from './DisciplinaryBadgeModal';
import { SanityAlertBox } from './SanityAlertBox';
import { InfoTooltip } from './InfoTooltip';
import { HydrationPanel } from './ui/HydrationPanel';
import { PresetRow } from './ui/PresetRow';
import { RecipeBar } from './ui/RecipeBar';
import { RecipeHero } from './ui/RecipeHero';
import { EditableNumberInput } from './ui/EditableNumberInput';
import { NutritionFactsPanel } from './calculator/NutritionFactsPanel';
import { nf } from '../i18n/format';
import { useLocale } from '../i18n/LocaleProvider';
import { t } from '../i18n/messages';
import { getLocalizedStyleById } from '../i18n/domainData';
import {
  Clock,
  Check,
  Scale,
  Copy,
  ChevronDown,
  ChevronUp,
  Zap,
  Play,
  Calendar,
  AlertTriangle,
  Layers,
  Thermometer,
  Sliders,
  Droplets,
  Droplet,
  Flame,
  ChefHat,
  Sparkles,
  ArrowRight,
  Share2,
  Users,
  Timer,
  CheckCircle2,
  AlertCircle,
  Wheat,
  HelpCircle,
  Calculator,
} from 'lucide-react';

interface Props {
  currentInput: CalculationInput;
  onChangeInput: (updated: CalculationInput) => void;
  onNavigateToSchedule: () => void;
  /** Torna alla scelta della ricetta */
  onChangeRecipe: () => void;
}

export const CalculatorView: React.FC<Props> = ({
  currentInput,
  onChangeInput,
  onNavigateToSchedule,
  onChangeRecipe,
}) => {
  useLocale();
  const [fineTuningOpen, setFineTuningOpen] = useState(true);
  const [leaveningGuideOpen, setLeaveningGuideOpen] = useState(false);
  const [pearsonModalOpen, setPearsonModalOpen] = useState(false);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [recipeName, setRecipeName] = useState('');
  const [recipeNotes, setRecipeNotes] = useState('');
  const [copiedSuccess, setCopiedSuccess] = useState(false);
  const [savedSuccessToast, setSavedSuccessToast] = useState(false);

  // Calcolatore Formula di Pearson (Taglio Manitoba)
  const [pearsonWeakW, setPearsonWeakW] = useState(180);
  const [pearsonManitobaW, setPearsonManitobaW] = useState(380);
  const [pearsonTargetW, setPearsonTargetW] = useState(280);

  const activeDisciplinary = getLocalizedStyleById(currentInput.styleId);
  const mixerLabels = getLocalizedMixerLabels();

  // Gestione Tempo di Lievitazione Personalizzato
  const isCurrentTimeInSlots = useMemo(() => {
    return activeDisciplinary.timeSlots.some(
      (s) => s.hours === currentInput.fermentationHours && s.fridgeHours === currentInput.fridgeHours
    );
  }, [activeDisciplinary.timeSlots, currentInput.fermentationHours, currentInput.fridgeHours]);

  const [customTimeActive, setCustomTimeActive] = useState(!isCurrentTimeInSlots);
  const [customHours, setCustomHours] = useState(() => Math.floor(currentInput.fermentationHours));
  const [customMinutes, setCustomMinutes] = useState(() =>
    Math.round((currentInput.fermentationHours % 1) * 60)
  );
  const [customFridgeHours, setCustomFridgeHours] = useState(() => currentInput.fridgeHours);

  const updateCustomTime = (hours: number, minutes: number, fridge: number) => {
    const totalH = Math.max(0.5, Math.min(120, hours + minutes / 60));
    const safeFridge = Math.min(totalH, Math.max(0, fridge));
    onChangeInput({
      ...currentInput,
      fermentationHours: Math.round(totalH * 100) / 100,
      fridgeHours: Math.round(safeFridge * 100) / 100,
    });
  };

  // Run Real-Time 0.1g Calculations
  const result: CalculationResult = useMemo(() => {
    return calculateDough(currentInput);
  }, [currentInput]);

  // Run Real-Time Sanity Checks
  const sanityWarnings = useMemo(() => {
    return runSanityChecks(currentInput, result);
  }, [currentInput, result]);

  // Check if current parameters deviate from official disciplinary bounds
  const effectiveHydration = getEffectiveHydration(currentInput);
  const isHydrationDeviated =
    effectiveHydration < activeDisciplinary.limits.hydrationMin ||
    effectiveHydration > activeDisciplinary.limits.hydrationMax;
  const isSaltDeviated =
    !(currentInput.styleId === 'cantucci-toscani' && currentInput.saltPercent === 0) &&
    (currentInput.saltPercent < activeDisciplinary.limits.saltMin ||
      currentInput.saltPercent > activeDisciplinary.limits.saltMax);
  const isFatDeviated =
    activeDisciplinary.limits.fatType === 'none' && currentInput.fatPercent > 0;
  const hasDisciplinaryOverride = isHydrationDeviated || isSaltDeviated || isFatDeviated;

  const effectiveFatType =
    activeDisciplinary.limits.fatType === 'both'
      ? currentInput.fatType
      : activeDisciplinary.limits.fatType;
  const fatLabel =
    effectiveFatType === 'burro'
      ? t('calc.butter')
      : effectiveFatType === 'strutto'
      ? t('calc.lard')
      : t('calc.evoo');

  // Real-time completion time for "Impasta Subito"
  const readyTime = useMemo(() => {
    return calculateReadyTime(currentInput.fermentationHours);
  }, [currentInput.fermentationHours]);

  // Mode switching (Farina Base, Peso Totale, Porzioni / Panetti)
  const handleModeSwitch = (mode: 'flour' | 'total_weight' | 'balls') => {
    if (mode === 'flour') {
      onChangeInput({
        ...currentInput,
        calculationMode: 'flour',
        targetFlourGrams: result.totalFlourGrams || 1000,
      });
    } else if (mode === 'total_weight') {
      onChangeInput({
        ...currentInput,
        calculationMode: 'total_weight',
        customTotalWeight: result.totalDoughWeightGrams || 1680,
      });
    } else {
      onChangeInput({
        ...currentInput,
        calculationMode: 'balls',
        ballCount: result.ballCount || 6,
        targetFlourGrams: undefined,
      });
    }
  };

  // Flour adjustments
  const handleFlourAdjust = (delta: number) => {
    const currentFlour = result.totalFlourGrams;
    const newFlour = Math.max(100, Math.min(10000, Math.round((currentFlour + delta) / 10) * 10));
    onChangeInput({
      ...currentInput,
      calculationMode: 'flour',
      targetFlourGrams: newFlour,
    });
  };

  const handleFlourDirect = (grams: number) => {
    const valid = Math.max(100, Math.min(10000, Math.round(grams * 10) / 10));
    onChangeInput({
      ...currentInput,
      calculationMode: 'flour',
      targetFlourGrams: valid,
    });
  };

  const handleBallCountChange = (count: number) => {
    const validCount = Math.max(1, Math.min(50, Math.round(count)));
    onChangeInput({
      ...currentInput,
      calculationMode: 'balls',
      ballCount: validCount,
      targetFlourGrams: undefined,
    });
  };

  const isSmallPiece = activeDisciplinary.limits.typicalBallWeightMax <= 25;
  const maxBallWeight = Math.max(1500, activeDisciplinary.limits.typicalBallWeightMax);

  const handleBallWeightChange = (weight: number) => {
    const minBallWeight = isSmallPiece ? 5 : 40;
    const validWeight = Math.max(minBallWeight, Math.min(maxBallWeight, Math.round(weight)));
    onChangeInput({
      ...currentInput,
      ballWeight: validWeight,
    });
  };

  const handleTotalDoughChange = (total: number) => {
    const valid = Math.max(200, Math.min(20000, Math.round(total * 10) / 10));
    onChangeInput({
      ...currentInput,
      calculationMode: 'total_weight',
      customTotalWeight: valid,
    });
  };

  const handleEffectiveHydrationChange = (newH: number) => {
    if (currentInput.styleId === 'cornetto-italiano') {
      const milk = currentInput.extraIngredients?.latte ?? 25;
      const eggs = currentInput.extraIngredients?.uova_intere ?? 30;
      const liq = milk + eggs;
      const round1 = (n: number) => Math.round(n * 10) / 10;
      if (newH >= liq) {
        onChangeInput({ ...currentInput, hydrationPercent: round1(newH - liq) });
      } else if (liq > 0) {
        const scaledMilk = Math.round(milk * (newH / liq) * 2) / 2;
        const scaledEggs = round1(Math.max(0, newH - scaledMilk));
        onChangeInput({
          ...currentInput,
          hydrationPercent: 0,
          extraIngredients: {
            ...(currentInput.extraIngredients ?? {}),
            latte: scaledMilk,
            uova_intere: scaledEggs,
          },
        });
      } else {
        onChangeInput({ ...currentInput, hydrationPercent: round1(newH) });
      }
    } else {
      onChangeInput({ ...currentInput, hydrationPercent: newH });
    }
  };

  const handleSlotSelect = (slot: DoughTimeSlot) => {
    setCustomTimeActive(false);
    setCustomHours(Math.floor(slot.hours));
    setCustomMinutes(Math.round((slot.hours % 1) * 60));
    setCustomFridgeHours(slot.fridgeHours);
    onChangeInput({
      ...currentInput,
      fermentationHours: slot.hours,
      fridgeHours: slot.fridgeHours,
    });
  };

  // Toggle Farina Integrale con alert e adeguamento idratazione (+3%)
  const handleToggleWholeWheat = () => {
    const nextVal = !currentInput.isWholeWheat;
    const delta = activeDisciplinary.wholeWheatSupport?.hydrationDeltaPct || 3.0;
    if (currentInput.styleId === 'cornetto-italiano') {
      const nextWater = nextVal
        ? Math.round((currentInput.hydrationPercent + delta) * 10) / 10
        : Math.round((currentInput.hydrationPercent - delta) * 10) / 10;
      onChangeInput({
        ...currentInput,
        isWholeWheat: nextVal,
        hydrationPercent: Math.max(0, Math.min(100, nextWater)),
      });
      return;
    }
    const minH = activeDisciplinary.limits.hydrationMin === 0 ? 0 : 5;
    const newHydration = nextVal
      ? Math.round((currentInput.hydrationPercent + delta) * 10) / 10
      : Math.round((currentInput.hydrationPercent - delta) * 10) / 10;

    onChangeInput({
      ...currentInput,
      isWholeWheat: nextVal,
      hydrationPercent: Math.max(minH, Math.min(100, newHydration)),
    });
  };

  // Formula di Pearson: Taglio con Manitoba
  const pearsonCut = useMemo(() => {
    const wWeak = Math.min(pearsonWeakW, pearsonTargetW - 1);
    const wMan = Math.max(pearsonManitobaW, pearsonTargetW + 1);
    const wTgt = pearsonTargetW;

    if (wMan <= wWeak) return { manitobaPct: 0, weakPct: 100 };
    const manitobaPct = Math.round(((wTgt - wWeak) / (wMan - wWeak)) * 100);
    const weakPct = 100 - manitobaPct;
    const totalFlour = Math.round(result.totalFlourGrams);
    const manitobaGrams = Math.round((totalFlour * manitobaPct) / 100);
    const weakGrams = totalFlour - manitobaGrams;

    return { manitobaPct, weakPct, manitobaGrams, weakGrams };
  }, [pearsonWeakW, pearsonManitobaW, pearsonTargetW, result.totalFlourGrams]);

  const handleCopySummary = () => {
    const modeLine =
      currentInput.calculationMode === 'flour'
        ? t('calc.copy.mode_flour').replace('{flour}', String(Math.round(result.totalFlourGrams)))
        : currentInput.calculationMode === 'total_weight'
        ? t('calc.copy.mode_total').replace('{total}', nf(result.totalDoughWeightGrams))
        : t('calc.copy.mode_balls')
            .replace('{count}', String(result.ballCount))
            .replace('{weight}', nf(result.ballWeightGrams))
            .replace('{total}', nf(result.totalDoughWeightGrams));

    const fridgeLabel =
      currentInput.fridgeHours > 0
        ? t('calc.copy.fridge_part').replace('{h}', nf(currentInput.fridgeHours))
        : t('calc.copy.ambient_only');

    const lines = [
      t('calc.copy.header').replace('{name}', activeDisciplinary.name),
      modeLine,
      `--------------------------------------------------`,
      `${t('calc.flour.recommended')} ${activeDisciplinary.flourRecommendations.wStrength} · ${nf(activeDisciplinary.flourRecommendations.proteinPercent)}`,
      currentInput.isWholeWheat ? `* ${t('calc.flour.whole_wheat')}` : '',
      t('calc.copy.hydro_salt')
        .replace('{h}', nf(effectiveHydration))
        .replace('{s}', nf(currentInput.saltPercent)),
      activeDisciplinary.limits.fatType !== 'none' && currentInput.fatPercent > 0
        ? t('calc.copy.fat_line')
            .replace('{type}', fatLabel)
            .replace('{f}', nf(currentInput.fatPercent))
        : '',
      t('calc.copy.ferment_line')
        .replace('{h}', nf(currentInput.fermentationHours))
        .replace('{fridge}', fridgeLabel)
        .replace('{t}', String(currentInput.roomTempCelsius)),
      t('calc.copy.water_line')
        .replace('{temp}', nf(result.waterTemperatureCalculation.calculatedWaterTemp))
        .replace('{mixer}', mixerLabels[currentInput.mixerType]),
      `--------------------------------------------------`,
      t('calc.copy.ingredients_hdr'),
      ...result.ingredients.map((ing) => `${ing.name}: ${nf(ing.grams)}g (${ing.percentageOnFlour}%)`),
      result.waterTemperatureCalculation.requiresIce
        ? `* ${t('calc.ice_alert').replace('{g}', nf(result.waterTemperatureCalculation.iceGramsNeeded ?? 0))}`
        : '',
      `--------------------------------------------------`,
      t('calc.copy.footer'),
    ].filter(Boolean);

    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedSuccess(true);
    setTimeout(() => setCopiedSuccess(false), 2000);
  };

  const handleConfirmSave = () => {
    const finalName =
      recipeName.trim() ||
      t('calc.save.default_balls')
        .replace('{name}', activeDisciplinary.name)
        .replace('{count}', String(result.ballCount));
    const newRecipe: SavedRecipe = {
      id: `recipe-${Date.now()}`,
      name: finalName,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      styleId: currentInput.styleId,
      input: currentInput,
      result: result,
      notes: recipeNotes.trim() || undefined,
    };
    saveRecipeToStorage(newRecipe);
    setSaveModalOpen(false);
    setRecipeName('');
    setRecipeNotes('');
    setSavedSuccessToast(true);
    setTimeout(() => setSavedSuccessToast(false), 3000);
  };

  const isBallWeightRecommended =
    result.ballWeightGrams >= activeDisciplinary.limits.typicalBallWeightMin &&
    result.ballWeightGrams <= activeDisciplinary.limits.typicalBallWeightMax;

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {savedSuccessToast && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 p-3.5 rounded-xl bg-[var(--accent-deep)] text-stone-50 text-xs shadow-2xl border border-amber-800 animate-in fade-in slide-in-from-top-2 keep-light">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{t('calc.toast.saved')}</span>
        </div>
      )}

      {/* Barra della ricetta in uso con pulsante "Cambia ricetta" */}
      <RecipeBar styleId={currentInput.styleId} onChange={onChangeRecipe} />

      {/* Selettore Modalità di Calcolo Molto Evidente: farina | peso totale | Porzioni / Panetti */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-plate">
            <span className="text-xs font-extrabold uppercase tracking-widest text-white/80 block">
              {t('calc.mode.tag')}
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-extrabold tracking-tight text-white drop-shadow-sm">
              {t('calc.title')}
            </h1>
          </div>
        </div>

        {/* Schede prominenti ad alto contrasto richieste espressamente */}
        <div
          role="tablist"
          aria-label={t('calc.mode.tag')}
          className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-1.5 rounded-3xl glass-dark shadow-lg border border-white/20"
        >
          <button
            type="button"
            role="tab"
            aria-selected={currentInput.calculationMode === 'flour'}
            onClick={() => handleModeSwitch('flour')}
            className={`flex items-center justify-center gap-3 p-3.5 sm:p-4 rounded-2xl font-bold transition-all duration-300 text-left ${
              currentInput.calculationMode === 'flour'
                ? 'bg-gradient-to-r from-[#E5A93B] to-[#E69674] text-stone-950 shadow-xl ring-2 ring-white/60 scale-[1.01] keep-light'
                : 'text-white/80 hover:bg-white/10 hover:text-white'
            }`}
          >
            <div
              className={`p-2 rounded-xl shrink-0 ${
                currentInput.calculationMode === 'flour'
                  ? 'bg-[#4A3226]/15 text-stone-950'
                  : 'bg-white/10 text-white'
              }`}
            >
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold tracking-tight">{t('calc.mode.flour')}</div>
              <div
                className={`text-xs ${
                  currentInput.calculationMode === 'flour' ? 'text-stone-900/80' : 'text-white/60'
                }`}
              >
                {t('calc.mode.flour_sub')}
              </div>
            </div>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={currentInput.calculationMode === 'total_weight'}
            onClick={() => handleModeSwitch('total_weight')}
            className={`flex items-center justify-center gap-3 p-3.5 sm:p-4 rounded-2xl font-bold transition-all duration-300 text-left ${
              currentInput.calculationMode === 'total_weight'
                ? 'bg-gradient-to-r from-[#E5A93B] to-[#E69674] text-stone-950 shadow-xl ring-2 ring-white/60 scale-[1.01] keep-light'
                : 'text-white/80 hover:bg-white/10 hover:text-white'
            }`}
          >
            <div
              className={`p-2 rounded-xl shrink-0 ${
                currentInput.calculationMode === 'total_weight'
                  ? 'bg-[#4A3226]/15 text-stone-950'
                  : 'bg-white/10 text-white'
              }`}
            >
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold tracking-tight">{t('calc.mode.total')}</div>
              <div
                className={`text-xs ${
                  currentInput.calculationMode === 'total_weight'
                    ? 'text-stone-900/80'
                    : 'text-white/60'
                }`}
              >
                {t('calc.mode.total_sub')}
              </div>
            </div>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={currentInput.calculationMode === 'balls'}
            onClick={() => handleModeSwitch('balls')}
            className={`flex items-center justify-center gap-3 p-3.5 sm:p-4 rounded-2xl font-bold transition-all duration-300 text-left ${
              currentInput.calculationMode === 'balls'
                ? 'bg-gradient-to-r from-[#E5A93B] to-[#E69674] text-stone-950 shadow-xl ring-2 ring-white/60 scale-[1.01] keep-light'
                : 'text-white/80 hover:bg-white/10 hover:text-white'
            }`}
          >
            <div
              className={`p-2 rounded-xl shrink-0 ${
                currentInput.calculationMode === 'balls'
                  ? 'bg-[#4A3226]/15 text-stone-950'
                  : 'bg-white/10 text-white'
              }`}
            >
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold tracking-tight">{t('calc.mode.balls')}</div>
              <div
                className={`text-xs ${
                  currentInput.calculationMode === 'balls' ? 'text-stone-900/80' : 'text-white/60'
                }`}
              >
                {t('calc.mode.balls_sub')}
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Avviso: valori fuori dal canone della ricetta scelta */}
      {hasDisciplinaryOverride && (
        <div
          role="status"
          className="view-enter flex items-start gap-3 rounded-2xl border border-amber-300/80 bg-amber-50/95 p-4 text-xs text-amber-950 shadow-sm"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
          <div className="space-y-1">
            <span className="block font-bold text-amber-900">
              {t('calc.canon_override.title')} · {activeDisciplinary.name}
            </span>
            <p className="leading-relaxed">
              {t('calc.canon_override.desc')
                .replace('{hMin}', nf(activeDisciplinary.limits.hydrationMin))
                .replace('{hMax}', nf(activeDisciplinary.limits.hydrationMax))
                .replace('{sMin}', nf(activeDisciplinary.limits.saltMin))
                .replace('{sMax}', nf(activeDisciplinary.limits.saltMax))}
            </p>
          </div>
        </div>
      )}

      {/* Main Dual-Column Interactive Stage (Flourwise Aesthetic) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Input Cards, Hydration Slider, Fine-Tuning & Recipe Composition */}
        <div className="lg:col-span-7 space-y-5">
          {/* Box 1: Inserimento Quantità in base alla modalità scelta */}
          <div className="p-5 sm:p-6 rounded-3xl glass-strong space-y-4 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-widest text-stone-500">
                {currentInput.calculationMode === 'flour'
                  ? t('calc.mode.flour_tag')
                  : currentInput.calculationMode === 'balls'
                  ? t('calc.mode.balls_tag')
                  : t('calc.mode.total_tag')}
              </span>
              <span className="text-xs font-bold font-mono px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-text)]">
                100%
              </span>
            </div>

            {/* Modalità 1: FARINA BASE */}
            {currentInput.calculationMode === 'flour' && (
              <div>
                <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-stone-100 border border-stone-300">
                  <div className="flex items-baseline gap-2 pl-2 min-w-0 flex-1">
                    <EditableNumberInput
                      value={result.totalFlourGrams}
                      min={100}
                      max={10000}
                      decimals={1}
                      onCommit={handleFlourDirect}
                      clickToEdit
                      autoWidth
                      minCh={3}
                      ariaLabel={t('calc.flour.aria_flour')}
                      displayClassName="text-4xl sm:text-5xl font-black font-mono text-stone-950 cursor-text hover:opacity-80 transition-opacity"
                      className="text-4xl sm:text-5xl font-black font-mono text-stone-950 bg-transparent border-b-2 border-[var(--accent)] outline-none max-w-full min-w-0"
                    />
                    <span className="text-2xl font-bold font-serif text-stone-500 shrink-0">g</span>
                  </div>

                  <div className="flex flex-col gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleFlourAdjust(50)}
                      className="p-2 rounded-xl bg-stone-200/85 border border-stone-300 text-stone-900 hover:bg-[var(--accent)] hover:text-white hover:border-[var(--accent)] transition shadow-2xs"
                      title={t('calc.flour.add_50')}
                      aria-label={t('calc.flour.add_50')}
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFlourAdjust(-50)}
                      className="p-2 rounded-xl bg-stone-200/85 border border-stone-300 text-stone-900 hover:bg-[var(--accent)] hover:text-white hover:border-[var(--accent)] transition shadow-2xs"
                      title={t('calc.flour.sub_50')}
                      aria-label={t('calc.flour.sub_50')}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 flex-wrap">
                  <span className="text-xs uppercase font-bold text-stone-500 tracking-wider">
                    {t('calc.flour.quick_pick')}
                  </span>
                  {[500, 1000, 1500, 2000].map((fVal) => (
                    <button
                      key={fVal}
                      type="button"
                      onClick={() => handleFlourDirect(fVal)}
                      className={`px-3 py-1 rounded-xl text-sm font-semibold border transition ${
                        Math.round(result.totalFlourGrams) === fVal
                          ? 'bg-[var(--accent)] text-white border-[var(--accent)] keep-light'
                          : 'bg-stone-100 border-stone-300 text-stone-800 hover:bg-stone-200'
                      } `}
                    >
                      {fVal}g
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Modalità 2: PESO TOTALE IMPASTO */}
            {currentInput.calculationMode === 'total_weight' && (
              <div>
                <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-stone-100 border border-stone-300">
                  <div className="flex items-baseline gap-2 pl-2 min-w-0 flex-1">
                    <EditableNumberInput
                      value={result.totalDoughWeightGrams}
                      min={200}
                      max={20000}
                      decimals={1}
                      onCommit={handleTotalDoughChange}
                      clickToEdit
                      autoWidth
                      minCh={3}
                      ariaLabel={t('calc.flour.aria_total')}
                      displayClassName="text-4xl sm:text-5xl font-black font-mono text-stone-950 cursor-text hover:opacity-80 transition-opacity"
                      className="text-4xl sm:text-5xl font-black font-mono text-stone-950 bg-transparent border-b-2 border-[var(--accent)] outline-none max-w-full min-w-0"
                    />
                    <span className="text-2xl font-bold font-serif text-stone-500 shrink-0">g</span>
                  </div>

                  <div className="flex flex-col gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleTotalDoughChange(result.totalDoughWeightGrams + 100)}
                      className="p-2 rounded-xl bg-stone-200/85 border border-stone-300 text-stone-900 hover:bg-[var(--accent)] hover:text-white hover:border-[var(--accent)] transition shadow-2xs"
                      title={t('calc.flour.add_100')}
                      aria-label={t('calc.flour.add_100')}
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTotalDoughChange(result.totalDoughWeightGrams - 100)}
                      className="p-2 rounded-xl bg-stone-200/85 border border-stone-300 text-stone-900 hover:bg-[var(--accent)] hover:text-white hover:border-[var(--accent)] transition shadow-2xs"
                      title={t('calc.flour.sub_100')}
                      aria-label={t('calc.flour.sub_100')}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 flex-wrap">
                  <span className="text-xs uppercase font-bold text-stone-500 tracking-wider">
                    {t('calc.flour.quick_pick')}
                  </span>
                  {[800, 1000, 1500, 2000].map((wVal) => (
                    <button
                      key={wVal}
                      type="button"
                      onClick={() => handleTotalDoughChange(wVal)}
                      className={`px-3 py-1 rounded-xl text-sm font-semibold border transition ${
                        result.totalDoughWeightGrams === wVal
                          ? 'bg-[var(--accent)] text-white border-[var(--accent)] keep-light'
                          : 'bg-stone-100 border-stone-300 text-stone-800 hover:bg-stone-200'
                      } `}
                    >
                      {wVal}g
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Modalità 3: PORZIONI / PANETTI (Sezione Peso e Porzioni Affiancati in Vista) */}
            {currentInput.calculationMode === 'balls' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Card 1: Porzioni / Numero Panetti */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-stone-100 border border-stone-300 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-stone-600 flex items-center gap-1.5 min-w-0">
                        <Users className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" />
                        <span className="truncate">{t('calc.portion.title')}</span>
                      </span>
                      <span className="text-xs font-mono font-semibold text-stone-500 shrink-0">{t('calc.portion.unit')}</span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-baseline gap-1.5 pl-1 min-w-0 flex-1">
                        <EditableNumberInput
                          value={result.ballCount}
                          min={1}
                          max={50}
                          decimals={0}
                          onCommit={handleBallCountChange}
                          clickToEdit
                          autoWidth
                          minCh={1}
                          ariaLabel={t('calc.portion.title')}
                          displayClassName="text-3xl sm:text-4xl xl:text-5xl font-black font-mono text-stone-950 cursor-text hover:opacity-80 transition-opacity"
                          className="text-3xl sm:text-4xl xl:text-5xl font-black font-mono text-stone-950 bg-transparent border-b-2 border-[var(--accent)] outline-none max-w-full min-w-0"
                        />
                        <span className="text-sm font-semibold text-stone-500 font-serif truncate">
                          {t('calc.portion.label')}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleBallCountChange(result.ballCount - 1)}
                          className="p-2 xl:p-2.5 rounded-xl bg-stone-200/85 border border-stone-300 text-stone-900 hover:bg-[var(--accent)] hover:text-white hover:border-[var(--accent)] transition shadow-2xs active:scale-95"
                          title={t('calc.portion.dec')}
                          aria-label={t('calc.portion.dec')}
                        >
                          <ChevronDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBallCountChange(result.ballCount + 1)}
                          className="p-2 xl:p-2.5 rounded-xl bg-stone-200/85 border border-stone-300 text-stone-900 hover:bg-[var(--accent)] hover:text-white hover:border-[var(--accent)] transition shadow-2xs active:scale-95"
                          title={t('calc.portion.inc')}
                          aria-label={t('calc.portion.inc')}
                        >
                          <ChevronUp className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 pt-1 flex-wrap">
                      {[2, 4, 6, 8, 10, 12].map((cnt) => (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => handleBallCountChange(cnt)}
                          className={`px-2.5 py-1 rounded-lg text-sm font-bold border transition ${
                            result.ballCount === cnt
                              ? 'bg-[var(--accent)] text-white border-[var(--accent)] shadow-2xs keep-light'
                              : 'bg-surface border-stone-300 text-stone-800 hover:bg-stone-200'
                          } `}
                        >
                          {cnt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Card 2: Peso Singolo Panetto / Pezzo con Bollino Consigliato / Non Consigliato */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-stone-100 border border-stone-300 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-stone-600 flex items-center gap-1.5 min-w-0">
                        <Scale className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" />
                        <span className="truncate">{isSmallPiece ? t('calc.piece_weight.title') : t('calc.ball_weight.title')}</span>
                      </span>
                      <span className="text-xs font-mono font-semibold text-stone-500 shrink-0">
                        {t('calc.ball_weight.unit')}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-baseline gap-1 pl-1 min-w-0 flex-1">
                        <EditableNumberInput
                          value={result.ballWeightGrams}
                          min={isSmallPiece ? 5 : 40}
                          max={maxBallWeight}
                          decimals={0}
                          onCommit={handleBallWeightChange}
                          clickToEdit
                          autoWidth
                          minCh={2}
                          ariaLabel={t('calc.flour.aria_ball')}
                          displayClassName={`${result.ballWeightGrams >= 1000 ? 'text-3xl xl:text-4xl' : 'text-3xl sm:text-4xl xl:text-5xl'} font-black font-mono text-stone-950 cursor-text hover:opacity-80 transition-opacity`}
                          className={`${result.ballWeightGrams >= 1000 ? 'text-3xl xl:text-4xl' : 'text-3xl sm:text-4xl xl:text-5xl'} font-black font-mono text-stone-950 bg-transparent border-b-2 border-[var(--accent)] outline-none max-w-full min-w-0`}
                        />
                        <span className="text-xl xl:text-2xl font-bold font-serif text-stone-500 shrink-0">g</span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleBallWeightChange(result.ballWeightGrams - (isSmallPiece ? 1 : 10))}
                          className="p-2 xl:p-2.5 rounded-xl bg-stone-200/85 border border-stone-300 text-stone-900 hover:bg-[var(--accent)] hover:text-white hover:border-[var(--accent)] transition shadow-2xs active:scale-95"
                          title={isSmallPiece ? t('calc.piece_weight.dec') : t('calc.ball_weight.dec')}
                          aria-label={isSmallPiece ? t('calc.piece_weight.dec') : t('calc.ball_weight.dec')}
                        >
                          <ChevronDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBallWeightChange(result.ballWeightGrams + (isSmallPiece ? 1 : 10))}
                          className="p-2 xl:p-2.5 rounded-xl bg-stone-200/85 border border-stone-300 text-stone-900 hover:bg-[var(--accent)] hover:text-white hover:border-[var(--accent)] transition shadow-2xs active:scale-95"
                          title={isSmallPiece ? t('calc.piece_weight.inc') : t('calc.ball_weight.inc')}
                          aria-label={isSmallPiece ? t('calc.piece_weight.inc') : t('calc.ball_weight.inc')}
                        >
                          <ChevronUp className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Bollino di Conformità Disciplinare */}
                    <div className="pt-1">
                      {isBallWeightRecommended ? (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>
                            {t('calc.ball_weight.recommended')} ({nf(activeDisciplinary.limits.typicalBallWeightMin)}g – {nf(activeDisciplinary.limits.typicalBallWeightMax)}g)
                          </span>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-50 text-amber-900 text-xs font-bold border border-amber-200">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                          <span>
                            {t('calc.ball_weight.out_of_range')} ({nf(activeDisciplinary.limits.typicalBallWeightMin)}–{nf(activeDisciplinary.limits.typicalBallWeightMax)}g {t('calc.ball_weight.recommended_short')})
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-stone-600 pt-1 font-medium">
                  <span>{t('calc.summary.total_dough')} <strong>{nf(result.totalDoughWeightGrams)}g</strong></span>
                  <span>{t('calc.summary.standard')} {nf(activeDisciplinary.limits.typicalBallWeightDefault)}g {isSmallPiece ? t('calc.summary.per_piece') : t('calc.summary.per_ball')}</span>
                </div>
              </div>
            )}

            {/* Specifiche Farina Consigliata, Variante Integrale e Taglio Manitoba */}
            <div className="pt-3 border-t border-stone-200 space-y-3">
              <div className="p-3.5 rounded-2xl bg-stone-100 border border-stone-300 space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-[var(--accent)]/15 text-[var(--accent-text)]">
                      <Wheat className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-stone-900 block">
                        {t('calc.flour.recommended')} {activeDisciplinary.flourRecommendations.flourTypes[0]}
                      </span>
                      <span className="text-xs text-stone-500 font-medium">
                        {t('calc.flour.strength')} <strong>{activeDisciplinary.flourRecommendations.wStrength}</strong> · {t('calc.flour.protein')} <strong>{nf(activeDisciplinary.flourRecommendations.proteinPercent)}</strong>
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPearsonModalOpen(true)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-stone-300 bg-surface hover:bg-stone-100 text-sm font-bold text-stone-700 shadow-2xs transition"
                  >
                    <Calculator className="w-3.5 h-3.5 text-amber-700" />
                    <span>{t('calc.flour.no_flour')}</span>
                  </button>
                </div>

                {/* Spunta Variante Integrale con Alert Disciplinare */}
                <div className="pt-2 border-t border-stone-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={!!currentInput.isWholeWheat}
                      onChange={handleToggleWholeWheat}
                      className="h-4 w-4 rounded-md text-[var(--accent-text)] focus:ring-[var(--accent)]"
                    />
                    <span className="text-xs font-bold text-stone-800">
                      {t('calc.flour.whole_wheat')}
                    </span>
                  </label>

                  {activeDisciplinary.wholeWheatSupport?.allowedInOriginal ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      {t('calc.flour.whole_wheat_allowed')}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                      <AlertTriangle className="w-3 h-3 text-amber-600" />
                      {t('calc.flour.whole_wheat_not_allowed')}
                    </span>
                  )}
                </div>

                {currentInput.isWholeWheat && (
                  <p className="text-xs text-stone-600 italic bg-amber-50/50 p-2 rounded-xl border border-amber-200/50">
                    {activeDisciplinary.wholeWheatSupport?.advice || t('calc.whole_wheat_fallback')}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Box 2: IDRATAZIONE & SAPIDITÀ (Idratazione in alto, Sale e Grassi in basso) */}
          <div className="p-5 sm:p-6 rounded-3xl glass-strong space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200/60 pb-3">
              <div className="flex items-center gap-2">
                <Droplets className="w-5 h-5 text-[var(--accent-text)]" />
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-stone-800">
                  {t('calc.hydration.title')}
                </h3>
              </div>
              <span className="inline-flex items-baseline gap-1 text-xs font-mono font-bold text-stone-600 bg-surface-70 px-2.5 py-1 rounded-lg border border-stone-200">
                <span>{t('calc.water')}</span>
                <span className="inline-flex items-baseline">
                  <EditableNumberInput
                    value={effectiveHydration}
                    min={0}
                    max={120}
                    decimals={1}
                    onCommit={handleEffectiveHydrationChange}
                    clickToEdit
                    autoWidth
                    minCh={2}
                    ariaLabel={t('calc.hydration.title')}
                    displayClassName="font-mono font-bold text-stone-800 hover:text-[var(--accent-text)] cursor-text"
                    className="font-mono text-xs font-bold text-stone-900 bg-transparent border-b border-[var(--accent)] text-right outline-none max-w-full min-w-0"
                  />
                  <span>%</span>
                </span>
                <span>·</span>
                <span>{t('calc.salt')}</span>
                <span className="inline-flex items-baseline">
                  <EditableNumberInput
                    value={currentInput.saltPercent}
                    min={0}
                    max={10}
                    decimals={1}
                    onCommit={(val) => onChangeInput({ ...currentInput, saltPercent: val })}
                    clickToEdit
                    autoWidth
                    minCh={2}
                    ariaLabel={t('calc.salt').replace(':', '')}
                    displayClassName="font-mono font-bold text-stone-800 hover:text-[var(--accent-text)] cursor-text"
                    className="font-mono text-xs font-bold text-stone-900 bg-transparent border-b border-[var(--accent)] text-right outline-none max-w-full min-w-0"
                  />
                  <span>%</span>
                </span>
              </span>
            </div>

            {/* 1. Idratazione Slider */}
            <div className="space-y-2">
              <HydrationPanel
                styleId={currentInput.styleId}
                value={effectiveHydration}
                onChange={handleEffectiveHydrationChange}
              />
            </div>

            {/* 2. Selezione Sale (integrato in posizione inferiore all'idratazione) */}
            <div className="pt-3 border-t border-stone-200/60">
              <PresetRow
                label={t('calc.salt').replace(':', '')}
                value={currentInput.saltPercent}
                presets={getSaltPresets(currentInput.styleId)}
                onPick={(val: number) => onChangeInput({ ...currentInput, saltPercent: val })}
                suffix="%"
                min={0}
                max={10}
                decimals={1}
              />
            </div>

            {/* 3. Selezione Grassi (se previsti dal disciplinare) */}
            {activeDisciplinary.limits.fatType !== 'none' && (
              <div className="pt-2 border-t border-stone-200/40">
                <PresetRow
                  label={`${t('calc.fat')} (${fatLabel})`}
                  value={currentInput.fatPercent}
                  presets={getFatPresets(currentInput.styleId)}
                  onPick={(val: number) => onChangeInput({ ...currentInput, fatPercent: val })}
                  suffix="%"
                  min={0}
                  max={100}
                  decimals={1}
                />
              </div>
            )}

            {/* 4. Ingredienti extra del disciplinare (es. Tuorli, Zucchero, Uvetta, Canditi, Miele) */}
            {activeDisciplinary.limits.extraIngredients?.map((spec) => {
              const display = getExtraIngredientDisplay(spec.id, 0);
              const val = currentInput.extraIngredients?.[spec.id] ?? spec.defaultPct;
              return (
                <div key={spec.id} className="pt-2 border-t border-stone-200/40">
                  <PresetRow
                    label={display.name}
                    value={val}
                    presets={getExtraIngredientPresets(spec)}
                    onPick={(nextVal: number) =>
                      onChangeInput({
                        ...currentInput,
                        extraIngredients: {
                          ...(currentInput.extraIngredients ?? {}),
                          [spec.id]: nextVal,
                        },
                      })
                    }
                    suffix="%"
                    min={0}
                    max={Math.max(300, spec.maxPct * 1.5)}
                    decimals={1}
                  />
                </div>
              );
            })}
          </div>

          {/* Box 3: TEMPO DI LIEVITAZIONE, PREFERMENTO, TEMPERATURA E LIEVITO */}
          <div className="p-5 sm:p-6 rounded-3xl glass-strong space-y-4">
            <button
              type="button"
              onClick={() => setFineTuningOpen(!fineTuningOpen)}
              className="w-full flex items-center justify-between text-stone-800 group"
              aria-expanded={fineTuningOpen}
            >
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[var(--accent-text)]" />
                <span className="text-xs font-extrabold uppercase tracking-widest text-stone-600 group-hover:text-stone-900 text-left">
                  {t('calc.fine_tuning.title')}
                </span>
              </div>
              <div className="flex items-center gap-1 text-xs font-bold text-stone-500 shrink-0">
                <span>{fineTuningOpen ? t('calc.fine_tuning.collapse') : t('calc.fine_tuning.expand')}</span>
                {fineTuningOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </button>

            {fineTuningOpen && (
              <div className="space-y-6 pt-3 border-t border-stone-200 view-enter">
                {/* 1. SELETTORE DEL LIEVITO (Originale certificato, Fresco, Secco, Lievito Madre) */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-stone-800 uppercase tracking-wide flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                      <span>{t('calc.yeast.title')}</span>
                    </label>
                    <span className="text-xs font-mono font-bold text-[var(--accent-text)]">
                      {activeDisciplinary.limits.isYeastFree
                        ? t('calc.yeast.none')
                        : currentInput.yeastType === 'fresh'
                        ? t('calc.yeast.fresh')
                        : currentInput.yeastType === 'dry'
                        ? t('calc.yeast.dry')
                        : t('calc.yeast.sourdough')}
                    </span>
                  </div>

                  {activeDisciplinary.limits.isYeastFree ? (
                    <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-700 shrink-0" />
                      <span>{t('calc.yeast.traditional_none')}</span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {/* Fresco */}
                      {(() => {
                        const isOfficial =
                          activeDisciplinary.id !== 'panettone-milanese' &&
                          activeDisciplinary.id !== 'pane-altamura-dop' &&
                          activeDisciplinary.id !== 'pane-matera-igp';
                        const isSelected = currentInput.yeastType === 'fresh';
                        return (
                          <button
                            type="button"
                            onClick={() => onChangeInput({ ...currentInput, yeastType: 'fresh' })}
                            className={`p-2.5 rounded-2xl text-left border transition relative flex flex-col justify-between ${
                              isSelected
                                ? 'bg-[var(--accent-soft)] border-[var(--accent)] ring-1 ring-[var(--accent)]'
                                : 'bg-stone-100 border-stone-300 hover:bg-stone-200'
                            }`}
                          >
                            {isOfficial && (
                              <span className="text-xs font-black uppercase px-1.5 py-0.5 rounded-md bg-amber-200/80 text-amber-950 w-fit mb-1">
                                {t('calc.yeast.original')}
                              </span>
                            )}
                            <div className="font-bold text-xs text-stone-900">{t('calc.yeast.fresh')}</div>
                            <div className="text-xs text-stone-500 mt-0.5">{t('calc.yeast.fresh_sub')}</div>
                          </button>
                        );
                      })()}

                      {/* Secco in polvere */}
                      {(() => {
                        const isSelected = currentInput.yeastType === 'dry';
                        return (
                          <button
                            type="button"
                            onClick={() => onChangeInput({ ...currentInput, yeastType: 'dry' })}
                            className={`p-2.5 rounded-2xl text-left border transition relative flex flex-col justify-between ${
                              isSelected
                                ? 'bg-[var(--accent-soft)] border-[var(--accent)] ring-1 ring-[var(--accent)]'
                                : 'bg-stone-100 border-stone-300 hover:bg-stone-200'
                            }`}
                          >
                            <span className="text-xs font-bold text-stone-500 w-fit mb-1">
                              {t('calc.yeast.ratio')}
                            </span>
                            <div className="font-bold text-xs text-stone-900">{t('calc.yeast.dry')}</div>
                            <div className="text-xs text-stone-500 mt-0.5">{t('calc.yeast.dry_sub')}</div>
                          </button>
                        );
                      })()}

                      {/* Lievito Madre */}
                      {(() => {
                        const isOfficial =
                          activeDisciplinary.id === 'panettone-milanese' ||
                          activeDisciplinary.id === 'pane-altamura-dop' ||
                          activeDisciplinary.id === 'pane-matera-igp';
                        const isSelected = currentInput.yeastType === 'sourdough';
                        return (
                          <button
                            type="button"
                            onClick={() => onChangeInput({ ...currentInput, yeastType: 'sourdough' })}
                            className={`p-2.5 rounded-2xl text-left border transition relative flex flex-col justify-between ${
                              isSelected
                                ? 'bg-[var(--accent-soft)] border-[var(--accent)] ring-1 ring-[var(--accent)]'
                                : 'bg-stone-100 border-stone-300 hover:bg-stone-200'
                            }`}
                          >
                            {isOfficial && (
                              <span className="text-xs font-black uppercase px-1.5 py-0.5 rounded-md bg-amber-200/80 text-amber-950 w-fit mb-1">
                                {t('calc.yeast.original')}
                              </span>
                            )}
                            <div className="font-bold text-xs text-stone-900">{t('calc.yeast.sourdough')}</div>
                            <div className="text-xs text-stone-500 mt-0.5">{t('calc.yeast.sourdough_sub')}</div>
                          </button>
                        );
                      })()}
                    </div>
                  )}
                </div>

                {/* 2. Schemi Ufficiali di Lievitazione & Tempo con Opzione Personalizzata */}
                <div className="space-y-3 pt-2 border-t border-stone-200">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-stone-800 uppercase tracking-wide flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                      <span>{t('calc.ferment.title')}</span>
                    </label>
                    <span className="text-xs font-mono font-bold text-[var(--accent-text)]">
                      {Math.floor(currentInput.fermentationHours)}h{Math.round((currentInput.fermentationHours % 1) * 60) > 0 ? ` ${Math.round((currentInput.fermentationHours % 1) * 60)}m` : ''} {t('calc.ferment.total')}
                      {currentInput.fridgeHours > 0 && ` (${nf(currentInput.fridgeHours)}h ${t('calc.ferment.in_fridge')})`}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {activeDisciplinary.timeSlots.map((slot) => {
                      const isSelected =
                        !customTimeActive &&
                        currentInput.fermentationHours === slot.hours &&
                        currentInput.fridgeHours === slot.fridgeHours;
                      return (
                        <button
                          key={slot.label}
                          type="button"
                          onClick={() => handleSlotSelect(slot)}
                          className={`p-3 rounded-2xl text-left border transition relative ${
                            isSelected
                              ? 'bg-[var(--accent-soft)] border-[var(--accent)] ring-1 ring-[var(--accent)]'
                              : 'bg-stone-100 border-stone-300 hover:bg-stone-200'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                            <div className="font-bold text-xs text-stone-900 min-w-0 leading-snug">{slot.label}</div>
                            {slot.isOfficialRecommended && (
                              <span className="shrink-0 text-xs font-black uppercase px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 whitespace-nowrap">
                                {t('calc.canon')}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-stone-500 mt-1 leading-snug">
                            {slot.description}
                          </div>
                        </button>
                      );
                    })}

                    {/* Scheda Tempo Personalizzato */}
                    <button
                      type="button"
                      onClick={() => setCustomTimeActive(true)}
                      className={`p-3 rounded-2xl text-left border transition relative flex flex-col justify-between ${
                        customTimeActive
                          ? 'bg-[var(--accent-soft)] border-[var(--accent)] ring-1 ring-[var(--accent)]'
                          : 'bg-stone-100 border-stone-300 hover:bg-stone-200'
                      }`}
                    >
                      <span className="text-xs font-black uppercase px-1.5 py-0.5 rounded-md bg-amber-200/80 text-amber-950 w-fit mb-1">
                        {t('calc.ferment.custom')}
                      </span>
                      <div className="font-bold text-xs text-stone-900">{t('calc.ferment.custom_title')}</div>
                      <div className="text-xs text-stone-500 mt-0.5 leading-snug">
                        {t('calc.ferment.custom_desc')}
                      </div>
                    </button>
                  </div>

                  {/* Pannello Dettaglio Personalizzato */}
                  {customTimeActive && (
                    <div className="p-4 rounded-2xl bg-surface border border-stone-200 space-y-4 view-enter shadow-2xs">
                      <div className="flex items-center justify-between border-b border-stone-200 pb-2.5">
                        <div className="flex items-center gap-2">
                          <Sliders className="w-4 h-4 text-[var(--accent-text)]" />
                          <span className="font-bold text-xs text-stone-900">
                            {t('calc.ferment.custom_heading')}
                          </span>
                        </div>
                        <span className="text-xs font-mono font-black text-[var(--accent-text)]">
                          {customHours}h {customMinutes > 0 ? `${customMinutes}m` : ''} ({nf(currentInput.fermentationHours)} {t('calc.custom_hours_unit')})
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        {/* Ore */}
                        <div className="space-y-1">
                          <label className="font-bold text-stone-700 block">{t('calc.ferment.hours')}</label>
                          <div className="flex items-center gap-1.5">
                            <EditableNumberInput
                              value={customHours}
                              min={0}
                              max={120}
                              decimals={0}
                              onCommit={(val) => {
                                setCustomHours(val);
                                updateCustomTime(val, customMinutes, customFridgeHours);
                              }}
                              ariaLabel={t('calc.ferment.hours')}
                              className="w-full p-2 rounded-xl border border-stone-300 font-mono font-bold text-center bg-stone-100 text-stone-900 outline-none focus:border-[var(--accent)]"
                            />
                            <span className="font-bold text-stone-500">h</span>
                          </div>
                        </div>

                        {/* Minuti */}
                        <div className="space-y-1">
                          <label className="font-bold text-stone-700 block">{t('calc.ferment.minutes')}</label>
                          <div className="flex items-center gap-1.5">
                            <EditableNumberInput
                              value={customMinutes}
                              min={0}
                              max={59}
                              decimals={0}
                              onCommit={(val) => {
                                setCustomMinutes(val);
                                updateCustomTime(customHours, val, customFridgeHours);
                              }}
                              ariaLabel={t('calc.ferment.minutes')}
                              className="w-full p-2 rounded-xl border border-stone-300 font-mono font-bold text-center bg-stone-100 text-stone-900 outline-none focus:border-[var(--accent)]"
                            />
                            <span className="font-bold text-stone-500">min</span>
                          </div>
                        </div>

                        {/* Di cui in Frigo */}
                        <div className="space-y-1">
                          <label className="font-bold text-stone-700 block">{t('calc.ferment.fridge_hours')}</label>
                          <div className="flex items-center gap-1.5">
                            <EditableNumberInput
                              value={customFridgeHours}
                              min={0}
                              max={customHours}
                              decimals={1}
                              onCommit={(val) => {
                                setCustomFridgeHours(val);
                                updateCustomTime(customHours, customMinutes, val);
                              }}
                              ariaLabel={t('calc.ferment.fridge_hours')}
                              className="w-full p-2 rounded-xl border border-stone-300 font-mono font-bold text-center bg-stone-100 text-stone-900 outline-none focus:border-[var(--accent)]"
                            />
                            <span className="font-bold text-stone-500">h</span>
                          </div>
                        </div>
                      </div>

                      {/* Scelte Rapide */}
                      <div className="flex items-center gap-1.5 flex-wrap pt-1">
                        <span className="text-xs uppercase font-bold text-stone-500 tracking-wider">
                          {t('calc.quick_choices')}
                        </span>
                        {[
                          { label: t('calc.ferment.quick_1_5h'), h: 1, m: 30, f: 0 },
                          { label: t('calc.ferment.quick_3h'), h: 3, m: 0, f: 0 },
                          { label: t('calc.ferment.quick_6h'), h: 6, m: 0, f: 0 },
                          { label: t('calc.ferment.quick_12h'), h: 12, m: 0, f: 0 },
                          { label: t('calc.ferment.quick_24h'), h: 24, m: 0, f: 18 },
                          { label: t('calc.ferment.quick_48h'), h: 48, m: 0, f: 40 },
                        ].map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => {
                              setCustomHours(preset.h);
                              setCustomMinutes(preset.m);
                              setCustomFridgeHours(preset.f);
                              updateCustomTime(preset.h, preset.m, preset.f);
                            }}
                            className="px-2.5 py-1 rounded-lg text-sm font-semibold bg-stone-100 hover:bg-stone-200 border border-stone-300/70 text-stone-700 transition"
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>

                      {/* Avvertenze Tecniche sul Tempo e Dosaggio del Lievito */}
                      <div className="pt-2">
                        {currentInput.roomTempCelsius > 26 && (
                          <div className="mb-2 p-3.5 rounded-2xl bg-amber-50 border border-amber-300/80 text-amber-950 space-y-1.5 text-xs">
                            <div className="flex items-center gap-2 font-bold text-amber-900">
                              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                              <span>{t('calc.ferment.status.temp_title').replace('{t}', String(currentInput.roomTempCelsius))}</span>
                            </div>
                            <p className="leading-relaxed">{t('calc.ferment.status.temp_desc')}</p>
                          </div>
                        )}
                        {currentInput.fermentationHours < 4 ? (
                          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300/80 text-amber-950 space-y-2 text-xs">
                            <div className="flex items-center gap-2 font-bold text-amber-900">
                              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                              <span>
                                {t('calc.ferment.status.under4_title').replace('{h}', `${customHours}h${customMinutes > 0 ? ` ${customMinutes}m` : ''}`)}
                              </span>
                            </div>
                            <p className="leading-relaxed">
                              <strong>{nf(result.totalYeastGrams)}g</strong> ({nf((result.totalYeastGrams / (result.totalFlourGrams || 1)) * 100, 2)}{t('calc.flour.per_flour_pct')}) — {t('calc.ferment.status.under4_desc')}
                            </p>
                          </div>
                        ) : currentInput.fermentationHours <= 7 ? (
                          <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 text-blue-950 space-y-2 text-xs">
                            <div className="flex items-center gap-2 font-bold text-blue-900">
                              <Timer className="w-4 h-4 text-blue-600 shrink-0" />
                              <span>
                                {t('calc.ferment.status.under7_title').replace('{h}', `${customHours}h${customMinutes > 0 ? ` ${customMinutes}m` : ''}`)}
                              </span>
                            </div>
                            <p className="leading-relaxed">
                              <strong>{nf(result.totalYeastGrams)}g</strong> ({nf((result.totalYeastGrams / (result.totalFlourGrams || 1)) * 100, 2)}{t('calc.flour.per_flour_pct')}) — {t('calc.ferment.status.under7_desc')}
                            </p>
                          </div>
                        ) : currentInput.fermentationHours > 24 && currentInput.fridgeHours === 0 ? (
                          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-rose-950 space-y-2 text-xs">
                            <div className="flex items-center gap-2 font-bold text-rose-900">
                              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                              <span>{t('calc.ferment.status.no_fridge_24_title')}</span>
                            </div>
                            <p className="leading-relaxed">{t('calc.ferment.status.no_fridge_24_desc')}</p>
                          </div>
                        ) : (
                          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-2 text-xs">
                            <div className="flex items-center gap-2 font-bold text-emerald-900">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              <span>
                                {currentInput.fermentationHours >= 18
                                  ? t('calc.ferment.status.long_title').replace('{h}', nf(currentInput.fermentationHours))
                                  : t('calc.ferment.status.balanced_title')}
                              </span>
                            </div>
                            <p className="leading-relaxed">
                              <strong>{nf(result.totalYeastGrams)}g</strong> ({nf((result.totalYeastGrams / (result.totalFlourGrams || 1)) * 100, 2)}{t('calc.flour.per_flour_pct')}) —{' '}
                              {currentInput.fermentationHours >= 18
                                ? t('calc.ferment.status.long_desc')
                                : t('calc.ferment.status.balanced_desc')}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* 3. MESSAGGIO GUIDA: DOVE E COME METTERE A LIEVITARE */}
                <div className="p-4 rounded-2xl bg-stone-100 border border-stone-300 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold uppercase text-[var(--accent-text)] tracking-wide flex items-center gap-1.5">
                      <ChefHat className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
                      <span>
                        {currentInput.fridgeHours > 0
                          ? t('calc.ferment.advice.head_fridge')
                          : t('calc.ferment.advice.head_ambient')}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setLeaveningGuideOpen(true)}
                      className="text-sm font-bold text-[var(--accent-text)] hover:underline inline-flex items-center gap-1 shrink-0"
                    >
                      <span>{t('calc.ferment.guide_btn')}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>

                  {currentInput.fridgeHours > 0 ? (
                    <p className="text-stone-700 leading-relaxed">
                      ❄️ {t('calc.ferment.advice.fridge').replace('{fh}', nf(currentInput.fridgeHours))}
                    </p>
                  ) : (
                    <p className="text-stone-700 leading-relaxed">
                      🏠 {t('calc.ferment.advice.ambient').replace('{t}', String(currentInput.roomTempCelsius))}
                    </p>
                  )}
                </div>

                {/* 4. Prefermento (Biga / Poolish / Diretto) */}
                {!activeDisciplinary.limits.isYeastFree && (
                  <div className="space-y-3 pt-2 border-t border-stone-200">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-stone-800 uppercase tracking-wide flex items-center gap-1.5">
                        <Layers className="w-4 h-4 text-[var(--accent-text)]" />
                        <span>{t('calc.pref.title')}</span>
                      </label>
                      <span className="text-xs font-mono font-bold text-[var(--accent-text)]">
                        {currentInput.prefermentType === 'direct'
                          ? t('calc.pref.direct')
                          : `${currentInput.prefermentType.toUpperCase()} (${nf(currentInput.prefermentPercent)}%)`}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <select
                        value={currentInput.prefermentType}
                        onChange={(e) =>
                          onChangeInput({
                            ...currentInput,
                            prefermentType: e.target.value as PrefermentType,
                            prefermentPercent: e.target.value === 'direct' ? 0 : 50,
                          })
                        }
                        className="px-3 py-2 rounded-xl border border-stone-300 bg-stone-100 text-sm font-bold text-stone-900"
                      >
                        <option value="direct">{t('calc.pref.direct')}</option>
                        <option value="biga">{t('calc.pref.biga')}</option>
                        <option value="poolish">{t('calc.pref.poolish')}</option>
                        <option value="licoli">{t('calc.pref.licoli')}</option>
                      </select>

                      {currentInput.prefermentType !== 'direct' && (
                        <select
                          value={currentInput.prefermentPercent}
                          onChange={(e) =>
                            onChangeInput({
                              ...currentInput,
                              prefermentPercent: Number(e.target.value),
                            })
                          }
                          className="px-3 py-2 rounded-xl border border-stone-300 bg-stone-100 text-sm font-bold text-stone-900"
                        >
                          <option value="20">{nf(20)}{t('calc.flour.per_flour_pct')}</option>
                          <option value="30">{nf(30)}{t('calc.flour.per_flour_pct')}</option>
                          <option value="50">{nf(50)}{t('calc.flour.per_flour_pct')}</option>
                          <option value="70">{nf(70)}{t('calc.flour.per_flour_pct')}</option>
                          <option value="100">{t('calc.pref.pct_100_biga')}</option>
                        </select>
                      )}
                    </div>

                    {result.prefermentBreakdown && (
                      <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs space-y-2">
                        <div className="flex items-center justify-between font-bold text-amber-950">
                          <span>{t('calc.pref.breakdown')} {t('calc.preferment_lbl')} ({nf(currentInput.prefermentPercent)}%)</span>
                          <span>{t('calc.pref.closing')} ({nf(100 - currentInput.prefermentPercent)}%)</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-stone-800 font-mono text-xs">
                          <div className="p-2 rounded-xl bg-surface border border-amber-200">
                            <span className="font-bold text-[var(--accent-text)] block">{t('calc.pref.in_pref')}</span>
                            <div>{t('calc.pref.flour')}: {nf(result.prefermentBreakdown.prefermentFlourGrams)}g</div>
                            <div>{t('calc.pref.water')}: {nf(result.prefermentBreakdown.prefermentWaterGrams)}g</div>
                            <div>{t('calc.pref.yeast')}: {nf(result.prefermentBreakdown.prefermentYeastGrams)}g</div>
                          </div>
                          <div className="p-2 rounded-xl bg-surface border border-stone-200">
                            <span className="font-bold text-stone-600 block">{t('calc.pref.in_closing')}</span>
                            <div>{t('calc.pref.flour')}: {nf(result.prefermentBreakdown.closingFlourGrams)}g</div>
                            <div>{t('calc.pref.water')}: {nf(result.prefermentBreakdown.closingWaterGrams)}g</div>
                            <div>{t('calc.pref.salt')}: {nf(result.prefermentBreakdown.closingSaltGrams)}g</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 5. Calcolo Temperatura Acqua (Regola del Calore) */}
                {!activeDisciplinary.limits.isYeastFree && (
                  <div className="space-y-3 pt-2 border-t border-stone-200">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-stone-800 uppercase tracking-wide flex items-center gap-1.5">
                        <Thermometer className="w-4 h-4 text-[var(--accent-text)]" />
                        <span>{t('calc.water_temp.title')}</span>
                      </label>
                      <span className="text-xs font-mono font-bold text-[var(--accent-text)]">
                        {t('calc.water_temp.pour')} {nf(result.waterTemperatureCalculation.calculatedWaterTemp)}°C
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <span className="text-xs text-stone-500 block">{t('calc.water_temp.target')}</span>
                        <EditableNumberInput
                          value={currentInput.targetDoughTempCelsius}
                          min={18}
                          max={28}
                          decimals={1}
                          onCommit={(val) =>
                            onChangeInput({
                              ...currentInput,
                              targetDoughTempCelsius: val,
                            })
                          }
                          ariaLabel={t('calc.water_temp.target')}
                          className="w-full px-2 py-1.5 rounded-xl border border-stone-300 bg-stone-100 text-sm font-bold text-stone-900 text-center outline-none focus:border-[var(--accent)]"
                        />
                      </div>
                      <div>
                        <span className="text-xs text-stone-500 block">{t('calc.water_temp.flour')}</span>
                        <EditableNumberInput
                          value={currentInput.flourTempCelsius}
                          min={10}
                          max={35}
                          decimals={1}
                          onCommit={(val) =>
                            onChangeInput({
                              ...currentInput,
                              flourTempCelsius: val,
                            })
                          }
                          ariaLabel={t('calc.water_temp.flour')}
                          className="w-full px-2 py-1.5 rounded-xl border border-stone-300 bg-stone-100 text-sm font-bold text-stone-900 text-center outline-none focus:border-[var(--accent)]"
                        />
                      </div>
                      <div>
                        <span className="text-xs text-stone-500 block">{t('calc.water_temp.mixer')}</span>
                        <select
                          value={currentInput.mixerType}
                          onChange={(e) =>
                            onChangeInput({
                              ...currentInput,
                              mixerType: e.target.value as MixerType,
                            })
                          }
                          className="w-full px-2 py-1.5 rounded-xl border border-stone-300 bg-stone-100 text-sm font-bold text-stone-900"
                        >
                          {Object.entries(mixerLabels).map(([k, label]) => (
                            <option key={k} value={k}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {result.waterTemperatureCalculation.requiresIce && (
                      <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs font-medium flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                        <span>
                          {t('calc.ice_alert').replace('{g}', nf(result.waterTemperatureCalculation.iceGramsNeeded ?? 0))}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Box 4: COMPOSIZIONE DELLA RICETTA (Riepilogo al decimo di grammo, solo lettura) */}
          <div className="p-5 sm:p-6 rounded-3xl glass-strong space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-widest text-stone-500">
                {t('calc.ingredients.title')}
              </span>
              <span className="text-xs text-stone-500 font-mono">{t('calc.ingredients.scale')}</span>
            </div>

            <div className="divide-y divide-stone-200">
              {result.ingredients.map((ing, idx) => (
                <div key={ing.id ?? idx} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-[var(--accent-text)] border border-stone-300">
                      {ing.category === 'water' ? (
                        <Droplet className="w-4 h-4 text-blue-600" />
                      ) : ing.category === 'flour' ? (
                        <Scale className="w-4 h-4 text-[var(--accent-text)]" />
                      ) : ing.category === 'salt' ? (
                        <span className="text-xs font-bold">🧂</span>
                      ) : ing.category === 'yeast' ? (
                        <Sparkles className="w-4 h-4 text-amber-600" />
                      ) : (
                        <ChefHat className="w-4 h-4 text-stone-600" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <span className="font-bold text-sm text-stone-950 block">{ing.name}</span>
                      <span className="text-xs text-stone-500 font-mono">
                        {nf(ing.percentageOnFlour)}{t('calc.flour.per_flour_pct')}
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-lg font-black font-mono text-stone-950">
                      {nf(ing.grams)}
                    </span>
                    <span className="text-xs font-bold text-stone-500 font-serif ml-1">g</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 flex items-center justify-between gap-2 border-t border-stone-200">
              <button
                type="button"
                onClick={() => setFineTuningOpen(true)}
                className="text-sm font-semibold text-[var(--accent-text)] hover:underline"
              >
                {t('calc.bar.edit_params')}
              </button>
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-300 bg-stone-100 hover:bg-stone-200 text-stone-800 text-sm font-semibold transition"
              >
                {copiedSuccess ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSuccess ? t('calc.actions.copied') : t('calc.actions.copy')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Recipe Hero (Foto reale), Peso Totale, e Azioni */}
        <div className="lg:col-span-5 space-y-5">
          <SanityAlertBox warnings={sanityWarnings} />

          {/* Foto reale della ricetta con specifiche del disciplinare (al posto del vecchio disegno) */}
          <RecipeHero styleId={currentInput.styleId} />
          <DisciplinaryBadgeModal disciplinary={activeDisciplinary} variant="card" />

          {/* Card 2: PESO TOTALE DELL'IMPASTO */}
          <div className="p-6 rounded-3xl glass-strong text-center space-y-3">
            <span className="text-xs font-extrabold uppercase tracking-widest text-stone-500 block">
              {t('calc.mode.total_tag')}
            </span>

            <div className="flex items-center justify-center gap-2">
              <span className="text-amber-700/60 font-serif text-lg">✦</span>
              <span className="text-4xl sm:text-5xl font-black font-mono text-stone-950">
                {nf(result.totalDoughWeightGrams)}
              </span>
              <span className="text-2xl font-bold font-serif text-stone-500">g</span>
              <span className="text-amber-700/60 font-serif text-lg">✦</span>
            </div>

            <span className="text-xs text-stone-500 font-medium block">
              ~{result.ballCount} {t('calc.portion.label')} {nf(result.ballWeightGrams)}g
            </span>

            {/* Mini Stacked Bar */}
            {(() => {
              const extraSum = Object.values(result.extraIngredientsGrams ?? {}).reduce(
                (acc, g) => acc + g,
                0
              );
              const otherGrams =
                result.totalSaltGrams +
                result.totalYeastGrams +
                result.totalFatGrams +
                (result.totalPotatoGrams ?? 0) +
                extraSum;
              const barTotal = Math.max(
                1,
                result.totalFlourGrams + result.totalWaterGrams + otherGrams
              );
              return (
                <div className="space-y-1 pt-2">
                  <div className="h-2 w-full rounded-full bg-stone-100 flex overflow-hidden">
                    <div
                      style={{ width: `${(result.totalFlourGrams / barTotal) * 100}%` }}
                      className="bg-[var(--accent)] keep-light"
                      title={t('calc.bar.flour_short')}
                    />
                    <div
                      style={{ width: `${(result.totalWaterGrams / barTotal) * 100}%` }}
                      className="bg-[var(--mip-ferro-500)]"
                      title={t('calc.bar.water_short')}
                    />
                    <div
                      style={{ width: `${(otherGrams / barTotal) * 100}%` }}
                      className="bg-[var(--accent-strong)] keep-light"
                      title={t('calc.bar.other')}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-stone-500 font-mono">
                    <span>{t('calc.bar.flour_short')} {nf(result.totalFlourGrams)}g</span>
                    <span>{t('calc.bar.water_short')} {nf(result.totalWaterGrams)}g</span>
                    <span>
                      {t('calc.bar.other')} {nf(Math.round(otherGrams))}g
                    </span>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Card 3: Ready Action Card */}
          <div className="p-6 rounded-3xl bg-[var(--accent-deep)] text-stone-50 shadow-lg space-y-4 keep-light">
            <div>
              <h3 className="font-serif text-lg font-bold text-stone-50">
                {t('calc.summary.ready_title')}
              </h3>
              <p className="text-xs text-stone-300 mt-1 leading-relaxed">
                {Math.round(result.totalFlourGrams)}g — {t('calc.summary.ready_sub')} ({nf(effectiveHydration)}% {t('calc.hydration.title').toLowerCase()}).
              </p>
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => setSaveModalOpen(true)}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-strong)] text-white text-sm font-bold transition shadow-md hover:scale-[1.01] active:scale-[0.99] keep-light"
              >
                <span>▶ {t('calc.actions.save')}</span>
              </button>

              <button
                type="button"
                onClick={onNavigateToSchedule}
                className="w-full flex items-center justify-between p-3 rounded-2xl bg-white/10 hover:bg-white/15 text-stone-200 text-sm font-semibold border border-white/10 transition"
              >
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span>{t('calc.actions.schedule')}</span>
                </div>
                <ArrowRight className="w-4 h-4 text-stone-500" />
              </button>

              <button
                type="button"
                onClick={handleCopySummary}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-2xl text-sm text-white/80 hover:text-white transition"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{t('calc.share')}</span>
              </button>
            </div>
          </div>

          {/* Card 4: VALORI NUTRIZIONALI & DIGERIBILITÀ (Menu apribile a scomparsa sotto "Peso Totale" e "La tua ricetta è pronta") */}
          <NutritionFactsPanel input={currentInput} result={result} />
        </div>
      </div>

      {/* Modal Taglio Manitoba con Formula di Pearson */}
      {pearsonModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-3xl bg-surface p-6 shadow-2xl text-stone-900 space-y-5 border border-stone-200">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-[var(--accent-text)]" />
                <h3 className="font-serif font-black text-lg text-stone-900">
                  {t('calc.pearson.title')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPearsonModalOpen(false)}
                aria-label={t('calc.pearson.close_aria')}
                className="text-stone-500 hover:text-stone-700 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">
              {t('calc.pearson.desc')} ({activeDisciplinary.flourRecommendations.wStrength})
            </p>

            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-stone-700 block">{t('calc.pearson.weak')}</label>
                <EditableNumberInput
                  value={pearsonWeakW}
                  min={100}
                  max={260}
                  decimals={0}
                  onCommit={setPearsonWeakW}
                  ariaLabel={t('calc.pearson.weak')}
                  className="w-full p-2 rounded-xl border border-stone-300 bg-stone-100 text-stone-900 font-mono font-bold text-center outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700 block">{t('calc.pearson.target')}</label>
                <EditableNumberInput
                  value={pearsonTargetW}
                  min={180}
                  max={400}
                  decimals={0}
                  onCommit={setPearsonTargetW}
                  ariaLabel={t('calc.pearson.target')}
                  className="w-full p-2 rounded-xl border border-stone-300 bg-stone-100 font-mono font-bold text-center text-amber-800 outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700 block">{t('calc.pearson.manitoba')}</label>
                <EditableNumberInput
                  value={pearsonManitobaW}
                  min={300}
                  max={450}
                  decimals={0}
                  onCommit={setPearsonManitobaW}
                  ariaLabel={t('calc.pearson.manitoba')}
                  className="w-full p-2 rounded-xl border border-stone-300 bg-stone-100 font-mono font-bold text-center text-orange-700 outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>

            {/* Risultato del Taglio */}
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-amber-950">
                <span>{t('calc.pearson.breakdown').replace('{val}', String(Math.round(result.totalFlourGrams)))}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-surface border border-amber-200">
                  <span className="text-xs text-stone-500 block">{t('calc.pearson.weak_pct').replace('{pct}', nf(pearsonCut.weakPct))}</span>
                  <span className="text-xl font-mono font-black text-stone-900">{nf(pearsonCut.weakGrams)}g</span>
                </div>
                <div className="p-3 rounded-xl bg-surface border border-amber-200">
                  <span className="text-xs text-stone-500 block">{t('calc.pearson.manitoba_pct').replace('{pct}', nf(pearsonCut.manitobaPct))}</span>
                  <span className="text-xl font-mono font-black text-amber-800">{nf(pearsonCut.manitobaGrams)}g</span>
                </div>
              </div>
              <p className="text-xs text-stone-500 italic pt-1">
                {t('calc.pearson.hint')}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setPearsonModalOpen(false)}
              className="w-full py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-bold hover:brightness-105 transition shadow-md keep-light"
            >
              {t('calc.pearson.got_it')}
            </button>
          </div>
        </div>
      )}

      {/* Save Recipe Modal */}
      {saveModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#4A3226]/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl bg-surface border border-stone-200 p-6 shadow-2xl text-stone-900 space-y-4">
            <h3 className="text-lg font-bold font-serif text-stone-950">
              {t('calc.save_modal.title')}
            </h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              {t('calc.save_modal.desc')}
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-stone-700 block mb-1">{t('calc.save_modal.name')}</label>
                <input
                  type="text"
                  placeholder={t('calc.save_modal.name_ph')
                    .replace('{name}', activeDisciplinary.name)
                    .replace('{count}', String(result.ballCount))}
                  value={recipeName}
                  onChange={(e) => setRecipeName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-100 text-stone-900 focus:ring-2 focus:ring-[var(--accent)] outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-stone-700 block mb-1">{t('calc.save_modal.notes')}</label>
                <textarea
                  rows={3}
                  placeholder={t('calc.save_modal.notes_ph')}
                  value={recipeNotes}
                  onChange={(e) => setRecipeNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-100 text-stone-900 focus:ring-2 focus:ring-[var(--accent)] outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSaveModalOpen(false)}
                className="px-4 py-2 rounded-xl text-stone-500 hover:text-stone-800 text-sm font-bold"
              >
                {t('calc.save_modal.cancel')}
              </button>
              <button
                type="button"
                onClick={handleConfirmSave}
                className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-bold hover:bg-[var(--accent-strong)] transition shadow-sm keep-light"
              >
                {t('calc.save_modal.confirm')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Guida Completa sulla Lievitazione */}
      {leaveningGuideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#4A3226]/70 backdrop-blur-xs view-enter"
        >
          <div className="relative w-full max-w-xl rounded-3xl bg-surface p-6 sm:p-7 shadow-2xl border border-stone-200 max-h-[90vh] overflow-y-auto space-y-5">
            <div className="flex items-start justify-between border-b border-stone-200 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-2xl bg-amber-100 text-[var(--accent-text)]">
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-black text-lg text-stone-900">
                    {t('calc.guide.title')}
                  </h3>
                  <p className="text-xs text-stone-500">
                    {t('calc.guide.subtitle')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLeaveningGuideOpen(false)}
                aria-label={t('calc.guide.close_aria')}
                className="p-1.5 rounded-full hover:bg-stone-100 text-stone-500 hover:text-stone-700 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs text-stone-700 leading-relaxed">
              <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-1">
                <span className="font-bold text-amber-950 text-sm block">{t('calc.guide.step1_title')}</span>
                <p className="space-y-1">
                  <span className="block">• {t('calc.guide.puntata')}</span>
                  <span className="block">• {t('calc.guide.staglio')}</span>
                  <span className="block">• {t('calc.guide.appretto')}</span>
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-sky-50/70 border border-sky-200/80 space-y-1">
                <span className="font-bold text-sky-950 text-sm block">{t('calc.guide.step2_title')}</span>
                <p className="space-y-1">
                  <span className="block">• {t('calc.guide.ta')}</span>
                  <span className="block">• {t('calc.guide.fridge')}</span>
                  <span className="block">• {t('calc.guide.gold_rule')}</span>
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-1">
                <span className="font-bold text-emerald-950 text-sm block">{t('calc.guide.step3_title')}</span>
                <p className="mb-1">{t('calc.guide.poke_intro')}</p>
                <p className="space-y-1">
                  <span className="block">• {t('calc.guide.poke_instant')}</span>
                  <span className="block">• {t('calc.guide.poke_perfect')}</span>
                  <span className="block">• {t('calc.guide.poke_over')}</span>
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-stone-100 border border-stone-200 space-y-1">
                <span className="font-bold text-stone-900 text-sm block">{t('calc.guide.step4_title')}</span>
                <p>{t('calc.guide.step4_desc')}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setLeaveningGuideOpen(false)}
              className="w-full py-2.5 rounded-xl bg-[var(--accent)] text-white font-bold text-sm shadow-md hover:brightness-105 keep-light"
            >
              {t('calc.guide.close')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
