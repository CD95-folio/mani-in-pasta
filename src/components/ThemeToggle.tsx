/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { t } from '../i18n/messages';
import { applyTheme, getSavedTheme, useEffectiveDark, type ThemePreference } from '../utils/theme';

export { applyTheme, getSavedTheme, type ThemePreference };

export const ThemeToggle: React.FC = () => {
  const isDarkEffective = useEffectiveDark();

  const toggle = () => {
    // Se è attualmente scuro, passa a chiaro. Se è chiaro, passa a scuro.
    const next: ThemePreference = isDarkEffective ? 'light' : 'dark';
    applyTheme(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="relative inline-flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl border border-stone-200 bg-surface text-stone-800 transition-colors duration-200 hover:bg-stone-100 hover:text-stone-950 focus:outline-hidden focus:ring-2 focus:ring-[var(--mip-focus)] active:scale-95 shadow-2xs"
      aria-label={isDarkEffective ? t('theme.light') : t('theme.dark')}
      title={isDarkEffective ? t('theme.light') : t('theme.dark')}
    >
      {isDarkEffective ? (
        <Sun className="h-4 w-4 text-amber-500 transition-transform duration-300 hover:rotate-45" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4 text-stone-700 transition-transform duration-300 hover:-rotate-12" aria-hidden="true" />
      )}
    </button>
  );
};
