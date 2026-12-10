import React, { useEffect, useState } from 'react';
import { RecipePreset, findActivePreset } from '../../utils/recipePresets';
import { useLocale } from '../../i18n/LocaleProvider';
import { nf } from '../../i18n/format';
import { t } from '../../i18n/messages';
import { EditableNumberInput } from './EditableNumberInput';

interface Props {
  label: string;
  presets: RecipePreset[];
  value: number;
  suffix?: string;
  onPick: (value: number) => void;
  min?: number;
  max?: number;
  decimals?: number;
}

/**
 * Riga di preset: i valori arrivano dalla ricetta scelta, non da percentuali generiche.
 * Il preset attivo si deduce dal valore corrente, quindi non può mai andare fuori sincrono.
 * Le opzioni diverse da Canone (e l'eventuale valore personalizzato) sono cliccabili per
 * digitare un valore personalizzato direttamente nello stile del sito, senza riquadri nuovi.
 */
export const PresetRow: React.FC<Props> = ({
  label,
  presets,
  value,
  suffix = '%',
  onPick,
  min = 0,
  max = 300,
  decimals = 1,
}) => {
  useLocale();
  const active = findActivePreset(presets, value);
  const [editingPresetId, setEditingPresetId] = useState<string | null>(null);
  const [editingCustomHeader, setEditingCustomHeader] = useState(false);

  const presetSignature = presets.map((p) => `${p.id}:${p.value}`).join('|');
  useEffect(() => {
    setEditingPresetId(null);
    setEditingCustomHeader(false);
  }, [presetSignature]);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-bold text-stone-800">{label}</span>
        {!active && (
          <span className="inline-flex items-baseline gap-1.5 text-xs font-semibold text-stone-500">
            <span>{t('calc.custom_val')}</span>
            {editingCustomHeader ? (
              <span className="inline-flex items-baseline font-mono font-bold text-stone-900">
                <EditableNumberInput
                  value={value}
                  min={min}
                  max={max}
                  decimals={decimals}
                  autoFocus
                  autoWidth
                  minCh={2}
                  onCommit={onPick}
                  onFinish={() => setEditingCustomHeader(false)}
                  ariaLabel={label}
                  className="bg-transparent border-b border-[var(--accent)] text-right font-mono text-xs font-bold text-stone-900 outline-none max-w-full min-w-0"
                />
                <span>{suffix}</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setEditingCustomHeader(true)}
                aria-label={`${label}: ${nf(value)}${suffix}`}
                className="font-mono font-bold text-stone-800 hover:text-[var(--accent-text)] cursor-text"
              >
                {nf(value)}
                {suffix}
              </button>
            )}
          </span>
        )}
      </div>
      <div
        role="radiogroup"
        aria-label={label}
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${presets.length}, minmax(0, 1fr))` }}
      >
        {presets.map((preset) => {
          const isActive = active?.id === preset.id;
          const isCanon = preset.id === 'def';
          const isEditing = !isCanon && editingPresetId === preset.id;
          const cardClasses = `rounded-xl border px-2 py-2 text-center transition-all duration-200 ${
            isActive || isEditing
              ? 'border-transparent bg-[var(--accent)] text-white shadow-md keep-light'
              : 'border-stone-300 bg-stone-100 text-stone-900 hover:bg-stone-200 active:scale-[0.97]'
          }`;

          if (isEditing) {
            return (
              <div key={preset.id} role="radio" aria-checked={true} className={cardClasses}>
                <span className="block text-xs font-bold leading-tight">{preset.label}</span>
                <span className="inline-flex items-baseline justify-center text-xs font-semibold text-white/95">
                  <EditableNumberInput
                    value={value}
                    min={min}
                    max={max}
                    decimals={decimals}
                    autoFocus
                    autoWidth
                    minCh={2}
                    onCommit={onPick}
                    onFinish={() => setEditingPresetId(null)}
                    ariaLabel={`${label} — ${preset.label}`}
                    className="bg-transparent border-b border-white/80 text-center font-mono text-xs font-bold text-white outline-none max-w-full min-w-0"
                  />
                  <span>{suffix}</span>
                </span>
              </div>
            );
          }

          return (
            <button
              key={preset.id}
              type="button"
              role="radio"
              aria-checked={isActive}
              onClick={() => {
                if (isCanon) {
                  onPick(preset.value);
                  return;
                }
                if (isActive) {
                  setEditingPresetId(preset.id);
                } else {
                  onPick(preset.value);
                }
              }}
              className={cardClasses}
            >
              <span className="block text-xs font-bold leading-tight">{preset.label}</span>
              <span
                onClick={
                  isCanon
                    ? undefined
                    : (e) => {
                        e.stopPropagation();
                        onPick(preset.value);
                        setEditingPresetId(preset.id);
                      }
                }
                className={`block text-xs font-semibold ${isActive ? 'text-white/85' : 'text-stone-700'} ${
                  isCanon ? '' : 'cursor-text'
                }`}
              >
                {nf(preset.value)}
                {suffix}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
