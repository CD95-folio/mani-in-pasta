/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  Wheat,
  Scale,
  Sparkles,
  Thermometer,
  Clock,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Droplets,
  Calendar,
  ChevronDown,
  ChevronUp,
  Award,
  Zap,
  Save,
  Download,
  FileText,
  ExternalLink,
  Check,
  Edit2,
  RotateCcw,
  BookOpen,
  HelpCircle,
  BookmarkPlus,
  ArrowRight,
  Flame,
} from 'lucide-react';
import { DoughStyleId } from '../types/dough';
import {
  SourdoughCalendarEvent,
  SourdoughProfile,
  SourdoughMethodId,
  CALENDAR_STORAGE_KEY,
  PROFILE_STORAGE_KEY,
  loadSourdoughCalendarEvents,
  saveSourdoughCalendarEvent,
  formatIcsDate,
  saveSourdoughNoteToMyBakes,
  generateGoogleCalendarUrlForEvent,
  generateOutlookCalendarUrlForEvent,
} from '../utils/sourdoughCalendar';
import { shareOrDownloadIcs } from '../utils/scheduleCalculator';
import { SourdoughCalendarView } from './sourdough/SourdoughCalendarView';
import { SourdoughStarterPlanner } from './sourdough/SourdoughStarterPlanner';

import { nf, dateLocale } from '../i18n/format';
import { t } from '../i18n/messages';
import { useLocale } from '../i18n/LocaleProvider';
import { getSourdoughMethods } from '../i18n/domainData';

interface Props {
  onNavigateToCalculator?: (styleId: DoughStyleId) => void;
}

export const SourdoughView: React.FC<Props> = () => {
  const { locale } = useLocale();
  const sourdoughMethods = useMemo(() => getSourdoughMethods(), [locale.id]);

  // Le 4 sottosezioni richieste
  const [activeTab, setActiveTab] = useState<'fridge' | 'refresh_calc' | 'starter_14d' | 'methods'>('refresh_calc');

  // Profilo utente salvato
  const [profile, setProfile] = useState<SourdoughProfile>(() => {
    try {
      const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return {
      name: t('sd.ui.default_name'),
      methodId: 'solida_libera',
      starterWeightGrams: 100,
      fridgeHours: 72, // 3 giorni di default
      lastRefreshedAt: new Date().toISOString(),
    };
  });

  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(profile.name);
  const [saveToast, setSaveToast] = useState<string | null>(null);

  // Registro eventi del calendario condiviso
  const [calendarEvents, setCalendarEvents] = useState<SourdoughCalendarEvent[]>(() => loadSourdoughCalendarEvents());

  // Calcolatore Rinfresco: Parametri
  const [selectedMethodId, setSelectedMethodId] = useState<SourdoughMethodId>(profile.methodId);
  const [calcMode, setCalcMode] = useState<'from_starter' | 'from_recipe_target'>('from_starter');
  const [starterInputGrams, setStarterInputGrams] = useState<number>(profile.starterWeightGrams);
  const [targetDoughNeededGrams, setTargetDoughNeededGrams] = useState<number>(180);
  const [reserveBufferGrams, setReserveBufferGrams] = useState<number>(50);
  const [refreshRatio, setRefreshRatio] = useState<'standard' | 'double' | 'triple'>('standard');
  const [ambientTempCelsius, setAmbientTempCelsius] = useState<number>(24);
  const [selectedFridgeIntervalHours, setSelectedFridgeIntervalHours] = useState<number>(profile.fridgeHours);
  const [showUsageGuide, setShowUsageGuide] = useState(false);

  // Metodo selezionato
  const selectedMethod = useMemo(
    () => sourdoughMethods.find((m) => m.id === selectedMethodId) || sourdoughMethods[0],
    [selectedMethodId, sourdoughMethods]
  );

  // Calcolo Dosi per il Calcolatore Rinfresco
  const feedingResult = useMemo(() => {
    let flourMultiplier = 1;
    if (refreshRatio === 'double') flourMultiplier = 2;
    if (refreshRatio === 'triple') flourMultiplier = 3;

    const hydrationFraction = selectedMethod.hydrationPercent / 100;
    // Rapporto peso totale / peso starter:
    // Totale = starter + flour + water = starter + starter*multiplier + starter*multiplier*hydr
    // Totale = starter * (1 + multiplier + multiplier * hydr)
    const totalMultiplier = 1 + flourMultiplier + flourMultiplier * hydrationFraction;

    let starterGrams = 0;
    let flourGrams = 0;
    let waterGrams = 0;
    let totalGrams = 0;

    if (calcMode === 'from_starter') {
      starterGrams = Math.max(10, starterInputGrams);
      flourGrams = Math.round(starterGrams * flourMultiplier * 10) / 10;
      waterGrams = Math.round(flourGrams * hydrationFraction * 10) / 10;
      totalGrams = Math.round((starterGrams + flourGrams + waterGrams) * 10) / 10;
    } else {
      // Partenza dal fabbisogno ricetta + scorta
      const neededTotal = Math.max(30, targetDoughNeededGrams + reserveBufferGrams);
      starterGrams = Math.max(10, Math.round((neededTotal / totalMultiplier) * 10) / 10);
      flourGrams = Math.round(starterGrams * flourMultiplier * 10) / 10;
      waterGrams = Math.round(flourGrams * hydrationFraction * 10) / 10;
      totalGrams = Math.round((starterGrams + flourGrams + waterGrams) * 10) / 10;
    }

    const targetTemp = selectedMethod.optimalTempCelsius;
    const waterTemp = Math.max(16, Math.min(38, Math.round((targetTemp * 2 - ambientTempCelsius) * 10) / 10));

    return {
      starterGrams,
      flourGrams,
      waterGrams,
      totalGrams,
      waterTemp,
      recipeUsageGrams: calcMode === 'from_recipe_target' ? targetDoughNeededGrams : Math.round(totalGrams * 0.75),
      reserveLeftoverGrams: calcMode === 'from_recipe_target' ? reserveBufferGrams : Math.round(totalGrams * 0.25),
    };
  }, [
    calcMode,
    starterInputGrams,
    targetDoughNeededGrams,
    reserveBufferGrams,
    refreshRatio,
    selectedMethod,
    ambientTempCelsius,
  ]);

  // Data del prossimo rinfresco programmata
  const nextRefreshDate = useMemo(() => {
    const baseDate = new Date(profile.lastRefreshedAt);
    const msToAdd = selectedFridgeIntervalHours * 60 * 60 * 1000;
    return new Date(baseDate.getTime() + msToAdd);
  }, [profile.lastRefreshedAt, selectedFridgeIntervalHours]);

  // Stima del tempo di raddoppio
  const doublingEstimate = useMemo(() => {
    const baseHours = selectedMethod.id === 'licoli_100' ? 3.5 : 4.0;
    const ratioMultiplier = refreshRatio === 'double' ? 1.4 : refreshRatio === 'triple' ? 1.8 : 1.0;
    const tempFactor = Math.pow(1.15, 26 - ambientTempCelsius);
    const estimatedHours = Math.round(baseHours * ratioMultiplier * tempFactor * 10) / 10;
    const fridgeDays = Math.round(selectedFridgeIntervalHours / 24);

    let status = t('sd.calc.est_opt_s');
    let color = 'text-emerald-700 bg-emerald-50 border-emerald-200';
    let explanation = t('sd.calc.est_opt_e');

    if (ambientTempCelsius <= 8) {
      status = t('sd.calc.est_cryo_s', { h: nf(selectedFridgeIntervalHours), d: nf(fridgeDays) });
      color = 'text-blue-700 bg-blue-50 border-blue-200';
      explanation = t('sd.calc.est_cryo_e', {
        h: nf(selectedFridgeIntervalHours),
        d: nf(fridgeDays),
      });
    } else if (ambientTempCelsius < 20) {
      status = t('sd.calc.est_cool_s');
      color = 'text-amber-700 bg-amber-50 border-amber-200';
      explanation = t('sd.calc.est_cool_e');
    } else if (ambientTempCelsius > 30) {
      status = t('sd.calc.est_hot_s');
      color = 'text-rose-700 bg-rose-50 border-rose-200';
      explanation = t('sd.calc.est_hot_e');
    }

    return {
      estimatedHours:
        ambientTempCelsius <= 8
          ? t('sd.calc.fridge_est_val', { h: nf(selectedFridgeIntervalHours), d: nf(fridgeDays) })
          : t('sd.calc.hrs_val', { h: nf(estimatedHours) }),
      status,
      color,
      explanation,
    };
  }, [selectedMethod, refreshRatio, ambientTempCelsius, selectedFridgeIntervalHours, locale.id]);

  // Notifica toast
  const triggerNotification = (msg: string) => {
    setSaveToast(msg);
    setTimeout(() => setSaveToast(null), 4500);
  };

  // Salva profilo
  const saveProfile = (updates: Partial<SourdoughProfile>) => {
    const updated = { ...profile, ...updates };
    setProfile(updated);
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  // Registra Rinfresco Eseguito Adesso
  const handleRegisterRefreshNow = () => {
    const nowIso = new Date().toISOString();
    saveProfile({
      name: profile.name,
      methodId: selectedMethodId,
      starterWeightGrams: feedingResult.starterGrams,
      fridgeHours: selectedFridgeIntervalHours,
      lastRefreshedAt: nowIso,
    });

    const refreshEvent: SourdoughCalendarEvent = {
      id: `refresh-now-${Date.now()}`,
      title: t('sd.ev.exec_title', { name: profile.name }),
      category: 'refresh_done',
      date: nowIso,
      methodId: selectedMethodId,
      methodName: selectedMethod.name,
      notes: t('sd.ev.exec_notes', {
        ratio:
          refreshRatio === 'standard'
            ? t('sd.calc.ratio_1_t')
            : refreshRatio === 'double'
            ? t('sd.calc.ratio_2_t')
            : t('sd.calc.ratio_3_t'),
        pct: nf(selectedMethod.hydrationPercent),
      }),
      doses: {
        starterGrams: feedingResult.starterGrams,
        flourGrams: feedingResult.flourGrams,
        waterGrams: feedingResult.waterGrams,
        waterTemp: feedingResult.waterTemp,
        totalGrams: feedingResult.totalGrams,
      },
      isCompleted: true,
    };

    const updatedEvents = saveSourdoughCalendarEvent(refreshEvent);
    setCalendarEvents(updatedEvents);
    triggerNotification(t('sd.toast.reg_cycle', { h: nf(selectedFridgeIntervalHours) }));
  };

  // Salva questo rinfresco nel Calendario del sito
  const handleSaveToSiteCalendar = () => {
    const plannedEvent: SourdoughCalendarEvent = {
      id: `refresh-calc-${Date.now()}`,
      title:
        calcMode === 'from_recipe_target'
          ? t('sd.ev.plan_title_recipe', { name: profile.name })
          : t('sd.ev.plan_title_std', { name: profile.name }),
      category: 'refresh_planned',
      date: nextRefreshDate.toISOString(),
      methodId: selectedMethodId,
      methodName: selectedMethod.name,
      notes: t('sd.ev.plan_notes', {
        s: nf(feedingResult.starterGrams),
        f: nf(feedingResult.flourGrams),
        w: nf(feedingResult.waterGrams),
        wt: nf(feedingResult.waterTemp),
        tot: nf(feedingResult.totalGrams),
      }),
      doses: {
        starterGrams: feedingResult.starterGrams,
        flourGrams: feedingResult.flourGrams,
        waterGrams: feedingResult.waterGrams,
        waterTemp: feedingResult.waterTemp,
        totalGrams: feedingResult.totalGrams,
        targetRecipe:
          calcMode === 'from_recipe_target'
            ? t('sd.ev.plan_target', { g: nf(targetDoughNeededGrams) })
            : undefined,
      },
      isCompleted: false,
    };

    const updated = saveSourdoughCalendarEvent(plannedEvent);
    setCalendarEvents(updated);
    triggerNotification(t('sd.toast.saved_cal'));
  };

  // Ricorda questo rinfresco nei Miei Impasti
  const handleRememberToMyBakes = () => {
    const ratioTxt =
      refreshRatio === 'standard'
        ? t('sd.calc.ratio_1_t')
        : refreshRatio === 'double'
        ? t('sd.calc.ratio_2_t')
        : t('sd.calc.ratio_3_t');
    saveSourdoughNoteToMyBakes({
      id: `sourdough-note-${Date.now()}`,
      createdAt: new Date().toISOString(),
      title:
        calcMode === 'from_recipe_target'
          ? t('sd.note.title_recipe', { name: profile.name })
          : t('sd.note.title_maint', { name: profile.name }),
      methodName: selectedMethod.name,
      doses: {
        starterGrams: feedingResult.starterGrams,
        flourGrams: feedingResult.flourGrams,
        waterGrams: feedingResult.waterGrams,
        waterTemp: feedingResult.waterTemp,
        totalGrams: feedingResult.totalGrams,
        ratioLabel: ratioTxt,
      },
      ambientTempCelsius,
      estimatedDoublingHours: doublingEstimate.estimatedHours,
      notes: t('sd.note.notes', {
        ratio: ratioTxt,
        wt: nf(feedingResult.waterTemp),
        flour: selectedMethod.flourRequirement,
      }),
    });
    triggerNotification(t('sd.toast.saved_bakes'));
  };

  // Scarica file ICS
  const handleDownloadIcs = () => {
    const startDateStr = formatIcsDate(nextRefreshDate);
    const endDate = new Date(nextRefreshDate.getTime() + 45 * 60 * 1000);
    const endDateStr = formatIcsDate(endDate);

    const title = t('sd.ui.cal_event_title', { name: profile.name });
    const description = t('sd.ui.cal_event_desc', {
      s: nf(feedingResult.starterGrams),
      f: nf(feedingResult.flourGrams),
      w: nf(feedingResult.waterGrams),
      wt: nf(feedingResult.waterTemp),
      method: selectedMethod.name,
    }).replace(/\n/g, '\\n');

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Mani in Pasta//Sourdough Calculator//EN',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      `DTSTART:${startDateStr}`,
      `DTEND:${endDateStr}`,
      `SUMMARY:${title}`,
      `DESCRIPTION:${description}`,
      'STATUS:CONFIRMED',
      'BEGIN:VALARM',
      'TRIGGER:-PT30M',
      'ACTION:DISPLAY',
      `DESCRIPTION:${t('sd.ui.ics_alarm')}`,
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `rinfresco_${profile.name.toLowerCase().replace(/\s+/g, '_')}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    triggerNotification(t('sd.ui.toast_ics_dl'));
  };

  // Google Calendar URL
  const googleCalendarUrl = useMemo(() => {
    return generateGoogleCalendarUrlForEvent({
      id: `gcal-${Date.now()}`,
      title: t('sd.ui.cal_event_title', { name: profile.name }),
      category: 'refresh_planned',
      date: nextRefreshDate.toISOString(),
      methodName: selectedMethod.name,
      doses: {
        starterGrams: feedingResult.starterGrams,
        flourGrams: feedingResult.flourGrams,
        waterGrams: feedingResult.waterGrams,
        waterTemp: feedingResult.waterTemp,
        totalGrams: feedingResult.totalGrams,
      },
    });
  }, [nextRefreshDate, profile.name, feedingResult, selectedMethod, locale.id]);

  // Outlook Calendar URL
  const outlookCalendarUrl = useMemo(() => {
    return generateOutlookCalendarUrlForEvent({
      id: `outlook-${Date.now()}`,
      title: t('sd.ui.cal_event_title', { name: profile.name }),
      category: 'refresh_planned',
      date: nextRefreshDate.toISOString(),
      methodName: selectedMethod.name,
      doses: {
        starterGrams: feedingResult.starterGrams,
        flourGrams: feedingResult.flourGrams,
        waterGrams: feedingResult.waterGrams,
        waterTemp: feedingResult.waterTemp,
        totalGrams: feedingResult.totalGrams,
      },
    });
  }, [nextRefreshDate, profile.name, feedingResult, selectedMethod, locale.id]);

  // Esporta Scheda TXT
  const handleExportTxt = () => {
    const ratioLabel =
      refreshRatio === 'standard'
        ? t('sd.calc.ratio_1_t')
        : refreshRatio === 'double'
        ? t('sd.calc.ratio_2_t')
        : t('sd.calc.ratio_3_t');
    const content = `========================================================
${t('sd.txt.title')}
========================================================
${t('sd.txt.l_name')} ${profile.name}
${t('sd.txt.l_method')} ${selectedMethod.name}
${t('sd.txt.l_ratio')} ${ratioLabel}
${t('sd.txt.l_fridge')} ${t('sd.txt.hrs_days', {
      h: nf(selectedFridgeIntervalHours),
      d: nf(Math.round(selectedFridgeIntervalHours / 24)),
    })}

${t('sd.txt.doses_hdr')}
--------------------------------------------------------
${t('sd.txt.d1', { g: nf(feedingResult.starterGrams) })}
${t('sd.txt.d2', { g: nf(feedingResult.flourGrams) })}
${t('sd.txt.d3', { t: nf(feedingResult.waterTemp), g: nf(feedingResult.waterGrams) })}
--------------------------------------------------------
${t('sd.txt.tot', { g: nf(feedingResult.totalGrams) })}
${
  calcMode === 'from_recipe_target'
    ? `${t('sd.txt.use_rec', { g: nf(feedingResult.recipeUsageGrams) })}\n${t('sd.txt.use_res', {
        g: nf(feedingResult.reserveLeftoverGrams),
      })}\n`
    : ''
}
${t('sd.txt.plan_hdr')}
${t('sd.txt.last_ref')} ${new Date(profile.lastRefreshedAt).toLocaleString(dateLocale())}
${t('sd.txt.next_ref')} ${nextRefreshDate.toLocaleString(dateLocale())}

${t('sd.txt.inst_hdr', { method: selectedMethod.name })}
${selectedMethod.instructions}
${t('sd.txt.flour_req')} ${selectedMethod.flourRequirement}
========================================================`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `scheda_rinfresco_${profile.name.toLowerCase().replace(/\s+/g, '_')}.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 pb-14 max-w-7xl mx-auto">
      {/* Toast Feedback */}
      {saveToast && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl bg-[#344728] text-white shadow-2xl flex items-center gap-3 border border-emerald-700 view-enter keep-light">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-xs font-bold">{saveToast}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="p-6 sm:p-10 rounded-3xl bg-gradient-to-br from-[#523C30] via-[#523C30] to-[var(--accent-strong)] text-white shadow-xl border border-amber-900/40 relative overflow-hidden keep-light">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 rounded-full bg-[#CB8E22]/15 blur-3xl pointer-events-none" />

        <div className="text-plate relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#E5A93B]/15 px-3.5 py-1 text-xs font-bold text-amber-300 border border-amber-400/30 backdrop-blur-md">
            <Wheat className="w-4 h-4 text-amber-300" />
            <span>{t('sd.badge')}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black font-serif tracking-tight leading-tight">
            {t('sd.title')}
          </h1>

          <p className="text-xs sm:text-sm text-amber-100/90 font-serif italic leading-relaxed">
            {t('sd.subtitle')}
          </p>
        </div>
      </div>

      {/* SOTTO-NAVIGAZIONE PULITA A 4 SEZIONI */}
      <div className="scrollbar-themed flex items-center gap-2 overflow-x-auto pb-3 border-b border-stone-200">
        <button
          type="button"
          onClick={() => setActiveTab('refresh_calc')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold transition whitespace-nowrap ${
            activeTab === 'refresh_calc'
              ? 'bg-[var(--accent)] text-white shadow-md keep-light'
              : 'bg-stone-100 text-stone-900 hover:bg-stone-200 border border-stone-300'
          } `}
        >
          <Scale className="w-4 h-4" />
          <span>{t('sd.tab_calc')}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('fridge')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold transition whitespace-nowrap ${
            activeTab === 'fridge'
              ? 'bg-[var(--accent)] text-white shadow-md keep-light'
              : 'bg-stone-100 text-stone-900 hover:bg-stone-200 border border-stone-300'
          } `}
        >
          <Clock className="w-4 h-4" />
          <span>{t('sd.tab_fridge')}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('starter_14d')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold transition whitespace-nowrap ${
            activeTab === 'starter_14d'
              ? 'bg-[var(--accent)] text-white shadow-md keep-light'
              : 'bg-stone-100 text-stone-900 hover:bg-stone-200 border border-stone-300'
          } `}
        >
          <Calendar className="w-4 h-4" />
          <span>{t('sd.tab_starter')}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('methods')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold transition whitespace-nowrap ${
            activeTab === 'methods'
              ? 'bg-[var(--accent)] text-white shadow-md keep-light'
              : 'bg-stone-100 text-stone-900 hover:bg-stone-200 border border-stone-300'
          } `}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{t('sd.tab_methods')}</span>
        </button>
      </div>

      {/* ================= SOTTOSEZIONE 1: CALCOLATORE RINFRESCO & FABBISOGNO ================= */}
      {activeTab === 'refresh_calc' && (
        <div className="space-y-6 view-enter">
          {/* RICHIAMO ELEGANTE: A COSA SERVE? COME SI USA? OGNI QUANTO FARLO? */}
          <div className="p-5 sm:p-6 rounded-3xl bg-amber-50/70 border border-amber-200/90 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-amber-200/70 text-[var(--accent-text)]">
                  <HelpCircle className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-serif font-black text-stone-900 text-base sm:text-lg">
                    {t('sd.guide.title')}
                  </h3>
                  <p className="text-xs text-amber-950 font-medium">
                    {t('sd.guide.sub')}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowUsageGuide(!showUsageGuide)}
                className="px-3 py-1.5 rounded-xl bg-stone-100 border border-stone-300 text-stone-900 text-sm font-bold hover:bg-stone-200 transition shrink-0"
              >
                {showUsageGuide ? t('sd.guide.hide') : t('sd.guide.show')}
              </button>
            </div>

            {showUsageGuide && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-amber-200 text-xs text-stone-700 leading-relaxed">
                <div className="p-3.5 rounded-2xl bg-surface-90 border border-amber-200/80 space-y-1.5">
                  <span className="font-bold text-[var(--accent-text)] uppercase tracking-wide text-xs block">
                    {t('sd.guide.q1_t')}
                  </span>
                  <p>{t('sd.guide.q1_b')}</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-surface-90 border border-amber-200/80 space-y-1.5">
                  <span className="font-bold text-[var(--accent-text)] uppercase tracking-wide text-xs block">
                    {t('sd.guide.q2_t')}
                  </span>
                  <p>{t('sd.guide.q2_b')}</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-surface-90 border border-amber-200/80 space-y-1.5">
                  <span className="font-bold text-[var(--accent-text)] uppercase tracking-wide text-xs block">
                    {t('sd.guide.q3_t')}
                  </span>
                  <p>{t('sd.guide.q3_b')}</p>
                </div>
              </div>
            )}
          </div>

          {/* Griglia Calcolatore: Parametri a Sinistra, Risultato Dosi a Destra */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Colonna Sinistra: Modalità di Calcolo & Parametri */}
            <div className="lg:col-span-5 space-y-6">
              <div className="p-6 rounded-3xl bg-surface border border-stone-200 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                  <div className="flex items-center gap-2">
                    <Scale className="w-5 h-5 text-[var(--accent-text)]" />
                    <h3 className="font-serif font-black text-lg text-stone-900">
                      {t('sd.calc.card_title')}
                    </h3>
                  </div>
                  <span className="text-xs font-mono font-bold text-amber-900 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 shrink-0">
                    {t('sd.ui.hydr_short', { pct: nf(selectedMethod.hydrationPercent) })}
                  </span>
                </div>

                {/* Scelta Modalità: Partenza da Madre o da Fabbisogno Ricetta */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-700 block">{t('sd.calc.mode_label')}</label>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setCalcMode('from_starter')}
                      className={`p-2.5 rounded-xl text-center border font-bold transition ${
                        calcMode === 'from_starter'
                          ? 'bg-[var(--accent)] text-white border-[var(--accent)] shadow-xs keep-light'
                          : 'bg-stone-100 text-stone-900 border-stone-300 hover:bg-stone-200'
                      } `}
                    >
                      {t('sd.calc.mode_starter')}
                    </button>

                    <button
                      type="button"
                      onClick={() => setCalcMode('from_recipe_target')}
                      className={`p-2.5 rounded-xl text-center border font-bold transition ${
                        calcMode === 'from_recipe_target'
                          ? 'bg-[var(--accent)] text-white border-[var(--accent)] shadow-xs keep-light'
                          : 'bg-stone-100 text-stone-900 border-stone-300 hover:bg-stone-200'
                      } `}
                    >
                      {t('sd.calc.mode_recipe')}
                    </button>
                  </div>
                </div>

                {/* Input In Base alla Modalità */}
                {calcMode === 'from_starter' ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-stone-700">{t('sd.calc.starter_start_lbl')}</span>
                      <span className="font-mono font-black text-base text-[var(--accent-text)]">{nf(starterInputGrams)}g</span>
                    </div>
                    <input
                      type="range"
                      min="20"
                      max="500"
                      step="5"
                      value={starterInputGrams}
                      onChange={(e) => setStarterInputGrams(Number(e.target.value))}
                      className="w-full accent-[var(--accent)] h-2 bg-stone-200 rounded-lg cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-stone-500 font-mono">
                      <span>20g</span>
                      <span>100g</span>
                      <span>250g</span>
                      <span>500g</span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 p-4 rounded-2xl bg-amber-50/60 border border-amber-200/80">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-stone-800">{t('sd.calc.recipe_need_lbl')}</span>
                        <span className="font-mono font-black text-sm text-[var(--accent-text)]">{nf(targetDoughNeededGrams)}g</span>
                      </div>
                      <input
                        type="range"
                        min="50"
                        max="600"
                        step="10"
                        value={targetDoughNeededGrams}
                        onChange={(e) => setTargetDoughNeededGrams(Number(e.target.value))}
                        className="w-full accent-[var(--accent)] h-2 bg-stone-200 rounded-lg cursor-pointer"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-stone-800">{t('sd.calc.reserve_lbl')}</span>
                        <span className="font-mono font-black text-sm text-stone-700">{nf(reserveBufferGrams)}g</span>
                      </div>
                      <input
                        type="range"
                        min="30"
                        max="150"
                        step="5"
                        value={reserveBufferGrams}
                        onChange={(e) => setReserveBufferGrams(Number(e.target.value))}
                        className="w-full accent-stone-700 h-2 bg-stone-200 rounded-lg cursor-pointer"
                      />
                      <div className="text-xs text-stone-500 font-mono text-right">
                        <strong>{t('sd.calc.target_total', { g: nf(targetDoughNeededGrams + reserveBufferGrams) })}</strong>
                      </div>
                    </div>
                  </div>
                )}

                {/* Scelta Metodo per la Ricetta */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-700 block">{t('sd.ui.method_manage_lbl')}</label>
                  <select
                    value={selectedMethodId}
                    onChange={(e) => {
                      const newId = e.target.value as SourdoughMethodId;
                      setSelectedMethodId(newId);
                      saveProfile({ methodId: newId });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-100 text-sm font-bold text-stone-900"
                  >
                    {sourdoughMethods.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({t('sd.ui.hydr_short', { pct: nf(m.hydrationPercent) })})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Proporzione Farina */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-stone-700 block">{t('sd.calc.ratio_title')}</span>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setRefreshRatio('standard')}
                      className={`py-2 px-2 text-center rounded-xl font-bold border transition ${
                        refreshRatio === 'standard'
                          ? 'bg-[var(--accent)] text-white border-[var(--accent)] keep-light'
                          : 'bg-stone-100 border-stone-300 text-stone-900 hover:bg-stone-200'
                      } `}
                    >
                      <div>{t('sd.calc.ratio_1_t')}</div>
                      <div className="text-xs opacity-100 font-normal">{t('sd.calc.ratio_1_s')}</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRefreshRatio('double')}
                      className={`py-2 px-2 text-center rounded-xl font-bold border transition ${
                        refreshRatio === 'double'
                          ? 'bg-[var(--accent)] text-white border-[var(--accent)] keep-light'
                          : 'bg-stone-100 border-stone-300 text-stone-900 hover:bg-stone-200'
                      } `}
                    >
                      <div>{t('sd.calc.ratio_2_t')}</div>
                      <div className="text-xs opacity-100 font-normal">{t('sd.calc.ratio_2_s')}</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRefreshRatio('triple')}
                      className={`py-2 px-2 text-center rounded-xl font-bold border transition ${
                        refreshRatio === 'triple'
                          ? 'bg-[var(--accent)] text-white border-[var(--accent)] keep-light'
                          : 'bg-stone-100 border-stone-300 text-stone-900 hover:bg-stone-200'
                      } `}
                    >
                      <div>{t('sd.calc.ratio_3_t')}</div>
                      <div className="text-xs opacity-100 font-normal">{t('sd.calc.ratio_3_s')}</div>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Colonna Destra: Dosi Calcolate, Temperatura e Azioni */}
            <div className="lg:col-span-7 space-y-6">
              <div className="p-6 rounded-3xl bg-surface border border-stone-200 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                  <span className="text-xs font-black uppercase tracking-wider text-stone-800">
                    {t('sd.calc.doses_hdr')}
                  </span>
                  <span className="text-xs font-mono font-bold text-[var(--accent-text)]">
                    {selectedMethod.ratioLabel.split('(')[0]}
                  </span>
                </div>

                {/* Card Dosi */}
                <div className="p-4 rounded-2xl bg-stone-100 border border-stone-300 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface border border-stone-200/80">
                    <span className="font-medium text-stone-700">{t('sd.calc.dose_1')}</span>
                    <span className="font-mono font-black text-sm text-stone-900">{nf(feedingResult.starterGrams)}g</span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface border border-stone-200/80">
                    <span className="font-medium text-stone-700">
                      {t('sd.calc.dose_2', { w: '300+' })}
                    </span>
                    <span className="font-mono font-black text-sm text-[var(--accent-text)]">{nf(feedingResult.flourGrams)}g</span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface border border-stone-200/80">
                    <span className="font-medium text-stone-700">{t('sd.calc.dose_3', { t: nf(feedingResult.waterTemp) })}</span>
                    <span className="font-mono font-black text-sm text-blue-700">{nf(feedingResult.waterGrams)}g</span>
                  </div>

                  <div className="pt-2 border-t border-stone-200 flex items-center justify-between text-xs font-bold text-stone-900">
                    <span>{t('sd.calc.dose_total')}</span>
                    <span className="font-mono font-black text-base text-stone-900">{nf(feedingResult.totalGrams)}g</span>
                  </div>

                  {calcMode === 'from_recipe_target' && (
                    <div className="pt-2 border-t border-dashed border-amber-300 grid grid-cols-2 gap-2 text-xs text-amber-950">
                      <div className="p-2 rounded-lg bg-amber-100/70">
                        🍕 <strong className="font-bold">{t('sd.calc.split_recipe')}</strong> {nf(feedingResult.recipeUsageGrams)}g
                      </div>
                      <div className="p-2 rounded-lg bg-stone-100">
                        ❄️ <strong className="font-bold">{t('sd.calc.split_reserve')}</strong> {nf(feedingResult.reserveLeftoverGrams)}g
                      </div>
                    </div>
                  )}
                </div>

                {/* Temperatura & Stima Raddoppio */}
                <div className="space-y-3 pt-1 border-t border-stone-200">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 font-bold text-stone-800">
                      <Thermometer className="w-4 h-4 text-orange-600" />
                      <span>{t('sd.calc.temp_title')}</span>
                    </div>
                    <span className="font-mono font-black text-base text-[var(--accent-text)]">{nf(ambientTempCelsius)}°C</span>
                  </div>

                  <input
                    type="range"
                    min="4"
                    max="34"
                    step="1"
                    value={ambientTempCelsius}
                    onChange={(e) => setAmbientTempCelsius(Number(e.target.value))}
                    className="w-full accent-orange-600 h-2 bg-stone-200 rounded-lg cursor-pointer"
                  />

                  <div className="flex justify-between text-xs text-stone-500 font-mono">
                    <span>{t('sd.calc.temp_4')}</span>
                    <span>{t('sd.calc.temp_18')}</span>
                    <span>{t('sd.calc.temp_24')}</span>
                    <span>{t('sd.calc.temp_28')}</span>
                  </div>

                  <div className={`p-3.5 rounded-2xl border ${doublingEstimate.color} space-y-1.5 text-xs`}>
                    <div className="flex items-center justify-between">
                      <span className="font-bold uppercase tracking-wider text-xs">{doublingEstimate.status}</span>
                      <span className="font-mono font-black text-sm">{doublingEstimate.estimatedHours}</span>
                    </div>
                    <p className="text-xs leading-relaxed">{doublingEstimate.explanation}</p>
                  </div>
                </div>

                {/* Azioni di Esportazione & Ricorda */}
                <div className="pt-2 border-t border-stone-200 space-y-2.5">
                  <span className="text-xs font-extrabold uppercase tracking-wide text-stone-500 block">
                    {t('sd.ui.actions_label')}
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={handleSaveToSiteCalendar}
                      className="p-3 rounded-xl bg-[#587448] hover:bg-[#465D37] text-white font-bold transition flex items-center justify-center gap-1.5 shadow-xs keep-light"
                    >
                      <Save className="w-4 h-4" />
                      <span>{t('sd.ui.btn_save_cal')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleRememberToMyBakes}
                      className="p-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-strong)] text-white font-bold transition flex items-center justify-center gap-1.5 shadow-xs keep-light"
                    >
                      <BookmarkPlus className="w-4 h-4" />
                      <span>{t('sd.ui.btn_save_bakes')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={async () => {
                        const startDateStr = formatIcsDate(nextRefreshDate);
                        const endDate = new Date(nextRefreshDate.getTime() + 45 * 60 * 1000);
                        const endDateStr = formatIcsDate(endDate);
                        const title = t('sd.ui.cal_event_title', { name: profile.name });
                        const description = t('sd.ui.cal_event_desc', {
                          s: nf(feedingResult.starterGrams),
                          f: nf(feedingResult.flourGrams),
                          w: nf(feedingResult.waterGrams),
                          wt: nf(feedingResult.waterTemp),
                          method: selectedMethod.name,
                        }).replace(/\n/g, '\\n');
                        const icsContent = [
                          'BEGIN:VCALENDAR',
                          'VERSION:2.0',
                          'PRODID:-//Mani in Pasta//Sourdough Calculator//EN',
                          'CALSCALE:GREGORIAN',
                          'BEGIN:VEVENT',
                          `DTSTART:${startDateStr}`,
                          `DTEND:${endDateStr}`,
                          `SUMMARY:${title}`,
                          `DESCRIPTION:${description}`,
                          'STATUS:CONFIRMED',
                          'BEGIN:VALARM',
                          'TRIGGER:-PT30M',
                          'ACTION:DISPLAY',
                          `DESCRIPTION:${t('sd.ui.ics_alarm')}`,
                          'END:VALARM',
                          'END:VEVENT',
                          'END:VCALENDAR',
                        ].join('\r\n');

                        const res = await shareOrDownloadIcs({
                          title,
                          text: t('sd.ui.ics_share_text', {
                            name: profile.name,
                            s: nf(feedingResult.starterGrams),
                            f: nf(feedingResult.flourGrams),
                            w: nf(feedingResult.waterGrams),
                          }),
                          icsContent,
                          fileName: `rinfresco_${profile.name.toLowerCase().replace(/\s+/g, '_')}.ics`,
                        });
                        if (res === 'shared') {
                          triggerNotification(t('sd.ui.toast_ics_shared'));
                        } else {
                          triggerNotification(t('sd.ui.toast_ics_dl'));
                        }
                      }}
                      className="p-3 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 font-bold transition flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-4 h-4 text-purple-700" />
                      <span>{t('sd.ui.btn_open_ics')}</span>
                    </button>

                    <a
                      href={outlookCalendarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200 font-bold transition flex items-center justify-center gap-1.5"
                    >
                      <ExternalLink className="w-4 h-4 text-blue-700" />
                      <span>{t('sd.ui.btn_outlook')}</span>
                    </a>

                    <a
                      href={googleCalendarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 rounded-xl bg-stone-100 hover:bg-amber-50 text-stone-900 border border-stone-300 font-bold transition flex items-center justify-center gap-1.5 sm:col-span-2"
                    >
                      <ExternalLink className="w-4 h-4 text-amber-700" />
                      <span>{t('sd.ui.btn_gcal')}</span>
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={handleExportTxt}
                    className="w-full py-2 rounded-xl text-stone-600 hover:text-stone-900 border border-dashed border-stone-300 text-sm font-bold flex items-center justify-center gap-1"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>{t('sd.ui.btn_dl_txt')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= SOTTOSEZIONE 2: GESTIONE & FRIGORIFERO (RITMO) ================= */}
      {activeTab === 'fridge' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 view-enter">
          <div className="lg:col-span-6 space-y-6">
            {/* Box Profilo Memorizzato */}
            <div className="p-6 rounded-3xl bg-surface border border-stone-200 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="p-2 rounded-xl bg-amber-100 text-[var(--accent-text)]">
                    <Wheat className="w-5 h-5" />
                  </span>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-stone-500 block">
                      {t('sd.ui.fridge_profile_lbl')}
                    </span>
                    {isEditingName ? (
                      <div className="flex items-center gap-2 mt-0.5">
                        <input
                          type="text"
                          value={tempName}
                          onChange={(e) => setTempName(e.target.value)}
                          className="px-2 py-0.5 rounded-lg border border-amber-400 bg-stone-100 text-sm font-bold text-stone-900 outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            saveProfile({ name: tempName });
                            setIsEditingName(false);
                            triggerNotification(t('sd.ui.toast_name_updated'));
                          }}
                          className="p-1 rounded-md bg-[var(--accent)] text-white text-sm font-bold keep-light"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <h2 className="font-serif font-black text-lg text-stone-900">{profile.name}</h2>
                        <button
                          type="button"
                          onClick={() => {
                            setTempName(profile.name);
                            setIsEditingName(true);
                          }}
                          className="p-1 text-stone-500 hover:text-stone-700"
                          title={t('sd.ui.rename_title')}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <span className="text-xs font-mono font-bold text-amber-900 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                  {t('sd.ui.hydr_short', { pct: nf(selectedMethod.hydrationPercent) })}
                </span>
              </div>

              {/* Scelta Metodo */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 block">{t('sd.ui.method_manage_lbl')}</label>
                <select
                  value={selectedMethodId}
                  onChange={(e) => {
                    const newId = e.target.value as SourdoughMethodId;
                    setSelectedMethodId(newId);
                    saveProfile({ methodId: newId });
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-100 text-sm font-bold text-stone-900"
                >
                  {sourdoughMethods.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({t('sd.ui.hydr_short', { pct: nf(m.hydrationPercent) })})
                    </option>
                  ))}
                </select>
              </div>

              {/* SELETTORE FREQUENZA RINFRESCO NEL METODO FRIGO */}
              <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wide text-amber-950 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[var(--accent-text)]" />
                    <span>{t('sd.ui.fridge_freq_title')}</span>
                  </span>
                  <span className="text-xs font-mono font-black text-[var(--accent-text)]">
                    {nf(selectedFridgeIntervalHours)}h ({nf(Math.round(selectedFridgeIntervalHours / 24))} {t('sd.ui.fridge_days_short')})
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-1.5 text-xs">
                  {[
                    { hours: 48, label: t('sd.ui.fridge_48_lbl'), note: t('sd.ui.fridge_48_note') },
                    { hours: 72, label: t('sd.ui.fridge_72_lbl'), note: t('sd.ui.fridge_72_note') },
                    { hours: 120, label: t('sd.ui.fridge_120_lbl'), note: t('sd.ui.fridge_120_note') },
                    { hours: 168, label: t('sd.ui.fridge_168_lbl'), note: t('sd.ui.fridge_168_note') },
                  ].map((preset) => (
                    <button
                      key={preset.hours}
                      type="button"
                      onClick={() => {
                        setSelectedFridgeIntervalHours(preset.hours);
                        saveProfile({ fridgeHours: preset.hours });
                        triggerNotification(t('sd.ui.toast_rhythm_set', { label: preset.label }));
                      }}
                      className={`p-2 rounded-xl text-center border transition flex flex-col justify-between ${
                        selectedFridgeIntervalHours === preset.hours
                          ? 'bg-[var(--accent)] text-white border-[var(--accent)] font-black shadow-xs keep-light'
                          : 'bg-stone-100 text-stone-900 border-stone-300 hover:bg-stone-200 font-medium'
                      } `}
                    >
                      <div className="text-xs font-bold leading-tight">{preset.label}</div>
                      <div className="text-xs opacity-100 mt-0.5">{preset.note}</div>
                    </button>
                  ))}
                </div>

                {/* Dettaglio Orario e Modifica Manuale Data Passata */}
                <div className="pt-2 border-t border-amber-200 text-xs space-y-2">
                  <div className="flex items-center justify-between text-stone-600">
                    <span>{t('sd.ui.last_refreshed')}</span>
                    <span className="font-mono font-semibold">
                      {new Date(profile.lastRefreshedAt).toLocaleDateString(dateLocale(), {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-amber-950 font-bold">
                    <span>{t('sd.ui.next_due')}</span>
                    <span className="font-mono text-[var(--accent-text)]">
                      {nextRefreshDate.toLocaleDateString(dateLocale(), {
                        weekday: 'short',
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>
              </div>

              {/* Pulsante Rapido: Registra Rinfresco Eseguito */}
              <button
                type="button"
                onClick={handleRegisterRefreshNow}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-[#587448] hover:bg-[#465D37] text-white font-bold text-sm shadow-md transition active:scale-98 keep-light"
              >
                <Check className="w-4 h-4" />
                <span>{t('sd.ui.btn_refreshed_now')}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            {/* Box Istruzioni Conservazione */}
            <div className="p-6 rounded-3xl bg-surface border border-stone-200 shadow-sm space-y-4 text-xs">
              <div className="flex items-center gap-2 text-stone-800 font-bold">
                <BookOpen className="w-4 h-4 text-[var(--accent-text)]" />
                <span className="text-sm font-serif font-black">{t('sd.ui.fridge_rules_title')}</span>
              </div>

              <div className="space-y-3 text-stone-600 leading-relaxed">
                <div className="p-3 rounded-2xl bg-stone-100 border border-stone-300">
                  <strong className="text-stone-900 block mb-0.5">{t('sd.ui.fridge_rule1_title')}</strong>
                  {t('sd.ui.fridge_rule1_desc')}
                </div>

                <div className="p-3 rounded-2xl bg-stone-100 border border-stone-300">
                  <strong className="text-stone-900 block mb-0.5">{t('sd.ui.fridge_rule2_title')}</strong>
                  {t('sd.ui.fridge_rule2_desc')}
                </div>

                <div className="p-3 rounded-2xl bg-stone-100 border border-stone-300">
                  <strong className="text-stone-900 block mb-0.5">{t('sd.ui.fridge_rule3_title')}</strong>
                  {t('sd.ui.fridge_rule3_desc')}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= SOTTOSEZIONE 3: AVVIAMENTO STARTER DA ZERO (14 GIORNI) ================= */}
      {activeTab === 'starter_14d' && (
        <SourdoughStarterPlanner
          onEventsSaved={(updated) => {
            setCalendarEvents(updated);
            triggerNotification(t('sd.ui.toast_14d_saved'));
          }}
          onNotify={triggerNotification}
        />
      )}

      {/* ================= SOTTOSEZIONE 4: I 4 METODI UFFICIALI ================= */}
      {activeTab === 'methods' && (
        <div className="space-y-6 view-enter">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-[var(--accent-text)]">
              <ShieldCheck className="w-4 h-4" />
              <span>{t('sd.ui.methods_badge')}</span>
            </div>
            <h2 className="text-2xl font-black font-serif text-stone-900 mt-1">
              {t('sd.ui.methods_heading')}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {sourdoughMethods.map((method) => {
              const isSelected = method.id === selectedMethodId;
              return (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setSelectedMethodId(method.id)}
                  className={`p-5 rounded-3xl border text-left transition duration-200 flex flex-col justify-between ${
                    isSelected
                      ? 'bg-amber-50/90 border-[var(--accent)] ring-2 ring-[var(--accent)]/30 shadow-md'
                      : 'bg-surface border-stone-300 hover:border-amber-400 hover:bg-stone-100'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full">
                        {t('sd.ui.hydr_short', { pct: nf(method.hydrationPercent) })}
                      </span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-[var(--accent-text)]" />}
                    </div>
                    <h3 className="font-serif font-black text-sm text-stone-900 mt-2.5 leading-snug">
                      {method.name}
                    </h3>
                    <p className="text-xs text-stone-600 line-clamp-3 mt-1.5 leading-relaxed">
                      {method.tagline}
                    </p>
                  </div>

                  <div className="mt-4 pt-2.5 border-t border-stone-200 text-xs text-stone-500 font-medium">
                    {method.ratioLabel}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Dossier Tecnico Dettagliato */}
          <div className="p-6 sm:p-8 rounded-3xl bg-surface border border-stone-200 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-text)]">
                  {t('sd.ui.method_dossier')}
                </span>
                <h3 className="text-xl font-black font-serif text-stone-900">
                  {selectedMethod.name}
                </h3>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-stone-500 block uppercase">
                  {t('sd.ui.method_temp')}
                </span>
                <span className="text-sm font-black font-mono text-amber-900 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200 inline-block">
                  {nf(selectedMethod.optimalTempCelsius)}°C
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-stone-100 border border-stone-300 space-y-1">
                <div className="font-bold text-stone-800 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[var(--accent-text)]" />
                  <span>{t('sd.ui.method_rec_by')}</span>
                </div>
                <p className="text-stone-600 leading-relaxed">{selectedMethod.recommendedBy}</p>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-1">
                <div className="font-bold text-amber-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-700" />
                  <span>{t('sd.ui.method_ideal_for')}</span>
                </div>
                <p className="text-amber-950 leading-relaxed font-medium">{selectedMethod.idealFor}</p>
              </div>
            </div>

            {/* Pro e Contro */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1">
              <div className="space-y-2">
                <span className="font-bold text-emerald-800 uppercase tracking-wide text-xs flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{t('sd.ui.method_pros')}</span>
                </span>
                <ul className="space-y-1.5 text-stone-600">
                  {selectedMethod.pros.map((p, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-emerald-600 font-bold">•</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <span className="font-bold text-amber-800 uppercase tracking-wide text-xs flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                  <span>{t('sd.ui.method_cons')}</span>
                </span>
                <ul className="space-y-1.5 text-stone-600">
                  {selectedMethod.cons.map((c, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-amber-600 font-bold">•</span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Istruzioni Operative */}
            <div className="p-5 rounded-2xl bg-stone-100 border border-stone-300 text-xs space-y-2">
              <span className="font-extrabold uppercase text-[var(--accent-text)] tracking-wide block">
                {t('sd.ui.method_how')}
              </span>
              <p className="text-stone-700 leading-relaxed">{selectedMethod.instructions}</p>
              <div className="pt-2 text-xs text-stone-500 font-medium">
                🌾 <span className="font-bold text-stone-700">{t('sd.ui.method_flour_req')}</span> {selectedMethod.flourRequirement}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* CALENDARIO CONDIVISO IN FONDO ALLE SCHEDE (HEATMAP, TIMELINE & DIARIO)  */}
      {/* ========================================================================= */}
      <SourdoughCalendarView
        profile={profile}
        events={calendarEvents}
        onEventsChange={(updated) => setCalendarEvents(updated)}
        onProfileUpdate={(updates) => saveProfile(updates)}
        onNotify={triggerNotification}
      />
    </div>
  );
};
