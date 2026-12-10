import React from 'react';
import { AlertTriangle, CheckCircle2, Droplet } from 'lucide-react';
import { DoughStyleId } from '../../types/dough';
import { getLocalizedStyleById, getLocalizedTheme } from '../../i18n/domainData';
import { describeHydration, getHydrationPresets, getHydrationScale } from '../../utils/recipePresets';
import { DisciplinaryBadgeModal } from '../DisciplinaryBadgeModal';
import { PresetRow } from './PresetRow';
import { EditableNumberInput } from './EditableNumberInput';

import { nf } from '../../i18n/format';
import { t } from '../../i18n/messages';
interface Props {
  styleId: DoughStyleId;
  value: number;
  onChange: (value: number) => void;
}

/**
 * Idratazione: scala, colori, preset e commento dipendono SOLO dalla ricetta scelta.
 * 72% è "oltre il canone" per una Napoletana ma "dentro il canone" per una Teglia Romana.
 */
export const HydrationPanel: React.FC<Props> = ({ styleId, value, onChange }) => {
  const style = getLocalizedStyleById(styleId);
  const theme = getLocalizedTheme(styleId);
  const scale = getHydrationScale(styleId, value);
  const feedback = describeHydration(style, value);
  const total = scale.max - scale.min;

  return (
    <div className="glass-strong space-y-4 rounded-3xl p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-0.5">
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-stone-800">
            <Droplet className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
            {t('calc.hydration.title')}
          </span>
          <div>
            <DisciplinaryBadgeModal
              disciplinary={style}
              variant="subtle_text"
              label={`${t('calc.canon')} ${theme.shortName}: ${nf(style.limits.hydrationMin)}–${nf(style.limits.hydrationMax)}%`}
            />
          </div>
        </div>
        <div className="flex items-baseline gap-1 shrink-0" aria-live="polite">
          <EditableNumberInput
            value={value}
            min={0}
            max={Math.max(120, scale.max)}
            decimals={1}
            onCommit={onChange}
            clickToEdit
            autoWidth
            minCh={2}
            ariaLabel={`${t('calc.hydration.title')} ${theme.shortName}`}
            displayClassName="value-pop font-serif text-5xl font-extrabold leading-none text-stone-900 cursor-text hover:opacity-80 transition-opacity"
            className="font-serif text-5xl font-extrabold leading-none text-stone-900 bg-transparent border-b-2 border-[var(--accent)] text-right outline-none max-w-full min-w-0"
          />
          <span className="text-xl font-bold text-[var(--accent-text)]">%</span>
        </div>
      </div>

      {/* Scala a colori: zone calcolate sul canone della ricetta */}
      <div className="px-[13px]">
        <div className="relative h-3.5 w-full rounded-full ring-1 ring-black/5">
          <div className="absolute inset-0 flex overflow-hidden rounded-full">
            {scale.zones.map((zone) => (
              <div
                key={zone.id}
                title={`${zone.label} (${nf(zone.from)}–${nf(zone.to)}%)`}
                style={{
                  width: `${((zone.to - zone.from) / total) * 100}%`,
                  background: zone.color,
                  transition: 'background 500ms',
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="-mt-2">
        <input
          type="range"
          className="range-themed"
          min={scale.min}
          max={scale.max}
          step={scale.step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={`${t('calc.hydration.title')} ${theme.shortName}`}
          aria-valuetext={`${nf(value)}% — ${feedback.pill}`}
        />
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-stone-600 pt-1.5 px-1">
          <span>{t('calc.min')}: <strong className="font-mono text-stone-800">{nf(style.limits.hydrationMin)}%</strong></span>
          <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[var(--accent-text)] font-bold text-xs">
            {t('calc.canon')}: <strong className="font-mono">{nf(style.limits.hydrationDefault)}%</strong>
          </span>
          <span>{t('calc.max')}: <strong className="font-mono text-stone-800">{nf(style.limits.hydrationMax)}%</strong></span>
        </div>
      </div>

      <PresetRow
        label={t('calc.presets')}
        presets={getHydrationPresets(styleId)}
        value={value}
        onPick={onChange}
        min={0}
        max={Math.max(120, scale.max)}
        decimals={1}
      />

      <div
        className={`flex items-start gap-3 rounded-2xl border p-3.5 transition-colors duration-300 ${
          feedback.inCanon
            ? 'border-[color-mix(in_srgb,var(--accent)_25%,transparent)] bg-[var(--accent-soft)]'
            : 'border-amber-300/70 bg-amber-50'
        }`}
      >
        {feedback.inCanon ? (
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
        ) : (
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
        )}
        <div className="space-y-1">
          <p className={`text-sm font-bold ${feedback.inCanon ? 'text-[var(--accent-text)]' : 'text-amber-900'}`}>
            {feedback.pill}
          </p>
          <p className="text-xs leading-relaxed text-stone-700">{feedback.description}</p>
        </div>
      </div>
    </div>
  );
};
