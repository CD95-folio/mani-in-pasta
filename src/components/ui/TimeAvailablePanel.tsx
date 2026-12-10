import React from 'react';
import { AlertTriangle, CheckCircle2, Hourglass } from 'lucide-react';
import { DoughStyleId } from '../../types/dough';
import { getTimeScale, pickSlotForHours } from '../../utils/recipePresets';
import { getLocalizedStyleById, getLocalizedTheme } from '../../i18n/domainData';

import { nf } from '../../i18n/format';
import { t } from '../../i18n/messages';

interface Props {
  styleId: DoughStyleId;
  hours: number;
  onChange: (hours: number) => void;
  /** Ore realmente necessarie dal primo passaggio (include il prefermento, se previsto) */
  neededHours: number;
}

const GREEN = '#587448'; // Basilico 700 (Brand Book §19)

/**
 * "Quanto tempo hai?" La fascia verde è il tempo ideale della ricetta scelta;
 * i segni sotto lo slider sono gli schemi di lievitazione previsti dal disciplinare.
 */
export const TimeAvailablePanel: React.FC<Props> = ({ styleId, hours, onChange, neededHours }) => {
  const theme = getLocalizedTheme(styleId);
  const localizedStyle = getLocalizedStyleById(styleId);
  const scale = getTimeScale(styleId);
  const pick = pickSlotForHours(styleId, hours);
  const localizedPickSlot =
    localizedStyle.timeSlots.find((s) => s.hours === pick.slot.hours && s.fridgeHours === pick.slot.fridgeHours) ??
    pick.slot;
  const total = Math.max(0.25, scale.max - scale.min);
  const pctNum = (v: number) => Math.max(0, Math.min(100, ((v - scale.min) / total) * 100));
  const pct = (v: number) => `${pctNum(v)}%`;
  const idealLeft = pctNum(scale.ideal.from);
  const idealWidth = Math.max(0, pctNum(scale.ideal.to) - idealLeft);
  const minSlot = scale.slots[0].hours;
  const needsMore = neededHours > hours + 0.05;

  const verdict = {
    ideal: {
      tone: 'good' as const,
      title: t('sched.time.ideal'),
      text: t('sched.time.ideal_desc')
        .replace('{name}', theme.shortName)
        .replace('{slot}', localizedPickSlot.label),
    },
    ok: {
      tone: 'neutral' as const,
      title: t('sched.time.ok'),
      text: t('sched.time.ok_desc')
        .replace('{slot}', localizedPickSlot.label)
        .replace(
          '{margin}',
          pick.spareHours > 0 ? t('sched.time.ok_margin').replace('{h}', nf(pick.spareHours)) : ''
        )
        .replace('{from}', String(scale.ideal.from))
        .replace('{to}', String(scale.ideal.to)),
    },
    too_short: {
      tone: 'warn' as const,
      title: t('sched.time.too_short'),
      text: t('sched.time.too_short_desc')
        .replace('{name}', theme.shortName)
        .replace('{min}', String(minSlot)),
    },
  }[pick.verdict];

  const toneClasses =
    verdict.tone === 'good'
      ? 'border-green-300/80 bg-green-50 text-green-900'
      : verdict.tone === 'warn'
      ? 'border-amber-300/80 bg-amber-50 text-amber-900'
      : 'border-stone-300 bg-stone-100 text-stone-900';

  return (
    <div className="glass-strong space-y-4 rounded-3xl p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-0.5">
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-stone-800">
            <Hourglass className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
            {t('sched.time.available')}
          </span>
          <p className="text-xs text-stone-500">{t('sched.time.sub')}</p>
        </div>
        <div className="flex items-baseline gap-1" aria-live="polite">
          <span key={hours} className="value-pop font-serif text-5xl font-extrabold leading-none text-stone-900">
            {nf(hours)}
          </span>
          <span className="text-xl font-bold text-[var(--accent-text)]">h</span>
        </div>
      </div>

      {/* Binario: troppo corto (rosso tenue), ideale (verde), resto neutro */}
      <div className="px-[13px]">
        <div className="relative h-3.5 w-full overflow-hidden rounded-full bg-stone-300/80 ring-1 ring-black/5">
          <div
            className="absolute inset-y-0 left-0 rounded-l-full"
            style={{
              width: pct(minSlot),
              background: 'repeating-linear-gradient(135deg, #F7AEA6 0 6px, #FECDC7 6px 12px)',
            }}
            title={t('sched.time.under_min').replace('{min}', String(minSlot))}
          />
          <div
            className="absolute inset-y-0 rounded-full"
            style={{
              left: `${idealLeft}%`,
              width: `${idealWidth}%`,
              background: GREEN,
              boxShadow: `0 0 14px ${GREEN}99`,
            }}
            title={t('sched.time.ideal_tip')
              .replace('{from}', String(scale.ideal.from))
              .replace('{to}', String(scale.ideal.to))}
          />
        </div>
      </div>

      <div className="-mt-2">
        <input
          type="range"
          className="range-themed"
          min={scale.min}
          max={scale.max}
          step={scale.step}
          value={hours}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={t('sched.time.aria')}
          aria-valuetext={`${hours} ${t('sched.time.hours_unit')} — ${verdict.title}`}
        />
        <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2">
          {scale.slots.map((slot) => {
            const locSlot =
              localizedStyle.timeSlots.find((s) => s.hours === slot.hours && s.fridgeHours === slot.fridgeHours) ?? slot;
            const isSelected = Math.abs(hours - slot.hours) < 0.05;
            return (
              <button
                key={`${slot.hours}-${nf(slot.fridgeHours)}`}
                type="button"
                onClick={() => onChange(slot.hours)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                  isSelected
                    ? 'bg-[var(--accent)] text-white border-[var(--accent)] shadow-xs keep-light'
                    : slot.isOfficialRecommended
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                    : 'border-stone-300 bg-stone-100 text-stone-900 hover:bg-stone-200'
                }`}
                title={locSlot.label}
              >
                {nf(slot.hours)} h
              </button>
            );
          })}
        </div>
      </div>

      <div className={`flex items-start gap-3 rounded-2xl border p-3.5 transition-colors duration-300 ${toneClasses}`}>
        {verdict.tone === 'warn' ? (
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        )}
        <div className="space-y-1">
          <p className="text-sm font-bold">{verdict.title}</p>
          <p className="text-xs leading-relaxed">{verdict.text}</p>
          {needsMore && (
            <p className="text-xs font-semibold leading-relaxed">
              {t('sched.time.pref_warn').replace(/\{h\}/g, String(Math.ceil(neededHours)))}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
