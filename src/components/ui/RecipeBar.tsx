/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowLeftRight, Sparkles } from 'lucide-react';
import { DoughStyleId } from '../../types/dough';
import { getLocalizedStyleById, getLocalizedTheme } from '../../i18n/domainData';
import { t } from '../../i18n/messages';
import { RecipeImage } from './RecipeImage';

interface Props {
  styleId: DoughStyleId;
  onChange: () => void;
}

export const RecipeBar: React.FC<Props> = ({ styleId, onChange }) => {
  const style = getLocalizedStyleById(styleId);
  const theme = getLocalizedTheme(styleId);

  return (
    <div className="glass-strong rounded-2xl p-3 sm:p-3.5 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="h-11 w-14 sm:h-12 sm:w-16 shrink-0 overflow-hidden rounded-xl border border-stone-300/70 bg-stone-200">
          <RecipeImage
            src={style.imageUrl}
            alt={style.name}
            styleId={styleId}
            loading="eager"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent-text)]">
            <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{theme.shortName}</span>
          </div>
          <p className="truncate font-serif text-sm sm:text-base font-extrabold text-stone-900 leading-tight">
            {style.name}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onChange}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-stone-300 bg-stone-100 hover:bg-stone-200 px-3 py-2 text-xs sm:text-sm font-bold text-stone-900 transition active:scale-95"
      >
        <ArrowLeftRight className="w-3.5 h-3.5 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
        <span>{t('recipe.bar.change')}</span>
      </button>
    </div>
  );
};
