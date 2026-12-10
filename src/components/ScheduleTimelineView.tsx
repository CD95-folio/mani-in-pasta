/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { CalculationInput } from '../types/dough';
import { getLocalizedStyleById, getLocalizedTheme } from '../i18n/domainData';
import {
  generateReverseSchedule,
  formatMilestoneTime,
  generateIcsCalendar,
  generateOutlookCalendarUrl,
  shareOrDownloadIcs,
} from '../utils/scheduleCalculator';
import { getTimeScale, pickSlotForHours } from '../utils/recipePresets';
import { RecipeBar } from './ui/RecipeBar';
import { TimeAvailablePanel } from './ui/TimeAvailablePanel';
import {
  AlertTriangle,
  CalendarClock,
  CalendarPlus,
  Check,
  Copy,
  Flame,
  Play,
  Snowflake,
  Thermometer,
  Save,
  Download,
  ExternalLink,
  X,
} from 'lucide-react';
import { saveRecipeToStorage, loadSavedRecipes } from '../utils/storage';
import { calculateDough } from '../utils/calculatorEngine';
import { NutritionFactsPanel } from './calculator/NutritionFactsPanel';
import { dateLocale } from '../i18n/format';
import { useLocale } from '../i18n/LocaleProvider';
import { t } from '../i18n/messages';

interface Props {
  input: CalculationInput;
  onChangeInput: (input: CalculationInput) => void;
  onChangeRecipe: () => void;
}

/* ---- Utilità di data ---- */

const toLocalInputValue = (d: Date) => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const atHour = (base: Date, daysAhead: number, hour: number) => {
  const d = new Date(base);
  d.setDate(d.getDate() + daysAhead);
  d.setHours(hour, 0, 0, 0);
  return d;
};

const nextWeekday = (base: Date, weekday: number, hour: number) => {
  const d = atHour(base, 0, hour);
  const diff = (weekday - d.getDay() + 7) % 7;
  d.setDate(d.getDate() + (diff === 0 && d.getTime() <= base.getTime() ? 7 : diff));
  return d;
};

const PHASE_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  bake: Flame,
  bulk_fridge: Snowflake,
};

export const ScheduleTimelineView: React.FC<Props> = ({
  input,
  onChangeInput,
  onChangeRecipe,
}) => {
  const { locale } = useLocale();
  const disciplinary = getLocalizedStyleById(input.styleId);
  const _theme = getLocalizedTheme(input.styleId);
  void _theme;

  const now = useMemo(() => new Date(), []);
  const [targetDate, setTargetDate] = useState<Date>(() => atHour(now, 0, 20));
  const [copied, setCopied] = useState(false);
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  const hours = input.fermentationHours;
  const neededHours = disciplinary.timeSlots[0]?.hours ?? 8;
  const doughResult = useMemo(() => calculateDough(input), [input, locale.id]);

  const handleHours = (nextHours: number) => {
    const pick = pickSlotForHours(input.styleId, nextHours);
    onChangeInput({
      ...input,
      fermentationHours: nextHours,
      fridgeHours: pick.slot?.fridgeHours ?? (nextHours > 12 ? Math.round(nextHours * 0.7) : 0),
    });
  };

  const quickTargets = useMemo(
    () => [
      { label: t('sched.quick.tonight'), date: atHour(now, 0, 20) },
      { label: t('sched.quick.tomorrow_lunch'), date: atHour(now, 1, 13) },
      { label: t('sched.quick.tomorrow_dinner'), date: atHour(now, 1, 20) },
      { label: t('sched.quick.saturday'), date: nextWeekday(now, 6, 20) },
      { label: t('sched.quick.sunday'), date: nextWeekday(now, 0, 13) },
    ],
    [now, locale.id]
  );

  const milestones = useMemo(
    () => generateReverseSchedule(targetDate, input),
    [targetDate, input, locale.id]
  );

  const first = milestones[0];
  const startsInThePast = first ? first.timestamp.getTime() < Date.now() : false;

  const handleCopyTimeline = () => {
    const lines = [
      t('sched.copy.header').replace('{name}', disciplinary.name),
      t('sched.copy.ready_for').replace('{dt}', targetDate.toLocaleString(dateLocale())),
      '',
      ...milestones.map((m) => {
        const { dayStr, timeStr } = formatMilestoneTime(m.timestamp);
        return `${dayStr} ${timeStr} — ${m.title}: ${m.description}`;
      }),
    ];
    navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShareOrDirectCalendar = async () => {
    const icsContent = generateIcsCalendar(milestones, disciplinary.name);
    const fileName = `mani-in-pasta-pianificazione-${input.styleId}.ics`;
    const title = t('sched.share.title').replace('{name}', disciplinary.name);
    const text = t('sched.share.text')
      .replace('{start}', first ? first.timestamp.toLocaleString(dateLocale()) : '')
      .replace('{bake}', targetDate.toLocaleString(dateLocale()));

    const res = await shareOrDownloadIcs({
      title,
      text,
      icsContent,
      fileName,
    });
    setShowCalendarModal(false);
    if (res === 'shared') {
      showToast(t('sched.toast.opened'));
    } else {
      showToast(t('sched.toast.ics'));
    }
  };

  const handleDownloadIcs = () => {
    const icsContent = generateIcsCalendar(milestones, disciplinary.name);
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mani-in-pasta-pianificazione-${input.styleId}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setShowCalendarModal(false);
    showToast(t('sched.toast.ics'));
  };

  const handleSaveToSite = () => {
    const calcResult = calculateDough(input);
    const savedRecipe = {
      id: `scheduled-${input.styleId}-${Date.now()}`,
      name: t('sched.save.name')
        .replace('{name}', disciplinary.name)
        .replace('{date}', targetDate.toLocaleDateString(dateLocale())),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      styleId: input.styleId,
      input,
      result: calcResult,
      notes: t('sched.save.notes')
        .replace('{start}', first ? first.timestamp.toLocaleString(dateLocale()) : '')
        .replace('{bake}', targetDate.toLocaleString(dateLocale())),
    };
    saveRecipeToStorage(savedRecipe);
    setShowCalendarModal(false);
    showToast(t('sched.toast.saved'));
  };

  const googleCalendarUrl = useMemo(() => {
    if (!first) return '';
    const pad = (n: number) => String(n).padStart(2, '0');
    const toGcalDate = (d: Date) =>
      `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;

    const startGcal = toGcalDate(first.timestamp);
    const endGcal = toGcalDate(new Date(first.timestamp.getTime() + 60 * 60 * 1000));
    const title = encodeURIComponent(t('sched.cal_event.title').replace('{name}', disciplinary.name));
    const details = encodeURIComponent(
      t('sched.cal_event.details')
        .replace('{start}', first.timestamp.toLocaleString(dateLocale()))
        .replace('{bake}', targetDate.toLocaleString(dateLocale()))
        .replace('{h}', String(hours))
    );
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startGcal}/${endGcal}&details=${details}`;
  }, [first, disciplinary.name, targetDate, hours, locale.id]);

  const outlookCalendarUrl = useMemo(() => {
    if (!first) return '';
    const title = t('sched.cal_event.title').replace('{name}', disciplinary.name);
    const details = t('sched.cal_event.details')
      .replace('{start}', first.timestamp.toLocaleString(dateLocale()))
      .replace('{bake}', targetDate.toLocaleString(dateLocale()))
      .replace('{h}', String(hours));
    return generateOutlookCalendarUrl(first.timestamp, title, details);
  }, [first, disciplinary.name, targetDate, hours, locale.id]);

  const showToast = (msg: string) => {
    setFeedbackToast(msg);
    setTimeout(() => setFeedbackToast(null), 4000);
  };

  const startLabel = first ? formatMilestoneTime(first.timestamp) : null;

  return (
    <div className="space-y-6">
      {feedbackToast && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl bg-[#344728] text-white shadow-2xl flex items-center gap-3 border border-emerald-700 view-enter keep-light">
          <Check className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-xs font-bold">{feedbackToast}</span>
        </div>
      )}

      <RecipeBar styleId={input.styleId} onChange={onChangeRecipe} />

      <h1 className="text-plate font-serif text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
        {t('sched.title')}
      </h1>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Colonna di sinistra: le due scelte */}
        <div className="space-y-6 lg:col-span-6">
          {/* Passo 2: quando la vuoi pronta */}
          <section className="glass-strong space-y-4 rounded-3xl p-5 sm:p-6" aria-labelledby="when-title">
            <div className="space-y-0.5">
              <h2 id="when-title" className="inline-flex items-center gap-1.5 text-sm font-bold text-stone-800">
                <CalendarClock className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
                {t('sched.when.title')}
              </h2>
              <p className="text-xs text-stone-600">
                {t('sched.when.subtitle')}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {quickTargets.map((tTarget) => {
                const active = Math.abs(tTarget.date.getTime() - targetDate.getTime()) < 60_000;
                return (
                  <button
                    key={tTarget.label}
                    type="button"
                    onClick={() => setTargetDate(tTarget.date)}
                    aria-pressed={active}
                    className={`rounded-xl border px-3 py-2 text-sm font-bold transition active:scale-95 ${
                      active
                        ? 'border-transparent bg-[var(--accent)] text-white shadow-md keep-light'
                        : 'border-stone-300 bg-stone-100 text-stone-900 hover:bg-stone-200'
                    } `}
                  >
                    {tTarget.label}
                  </button>
                );
              })}
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-stone-700">{t('sched.when.choose_datetime')}</span>
              <input
                type="datetime-local"
                value={toLocalInputValue(targetDate)}
                onChange={(e) => {
                  if (e.target.value) setTargetDate(new Date(e.target.value));
                }}
                aria-label={t('sched.pick_datetime_aria')}
                className="w-full rounded-xl border border-stone-300 bg-stone-100 px-3 py-2.5 text-sm font-semibold text-stone-950 focus:border-[var(--accent)] focus:outline-none"
              />
            </label>
          </section>

          {/* Passo 3: quanto tempo hai */}
          <TimeAvailablePanel
            styleId={input.styleId}
            hours={hours}
            onChange={handleHours}
            neededHours={neededHours}
          />
        </div>

        {/* Colonna di destra: il piano */}
        <div className="space-y-4 lg:col-span-6">
          <div className="glass-dark flex items-center justify-between gap-4 rounded-3xl p-5">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-white/70">{t('sched.start_dough')}</p>
              {startLabel && (
                <p className="font-serif text-3xl font-extrabold leading-none sm:text-4xl">
                  {startLabel.timeStr}
                  <span className="ml-2 text-base font-bold text-white/75">{startLabel.dayStr}</span>
                </p>
              )}
            </div>
            <div className="flex flex-col gap-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => setShowCalendarModal(true)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-2 text-stone-900 transition hover:scale-[1.03] active:scale-95 shadow-md keep-light"
              >
                <CalendarPlus className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                {t('sched.cal_options')}
              </button>
              <button
                type="button"
                onClick={handleCopyTimeline}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/15 px-3 py-2 text-white transition hover:bg-white/25 active:scale-95"
              >
                {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                {copied ? t('sched.copied') : t('sched.copy')}
              </button>
            </div>
          </div>

          {startsInThePast && (
            <div role="alert" className="flex items-start gap-3 rounded-2xl border border-amber-300/80 bg-amber-50/95 p-4 text-xs text-amber-950">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
              <p className="leading-relaxed">
                <span className="font-bold">{t('sched.alert_past')}</span> {t('sched.alert_past_desc')}
              </p>
            </div>
          )}

          <ol className="m-0 list-none space-y-3 p-0" aria-label={t('sched.steps_aria')}>
            {milestones.map((m, i) => {
              const { dayStr, timeStr } = formatMilestoneTime(m.timestamp);
              const Icon = PHASE_ICON[m.phase] ?? (m.phase === 'knead' ? Play : Thermometer);
              const isBake = m.phase === 'bake';
              return (
                <li
                  key={m.id}
                  className="view-enter relative flex gap-3"
                  style={{ animationDelay: `${i * 45}ms` }}
                >
                  <div className="flex flex-col items-center">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white shadow-md ${
                        isBake ? 'bg-[var(--accent)] pulse-ring keep-light' : 'bg-white/20 ring-1 ring-white/40'
                      } `}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    {i < milestones.length - 1 && <span className="mt-1 w-px flex-1 bg-white/30" aria-hidden="true" />}
                  </div>

                  <div
                    className={`mb-1 flex-1 rounded-2xl p-4 ${isBake ? 'glass-strong ring-2 ring-[var(--accent)]' : 'glass'}`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <h3 className="font-serif text-base font-bold text-stone-900">{m.title}</h3>
                      <span className="text-xs font-bold text-[var(--accent-text)]">
                        {dayStr} · {timeStr}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-stone-700">{m.description}</p>
                    {m.temperatureTarget && (
                      <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-black/5 px-2.5 py-1 text-xs font-bold text-stone-700">
                        <Thermometer className="h-3 w-3" aria-hidden="true" />
                        {m.temperatureTarget}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* Valori Nutrizionali & Cinetica Digestiva del Prodotto Cotto */}
      <NutritionFactsPanel input={input} result={doughResult} />

      {/* MODALE OPZIONI CALENDARIO A 3 VIE */}
      {showCalendarModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
        >
          <div className="bg-surface rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-stone-200">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div className="flex items-center gap-2">
                <CalendarPlus className="w-5 h-5 text-[var(--accent-text)]" />
                <h3 className="font-serif font-black text-lg text-stone-900">
                  {t('sched.modal.title')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCalendarModal(false)}
                aria-label={t('sched.close_modal_aria')}
                className="text-stone-500 hover:text-stone-700 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">
              {t('sched.modal.subtitle')} <strong>{disciplinary.name}</strong>:
            </p>

            <div className="space-y-2.5 pt-1">
              {/* Opzione 1: Salva nel sito */}
              <button
                type="button"
                onClick={handleSaveToSite}
                className="w-full p-3 rounded-2xl bg-stone-100 hover:bg-emerald-50 border border-stone-300 text-left transition flex items-start gap-3 group"
              >
                <span className="p-2 rounded-xl bg-emerald-100 text-emerald-800 shrink-0 mt-0.5">
                  <Save className="w-4 h-4" />
                </span>
                <div>
                  <span className="text-xs font-bold text-stone-900 block group-hover:text-emerald-900">
                    {t('sched.modal.site')}
                  </span>
                  <span className="text-xs text-stone-500 leading-tight block mt-0.5">
                    {t('sched.modal.site_sub')}
                  </span>
                </div>
              </button>

              {/* Opzione 2: Chiama direttamente l'app di sistema (Windows/Mac/iOS/Android) */}
              <button
                type="button"
                onClick={handleShareOrDirectCalendar}
                className="w-full p-3 rounded-2xl bg-stone-100 hover:bg-purple-50 border border-stone-300 text-left transition flex items-start gap-3 group"
              >
                <span className="p-2 rounded-xl bg-purple-100 text-purple-800 shrink-0 mt-0.5">
                  <CalendarPlus className="w-4 h-4" />
                </span>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-stone-900 group-hover:text-purple-900">
                      {t('sched.modal.system')}
                    </span>
                    <span className="text-xs font-bold text-purple-700 bg-purple-100 px-1.5 py-0.2 rounded-full">
                      {t('sched.modal.system_rec')}
                    </span>
                  </div>
                  <span className="text-xs text-stone-500 leading-tight block mt-0.5">
                    {t('sched.modal.system_sub')}
                  </span>
                </div>
              </button>

              {/* Opzione 3: Microsoft Outlook / 365 (1 Click Diretto per Windows & Web) */}
              <a
                href={outlookCalendarUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setShowCalendarModal(false)}
                className="w-full p-3 rounded-2xl bg-stone-100 hover:bg-blue-50 border border-stone-300 text-left transition flex items-start gap-3 group"
              >
                <span className="p-2 rounded-xl bg-blue-100 text-blue-800 shrink-0 mt-0.5">
                  <ExternalLink className="w-4 h-4" />
                </span>
                <div>
                  <span className="text-xs font-bold text-stone-900 block group-hover:text-blue-900">
                    {t('sched.modal.outlook_title')}
                  </span>
                  <span className="text-xs text-stone-500 leading-tight block mt-0.5">
                    {t('sched.modal.outlook_sub')}
                  </span>
                </div>
              </a>

              {/* Opzione 4: Google Calendar */}
              <a
                href={googleCalendarUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setShowCalendarModal(false)}
                className="w-full p-3 rounded-2xl bg-stone-100 hover:bg-amber-50 border border-stone-300 text-left transition flex items-start gap-3 group"
              >
                <span className="p-2 rounded-xl bg-amber-100 text-amber-800 shrink-0 mt-0.5">
                  <ExternalLink className="w-4 h-4" />
                </span>
                <div>
                  <span className="text-xs font-bold text-stone-900 block group-hover:text-amber-900">
                    {t('sched.modal.gcal_title')}
                  </span>
                  <span className="text-xs text-stone-500 leading-tight block mt-0.5">
                    {t('sched.modal.gcal_sub')}
                  </span>
                </div>
              </a>

              {/* Opzione 5: Scarica File .ics */}
              <button
                type="button"
                onClick={handleDownloadIcs}
                className="w-full p-3 rounded-2xl bg-stone-100 hover:bg-stone-200 border border-stone-300 text-left transition flex items-start gap-3 group"
              >
                <span className="p-2 rounded-xl bg-stone-200 text-stone-700 shrink-0 mt-0.5">
                  <Download className="w-4 h-4" />
                </span>
                <div>
                  <span className="text-xs font-bold text-stone-900 block group-hover:text-stone-900">
                    {t('sched.modal.ics_title')}
                  </span>
                  <span className="text-xs text-stone-500 leading-tight block mt-0.5">
                    {t('sched.modal.ics_sub')}
                  </span>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
