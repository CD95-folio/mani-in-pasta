/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Check, Clock, Droplet, Flame, Search } from 'lucide-react';
import { DoughStyleId } from '../../types/dough';
import { getLocalizedAllStyles, translateCategory } from '../../i18n/domainData';
import { nf } from '../../i18n/format';
import { t } from '../../i18n/messages';
import { RecipeImage } from './RecipeImage';
import {
  CARD_IMAGE_ANCHOR,
  CARD_IMAGE_ASPECT,
  CARD_IMAGE_FADE,
  CARD_IMAGE_FADE_HEIGHT,
} from './cardImage';

interface Props {
  title: string;
  subtitle: string;
  current: DoughStyleId;
  onPick: (styleId: DoughStyleId) => void;
}

export const RecipePicker: React.FC<Props> = ({ title, subtitle, current, onPick }) => {
  const allStyles = getLocalizedAllStyles();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = useMemo(
    () => Array.from(new Set(allStyles.map((s) => s.category))),
    [allStyles]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allStyles.filter((s) => {
      if (selectedCategory !== 'all' && s.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.regionalOrigin.toLowerCase().includes(q) ||
        s.shortDescription.toLowerCase().includes(q)
      );
    });
  }, [allStyles, query, selectedCategory]);

  return (
    <div className="space-y-6">
      <header className="text-plate max-w-3xl space-y-2">
        <h1 className="font-serif text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          {title}
        </h1>
        <p className="text-sm sm:text-base text-white/85 leading-relaxed">{subtitle}</p>
      </header>

      <div className="glass-strong rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('cat.search_placeholder')}
              aria-label={t('cat.search_input')}
              className="w-full rounded-xl border border-stone-300 bg-stone-100 py-2.5 pl-10 pr-4 text-sm font-medium text-stone-900 placeholder:text-stone-500 focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                selectedCategory === 'all'
                  ? 'border-transparent bg-[var(--accent)] text-white shadow-xs keep-light'
                  : 'border-stone-300 bg-stone-100 text-stone-900 hover:bg-stone-200'
              }`}
            >
              {t('cat.all_types')}
            </button>
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'border-transparent bg-[var(--accent)] text-white shadow-xs keep-light'
                      : 'border-stone-300 bg-stone-100 text-stone-900 hover:bg-stone-200'
                  }`}
                >
                  {translateCategory(cat)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((style) => {
            const isCurrent = style.id === current;
            const recSlot =
              style.timeSlots.find((s) => s.isOfficialRecommended) ?? style.timeSlots[0];
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => onPick(style.id)}
                className={`group flex flex-col overflow-hidden rounded-2xl border text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${
                  isCurrent
                    ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/40 bg-surface shadow-md'
                    : 'border-stone-300 bg-surface hover:border-stone-400'
                }`}
              >
                <div
                  className="relative -mb-px w-full overflow-hidden bg-stone-200"
                  style={{ aspectRatio: CARD_IMAGE_ASPECT }}
                >
                  <RecipeImage
                    src={style.imageUrl}
                    alt={style.name}
                    styleId={style.id}
                    className={`h-full w-full object-cover ${CARD_IMAGE_ANCHOR} transition-transform duration-500 group-hover:scale-105`}
                  />
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0"
                    style={{ height: CARD_IMAGE_FADE_HEIGHT, background: CARD_IMAGE_FADE }}
                    aria-hidden="true"
                  />
                  <span className="glass-dark absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-xs font-bold">
                    {style.regionalOrigin}
                  </span>
                  {isCurrent && (
                    <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-xs font-bold text-white shadow-md keep-light">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('recipe.picker.current')}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between gap-2.5 p-4">
                  <div className="space-y-1">
                    <h2 className="font-serif text-base font-extrabold text-stone-900 group-hover:text-[var(--accent-text)] transition-colors">
                      {style.name}
                    </h2>
                    <p className="line-clamp-2 text-xs text-stone-600 leading-relaxed">
                      {style.shortDescription}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-stone-800">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-stone-100 border border-stone-300 px-2 py-0.5">
                      <Droplet className="h-3 w-3 text-[var(--accent-text)]" aria-hidden="true" />
                      {nf(style.limits.hydrationMin)}–{nf(style.limits.hydrationMax)}%
                    </span>
                    {recSlot && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-stone-100 border border-stone-300 px-2 py-0.5">
                        <Clock className="h-3 w-3 text-stone-600" aria-hidden="true" />
                        {nf(recSlot.hours)}h
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 rounded-lg bg-stone-100 border border-stone-300 px-2 py-0.5">
                      <Flame className="h-3 w-3 text-amber-700" aria-hidden="true" />
                      {nf(style.baking.targetTempCelsius)}°C
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
