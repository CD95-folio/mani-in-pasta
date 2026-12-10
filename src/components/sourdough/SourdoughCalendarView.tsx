/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Download,
  ExternalLink,
  Save,
  ChevronLeft,
  ChevronRight,
  Wheat,
  Scale,
  Sparkles,
  Info,
  CalendarDays,
  Flame,
} from 'lucide-react';
import {
  SourdoughCalendarEvent,
  SourdoughProfile,
  calculateSourdoughCycleTimeline,
  generateSourdoughForecast,
  saveSourdoughCalendarEvent,
  deleteSourdoughCalendarEvent,
  generateIcsForSourdoughEvents,
  generateGoogleCalendarUrlForEvent,
  generateOutlookCalendarUrlForEvent,
} from '../../utils/sourdoughCalendar';
import { shareOrDownloadIcs } from '../../utils/scheduleCalculator';

import { nf, dateLocale } from '../../i18n/format';
import { t } from '../../i18n/messages';
import { useLocale } from '../../i18n/LocaleProvider';
interface Props {
  profile: SourdoughProfile;
  events: SourdoughCalendarEvent[];
  onEventsChange: (updatedEvents: SourdoughCalendarEvent[]) => void;
  onProfileUpdate: (updates: Partial<SourdoughProfile>) => void;
  onNotify: (msg: string) => void;
}

export const SourdoughCalendarView: React.FC<Props> = ({
  profile,
  events,
  onEventsChange,
  onProfileUpdate,
  onNotify,
}) => {
  const { locale } = useLocale();
  // Mese visualizzato nella Heatmap (default: mese corrente)
  const [currentMonthDate, setCurrentMonthDate] = useState<Date>(() => new Date());
  const [selectedDayEvents, setSelectedDayEvents] = useState<SourdoughCalendarEvent[] | null>(null);
  const [selectedDayStr, setSelectedDayStr] = useState<string | null>(null);

  // Form modale per aggiungere rinfresco nel passato o futuro
  const [showAddModal, setShowAddModal] = useState(false);
  const [newDateStr, setNewDateStr] = useState<string>(() => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  });
  const [newTitle, setNewTitle] = useState(() => t('sd.cv.default_ev'));
  const [newStarterGrams, setNewStarterGrams] = useState(profile.starterWeightGrams || 100);
  const [newFlourGrams, setNewFlourGrams] = useState(profile.starterWeightGrams || 100);
  const [newWaterGrams, setNewWaterGrams] = useState(50);
  const [newNotes, setNewNotes] = useState('');

  // Timeline del ciclo attuale in frigorifero
  const cycleTimeline = useMemo(() => {
    return calculateSourdoughCycleTimeline(profile.lastRefreshedAt, profile.fridgeHours);
  }, [profile.lastRefreshedAt, profile.fridgeHours, locale.id]);

  // Previsione dei prossimi rinfreschi in base al ritmo scelto
  const forecastDates = useMemo(() => {
    return generateSourdoughForecast(profile.lastRefreshedAt, profile.fridgeHours, 4);
  }, [profile.lastRefreshedAt, profile.fridgeHours]);

  // Generazione giorni del mese per la Heatmap
  const monthData = useMemo(() => {
    const year = currentMonthDate.getFullYear();
    const month = currentMonthDate.getMonth(); // 0-indexed

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    // Giorno della settimana dell'1 del mese (0=Dom, 1=Lun, ..., 6=Sab)
    // Convertiamo a lunedì=0 ... domenica=6
    let startingDayOfWeek = firstDay.getDay() - 1;
    if (startingDayOfWeek === -1) startingDayOfWeek = 6;

    const daysInMonth = lastDay.getDate();

    // Mappa degli eventi per giorno (formato YYYY-MM-DD)
    const eventsByDay: Record<string, SourdoughCalendarEvent[]> = {};
    events.forEach((ev) => {
      const dayKey = ev.date.slice(0, 10);
      if (!eventsByDay[dayKey]) eventsByDay[dayKey] = [];
      eventsByDay[dayKey].push(ev);
    });

    // Aggiungiamo anche le previsioni future se non già presenti
    const forecastByDay: Record<string, Date> = {};
    forecastDates.forEach((fDate) => {
      const fKey = fDate.toISOString().slice(0, 10);
      forecastByDay[fKey] = fDate;
    });

    return {
      year,
      month,
      monthName: firstDay.toLocaleDateString(dateLocale(), { month: 'long', year: 'numeric' }),
      startingDayOfWeek,
      daysInMonth,
      eventsByDay,
      forecastByDay,
    };
  }, [currentMonthDate, events, forecastDates, locale.id]);

  // Navigazione mese
  const handlePrevMonth = () => {
    setCurrentMonthDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonthDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleResetToCurrentMonth = () => {
    setCurrentMonthDate(new Date());
  };

  // Apertura modale aggiungi evento
  const handleOpenAddModal = (datePrefill?: string) => {
    setNewTitle(t('sd.cv.default_ev'));
    if (datePrefill) {
      const pad = (n: number) => String(n).padStart(2, '0');
      const d = new Date(datePrefill);
      const now = new Date();
      setNewDateStr(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`);
    }
    setShowAddModal(true);
  };

  // Salvataggio nuovo evento manuale (anche nel passato)
  const handleSaveManualEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const eventDate = new Date(newDateStr);
    const isPast = eventDate.getTime() <= Date.now();

    const newEvent: SourdoughCalendarEvent = {
      id: `manual-event-${Date.now()}`,
      title: newTitle || t('sd.cv.default_ev'),
      category: isPast ? 'refresh_done' : 'refresh_planned',
      date: eventDate.toISOString(),
      methodName: profile.name,
      notes: newNotes,
      doses: {
        starterGrams: Number(newStarterGrams),
        flourGrams: Number(newFlourGrams),
        waterGrams: Number(newWaterGrams),
        waterTemp: 24,
        totalGrams: Number(newStarterGrams) + Number(newFlourGrams) + Number(newWaterGrams),
      },
      isCompleted: isPast,
    };

    const updated = saveSourdoughCalendarEvent(newEvent);
    onEventsChange(updated);

    // Se è il più recente o nel passato recente, chiediamo se aggiornare l'ultimo rinfresco del profilo
    if (isPast && eventDate.getTime() > new Date(profile.lastRefreshedAt).getTime() - 24 * 60 * 60 * 1000) {
      onProfileUpdate({ lastRefreshedAt: eventDate.toISOString() });
    }

    setShowAddModal(false);
    onNotify(t('sd.cv.notify_saved', { title: newEvent.title }));
  };

  const handleDeleteEvent = (id: string) => {
    const updated = deleteSourdoughCalendarEvent(id);
    onEventsChange(updated);
    if (selectedDayEvents) {
      setSelectedDayEvents(selectedDayEvents.filter((e) => e.id !== id));
    }
    onNotify(t('sd.cal.toast_deleted'));
  };

  // Download ICS per tutti gli eventi o per un singolo evento
  const handleDownloadAllIcs = () => {
    const icsContent = generateIcsForSourdoughEvents(events, t('sd.cv.cal_prefix', { name: profile.name }));
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `calendario_${profile.name.toLowerCase().replace(/\s+/g, '_')}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify(t('sd.ui.toast_ics_dl'));
  };

  return (
    <div className="space-y-6 pt-4 border-t-2 border-stone-200">
      {/* Intestazione Sezione Calendario Condiviso */}
      <div className="p-6 sm:p-8 rounded-3xl bg-surface border border-stone-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-[var(--accent-text)] text-xs font-bold">
              <Calendar className="w-3.5 h-3.5" />
              <span>{t('sd.cv.badge')}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black font-serif text-stone-900 tracking-tight">
              {t('sd.cv.title')}
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 max-w-3xl leading-relaxed">
              {t('sd.cv.desc')}
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleOpenAddModal()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-strong)] text-white text-sm font-bold shadow-md transition active:scale-95 shrink-0 keep-light"
          >
            <Plus className="w-4 h-4" />
            <span>{t('sd.cv.btn_add')}</span>
          </button>
        </div>

        {/* 1. TIMELINE DINAMICA DEL CICLO IN CORSO (DOVE SEI NEL RITMO) */}
        <div className="p-5 rounded-2xl bg-stone-100 border border-stone-300 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[var(--accent-text)]" />
              <span className="text-xs font-black uppercase tracking-wider text-stone-700">
                {t('sd.cv.tl_title', {
                  h: nf(profile.fridgeHours),
                  d: nf(Math.round(profile.fridgeHours / 24)),
                })}
              </span>
            </div>
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${cycleTimeline.badgeClass}`}>
              {cycleTimeline.phaseTitle}
            </span>
          </div>

          {/* Barra di Avanzamento Dinamica */}
          <div className="space-y-1.5">
            <div className="w-full h-3 bg-stone-200 rounded-full overflow-hidden p-0.5 border border-stone-300">
              <div
                className={`h-full rounded-full transition-all duration-500 ${cycleTimeline.barColorClass}`}
                style={{ width: `${Math.min(100, cycleTimeline.percentElapsed)}%` }}
              />
            </div>
            <div className="flex justify-between text-xs font-mono text-stone-600">
              <span>
                {t('sd.cv.elapsed')}{' '}
                <strong className="text-stone-900">
                  {nf(cycleTimeline.hoursElapsed)} {t('sd.ui.hours_unit')}
                </strong>
              </span>
              <span>
                {cycleTimeline.hoursRemaining > 0 ? (
                  <>
                    {t('sd.cv.remaining')}{' '}
                    <strong className="text-[var(--accent-text)]">
                      {nf(cycleTimeline.hoursRemaining)} {t('sd.ui.hours_unit')}
                    </strong>{' '}
                    {t('sd.cv.remaining_sfx')}
                  </>
                ) : (
                  <strong className="text-rose-700">
                    {t('sd.cv.overdue')} {nf(Math.abs(cycleTimeline.hoursRemaining))} {t('sd.ui.hours_unit')}
                  </strong>
                )}
              </span>
              <span>
                {t('sd.cv.interval', { h: nf(profile.fridgeHours) })}
              </span>
            </div>
          </div>

          <p className="text-xs text-stone-700 leading-relaxed pt-1 border-t border-stone-200">
            💡 <strong className="text-stone-900">{t('sd.cv.maestro_tip')}</strong> {cycleTimeline.phaseAdvice}
          </p>
        </div>

        {/* 2. HEATMAP MENSILE INTERATTIVA */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-[var(--accent-text)]" />
              <h3 className="font-serif font-black text-base text-stone-900 capitalize">
                {t('sd.cv.hm_title', { month: monthData.monthName })}
              </h3>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-1.5 rounded-xl border border-stone-300 bg-stone-100 hover:bg-stone-200 text-stone-900 transition"
                title={t('sd.cv.prev_m')}
                aria-label={t('sd.cv.prev_m')}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleResetToCurrentMonth}
                className="px-2.5 py-1 rounded-xl border border-stone-300 bg-stone-100 hover:bg-stone-200 text-sm font-bold text-stone-900 transition"
              >
                {t('sd.cv.today')}
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-1.5 rounded-xl border border-stone-300 bg-stone-100 hover:bg-stone-200 text-stone-900 transition"
                title={t('sd.cv.next_m')}
                aria-label={t('sd.cv.next_m')}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Griglia della Heatmap (Lunedì -> Domenica) */}
          <div className="p-4 rounded-2xl bg-surface border border-stone-200">
            {/* Giorni della settimana */}
            <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-stone-500 uppercase tracking-wider mb-2">
              <span>{t('sd.cal.wd_mon')}</span>
              <span>{t('sd.cal.wd_tue')}</span>
              <span>{t('sd.cal.wd_wed')}</span>
              <span>{t('sd.cal.wd_thu')}</span>
              <span>{t('sd.cal.wd_fri')}</span>
              <span>{t('sd.cal.wd_sat')}</span>
              <span>{t('sd.cal.wd_sun')}</span>
            </div>

            {/* Celle giorni */}
            <div className="grid grid-cols-7 gap-1.5">
              {/* Spazi vuoti prima del primo giorno */}
              {Array.from({ length: monthData.startingDayOfWeek }).map((_, i) => (
                <div key={`empty-${i}`} className="h-16 rounded-xl bg-stone-100/50 border border-transparent" />
              ))}

              {/* Giorni effettivi del mese */}
              {Array.from({ length: monthData.daysInMonth }).map((_, i) => {
                const dayNum = i + 1;
                const pad = (n: number) => String(n).padStart(2, '0');
                const dayKey = `${monthData.year}-${pad(monthData.month + 1)}-${pad(dayNum)}`;
                const isToday = new Date().toISOString().slice(0, 10) === dayKey;
                const dayEvents = monthData.eventsByDay[dayKey] || [];
                const hasDoneRefresh = dayEvents.some((e) => e.category === 'refresh_done' || e.isCompleted);
                const hasStarterStep = dayEvents.some((e) => e.category === 'starter_step');
                const isForecastDay = Boolean(monthData.forecastByDay[dayKey]);

                return (
                  <button
                    key={dayKey}
                    type="button"
                    onClick={() => {
                      setSelectedDayStr(dayKey);
                      setSelectedDayEvents(dayEvents);
                    }}
                    className={`h-16 p-1.5 rounded-xl text-left border flex flex-col justify-between transition-all ${
                      hasDoneRefresh
                        ? 'bg-amber-100/80 border-[var(--accent)] ring-1 ring-[var(--accent)]/40 shadow-xs'
                        : hasStarterStep
                        ? 'bg-emerald-50 border-emerald-400'
                        : isForecastDay
                        ? 'bg-amber-50/50 border-dashed border-amber-300'
                        : isToday
                        ? 'bg-blue-50/60 border-blue-400'
                        : 'bg-stone-100 border-stone-300 hover:bg-stone-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold ${isToday ? 'text-blue-700 underline font-black' : 'text-stone-700'}`}>
                        {dayNum}
                      </span>
                      {hasDoneRefresh && (
                        <span className="p-0.5 rounded-full bg-[var(--accent)] text-white keep-light" title={t('sd.cv.done_badge')}>
                          <Wheat className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>

                    <div className="space-y-0.5">
                      {hasDoneRefresh && (
                        <div className="text-xs font-bold text-[var(--accent-text)] truncate">
                          {t('sd.cv.done_cell', { n: nf(dayEvents.length) })}
                        </div>
                      )}
                      {!hasDoneRefresh && isForecastDay && (
                        <div className="text-xs font-bold text-amber-700 truncate">
                          {t('sd.cv.forecast_cell')}
                        </div>
                      )}
                      {hasStarterStep && (
                        <div className="text-xs font-bold text-emerald-700 truncate">
                          {t('sd.cv.starter_cell')}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Legenda Colori Heatmap */}
            <div className="flex flex-wrap items-center gap-4 pt-3 mt-3 border-t border-stone-200 text-xs text-stone-600">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-amber-100 border border-[var(--accent)]" />
                <span>{t('sd.cv.leg_done')}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-amber-50 border border-dashed border-amber-400" />
                <span>{t('sd.cv.leg_forecast')}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-emerald-50 border border-emerald-400" />
                <span>{t('sd.cv.leg_starter')}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-blue-50 border border-blue-400" />
                <span>{t('sd.cv.leg_today')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* DETTAGLIO DEL GIORNO SELEZIONATO (SE CLICCATO DALL'UTENTE) */}
        {selectedDayStr && (
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-300 space-y-3 view-enter">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-amber-950 uppercase tracking-wide">
                {t('sd.cv.day_detail', {
                  date: new Date(selectedDayStr).toLocaleDateString(dateLocale(), {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  }),
                })}
              </span>
              <button
                type="button"
                onClick={() => setSelectedDayStr(null)}
                className="text-sm font-bold text-stone-500 hover:text-stone-800"
              >
                {t('common.close')}
              </button>
            </div>

            {selectedDayEvents && selectedDayEvents.length > 0 ? (
              <div className="space-y-2">
                {selectedDayEvents.map((ev) => (
                  <div key={ev.id} className="p-3 rounded-xl bg-surface border border-stone-200 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="font-bold text-stone-900 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{ev.title}</span>
                        <span className="text-xs font-mono text-stone-500">
                          {new Date(ev.date).toLocaleTimeString(dateLocale(), { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      {ev.doses && (
                        <p className="text-xs text-stone-600 mt-0.5">
                          {t('sd.cv.doses_line', {
                            s: nf(ev.doses.starterGrams),
                            f: nf(ev.doses.flourGrams),
                            w: nf(ev.doses.waterGrams),
                          })}
                        </p>
                      )}
                      {ev.notes && <p className="text-xs text-stone-500 italic mt-0.5">{ev.notes}</p>}
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={generateGoogleCalendarUrlForEvent(ev)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg border border-stone-300 hover:bg-stone-100 text-stone-700"
                        title={t('sd.cv.open_gcal')}
                        aria-label={t('sd.cv.open_gcal')}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => handleDeleteEvent(ev.id)}
                        className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600"
                        title={t('sd.cv.del_ev')}
                        aria-label={t('sd.cv.del_ev')}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-stone-600 flex items-center justify-between">
                <span>{t('sd.cv.day_empty')}</span>
                <button
                  type="button"
                  onClick={() => handleOpenAddModal(selectedDayStr)}
                  className="px-3 py-1.5 rounded-xl bg-[var(--accent)] text-white text-sm font-bold hover:bg-[var(--accent-strong)] keep-light"
                >
                  {t('sd.cv.day_add_btn')}
                </button>
              </div>
            )}
          </div>
        )}

        {/* 3. DIARIO CRONOLOGICO DEGLI EVENTI REGISTRATI & PREVISIONI PROSSIME */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {/* Colonna Sinistra: Prossimi Rinfreschi Previsti */}
          <div className="p-4 rounded-2xl bg-stone-100 border border-stone-300 space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-700" />
              <span>{t('sd.cv.fc_hdr', { h: nf(profile.fridgeHours) })}</span>
            </span>

            <div className="space-y-2 text-xs">
              {forecastDates.slice(0, 3).map((fDate, idx) => (
                <div key={idx} className="p-2.5 rounded-xl bg-surface border border-stone-200/90 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-stone-900 block">
                      {idx === 0 ? t('sd.cv.fc_next') : t('sd.cv.fc_nth', { n: nf(idx + 1) })}
                    </span>
                    <span className="text-xs font-mono text-[var(--accent-text)]">
                      {fDate.toLocaleDateString(dateLocale(), {
                        weekday: 'short',
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const plannedEvent: SourdoughCalendarEvent = {
                        id: `forecast-${Date.now()}-${idx}`,
                        title: t('sd.cv.fc_planned_title', { name: profile.name }),
                        category: 'refresh_planned',
                        date: fDate.toISOString(),
                        methodName: profile.name,
                        doses: {
                          starterGrams: profile.starterWeightGrams,
                          flourGrams: profile.starterWeightGrams,
                          waterGrams: profile.starterWeightGrams * 0.5,
                          waterTemp: 24,
                          totalGrams: profile.starterWeightGrams * 2.5,
                        },
                      };
                      const updated = saveSourdoughCalendarEvent(plannedEvent);
                      onEventsChange(updated);
                      onNotify(t('sd.cv.fc_notified'));
                    }}
                    className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-[var(--accent-text)] border border-amber-200 text-sm font-bold"
                  >
                    {t('sd.cv.fc_confirm')}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Colonna Destra: Ultimi Eventi Registrati Nel Sito */}
          <div className="p-4 rounded-2xl bg-stone-100 border border-stone-300 space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span>{t('sd.cv.hist_hdr', { n: nf(events.length) })}</span>
            </span>

            <div className="space-y-2 text-xs max-h-56 overflow-y-auto pr-1">
              {events.slice(0, 5).map((ev) => (
                <div key={ev.id} className="p-2.5 rounded-xl bg-surface border border-stone-200/90 flex items-center justify-between gap-2">
                  <div className="truncate">
                    <span className="font-bold text-stone-900 truncate block">{ev.title}</span>
                    <span className="text-xs font-mono text-stone-500">
                      {new Date(ev.date).toLocaleDateString(dateLocale(), {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleDeleteEvent(ev.id)}
                      className="p-1 text-stone-500 hover:text-rose-600"
                      title={t('sd.cal.delete_title')}
                      aria-label={t('sd.cal.delete_title')}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 4. PANNELLO ESPORTAZIONE UNIVERSALE */}
        <div className="p-5 rounded-2xl bg-stone-100 border border-stone-300 space-y-3">
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-stone-700 block">
              {t('sd.cv.exp_hdr')}
            </span>
            <p className="text-xs text-stone-500 mt-0.5">
              {t('sd.cv.exp_sub')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Opzione 1: Salva nel sito */}
            <div className="p-3.5 rounded-xl bg-surface border border-stone-200 space-y-1.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900">
                  <Save className="w-4 h-4 text-emerald-600" />
                  <span>{t('sd.cv.exp1_t')}</span>
                </div>
                <p className="text-xs text-stone-500 leading-snug mt-1">
                  {t('sd.cv.exp1_d')}
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md inline-block self-start border border-emerald-200">
                {t('sd.cv.exp1_b')}
              </span>
            </div>

            {/* Opzione 2: Chiama direttamente l'app di sistema */}
            <div className="p-3.5 rounded-xl bg-surface border border-stone-200 space-y-1.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900">
                  <Download className="w-4 h-4 text-purple-600" />
                  <span>{t('sd.cv.exp2_t')}</span>
                </div>
                <p className="text-xs text-stone-500 leading-snug mt-1">
                  {t('sd.cv.exp2_d')}
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  const icsContent = generateIcsForSourdoughEvents(events, t('sd.cv.cal_prefix', { name: profile.name }));
                  const res = await shareOrDownloadIcs({
                    title: t('sd.cv.cal_prefix', { name: profile.name }),
                    text: t('sd.cv.cal_share_text', { name: profile.name }),
                    icsContent,
                    fileName: `calendario_${profile.name.toLowerCase().replace(/\s+/g, '_')}.ics`,
                  });
                  if (res === 'shared') {
                    onNotify(t('sd.cal.toast_ics_share'));
                  } else {
                    onNotify(t('sd.cal.toast_ics_dl'));
                  }
                }}
                className="w-full py-1.5 px-2.5 rounded-lg bg-purple-700 hover:bg-purple-800 text-white text-sm font-bold transition flex items-center justify-center gap-1 keep-light"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t('sd.cv.exp2_b')}</span>
              </button>
            </div>

            {/* Opzione 3: Microsoft Outlook / 365 (1 Click Diretto per Windows) */}
            <div className="p-3.5 rounded-xl bg-surface border border-stone-200 space-y-1.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900">
                  <ExternalLink className="w-4 h-4 text-blue-600" />
                  <span>{t('sd.cv.exp3_t')}</span>
                </div>
                <p className="text-xs text-stone-500 leading-snug mt-1">
                  {t('sd.cv.exp3_d')}
                </p>
              </div>
              <a
                href={generateOutlookCalendarUrlForEvent({
                  id: `outlook-${Date.now()}`,
                  title: t('sd.cv.rem_prefix', { name: profile.name }),
                  category: 'refresh_planned',
                  date: cycleTimeline.nextRefreshDate.toISOString(),
                  methodName: profile.name,
                  doses: {
                    starterGrams: profile.starterWeightGrams,
                    flourGrams: profile.starterWeightGrams,
                    waterGrams: profile.starterWeightGrams * 0.5,
                    waterTemp: 24,
                    totalGrams: profile.starterWeightGrams * 2.5,
                  },
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-1.5 px-2.5 rounded-lg bg-[#4E78A7] hover:bg-[#35608F] text-white text-xs font-bold transition flex items-center justify-center gap-1 keep-light"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>{t('sd.cv.exp3_b')}</span>
              </a>
            </div>

            {/* Opzione 4: Aggiungi a Google Calendar */}
            <div className="p-3.5 rounded-xl bg-surface border border-stone-200 space-y-1.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900">
                  <ExternalLink className="w-4 h-4 text-amber-700" />
                  <span>{t('sd.cv.exp4_t')}</span>
                </div>
                <p className="text-xs text-stone-500 leading-snug mt-1">
                  {t('sd.cv.exp4_d')}
                </p>
              </div>
              <a
                href={generateGoogleCalendarUrlForEvent({
                  id: `gcal-${Date.now()}`,
                  title: t('sd.cv.rem_prefix', { name: profile.name }),
                  category: 'refresh_planned',
                  date: cycleTimeline.nextRefreshDate.toISOString(),
                  methodName: profile.name,
                  doses: {
                    starterGrams: profile.starterWeightGrams,
                    flourGrams: profile.starterWeightGrams,
                    waterGrams: profile.starterWeightGrams * 0.5,
                    waterTemp: 24,
                    totalGrams: profile.starterWeightGrams * 2.5,
                  },
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-1.5 px-2.5 rounded-lg bg-[#915F18] hover:bg-[#744C1A] text-white text-xs font-bold transition flex items-center justify-center gap-1 keep-light"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>{t('sd.cv.exp4_b')}</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* MODALE: REGISTRA RINFRESCO (ANCHE NEL PASSATO) */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs">
          <div className="bg-surface rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-stone-300 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div className="flex items-center gap-2">
                <Wheat className="w-5 h-5 text-[var(--accent-text)]" />
                <h3 className="font-serif font-black text-lg text-stone-900">
                  {t('sd.cv.modal_t')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-stone-600 hover:text-stone-900 text-lg font-bold p-1"
                aria-label={t('common.close')}
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">
              {t('sd.cv.modal_desc')}
            </p>

            <form onSubmit={handleSaveManualEvent} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-stone-800 block">{t('sd.cv.modal_lbl_title')}</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-100 text-stone-900 font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-800 block">{t('sd.cv.modal_lbl_dt')}</label>
                <input
                  type="datetime-local"
                  value={newDateStr}
                  onChange={(e) => setNewDateStr(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-100 text-stone-900 font-mono font-bold"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="font-bold text-stone-800 block">{t('sd.cv.modal_lbl_m')}</label>
                  <input
                    type="number"
                    value={newStarterGrams}
                    onChange={(e) => setNewStarterGrams(Number(e.target.value))}
                    className="w-full px-2.5 py-2 rounded-xl border border-stone-300 bg-stone-100 text-stone-900 font-mono font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-stone-800 block">{t('sd.cv.modal_lbl_f')}</label>
                  <input
                    type="number"
                    value={newFlourGrams}
                    onChange={(e) => setNewFlourGrams(Number(e.target.value))}
                    className="w-full px-2.5 py-2 rounded-xl border border-stone-300 bg-stone-100 text-stone-900 font-mono font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-stone-800 block">{t('sd.cv.modal_lbl_w')}</label>
                  <input
                    type="number"
                    value={newWaterGrams}
                    onChange={(e) => setNewWaterGrams(Number(e.target.value))}
                    className="w-full px-2.5 py-2 rounded-xl border border-stone-300 bg-stone-100 text-stone-900 font-mono font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-800 block">{t('sd.cv.modal_lbl_notes')}</label>
                <textarea
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder={t('sd.cv.modal_notes_ph')}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-100 text-stone-900"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 bg-stone-100 text-stone-900 font-bold hover:bg-stone-200"
                >
                  {t('sd.cal.modal_cancel')}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-strong)] text-white font-bold shadow-md transition keep-light"
                >
                  {t('sd.cv.modal_save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
