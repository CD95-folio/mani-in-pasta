/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CalculationInput, CalculationResult } from '../../types/dough';
import { calculateNutritionalReport } from '../../utils/nutritionEngine';
import { getLocalizedStyleById } from '../../i18n/domainData';
import { nf } from '../../i18n/format';
import { useLocale } from '../../i18n/LocaleProvider';
import { t } from '../../i18n/messages';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Flame,
  Award,
  BookOpen,
  Wheat,
  ShieldCheck,
  AlertTriangle,
  Info,
} from 'lucide-react';

interface Props {
  input: CalculationInput;
  result: CalculationResult;
}

/**
 * Funzione matematica per coordinate percentuali su cerchio SVG
 * 0% a ore 12 (-90 gradi)
 */
function getCoordinatesForPercent(percent: number, radius: number, cx = 100, cy = 100): [number, number] {
  const angle = percent * 2 * Math.PI - Math.PI / 2;
  const x = cx + radius * Math.cos(angle);
  const y = cy + radius * Math.sin(angle);
  return [x, y];
}

/**
 * Genera il path SVG di uno spicchio (pie slice)
 */
function getPieSlicePath(
  startPct: number,
  endPct: number,
  innerRadius: number,
  outerRadius: number,
  cx = 100,
  cy = 100
): string {
  // Evita sovrapposizioni complete singole
  const clampedEnd = Math.min(startPct + 0.9999, endPct);
  const [x1, y1] = getCoordinatesForPercent(startPct, outerRadius, cx, cy);
  const [x2, y2] = getCoordinatesForPercent(clampedEnd, outerRadius, cx, cy);
  const [x3, y3] = getCoordinatesForPercent(clampedEnd, innerRadius, cx, cy);
  const [x4, y4] = getCoordinatesForPercent(startPct, innerRadius, cx, cy);
  const largeArcFlag = clampedEnd - startPct > 0.5 ? 1 : 0;

  return `M ${x1} ${y1} A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${x4} ${y4} Z`;
}

export const NutritionFactsPanel: React.FC<Props> = ({ input, result }) => {
  useLocale();
  const [isOpen, setIsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'100g' | 'ball'>('100g');
  const [detailsOpen, setDetailsOpen] = useState(false);

  const disciplinary = getLocalizedStyleById(input.styleId);
  const report = calculateNutritionalReport(input, result);
  const currentMacros = viewMode === '100g' ? report.per100gCooked : report.perBallCooked;

  // Calcolo ripartizione calorica: 1g Carbo = 4 kcal, 1g Proteine = 4 kcal, 1g Grassi = 9 kcal
  const carbKcal = currentMacros.carbohydratesGrams * 4;
  const protKcal = currentMacros.proteinGrams * 4;
  const fatKcal = currentMacros.fatGrams * 9;
  const totalMacroKcal = Math.max(1, carbKcal + protKcal + fatKcal);

  const carbPct = Math.round((carbKcal / totalMacroKcal) * 100);
  const protPct = Math.round((protKcal / totalMacroKcal) * 100);
  const fatPct = Math.max(0, 100 - carbPct - protPct);

  // Normalizzazione frazioni per il cerchio (0 a 1)
  const carbFraction = carbPct / 100;
  const protFraction = protPct / 100;
  const fatFraction = fatPct / 100;

  // Segmenti angolari
  const p0 = 0;
  const p1 = carbFraction;
  const p2 = p1 + protFraction;
  const p3 = 1;

  // Determina se è pasticceria/dolce oppure salato/pane/pizza/focaccia (indipendente dalla lingua)
  const isPastry =
    disciplinary?.tasteType === 'dolce' ||
    input.styleId === 'panettone-milanese' ||
    input.styleId === 'cornetto-italiano' ||
    input.styleId === 'pasta-sfoglia' ||
    input.styleId === 'pasta-frolla-milano' ||
    input.styleId === 'cantucci-toscani';

  return (
    <div className="rounded-3xl glass-strong border border-stone-200 overflow-hidden transition-all duration-300 shadow-sm">
      {/* HEADER COMPATTO CON ACCORDION A SCOMPARSA */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="w-full p-4 sm:p-5 flex items-center justify-between text-left transition hover:bg-stone-100/80 select-none group"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#587448]/10 text-emerald-800 border border-emerald-700/20 group-hover:scale-105 transition-transform">
            <Activity className="w-5 h-5 text-emerald-700" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-stone-900 truncate">
                {t('calc.nutrition.title')}
              </h3>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-stone-500 mt-0.5 font-medium flex-wrap">
              <span className="font-mono font-bold text-stone-800">
                {nf(report.per100gCooked.energyKcal)} kcal
              </span>
              <span>{t('nutr.cooked_100g')}</span>
              <span className="text-stone-300">·</span>
              <span>{t('nutr.protein_short')} {nf(report.per100gCooked.proteinGrams)}g</span>
              <span className="text-stone-300">·</span>
              <span className="text-emerald-700 font-semibold">
                {t('nutr.steam_loss').replace('{val}', nf(report.bakingLossFactorPercent))}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 text-xs font-bold text-stone-500 shrink-0 ml-2 group-hover:text-stone-900">
          <span className="hidden sm:inline">{isOpen ? t('calc.nutrition.hide') : t('calc.nutrition.show')}</span>
          <div className="p-1 rounded-lg bg-stone-100 group-hover:bg-stone-200 transition">
            {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </div>
      </button>

      {/* CONTENUTO A SCOMPARSA */}
      {isOpen && (
        <div className="@container p-5 sm:p-6 pt-0 space-y-5 border-t border-stone-200 view-enter">
          {/* Toggle 100g vs Singola Porzione Cotta */}
          <div className="flex flex-col @[540px]:flex-row @[540px]:items-center justify-between gap-3 pt-4 border-b border-stone-200 pb-3.5">
            <p className="text-xs text-stone-500">
              {t('nutr.baking_note').replace('{val}', nf(report.bakingLossFactorPercent))}
            </p>

            <div className="flex items-center p-1 rounded-xl bg-stone-100 border border-stone-300/70 text-xs font-bold shrink-0 self-start @[540px]:self-auto">
              <button
                type="button"
                onClick={() => setViewMode('100g')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  viewMode === '100g'
                    ? 'bg-surface text-stone-900 shadow-2xs font-black'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                {t('nutr.per_100g')}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('ball')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  viewMode === 'ball'
                    ? 'bg-surface text-stone-900 shadow-2xs font-black'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                {t('nutr.portion_cooked').replace('{val}', nf(report.cookedBallWeightGrams))}
              </button>
            </div>
          </div>

          {/* Riquadro Valori Primari (Energia & Macro Card) */}
          <div className="scrollbar-themed grid grid-cols-2 gap-2.5 sm:flex sm:overflow-x-auto sm:pb-3.5 sm:snap-x sm:snap-mandatory @[700px]:grid @[700px]:grid-cols-4 @[700px]:overflow-visible @[700px]:pb-0">
            <div className="min-w-0 p-3.5 rounded-2xl bg-stone-100 border border-stone-300 flex flex-col justify-between gap-1 sm:w-[172px] sm:shrink-0 sm:snap-start @[700px]:w-auto @[700px]:shrink">
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-stone-500 uppercase">
                <span>{t('nutr.energy')}</span>
                <Flame className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black font-mono text-stone-900">
                  {nf(currentMacros.energyKcal)}
                </span>
                <span className="text-xs font-bold text-stone-500 font-serif">kcal</span>
              </div>
              <span className="text-xs text-stone-500 font-mono block">
                {currentMacros.energyKj} kJ
              </span>
            </div>

            <div className="min-w-0 p-3.5 rounded-2xl bg-stone-100 border border-stone-300 flex flex-col justify-between gap-1 sm:w-[172px] sm:shrink-0 sm:snap-start @[700px]:w-auto @[700px]:shrink">
              <div>
                <span className="text-xs font-bold text-stone-500 uppercase block">
                  {t('nutr.carbs')}
                </span>
                <span className="text-xs text-amber-700 font-bold block mt-0.5">
                  {t('nutr.ui.kcal_pct').replace('{pct}', String(carbPct))}
                </span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black font-mono text-stone-900">
                  {nf(currentMacros.carbohydratesGrams)}
                </span>
                <span className="text-xs font-bold text-stone-500 font-serif">g</span>
              </div>
              <span className="text-xs text-stone-500 font-mono block">
                {t('nutr.sugars_of_which')} {nf(currentMacros.sugarsGrams)}g
              </span>
            </div>

            <div className="min-w-0 p-3.5 rounded-2xl bg-stone-100 border border-stone-300 flex flex-col justify-between gap-1 sm:w-[172px] sm:shrink-0 sm:snap-start @[700px]:w-auto @[700px]:shrink">
              <div>
                <span className="text-xs font-bold text-stone-500 uppercase block">
                  {t('nutr.protein_short')}
                </span>
                <span className="text-xs text-blue-700 font-bold block mt-0.5">
                  {t('nutr.ui.kcal_pct').replace('{pct}', String(protPct))}
                </span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black font-mono text-stone-900">
                  {nf(currentMacros.proteinGrams)}
                </span>
                <span className="text-xs font-bold text-stone-500 font-serif">g</span>
              </div>
              <span className="text-xs text-stone-500 font-mono block">
                {t('nutr.fiber')}: {nf(currentMacros.fiberGrams)}g
              </span>
            </div>

            <div className="min-w-0 p-3.5 rounded-2xl bg-stone-100 border border-stone-300 flex flex-col justify-between gap-1 sm:w-[172px] sm:shrink-0 sm:snap-start @[700px]:w-auto @[700px]:shrink">
              <div>
                <span className="text-xs font-bold text-stone-500 uppercase block">
                  {t('nutr.fats_total')}
                </span>
                <span className="text-xs text-emerald-700 font-bold block mt-0.5">
                  {t('nutr.ui.kcal_pct').replace('{pct}', String(fatPct))}
                </span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black font-mono text-stone-900">
                  {nf(currentMacros.fatGrams)}
                </span>
                <span className="text-xs font-bold text-stone-500 font-serif">g</span>
              </div>
              <span className="text-xs text-stone-500 font-mono block">
                {t('nutr.sat_fat_short')} {nf(currentMacros.saturatedFatGrams)}g · {t('nutr.salt_short')} {nf(currentMacros.saltGrams)}g
              </span>
            </div>
          </div>

          {/* RIPARTIZIONE CALORICA: GRAFICO A PIZZA (SALATO / FORNO) O GRAFICO A TORTA (DOLCI) */}
          <div className="p-4 sm:p-5 rounded-2xl bg-stone-100 border border-stone-300 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="text-xs font-extrabold uppercase tracking-wider text-stone-800">
                  {t('nutr.macro_split')}
                </span>
                <span className="text-xs font-bold uppercase px-2 py-0.5 rounded-md bg-stone-200 text-stone-700 whitespace-nowrap">
                  {isPastry ? t('nutr.chart_pastry') : t('nutr.chart_pizza')}
                </span>
              </div>
              <span className="text-xs font-mono text-stone-500 whitespace-nowrap shrink-0">
                {t('nutr.calories_total')}
              </span>
            </div>

            {/* Visualizzazione Grafico Circolare SVG */}
            <div className="flex flex-col @[540px]:flex-row items-center justify-center gap-4 @[540px]:gap-8 pt-1">
              <div className="relative w-44 h-44 shrink-0 flex items-center justify-center">
                <svg
                  viewBox="0 0 200 200"
                  className="w-full h-full drop-shadow-md select-none"
                  aria-label={isPastry ? t('nutr.ui.chart_aria_pastry') : t('nutr.ui.chart_aria_pizza')}
                >
                  <defs>
                    {/* Filtro ombra per cornicione pizza / bordo torta */}
                    <filter id="crust-shadow" x="-10%" y="-10%" width="120%" height="120%">
                      <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.2" />
                    </filter>
                  </defs>

                  {/* 1. BORDO ESTERNO (Cornicione Pizza o Crosta Torta) */}
                  {isPastry ? (
                    // Bordo Torta Pasticceria / Frolla dorata
                    <circle
                      cx="100"
                      cy="100"
                      r="90"
                      fill="none"
                      stroke="#CB8E22"
                      strokeWidth="14"
                      strokeDasharray="6 3"
                      className="opacity-90"
                    />
                  ) : (
                    // Cornicione Pizza Napoletana / Forno con maculatura
                    <g>
                      <circle
                        cx="100"
                        cy="100"
                        r="90"
                        fill="none"
                        stroke="#833719"
                        strokeWidth="16"
                        filter="url(#crust-shadow)"
                      />
                      {/* Puntini di maculatura del cornicione cotto nel forno a legna */}
                      <circle cx="100" cy="12" r="2.5" fill="#4A3226" opacity="0.6" />
                      <circle cx="145" cy="24" r="2.0" fill="#4A3226" opacity="0.7" />
                      <circle cx="180" cy="65" r="2.5" fill="#4A3226" opacity="0.6" />
                      <circle cx="186" cy="118" r="2.0" fill="#4A3226" opacity="0.7" />
                      <circle cx="150" cy="175" r="2.2" fill="#4A3226" opacity="0.6" />
                      <circle cx="95" cy="188" r="2.8" fill="#4A3226" opacity="0.7" />
                      <circle cx="35" cy="165" r="2.2" fill="#4A3226" opacity="0.6" />
                      <circle cx="14" cy="115" r="2.5" fill="#4A3226" opacity="0.6" />
                      <circle cx="28" cy="50" r="2.0" fill="#4A3226" opacity="0.7" />
                    </g>
                  )}

                  {/* 2. SPICCHI DEI MACRONUTRIENTI (Carboidrati, Proteine, Grassi) */}
                  <g>
                    {/* Spicchio Carboidrati */}
                    {carbPct > 0 && (
                      <path
                        d={getPieSlicePath(p0, p1, 38, 82)}
                        fill={'#AE7517'}
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      >
                        <title>{t('nutr.carbs')}: {carbPct}% ({nf(currentMacros.carbohydratesGrams)}g)</title>
                      </path>
                    )}

                    {/* Spicchio Proteine */}
                    {protPct > 0 && (
                      <path
                        d={getPieSlicePath(p1, p2, 38, 82)}
                        fill={'#6D8B5D'}
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      >
                        <title>{t('nutr.protein_short')}: {protPct}% ({nf(currentMacros.proteinGrams)}g)</title>
                      </path>
                    )}

                    {/* Spicchio Grassi */}
                    {fatPct > 0 && (
                      <path
                        d={getPieSlicePath(p2, p3, 38, 82)}
                        fill={'#9F4926'}
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      >
                        <title>{t('nutr.fats_total')}: {fatPct}% ({nf(currentMacros.fatGrams)}g)</title>
                      </path>
                    )}
                  </g>

                  {/* 3. DISCO CENTRALE BIANCO CON ENERGIA */}
                  <circle
                    cx="100"
                    cy="100"
                    r="36"
                    fill="#ffffff"
                    stroke="#E6E2D9"
                    strokeWidth="2"
                    filter="url(#crust-shadow)"
                  />
                  <text
                    x="100"
                    y="96"
                    textAnchor="middle"
                    className="font-mono font-black text-stone-900"
                    style={{ fontSize: '16px', fontWeight: 900 }}
                  >
                    {nf(currentMacros.energyKcal)}
                  </text>
                  <text
                    x="100"
                    y="112"
                    textAnchor="middle"
                    className="font-serif font-bold text-stone-500"
                    style={{ fontSize: '10px' }}
                  >
                    kcal
                  </text>
                </svg>
              </div>

              {/* Legenda Dettagliata delle Fette */}
              <div className="space-y-2.5 text-xs text-stone-700 w-full @[540px]:w-auto @[540px]:min-w-[210px]">
                {/* Carboidrati */}
                <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-surface border border-stone-300">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-3.5 h-3.5 rounded-full inline-block shrink-0 shadow-2xs"
                      style={{ background: '#AE7517' }}
                    />
                    <span className="font-bold text-stone-900">{t('nutr.carbs')}</span>
                  </div>
                  <div className="font-mono font-bold text-stone-800 text-right shrink-0">
                    <span>{carbPct}%</span>
                    <span className="text-stone-500 text-xs ml-1">({nf(currentMacros.carbohydratesGrams)}g)</span>
                  </div>
                </div>

                {/* Proteine */}
                <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-surface border border-stone-300">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-3.5 h-3.5 rounded-full inline-block shrink-0 shadow-2xs"
                      style={{ background: '#6D8B5D' }}
                    />
                    <span className="font-bold text-stone-900">{t('nutr.protein_short')}</span>
                  </div>
                  <div className="font-mono font-bold text-stone-800 text-right shrink-0">
                    <span>{protPct}%</span>
                    <span className="text-stone-500 text-xs ml-1">({nf(currentMacros.proteinGrams)}g)</span>
                  </div>
                </div>

                {/* Grassi */}
                <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-surface border border-stone-300">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-3.5 h-3.5 rounded-full inline-block shrink-0 shadow-2xs"
                      style={{ background: '#9F4926' }}
                    />
                    <span className="font-bold text-stone-900">{t('nutr.fats_total')}</span>
                  </div>
                  <div className="font-mono font-bold text-stone-800 text-right shrink-0">
                    <span>{fatPct}%</span>
                    <span className="text-stone-500 text-xs ml-1">({nf(currentMacros.fatGrams)}g)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* TABELLA UFFICIALE REGOLAMENTO UE 1169/2011 */}
          <div className="border border-stone-200 rounded-2xl overflow-hidden bg-surface text-xs">
            <div className="bg-stone-100/90 px-3.5 py-2 font-bold text-stone-700 flex items-center justify-between border-b border-stone-200">
              <span>{t('nutr.decl_title')}</span>
              <span className="font-mono text-xs text-stone-500">
                {viewMode === '100g'
                  ? t('nutr.decl_for_100g')
                  : t('nutr.decl_for_portion').replace('{val}', nf(report.cookedBallWeightGrams))}
              </span>
            </div>
            <div className="divide-y divide-stone-200">
              <div className="px-3.5 py-2 flex items-center justify-between font-bold text-stone-900 bg-stone-100">
                <span>{t('nutr.energy')}</span>
                <span className="font-mono">{currentMacros.energyKj} kJ / {nf(currentMacros.energyKcal)} kcal</span>
              </div>

              <div className="px-3.5 py-1.5 flex items-center justify-between text-stone-800">
                <span className="font-semibold">{t('nutr.fats_total')}</span>
                <span className="font-mono font-bold">{nf(currentMacros.fatGrams)} g</span>
              </div>
              <div className="px-3.5 py-1 pl-7 flex items-center justify-between text-stone-600 text-xs">
                <span>{t('nutr.sat_fat')}</span>
                <span className="font-mono">{nf(currentMacros.saturatedFatGrams)} g</span>
              </div>
              <div className="px-3.5 py-1 pl-7 flex items-center justify-between text-stone-600 text-xs">
                <span>{t('nutr.mono_fat')}</span>
                <span className="font-mono">{nf(currentMacros.monounsaturatedFatGrams)} g</span>
              </div>
              <div className="px-3.5 py-1 pl-7 flex items-center justify-between text-stone-600 text-xs">
                <span>{t('nutr.poly_fat')}</span>
                <span className="font-mono">{nf(currentMacros.polyunsaturatedFatGrams)} g</span>
              </div>

              <div className="px-3.5 py-1.5 flex items-center justify-between text-stone-800">
                <span className="font-semibold">{t('nutr.carbs')}</span>
                <span className="font-mono font-bold">{nf(currentMacros.carbohydratesGrams)} g</span>
              </div>
              <div className="px-3.5 py-1 pl-7 flex items-center justify-between text-stone-600 text-xs">
                <span>{t('nutr.sugars_of_which')}</span>
                <span className="font-mono">{nf(currentMacros.sugarsGrams)} g</span>
              </div>

              <div className="px-3.5 py-1.5 flex items-center justify-between text-stone-800">
                <span className="font-semibold">{t('nutr.dietary_fiber')}</span>
                <span className="font-mono font-bold">{nf(currentMacros.fiberGrams)} g</span>
              </div>

              <div className="px-3.5 py-1.5 flex items-center justify-between text-stone-800">
                <span className="font-semibold">{t('nutr.protein_short')}</span>
                <span className="font-mono font-bold">{nf(currentMacros.proteinGrams)} g</span>
              </div>

              <div className="px-3.5 py-1.5 flex items-center justify-between text-stone-800">
                <span className="font-semibold">{t('nutr.salt_nacl')}</span>
                <span className="font-mono font-bold">{nf(currentMacros.saltGrams)} g</span>
              </div>
              <div className="px-3.5 py-1 pl-7 flex items-center justify-between text-stone-500 text-xs">
                <span>{t('nutr.sodium_of_which')}</span>
                <span className="font-mono">{currentMacros.sodiumMg} mg</span>
              </div>
            </div>
          </div>

          {/* PERCHÉ FA BENE SEGUIRE QUESTA TRADIZIONE (CERTIFICATO DALL'ENTE) */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[var(--accent-text)]" />
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-stone-800">
                {t('nutr.why_healthy')}
              </h4>
            </div>

            {report.isCanonCompliant ? (
              <div className="space-y-2.5">
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>
                    <strong>{t('nutr.ui.canon_compliant_prefix')}</strong> {t('nutr.ui.canon_compliant_body')} <em>{disciplinary?.certifyingBody}</em>.
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  {report.traditionCanonBenefits.map((insight, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-stone-100 border border-stone-300 space-y-2 text-xs text-stone-800"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-stone-900 flex items-center gap-1.5">
                          <Wheat className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                          <span>{insight.title}</span>
                        </span>
                        <span className="text-xs font-black uppercase px-2 py-0.5 rounded-md bg-amber-200/80 text-amber-950 shrink-0">
                          {insight.badge}
                        </span>
                      </div>

                      <p className="text-stone-700 font-medium leading-relaxed">
                        {insight.summary}
                      </p>

                      <p className="text-xs text-stone-600 leading-normal bg-surface-70 p-2.5 rounded-xl border border-stone-200">
                        📜 <strong>{t('nutr.ui.doc_foundation')}</strong> {insight.certifiedRationale}
                      </p>

                      <span className="text-xs text-stone-500 font-serif italic block pt-0.5">
                        {t('nutr.ui.official_source')} {insight.documentReference} ({insight.certifyingBody})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300/80 space-y-2 text-xs text-amber-950">
                <div className="flex items-center gap-2 font-bold text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>{t('nutr.ui.custom_title')}</span>
                </div>
                <p className="leading-relaxed">
                  {t('nutr.ui.custom_intro')}
                </p>
                <ul className="list-disc list-inside space-y-0.5 text-xs text-stone-700">
                  {report.canonComplianceNotes.map((note, idx) => (
                    <li key={idx}>{note}</li>
                  ))}
                </ul>
                <p className="text-xs text-stone-600 bg-surface-80 p-2 rounded-xl border border-amber-200 leading-relaxed">
                  💡 <em>{t('nutr.ui.maestro_label')}</em> {t('nutr.ui.maestro_tip')}
                </p>
              </div>
            )}
          </div>

          {/* NOTE METODOLOGICHE & CALO PESO IN COTTURA */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setDetailsOpen(!detailsOpen)}
              className="w-full flex items-center justify-between p-2.5 rounded-xl bg-stone-100 hover:bg-stone-200/80 text-stone-700 text-sm font-bold transition"
            >
              <span className="flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-stone-500" />
                <span>{t('nutr.ui.method_title')}</span>
              </span>
              {detailsOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {detailsOpen && (
              <div className="p-3.5 rounded-2xl bg-surface border border-stone-200 mt-2 text-xs text-stone-600 space-y-2 leading-relaxed">
                <p>{report.methodologyNotes}</p>
                <div className="space-y-1 text-stone-500 pt-1 border-t border-stone-200 text-xs">
                  <div>• <strong>{t('nutr.ui.method_loss_label')}</strong> {t('nutr.ui.method_loss_desc').replace('{pct}', nf(report.bakingLossFactorPercent))}</div>
                  <div>• <strong>{t('nutr.ui.method_db_label')}</strong> {t('nutr.ui.method_db_desc')}</div>
                  <div>• <strong>{t('nutr.ui.method_base_label')}</strong> {t('nutr.ui.method_base_desc')}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
