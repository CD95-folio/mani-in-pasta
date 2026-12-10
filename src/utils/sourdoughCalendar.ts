/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { t } from '../i18n/messages';
import { nf } from '../i18n/format';

export type SourdoughMethodId = 'solida_libera' | 'legata_ampi' | 'bagnetto_morandin' | 'licoli_100';

export interface SourdoughMethodDetail {
  id: SourdoughMethodId;
  name: string;
  tagline: string;
  hydrationPercent: number;
  ratioLabel: string;
  recommendedBy: string;
  idealFor: string;
  pros: string[];
  cons: string[];
  instructions: string;
  flourRequirement: string;
  optimalTempCelsius: number;
}

export const SOURDOUGH_METHODS: SourdoughMethodDetail[] = [
  {
    id: 'solida_libera',
    name: 'Pasta Madre Solida Libera (in Barattolo)',
    tagline: 'La gestione tradizionale italiana a cilindro con taglio a croce.',
    hydrationPercent: 50,
    ratioLabel: '1 : 1 : 0.5 (Madre : Farina : Acqua)',
    recommendedBy: 'Maestro Piergiorgio Giorilli, fornai tradizionali e maestri pizzaioli.',
    idealFor: 'Pizze, focacce, pani rustici a pasta dura e lievitati quotidiani.',
    pros: [
      'Facile gestione domestica in barattolo di vetro cilindrico alto',
      'Ottima spinta verticale e profumo classico campagnolo',
      'Minimo spreco rispetto a metodi aperti',
    ],
    cons: [
      'Se rinfrescata poco tende a sviluppare acido acetico pungente',
      'Richiede di impastare a mano o con piccolo mixer a ogni rinfresco',
    ],
    flourRequirement: 'Farina di forza W 300 - 350 con P/L 0.55-0.60',
    optimalTempCelsius: 26,
    instructions:
      'Impastare la madre con pari peso di farina e il 50% di acqua tiepida (24-26°C). Lavorare fino a ottenere una palla liscia e asciutta, praticare un taglio a croce profondo in cima e porre in barattolo graduato a 26°C fino al raddoppio.',
  },
  {
    id: 'legata_ampi',
    name: 'Pasta Madre Legata in Sacco (Canone AMPI)',
    tagline: 'Il metodo accademico per i Grandi Lievitati (Panettone e Colomba).',
    hydrationPercent: 45,
    ratioLabel: '1 : 1 : 0.45 (Legata stretta con corda)',
    recommendedBy: 'AMPI (Accademia Maestri Pasticceri Italiani), Maestro Iginio Massari, Achille Zoia.',
    idealFor: 'Panettone Tradizionale Milanese, Pandoro, Colomba Pasquale e Veneziana.',
    pros: [
      'La pressione interna della legatura stimola la fermentazione anaerobica controllata',
      "Esatta prevalenza dell'acido lattico (morbido) sull'acido acetico (aggressivo)",
      'Maglia glutinica tenace in grado di reggere >50% di burro',
    ],
    cons: [
      'Richiede sacco di tela spessa e spago, oltre a manualità esperta per slegare e pulire il cuore',
    ],
    flourRequirement: 'Farina Manitoba da grandi lievitati W 380 - 400',
    optimalTempCelsius: 28,
    instructions:
      "Impastare solida al 44-45%, formare un cilindro compatto, avvolgere in telo di lino/cotone robusto e legare con spago per arrosti a spire strette. All'apertura dopo 24h a 18°C o 4h a 28°C, prelevare solo il cuore interno bianco e soffice.",
  },
  {
    id: 'bagnetto_morandin',
    name: 'Pasta Madre con Bagnetto (Metodo Morandin)',
    tagline: 'La purificazione in acqua zuccherata prima dei rinfreschi di produzione.',
    hydrationPercent: 45,
    ratioLabel: '1 : 1 : 0.45 (dopo 20 min di bagno a 20°C con 2g/L zucchero)',
    recommendedBy: 'Maestro Rolando Morandin, eccellenza della pasticceria lievitata italiana.',
    idealFor: "Eliminazione dell'acidità in eccesso prima di impasti delicati, grandi lievitati e brioche.",
    pros: [
      "L'acqua scioglie ed elimina selettivamente l'acido acetico in eccesso",
      'Rilassa la maglia glutinica rendendo il pastello estensibile e profumato di mela fresca',
      'Aiuta a ridurre il sentore acetico prima dei rinfreschi finali',
    ],
    cons: [
      "Richiede di strizzare accuratamente la madre prima del rinfresco e considerare l'acqua residua",
    ],
    flourRequirement: 'Farina tecnica di forza W 350 - 380',
    optimalTempCelsius: 28,
    instructions:
      'Affettare la pasta madre a fette spesse 1 cm e immergerle in acqua a 20-22°C con 2g di zucchero per litro. Lasciare a bagno per 20 minuti (verificare che salgano a galla), strizzare delicatamente e procedere al rinfresco pesando la farina sul peso originario.',
  },
  {
    id: 'licoli_100',
    name: 'Licoli (Lievito Madre Liquido al 100%)',
    tagline: 'Gestione moderna ad alta idratazione, senza impastamento meccanico.',
    hydrationPercent: 100,
    ratioLabel: '1 : 1 : 1 (Pari peso madre, farina e acqua)',
    recommendedBy: 'Pizzaioli contemporanei, panificatori moderni e fornai casalinghi.',
    idealFor: 'Pizza contemporanea canotto, ciabatte, teglia romana ad alta idratazione e pane casereccio.',
    pros: [
      'Zero fatica: si mescola velocemente con una forchetta o frustino in 60 secondi',
      'Profilo più dolce e lattico grazie all’alta presenza d’acqua',
      'In frigo dura diversi giorni e si riattiva con 1–2 rinfreschi',
    ],
    cons: [
      'Non adatto ai panettoni tradizionali disciplinati che richiedono madre solida legata',
    ],
    flourRequirement: 'Farina Tipo 0 o 1 di media-alta forza W 280 - 320',
    optimalTempCelsius: 24,
    instructions:
      'In un vasetto di vetro, mescolare con una forchetta parti uguali di Licoli, farina e acqua a temperatura ambiente (es. 50g + 50g + 50g) fino a ottenere una crema omogenea. Chiudere il tappo senza stringere e attendere il raddoppio con schiuma superficiale.',
  },
];

export interface SourdoughEventDoses {
  starterGrams: number;
  flourGrams: number;
  waterGrams: number;
  waterTemp: number;
  totalGrams: number;
  ratioLabel?: string;
  targetRecipe?: string;
}

export type SourdoughEventCategory =
  | 'refresh_done'     // Rinfresco eseguito (passato o presente)
  | 'refresh_planned'  // Rinfresco programmato (futuro o orario previsto)
  | 'starter_step'     // Tappa del piano di avviamento 14 giorni
  | 'dough_target';    // Rinfresco preparatorio per impasto/ricetta specifica

export interface SourdoughCalendarEvent {
  id: string;
  title: string;
  category: SourdoughEventCategory;
  date: string; // ISO 8601 string (es. 2026-10-30T10:00:00.000Z)
  endDate?: string;
  methodId?: SourdoughMethodId;
  methodName?: string;
  notes?: string;
  doses?: SourdoughEventDoses;
  isCompleted?: boolean;
}

export interface SourdoughProfile {
  name: string;
  methodId: SourdoughMethodId;
  starterWeightGrams: number;
  fridgeHours: number; // 48, 72, 120, 168 ore
  lastRefreshedAt: string; // ISO string
}

export interface SourdoughCycleTimeline {
  hoursElapsed: number;
  hoursRemaining: number;
  percentElapsed: number; // 0..100+
  phase: 'optimal' | 'maturing' | 'expiring' | 'overdue';
  phaseTitle: string;
  phaseAdvice: string;
  badgeClass: string;
  barColorClass: string;
  nextRefreshDate: Date;
}

export const CALENDAR_STORAGE_KEY = 'mani_in_pasta_sourdough_calendar_v1';
export const PROFILE_STORAGE_KEY = 'mani_in_pasta_sourdough_profile';
export const SOURDOUGH_NOTES_KEY = 'mani_in_pasta_sourdough_notes_v1';

export interface SavedSourdoughNote {
  id: string;
  createdAt: string;
  title: string;
  methodName: string;
  doses: SourdoughEventDoses;
  ambientTempCelsius: number;
  estimatedDoublingHours: string;
  notes: string;
}

/** Formatta una data in standard ICS (UTC o locale compresso) */
export function formatIcsDate(date: Date): string {
  return date.toISOString().replace(/-|:|\.\d+/g, '');
}

/** Calcola la timeline e lo stato microbiologico del ciclo in frigorifero */
export function calculateSourdoughCycleTimeline(
  lastRefreshedAt: string,
  fridgeHours: number,
  now: Date = new Date()
): SourdoughCycleTimeline {
  const lastDate = new Date(lastRefreshedAt);
  const diffMs = Math.max(0, now.getTime() - lastDate.getTime());
  const hoursElapsed = Math.round((diffMs / (1000 * 60 * 60)) * 10) / 10;
  const hoursRemaining = Math.round((fridgeHours - hoursElapsed) * 10) / 10;
  const percentElapsed = Math.min(150, Math.round((hoursElapsed / fridgeHours) * 100));

  const nextRefreshDate = new Date(lastDate.getTime() + fridgeHours * 60 * 60 * 1000);

  let phase: SourdoughCycleTimeline['phase'] = 'optimal';
  let phaseTitle = t('sdcal.cycle.opt_title');
  let phaseAdvice = t('sdcal.cycle.opt_advice');
  let badgeClass = 'text-emerald-800 bg-emerald-50 border-emerald-300';
  let barColorClass = 'bg-[#85A376] keep-light';

  if (hoursRemaining <= 0) {
    phase = 'overdue';
    phaseTitle = t('sdcal.cycle.ovd_title');
    phaseAdvice = t('sdcal.cycle.ovd_advice');
    badgeClass = 'text-rose-800 bg-rose-50 border-rose-300';
    barColorClass = 'bg-[#C24742] keep-light';
  } else if (percentElapsed >= 80) {
    phase = 'expiring';
    phaseTitle = t('sdcal.cycle.exp_title');
    phaseAdvice = t('sdcal.cycle.exp_advice')
      .replace('{rem}', String(Math.max(1, Math.round(hoursRemaining))))
      .replace('{total}', nf(fridgeHours));
    badgeClass = 'text-amber-800 bg-amber-50 border-amber-300';
    barColorClass = 'bg-[#CB8E22] keep-light';
  } else if (percentElapsed >= 50) {
    phase = 'maturing';
    phaseTitle = t('sdcal.cycle.mat_title');
    phaseAdvice = t('sdcal.cycle.mat_advice');
    badgeClass = 'text-blue-800 bg-blue-50 border-blue-300';
    barColorClass = 'bg-[#6C92BD] keep-light';
  }

  return {
    hoursElapsed,
    hoursRemaining,
    percentElapsed,
    phase,
    phaseTitle,
    phaseAdvice,
    badgeClass,
    barColorClass,
    nextRefreshDate,
  };
}

/** Genera una sequenza previsionale di date per i prossimi rinfreschi in base al ritmo scelto */
export function generateSourdoughForecast(
  lastRefreshedAt: string,
  fridgeHours: number,
  count: number = 4
): Date[] {
  const dates: Date[] = [];
  const baseTime = new Date(lastRefreshedAt).getTime();
  const stepMs = fridgeHours * 60 * 60 * 1000;

  for (let i = 1; i <= count; i++) {
    dates.push(new Date(baseTime + stepMs * i));
  }
  return dates;
}

export interface StarterDayStep {
  dayNumber: number;
  date: Date;
  phaseLabel: string;
  title: string;
  actionSummary: string;
  flourNeededGrams: number;
  waterNeededGrams: number;
  specialIngredients?: string;
  instructions: string;
}

export interface StarterPlanSummary {
  startDate: Date;
  endDate: Date;
  totalFlourGrams: number;
  totalWaterGrams: number;
  specialAdditions: string[];
  equipmentNeeded: string[];
  steps: StarterDayStep[];
}

/** Genera la pianificazione completa dei 14 giorni per l'avviamento della pasta madre da zero */
export function generateStarter14DaySchedule(startDate: Date): StarterPlanSummary {
  const steps: StarterDayStep[] = [];
  let totalFlour = 0;
  let totalWater = 0;

  const getDayDate = (dayOffset: number) => {
    const d = new Date(startDate);
    d.setDate(d.getDate() + dayOffset);
    d.setHours(10, 0, 0, 0);
    return d;
  };

  // Giorno 1 - Innesco
  steps.push({
    dayNumber: 1,
    date: getDayDate(0),
    phaseLabel: t('sdcal.phase1'),
    title: t('sdcal.day1.title'),
    actionSummary: t('sdcal.day1.action'),
    flourNeededGrams: 50,
    waterNeededGrams: 25,
    specialIngredients: t('sdcal.day1.spec'),
    instructions: t('sdcal.day1.sci'),
  });
  totalFlour += 50;
  totalWater += 25;

  // Giorno 2 - Riposo
  steps.push({
    dayNumber: 2,
    date: getDayDate(1),
    phaseLabel: t('sdcal.phase1'),
    title: t('sdcal.day2.title'),
    actionSummary: t('sdcal.day2.action'),
    flourNeededGrams: 0,
    waterNeededGrams: 0,
    instructions: t('sdcal.day2.sci'),
  });

  // Giorni 3 - 6
  for (let day = 3; day <= 6; day++) {
    steps.push({
      dayNumber: day,
      date: getDayDate(day - 1),
      phaseLabel: t('sdcal.phase2'),
      title: t(`sdcal.day${day}.title`),
      actionSummary: t(`sdcal.day${day}.action`),
      flourNeededGrams: 50,
      waterNeededGrams: 25,
      instructions: t(`sdcal.day${day}.sci`),
    });
    totalFlour += 50;
    totalWater += 25;
  }

  // Giorni 7 - 10
  for (let day = 7; day <= 10; day++) {
    const isDouble = day === 10;
    const f = isDouble ? 100 : 50;
    const w = isDouble ? 50 : 25;
    steps.push({
      dayNumber: day,
      date: getDayDate(day - 1),
      phaseLabel: t('sdcal.phase3'),
      title: t(`sdcal.day${day}.title`),
      actionSummary: t(`sdcal.day${day}.action`),
      flourNeededGrams: f,
      waterNeededGrams: w,
      instructions: t(`sdcal.day${day}.sci`),
    });
    totalFlour += f;
    totalWater += w;
  }

  // Giorni 11 - 13
  for (let day = 11; day <= 13; day++) {
    steps.push({
      dayNumber: day,
      date: getDayDate(day - 1),
      phaseLabel: t('sdcal.phase4'),
      title: t(`sdcal.day${day}.title`),
      actionSummary: t(`sdcal.day${day}.action`),
      flourNeededGrams: 50,
      waterNeededGrams: 25,
      instructions: t(`sdcal.day${day}.sci`),
    });
    totalFlour += 50;
    totalWater += 25;
  }

  // Giorno 14
  steps.push({
    dayNumber: 14,
    date: getDayDate(13),
    phaseLabel: t('sdcal.phase5'),
    title: t('sdcal.day14.title'),
    actionSummary: t('sdcal.day14.action'),
    flourNeededGrams: 100,
    waterNeededGrams: 50,
    instructions: t('sdcal.day14.sci'),
  });
  totalFlour += 100;
  totalWater += 50;

  return {
    startDate,
    endDate: getDayDate(13),
    totalFlourGrams: totalFlour,
    totalWaterGrams: totalWater,
    specialAdditions: [t('sdcal.eq.miele')],
    equipmentNeeded: [
      t('sdcal.eq.jar'),
      t('sdcal.eq.band'),
      t('sdcal.eq.therm'),
      t('sdcal.eq.scale'),
    ],
    steps,
  };
}

/** Carica gli eventi del calendario del lievito da localStorage */
export function loadSourdoughCalendarEvents(): SourdoughCalendarEvent[] {
  try {
    const raw = localStorage.getItem(CALENDAR_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.error('Failed to load sourdough calendar events:', err);
  }

  // Evento di partenza realistico se vuoto
  const now = new Date();
  const initialEvent: SourdoughCalendarEvent = {
    id: 'sourdough-seed-refresh',
    title: t('sdcal.seed.title').replace('{name}', t('sd.ui.default_name')),
    category: 'refresh_done',
    date: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
    methodId: 'solida_libera',
    methodName: t('sdcal.seed.method'),
    notes: t('sdcal.seed.notes_default'),
    doses: {
      starterGrams: 100,
      flourGrams: 100,
      waterGrams: 50,
      waterTemp: 24,
      totalGrams: 250,
      ratioLabel: '1 : 1 : 0.5',
    },
    isCompleted: true,
  };
  return [initialEvent];
}

/** Salva o aggiorna un evento nel calendario locale */
export function saveSourdoughCalendarEvent(event: SourdoughCalendarEvent): SourdoughCalendarEvent[] {
  const current = loadSourdoughCalendarEvents();
  const idx = current.findIndex((e) => e.id === event.id);
  let updated: SourdoughCalendarEvent[];
  if (idx >= 0) {
    updated = [...current];
    updated[idx] = event;
  } else {
    updated = [event, ...current];
  }
  // Ordina per data decrescente (i più recenti/futuri in cima)
  updated.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  try {
    localStorage.setItem(CALENDAR_STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save sourdough calendar event:', e);
  }
  return updated;
}

/** Salva molteplici eventi (es. intero piano di avviamento 14 giorni) */
export function saveMultipleSourdoughEvents(events: SourdoughCalendarEvent[]): SourdoughCalendarEvent[] {
  const current = loadSourdoughCalendarEvents();
  const eventMap = new Map<string, SourdoughCalendarEvent>();
  current.forEach((e) => eventMap.set(e.id, e));
  events.forEach((e) => eventMap.set(e.id, e));

  const updated = Array.from(eventMap.values());
  updated.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  try {
    localStorage.setItem(CALENDAR_STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to batch save sourdough events:', e);
  }
  return updated;
}

/** Elimina un evento dal calendario locale */
export function deleteSourdoughCalendarEvent(id: string): SourdoughCalendarEvent[] {
  const current = loadSourdoughCalendarEvents();
  const filtered = current.filter((e) => e.id !== id);
  try {
    localStorage.setItem(CALENDAR_STORAGE_KEY, JSON.stringify(filtered));
  } catch (e) {
    console.error('Failed to delete sourdough calendar event:', e);
  }
  return filtered;
}

/** Salva una nota rinfresco nei "Miei Impasti" */
export function saveSourdoughNoteToMyBakes(note: SavedSourdoughNote): SavedSourdoughNote[] {
  try {
    const raw = localStorage.getItem(SOURDOUGH_NOTES_KEY);
    const list: SavedSourdoughNote[] = raw ? JSON.parse(raw) : [];
    const updated = [note, ...list.filter((n) => n.id !== note.id)];
    localStorage.setItem(SOURDOUGH_NOTES_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error('Failed to save sourdough note:', e);
    return [];
  }
}

export function loadSourdoughNotes(): SavedSourdoughNote[] {
  try {
    const raw = localStorage.getItem(SOURDOUGH_NOTES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/** Genera un file .ics standard iCalendar per uno o più eventi del Lievito */
export function generateIcsForSourdoughEvents(
  events: SourdoughCalendarEvent[],
  calendarTitle: string = t('sdcal.ics_cal_title')
): string {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mani in Pasta//Calcolatore Impasto e Lievito Naturale//IT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${calendarTitle}`,
  ];

  events.forEach((ev) => {
    const startD = new Date(ev.date);
    const endD = ev.endDate ? new Date(ev.endDate) : new Date(startD.getTime() + 45 * 60 * 1000);

    const descParts: string[] = [];
    if (ev.methodName) descParts.push(`${t('sdcal.ics_method')} ${ev.methodName}`);
    if (ev.doses) {
      descParts.push(
        t('sdcal.ics_doses')
          .replace('{starter}', nf(ev.doses.starterGrams))
          .replace('{flour}', nf(ev.doses.flourGrams))
          .replace('{water}', nf(ev.doses.waterGrams))
          .replace('{temp}', nf(ev.doses.waterTemp))
          .replace('{total}', nf(ev.doses.totalGrams))
      );
    }
    if (ev.notes) descParts.push(`${t('sdcal.ics_notes')} ${ev.notes}`);
    descParts.push(t('sdcal.ics_footer'));

    const cleanDesc = descParts.join('\\n').replace(/\n/g, '\\n');

    lines.push(
      'BEGIN:VEVENT',
      `UID:${ev.id}@maniinpasta.app`,
      `DTSTAMP:${formatIcsDate(new Date())}`,
      `DTSTART:${formatIcsDate(startD)}`,
      `DTEND:${formatIcsDate(endD)}`,
      `SUMMARY:${ev.title}`,
      `DESCRIPTION:${cleanDesc}`,
      'STATUS:CONFIRMED',
      'BEGIN:VALARM',
      'TRIGGER:-PT30M',
      'ACTION:DISPLAY',
      `DESCRIPTION:${t('sdcal.ics_reminder_prefix')} ${ev.title}`,
      'END:VALARM',
      'END:VEVENT'
    );
  });

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

/** Genera URL diretto a Google Calendar per un singolo evento */
export function generateGoogleCalendarUrlForEvent(event: SourdoughCalendarEvent): string {
  const startD = new Date(event.date);
  const endD = event.endDate ? new Date(event.endDate) : new Date(startD.getTime() + 45 * 60 * 1000);

  const text = encodeURIComponent(event.title);
  let detailsText = `${event.title}\n`;
  if (event.methodName) detailsText += `${t('sdcal.url.method')} ${event.methodName}\n`;
  if (event.doses) {
    detailsText += `${t('sdcal.url.starter').replace('{g}', nf(event.doses.starterGrams))}\n`;
    detailsText += `${t('sdcal.url.flour').replace('{g}', nf(event.doses.flourGrams))}\n`;
    detailsText += `${t('sdcal.url.water').replace('{t}', nf(event.doses.waterTemp)).replace('{g}', nf(event.doses.waterGrams))}\n`;
    detailsText += `${t('sdcal.url.total').replace('{g}', nf(event.doses.totalGrams))}\n`;
  }
  if (event.notes) detailsText += `${t('sdcal.url.notes')} ${event.notes}\n`;
  detailsText += t('sdcal.url.footer');

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${formatIcsDate(startD)}/${formatIcsDate(endD)}&details=${encodeURIComponent(detailsText)}`;
}

/** Genera URL diretto a Microsoft Outlook / 365 per un singolo evento */
export function generateOutlookCalendarUrlForEvent(event: SourdoughCalendarEvent): string {
  const startD = new Date(event.date);
  const endD = event.endDate ? new Date(event.endDate) : new Date(startD.getTime() + 45 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  const formatUtc = (d: Date) =>
    `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:00Z`;

  let detailsText = `${event.title}\n`;
  if (event.methodName) detailsText += `${t('sdcal.url.method')} ${event.methodName}\n`;
  if (event.doses) {
    detailsText += `${t('sdcal.url.starter').replace('{g}', nf(event.doses.starterGrams))}\n`;
    detailsText += `${t('sdcal.url.flour').replace('{g}', nf(event.doses.flourGrams))}\n`;
    detailsText += `${t('sdcal.url.water').replace('{t}', nf(event.doses.waterTemp)).replace('{g}', nf(event.doses.waterGrams))}\n`;
    detailsText += `${t('sdcal.url.total').replace('{g}', nf(event.doses.totalGrams))}\n`;
  }
  if (event.notes) detailsText += `${t('sdcal.url.notes')} ${event.notes}\n`;
  detailsText += t('sdcal.url.footer');

  return `https://outlook.live.com/calendar/0/deeplink/compose?path=/calendar/action/compose&rru=addevent&startdt=${encodeURIComponent(formatUtc(startD))}&enddt=${encodeURIComponent(formatUtc(endD))}&subject=${encodeURIComponent(event.title)}&body=${encodeURIComponent(detailsText)}`;
}

