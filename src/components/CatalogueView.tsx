/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { getLocalizedAllStyles } from '../i18n/domainData';
import { useLocale } from '../i18n/LocaleProvider';
import { DoughDisciplinary, DoughStyleId } from '../types/dough';
import { BookOpen, Video, ArrowRight, Eye, MapPin, ExternalLink, Play } from 'lucide-react';
import { DisciplinaryBadgeModal } from './DisciplinaryBadgeModal';
import { nf } from '../i18n/format';
import { t } from '../i18n/messages';

interface Props {
  onLoadStyleInCalculator: (styleId: DoughStyleId) => void;
}

export const CatalogueView: React.FC<Props> = ({ onLoadStyleInCalculator }) => {
  useLocale();
  const allStyles = getLocalizedAllStyles();
  const [selectedStyleId, setSelectedStyleId] = useState<DoughStyleId>('napoletana-avpn');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredStyles = allStyles.filter((s) => {
    const q = searchQuery.toLowerCase();
    const matchesQ =
      s.name.toLowerCase().includes(q) ||
      s.regionalOrigin.toLowerCase().includes(q) ||
      s.certifyingBody.toLowerCase().includes(q);
    const matchesCat = selectedCategory === 'all' || s.category === selectedCategory;
    return matchesQ && matchesCat;
  });

  const activeStyle: DoughDisciplinary =
    allStyles.find((s) => s.id === selectedStyleId) || filteredStyles[0] || allStyles[0];

  return (
    <div className="space-y-6">
      {/* Search and Header */}
      <div className="p-5 rounded-2xl bg-surface border border-stone-200 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-900 uppercase tracking-wider">
              <BookOpen className="w-4 h-4 text-amber-700" />
              <span>{t('cat.badge')}</span>
            </div>
            <h3 className="text-xl font-bold text-stone-900 mt-1 font-serif">
              {t('cat.title_page')}
            </h3>
            <p className="text-xs text-stone-600 mt-0.5">
              {nf(allStyles.length)} {t('cat.sub_page')}
            </p>
          </div>

          <div className="w-full sm:w-64 shrink-0">
            <input
              type="text"
              placeholder={t('cat.search_input')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-stone-300 bg-stone-100 px-3 py-2 text-sm font-medium text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="pt-3 border-t border-stone-200 flex flex-wrap items-center gap-1.5 text-xs">
          {[
            { id: 'all', label: t('cat.all_types') },
            { id: 'Pizzeria & Rosticceria', label: t('cat.pizzeria') },
            { id: 'Focacce & Pani Regionali', label: t('cat.focaccia_bread') },
            { id: 'Pasticceria Tradizionale & Sfoglia', label: t('cat.pastry') },
            { id: 'Grandi Lievitati', label: t('cat.grand_yeasted') },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1 rounded-xl font-bold transition text-sm ${
                selectedCategory === cat.id
                  ? 'bg-[#744C1A] text-white shadow-xs keep-light'
                  : 'bg-stone-100 border border-stone-300 text-stone-900 hover:bg-stone-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Layout: Thumbnails Left, Rich Dossier Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left List of Regional Styles */}
        <div className="lg:col-span-4 space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-stone-700 px-1">
            {t('cat.select_style')} ({nf(filteredStyles.length)})
          </h4>

          <div className="space-y-2 max-h-[750px] overflow-y-auto pr-1">
            {filteredStyles.map((style) => {
              const isSelected = style.id === activeStyle.id;
              return (
                <button
                  key={style.id}
                  onClick={() => setSelectedStyleId(style.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition ${
                    isSelected
                      ? 'bg-amber-50/90 border-amber-400 ring-2 ring-amber-200/50 shadow-xs'
                      : 'bg-surface border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-stone-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-amber-700" />
                      <span>{style.regionalOrigin.split('(')[0]}</span>
                    </span>
                    <span className="font-semibold text-amber-900">
                      {nf(style.limits.hydrationDefault)}% {t('cat.hydro_short')}
                    </span>
                  </div>
                  <h5 className="text-sm font-bold text-stone-900 mt-1 font-serif">
                    {style.name}
                  </h5>
                  <p className="text-xs text-stone-600 line-clamp-1 mt-0.5">
                    {style.shortDescription}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Full Interactive Multimedia Dossier */}
        <div className="lg:col-span-8 space-y-6">
          <div className="p-6 rounded-2xl bg-surface border border-stone-200 shadow-xs space-y-6">
            {/* Top Bar with Quick Action */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-stone-200">
              <div>
                <div className="flex items-center gap-2 text-xs text-stone-500 font-medium">
                  <span className="flex items-center gap-1 text-amber-800 font-semibold">
                    <MapPin className="w-3.5 h-3.5" />
                    {activeStyle.regionalOrigin}
                  </span>
                  <span>·</span>
                  <span>{t('cat.certified_by')} {activeStyle.certifyingBody.split('&')[0]}</span>
                </div>
                <h3 className="text-2xl font-bold text-stone-900 mt-1 font-serif">
                  {activeStyle.name}
                </h3>
                <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                  {activeStyle.shortDescription}
                </p>
              </div>

              <div className="flex flex-col sm:items-end gap-2 shrink-0">
                <button
                  onClick={() => onLoadStyleInCalculator(activeStyle.id)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#915F18] hover:bg-[#744C1A] text-white px-4 py-2 text-sm font-bold shadow-xs transition hover:scale-[1.02] active:scale-[0.98] keep-light"
                >
                  <span>{t('cat.open_calc')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <DisciplinaryBadgeModal disciplinary={activeStyle} variant="button" />
              </div>
            </div>

            {/* History, Origins & Celebrations */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-900 text-amber-950">
                {t('cat.history')}
              </h4>
              <p className="text-xs text-stone-700 leading-relaxed">
                {activeStyle.historyAndTradition}
              </p>
              {activeStyle.festivalsAndCelebrations && (
                <div className="p-3 rounded-xl bg-stone-100 border border-stone-300 text-xs text-stone-800">
                  <strong className="text-stone-900">{t('cat.festivals')} </strong>
                  <span>{activeStyle.festivalsAndCelebrations}</span>
                </div>
              )}
            </div>

            {/* Sensory Profile (Descrizione Sensoriale Approfondita) */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-900 text-amber-950 flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-amber-700" />
                <span>{t('cat.sensory')}</span>
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200/80">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-900 block mb-1">
                    {t('cat.visual')}
                  </span>
                  <p className="text-xs text-stone-800 leading-relaxed">
                    {activeStyle.sensoryProfile.visualAppearance}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200/80">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-900 block mb-1">
                    {t('cat.texture')}
                  </span>
                  <p className="text-xs text-stone-800 leading-relaxed">
                    {activeStyle.sensoryProfile.biteAndTexture}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200/80">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-900 block mb-1">
                    {t('cat.aroma')}
                  </span>
                  <p className="text-xs text-stone-800 leading-relaxed">
                    {activeStyle.sensoryProfile.aromaAndFlavour}
                  </p>
                </div>
              </div>
            </div>

            {/* Disciplinary Specs Summary */}
            <div className="p-4 rounded-xl bg-stone-100 border border-stone-300 text-xs">
              <div className="text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
                {t('cat.specs')}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <span className="text-xs text-stone-500 block">{t('cat.spec_hydro')}</span>
                  <span className="font-bold text-stone-900">{nf(activeStyle.limits.hydrationMin)}% - {nf(activeStyle.limits.hydrationMax)}%</span>
                </div>
                <div>
                  <span className="text-xs text-stone-500 block">{t('cat.spec_flour')}</span>
                  <span className="font-bold text-stone-900">{activeStyle.flourRecommendations.wStrength}</span>
                </div>
                <div>
                  <span className="text-xs text-stone-500 block">{t('cat.spec_oven')}</span>
                  <span className="font-bold text-stone-900">{nf(activeStyle.baking.targetTempCelsius)}°C</span>
                </div>
                <div>
                  <span className="text-xs text-stone-500 block">{t('cat.spec_bake_time')}</span>
                  <span className="font-bold text-stone-900">
                    {activeStyle.baking.timeSecondsMin < 120
                      ? `${nf(activeStyle.baking.timeSecondsMin)}-${nf(activeStyle.baking.timeSecondsMax)}s`
                      : `${nf(Math.round(activeStyle.baking.timeSecondsMin / 60))}m`}
                  </span>
                </div>
              </div>
            </div>

            {/* Official Multimedia Section (YouTube Masterclasses & Reportage) */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-900 text-amber-950">
                <Video className="w-4 h-4 text-red-600" />
                <span>{t('cat.video_title')}</span>
              </div>
              <p className="text-xs text-stone-600">
                {t('cat.video_sub')}
              </p>

              <div className="space-y-2.5">
                {activeStyle.videoTutorials.map((vid, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-surface border border-stone-200 hover:border-red-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs transition"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-100 text-red-600 shrink-0">
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-stone-900">
                          {vid.title}
                        </h5>
                        <span className="text-xs text-stone-500 font-medium block">
                          {t('cat.channel')} {vid.channel}
                        </span>
                        <p className="text-xs text-stone-600 mt-0.5">
                          {vid.notes}
                        </p>
                      </div>
                    </div>

                    <a
                      href={vid.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg bg-red-50 hover:bg-red-100 text-red-700 px-3 py-1.5 text-xs font-semibold shrink-0 transition"
                    >
                      <span>{t('cat.watch_yt')}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
