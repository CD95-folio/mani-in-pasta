import React from 'react';
import { Flame, Scale, Droplet } from 'lucide-react';
import { getLocalizedStyleById, getLocalizedTheme } from '../../i18n/domainData';
import { DoughStyleId } from '../../types/dough';
import { CertifiedBadgeTooltip } from '../CertifiedBadgeTooltip';
import { RecipeImage } from './RecipeImage';

import { nf } from '../../i18n/format';
import { t } from '../../i18n/messages';
interface Props {
  styleId: DoughStyleId;
}

/** Foto grande della ricetta con i numeri che contano. Sostituisce il vecchio disegno dell'alveolatura. */
export const RecipeHero: React.FC<Props> = ({ styleId }) => {
  const style = getLocalizedStyleById(styleId);
  const theme = getLocalizedTheme(styleId);

  return (
    <div className="relative rounded-3xl text-white shadow-2xl ring-1 ring-white/20">
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl sm:aspect-[16/10] lg:aspect-[4/3]">
        <RecipeImage
          src={style.imageUrl}
          alt={style.name}
          styleId={styleId}
          loading="eager"
          className="kb absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{ background: `linear-gradient(180deg, transparent 12%, ${theme.deep}a6 42%, ${theme.deep}f2 100%)` }}
        />
        <div className="absolute inset-x-0 bottom-0 space-y-3 p-5">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-white/90">{style.regionalOrigin}</p>
            <h2 className="font-serif text-2xl font-extrabold leading-tight sm:text-3xl">{style.name}</h2>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <span className="glass-dark inline-flex items-center gap-1.5 rounded-full px-3 py-1.5">
              <Droplet className="h-3.5 w-3.5" aria-hidden="true" />
              {nf(style.limits.hydrationMin)}–{nf(style.limits.hydrationMax)}%
            </span>
            <span className="glass-dark inline-flex items-center gap-1.5 rounded-full px-3 py-1.5">
              <Scale className="h-3.5 w-3.5" aria-hidden="true" />
              {styleId === 'cantucci-toscani' ? t('calc.hero.piece') : t('calc.hero.ball')} {nf(style.limits.typicalBallWeightMin)}–{nf(style.limits.typicalBallWeightMax)} g
            </span>
            <span className="glass-dark inline-flex items-center gap-1.5 rounded-full px-3 py-1.5">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              {nf(style.baking.targetTempCelsius)}°C ·{' '}
              {style.baking.timeSecondsMin === style.baking.timeSecondsMax
                ? nf(style.baking.timeSecondsMin)
                : `${nf(style.baking.timeSecondsMin)}–${nf(style.baking.timeSecondsMax)}`}{' '}
              s
            </span>
          </div>
        </div>
      </div>
      <div className="absolute right-3 top-3">
        <CertifiedBadgeTooltip disciplinary={style} compact={true} align="right" />
      </div>
    </div>
  );
};
