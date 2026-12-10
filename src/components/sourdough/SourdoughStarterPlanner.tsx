/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { nf, dateLocale } from '../../i18n/format';
import { t } from '../../i18n/messages';
import { useLocale } from '../../i18n/LocaleProvider';
import {
  Sparkles,
  ShoppingBag,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  Save,
} from 'lucide-react';
import {
  generateStarter14DaySchedule,
  StarterPlanSummary,
  SourdoughCalendarEvent,
  saveMultipleSourdoughEvents,
  generateIcsForSourdoughEvents,
  generateGoogleCalendarUrlForEvent,
} from '../../utils/sourdoughCalendar';

interface Props {
  onEventsSaved: (events: SourdoughCalendarEvent[]) => void;
  onNotify: (msg: string) => void;
}

export const SourdoughStarterPlanner: React.FC<Props> = ({ onEventsSaved, onNotify }) => {
  const { locale } = useLocale();
  // Data di inizio scelta dall'utente (default: oggi)
  const [startDateStr, setStartDateStr] = useState<string>(() => {
    return new Date().toISOString().slice(0, 10);
  });

  const [expandedDay, setExpandedDay] = useState<number | null>(1);

  // Generazione del piano dei 14 giorni
  const starterPlan: StarterPlanSummary = useMemo(() => {
    const d = new Date(startDateStr);
    return generateStarter14DaySchedule(isNaN(d.getTime()) ? new Date() : d);
  }, [startDateStr, locale.id]);

  // Converti i 14 giorni in eventi per il Calendario Condiviso
  const calendarEvents: SourdoughCalendarEvent[] = useMemo(() => {
    return starterPlan.steps.map((step) => ({
      id: `starter-day-${step.dayNumber}-${starterPlan.startDate.toISOString().slice(0, 10)}`,
      title: t('sd.pl.ev_title', { day: step.dayNumber, title: step.title }),
      category: 'starter_step' as const,
      date: step.date.toISOString(),
      notes: `${step.phaseLabel} — ${step.actionSummary}. ${step.instructions}`,
      doses: {
        starterGrams: step.dayNumber === 1 ? 0 : 50,
        flourGrams: step.flourNeededGrams,
        waterGrams: step.waterNeededGrams,
        waterTemp: 24,
        totalGrams: (step.dayNumber === 1 ? 0 : 50) + step.flourNeededGrams + step.waterNeededGrams,
      },
    }));
  }, [starterPlan, locale.id]);

  // Salva tutti i 14 giorni nel Calendario del sito
  const handleSaveToSiteCalendar = () => {
    const updated = saveMultipleSourdoughEvents(calendarEvents);
    onEventsSaved(updated);
    onNotify(t('sd.planner.toast_saved_14'));
  };

  // Scarica file .ics con tutti i 14 giorni
  const handleDownloadIcs = () => {
    const icsContent = generateIcsForSourdoughEvents(
      calendarEvents,
      t('sd.pl.ics_title')
    );
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'avviamento_lievito_madre_14_giorni.ics');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify(t('sd.planner.toast_ics_dl'));
  };

  return (
    <div className="space-y-6 view-enter">
      {/* Box Introduttivo & Selezione Data Inizio */}
      <div className="p-6 sm:p-8 rounded-3xl bg-surface border border-stone-200 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent-text)]">
              <Sparkles className="w-4 h-4" />
              <span>{t('sd.planner.badge')}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black font-serif text-stone-900">
              {t('sd.pl.heading')}
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 max-w-2xl leading-relaxed">
              {t('sd.pl.sub')}
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200/80 shrink-0 space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-amber-950 block">
              {t('sd.pl.when_start')}
            </label>
            <input
              type="date"
              value={startDateStr}
              onChange={(e) => setStartDateStr(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-stone-300 bg-stone-100 font-mono font-bold text-sm text-stone-900 outline-none"
            />
          </div>
        </div>

        {/* Fabbisogno Totale Materiali & Ingredienti per i 14 Giorni */}
        <div className="p-5 rounded-2xl bg-stone-100 border border-stone-300 space-y-3">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-stone-800">
            <ShoppingBag className="w-4 h-4 text-[var(--accent-text)]" />
            <span>{t('sd.pl.mat_hdr')}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-surface border border-stone-200 space-y-1">
              <span className="text-xs uppercase font-bold text-stone-500 block">{t('sd.pl.flour_lbl')}</span>
              <span className="font-mono font-black text-base text-[var(--accent-text)]">
                {t('sd.pl.flour_tot', { g: nf(starterPlan.totalFlourGrams) })}
              </span>
              <p className="text-xs text-stone-600">
                {t('sd.pl.flour_desc')}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-surface border border-stone-200 space-y-1">
              <span className="text-xs uppercase font-bold text-stone-500 block">{t('sd.pl.water_lbl')}</span>
              <span className="font-mono font-black text-base text-blue-700">
                {t('sd.pl.water_tot', { g: nf(starterPlan.totalWaterGrams) })}
              </span>
              <p className="text-xs text-stone-600">
                {t('sd.pl.water_desc')}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-surface border border-stone-200 space-y-1">
              <span className="text-xs uppercase font-bold text-stone-500 block">{t('sd.pl.starter_lbl')}</span>
              <span className="font-mono font-black text-base text-amber-700">{t('sd.pl.starter_qty')}</span>
              <p className="text-xs text-stone-600">
                {t('sd.pl.starter_desc')}
              </p>
            </div>
          </div>
        </div>

        {/* Pulsanti di Sincronizzazione ed Esportazione Calendario */}
        <div className="p-4 rounded-2xl bg-stone-100 border border-stone-300 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div>
            <span className="font-bold text-stone-800 block">{t('sd.pl.save_hdr')}</span>
            <span className="text-xs text-stone-500">
              {t('sd.planner.date_range', {
                start: starterPlan.startDate.toLocaleDateString(dateLocale(), { day: '2-digit', month: 'short' }),
                end: starterPlan.endDate.toLocaleDateString(dateLocale(), { day: '2-digit', month: 'short', year: 'numeric' }),
              })}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSaveToSiteCalendar}
              className="px-3.5 py-2 rounded-xl bg-[#587448] hover:bg-[#465D37] text-white font-bold transition flex items-center gap-1.5 shadow-xs keep-light"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{t('sd.pl.btn_save')}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadIcs}
              className="px-3.5 py-2 rounded-xl bg-[#4E78A7] hover:bg-[#35608F] text-white font-bold transition flex items-center gap-1.5 shadow-xs keep-light"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t('sd.pl.btn_ics')}</span>
            </button>

            <a
              href={generateGoogleCalendarUrlForEvent(calendarEvents[0])}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl bg-[#915F18] hover:bg-[#744C1A] text-white font-bold transition flex items-center gap-1.5 shadow-xs keep-light"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{t('sd.pl.btn_gcal')}</span>
            </a>
          </div>
        </div>
      </div>

      {/* TIMELINE DEI 14 GIORNI STEP-BY-STEP */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
            {t('sd.pl.tl_hdr')}
          </span>
          <span className="text-xs font-mono text-stone-500">{t('sd.pl.tl_sub')}</span>
        </div>

        <div className="space-y-2.5">
          {starterPlan.steps.map((step) => {
            const isOpen = expandedDay === step.dayNumber;
            const isSpecial = step.dayNumber === 1 || step.dayNumber === 10 || step.dayNumber === 14;

            return (
              <div
                key={step.dayNumber}
                className={`rounded-2xl border transition-all overflow-hidden ${
                  isOpen
                    ? 'bg-surface border-[var(--accent)] ring-1 ring-[var(--accent)]/30 shadow-xs'
                    : 'bg-surface border-stone-200 hover:border-amber-300'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setExpandedDay(isOpen ? null : step.dayNumber)}
                  className="w-full flex items-center justify-between p-3.5 sm:p-4 text-left transition"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-mono font-black text-xs ${
                        isSpecial
                          ? 'bg-[var(--accent)] text-white shadow-xs keep-light'
                          : 'bg-stone-100 text-stone-700'
                      } `}
                    >
                      {step.dayNumber}
                    </span>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--accent-text)]">
                          {step.phaseLabel}
                        </span>
                        <span className="text-xs font-mono text-stone-500">
                          {step.date.toLocaleDateString(dateLocale(), { weekday: 'short', day: '2-digit', month: 'short' })}
                        </span>
                      </div>
                      <h4 className="font-serif font-bold text-sm text-stone-900 mt-0.5">
                        {step.title}
                      </h4>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="hidden sm:inline-block text-xs font-mono text-stone-500 font-medium">
                      {step.flourNeededGrams > 0
                        ? t('sd.pl.step_summary', {
                            f: nf(step.flourNeededGrams),
                            w: nf(step.waterNeededGrams),
                          })
                        : t('sd.pl.step_warm')}
                    </span>
                    {isOpen ? <ChevronUp className="w-4 h-4 text-stone-500" /> : <ChevronDown className="w-4 h-4 text-stone-500" />}
                  </div>
                </button>

                {isOpen && (
                  <div className="p-4 sm:p-5 border-t border-stone-200 bg-stone-100/80 space-y-3 text-xs leading-relaxed text-stone-700">
                    <div className="p-3 rounded-xl bg-surface border border-stone-200 font-medium">
                      🌾 <strong className="text-stone-900">{t('sd.pl.action_lbl')}</strong> {step.actionSummary}
                    </div>

                    <p className="text-stone-700">{step.instructions}</p>

                    {step.specialIngredients && (
                      <div className="text-xs text-amber-900 font-semibold bg-amber-50 p-2.5 rounded-lg border border-amber-200">
                        🍯 {t('sd.pl.spec_lbl')} {step.specialIngredients}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
