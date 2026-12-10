import React from 'react';
import { Globe } from 'lucide-react';
import { LOCALES, type LocaleId } from '../i18n/locales';
import { sampleNumber } from '../i18n/format';
import { useLocale } from '../i18n/LocaleProvider';
import { t } from '../i18n/messages';

/**
 * Selettore di lingua e formato numeri. Il menu è un <select> nativo (accessibile e adatto al telefono),
 * coperto da un pulsante con globo e sigla. Sta nella testata, sempre visibile.
 */
export const LanguageSelector: React.FC = () => {
  const { locale, setLocale } = useLocale();
  return (
    <label className="relative inline-flex h-9 sm:h-10 max-w-full shrink-0 items-center justify-center gap-1.5 rounded-xl border border-stone-300/80 bg-surface px-2.5 sm:px-3 text-xs sm:text-sm font-bold text-stone-800 whitespace-nowrap focus-within:ring-2 focus-within:ring-[var(--mip-focus)] hover:bg-stone-100 transition shadow-2xs select-none">
      <Globe className="h-4 w-4 shrink-0 text-stone-600" aria-hidden="true" />
      <span aria-hidden="true" className="inline-block shrink-0 whitespace-nowrap leading-none">{locale.short}</span>
      <select
        aria-label={t('lang.label')}
        value={locale.id}
        onChange={(e) => setLocale(e.target.value as LocaleId)}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      >
        {LOCALES.map((l) => (
          <option key={l.id} value={l.id} lang={l.lang}>
            {l.label} · {sampleNumber(l.numberLocale)}
          </option>
        ))}
      </select>
    </label>
  );
};
