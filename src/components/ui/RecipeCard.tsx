/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Clock, Droplet, Heart } from 'lucide-react';
import { DoughDisciplinary } from '../../types/dough';
import { translateCategory } from '../../i18n/domainData';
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
  style: DoughDisciplinary;
  onPick: () => void;
  isFavorite: boolean;
  onToggleFavorite: (e: React.MouseEvent) => void;
}

export const RecipeCard: React.FC<Props> = ({
  style,
  onPick,
  isFavorite,
  onToggleFavorite,
}) => {
  const recSlot =
    style.timeSlots.find((s) => s.isOfficialRecommended) ?? style.timeSlots[0];

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-stone-300 bg-surface shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <button
        type="button"
        onClick={onPick}
        className="flex flex-1 flex-col text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mip-focus)]"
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
          <span className="glass-dark absolute left-3 top-3 max-w-[75%] truncate rounded-full px-2.5 py-1 text-xs font-bold">
            {translateCategory(style.category)}
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-between gap-3 p-4">
          <div className="space-y-1.5">
            <p className="truncate font-serif text-xs font-semibold text-[var(--accent-text)]">
              {style.regionalOrigin}
            </p>
            <h3 className="font-serif text-lg font-extrabold leading-snug text-stone-900 group-hover:text-[var(--accent-text)] transition-colors">
              {style.name}
            </h3>
            <p className="line-clamp-2 text-xs leading-relaxed text-stone-600">
              {style.shortDescription}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs font-bold">
            <span className="inline-flex items-center gap-1 rounded-lg bg-stone-100 border border-stone-300 px-2 py-1 text-stone-800">
              <Droplet className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
              {nf(style.limits.hydrationMin)}–{nf(style.limits.hydrationMax)}%
            </span>
            {recSlot && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-stone-100 border border-stone-300 px-2 py-1 text-stone-800">
                <Clock className="h-3.5 w-3.5 text-stone-600" aria-hidden="true" />
                {nf(recSlot.hours)}h
              </span>
            )}
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite(e);
        }}
        aria-label={t('recipe.card.fav_aria', { name: style.name })}
        aria-pressed={isFavorite}
        className={`absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border transition active:scale-90 ${
          isFavorite
            ? 'border-rose-300 bg-rose-600 text-white shadow-md keep-light'
            : 'border-white/30 bg-black/45 text-white hover:bg-black/65 backdrop-blur-md'
        }`}
      >
        <Heart
          className="h-4 w-4"
          fill={isFavorite ? 'currentColor' : 'none'}
          aria-hidden="true"
        />
      </button>
    </article>
  );
};
