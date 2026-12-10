/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Clock, Flame, Hand, Lightbulb, Settings2, Thermometer, Wrench } from 'lucide-react';
import { TECHNIQUE_CLIPS } from '../data/mediaCatalog';
import { themeToCssVars } from '../data/recipeThemes';
import {
  getLocalizedClip,
  getLocalizedStyleById,
  getLocalizedTechniques,
  getLocalizedTheme,
} from '../i18n/domainData';
import { useLocale } from '../i18n/LocaleProvider';
import { DoughStyleId } from '../types/dough';
import { RecipeImage } from './ui/RecipeImage';
import { TechniqueClipPlayer } from './ui/TechniqueClipPlayer';
import { nf } from '../i18n/format';
import { t } from '../i18n/messages';

/** Ogni tecnica prende colore e foto da una ricetta a cui si applica tipicamente. */
const TECHNIQUE_STYLE: Record<string, DoughStyleId> = {
  hand_low: 'napoletana-avpn',
  hand_mid: 'focaccia-barese',
  hand_high: 'teglia-romana',
  machine_planetary: 'tonda-romana',
  machine_spiral: 'pizza-contemporanea',
};

const shortTitle = (title: string) => title.split('(')[0].split('（')[0].trim();

interface Props {
  /** Comunica ad App quale ricetta deve colorare lo sfondo. */
  onThemeChange: (styleId: DoughStyleId) => void;
  onNavigateToSourdough?: () => void;
}

export const TechniquesView: React.FC<Props> = ({ onThemeChange, onNavigateToSourdough }) => {
  useLocale();
  const localizedTechniques = getLocalizedTechniques();
  const [selectedId, setSelectedId] = useState<string>(localizedTechniques[0].id);
  const selected = localizedTechniques.find((item) => item.id === selectedId) ?? localizedTechniques[0];
  const styleId = TECHNIQUE_STYLE[selected.id] ?? 'napoletana-avpn';
  const baseClip = TECHNIQUE_CLIPS[selected.id] ?? { searchQuery: shortTitle(selected.title) };
  const clip = getLocalizedClip(selected.id, baseClip);

  useEffect(() => {
    onThemeChange(styleId);
  }, [styleId]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1 text-white">
        <div className="text-plate max-w-2xl space-y-2">
          <h1 className="font-serif text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
            {t('tech.title')}
          </h1>
          <p className="max-w-xl text-base text-white/80 sm:text-lg">
            {t('tech.subtitle')}
          </p>
        </div>

        {onNavigateToSourdough && (
          <button
            type="button"
            onClick={onNavigateToSourdough}
            className="glass-dark inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold text-amber-300 hover:bg-white/20 transition shrink-0"
          >
            <span>{t('tech.cta_sourdough')}</span>
          </button>
        )}
      </header>

      {/* Selettore: una scheda per tecnica, ognuna col suo colore */}
      <div
        role="tablist"
        aria-label={t('tech.title')}
        className="scrollbar-none -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-5 sm:overflow-visible sm:px-0"
      >
        {localizedTechniques.map((tech) => {
          const sid = TECHNIQUE_STYLE[tech.id] ?? 'napoletana-avpn';
          const cardTheme = getLocalizedTheme(sid);
          const styleDisc = getLocalizedStyleById(sid);
          const isActive = tech.id === selectedId;
          const Icon = tech.category === 'hand' ? Hand : Settings2;
          return (
            <button
              key={tech.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedId(tech.id)}
              style={themeToCssVars(cardTheme) as React.CSSProperties}
              className={`group relative h-32 w-44 shrink-0 snap-start overflow-hidden rounded-2xl text-left text-white ring-2 transition-all duration-300 sm:h-36 sm:w-auto ${
                isActive ? 'scale-[1.02] ring-white shadow-2xl' : 'ring-white/10 opacity-100 hover:opacity-100'
              }`}
            >
              <RecipeImage
                src={styleDisc.imageUrl}
                alt=""
                styleId={sid}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <span
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(180deg, ${cardTheme.deep}55 0%, ${cardTheme.deep}ee 100%)`,
                }}
              />
              <span className="absolute inset-x-0 bottom-0 h-1" style={{ background: cardTheme.accent }} />
              <span className="absolute inset-x-0 bottom-0 space-y-1 p-3">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-white/80">
                  <Icon className="h-3 w-3" aria-hidden="true" />
                  {tech.category === 'hand' ? t('tech.hand') : t('tech.machine')}
                </span>
                <span className="block text-xs font-bold leading-tight sm:text-sm">{tech.hydrationRangeLabel}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div key={selected.id} className="view-enter grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Gesto, strumenti e controllo del calore */}
        <div className="space-y-5 lg:col-span-5">
          <section className="glass-strong space-y-4 rounded-3xl p-4 sm:p-5">
            <div className="space-y-1">
              <h2 className="font-serif text-xl font-bold leading-snug text-stone-900">{shortTitle(selected.title)}</h2>
              <p className="text-xs leading-relaxed text-stone-600">{selected.subtitle}</p>
            </div>
            <TechniqueClipPlayer key={selected.id} clip={clip} title={shortTitle(selected.title)} />
          </section>

          <section className="glass-strong space-y-3 rounded-3xl p-5">
            <h3 className="inline-flex items-center gap-2 text-sm font-bold text-stone-800">
              <Wrench className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
              {t('tech.tools_title')}
            </h3>
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {selected.toolsNeeded.map((tool) => (
                <li key={tool} className="rounded-full bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-text)]">
                  {tool}
                </li>
              ))}
            </ul>
            <p className="text-xs leading-relaxed text-stone-600">
              <span className="font-bold text-stone-800">{t('tech.flours')} </span>
              {selected.recommendedFlours}
            </p>
          </section>

          <section className="glass-dark space-y-3 rounded-3xl p-5">
            <h3 className="inline-flex items-center gap-2 text-sm font-bold">
              <Thermometer className="h-4 w-4" aria-hidden="true" />
              {t('tech.temp_friction')}
            </h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl bg-white/10 p-3">
                <p className="text-white/70">{t('tech.est_friction')}</p>
                <p className="mt-0.5 flex items-center gap-1 font-bold">
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                  {selected.temperatureAndFrictionControl.estimatedFriction}
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 p-3">
                <p className="text-white/70">{t('tech.overheat_risk')}</p>
                <p className="mt-0.5 font-bold">{selected.temperatureAndFrictionControl.overheatingRisk}</p>
              </div>
            </div>
            <ul className="m-0 list-disc space-y-1 pl-4 text-xs leading-relaxed text-white/85">
              {selected.temperatureAndFrictionControl.preventativeMeasures.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </section>
        </div>

        {/* Passaggi */}
        <ol className="stagger m-0 list-none space-y-3 p-0 lg:col-span-7" aria-label={t('tech.steps_aria')}>
          {selected.phases.map((phase, i) => (
            <li
              key={phase.stepNumber}
              style={{ ['--i' as string]: i }}
              className="glass-strong flex gap-4 rounded-3xl p-4 sm:p-5"
            >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent)] font-serif text-xl font-extrabold text-white shadow-md keep-light">
                {nf(phase.stepNumber)}
              </span>
              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <h3 className="font-serif text-lg font-bold leading-snug text-stone-900">{phase.title}</h3>
                  <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 border border-stone-300 px-2.5 py-1 text-xs font-bold text-stone-900">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {phase.duration}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-stone-700">{phase.description}</p>
                <p className="flex items-start gap-2 rounded-2xl bg-[var(--accent-soft)] p-3 text-xs leading-relaxed text-[var(--accent-text)]">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{phase.proTips}</span>
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
};
