/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { DoughDisciplinary } from '../types/dough';
import { ShieldCheck, BookOpen, ExternalLink, X, Award, Flame, Scale } from 'lucide-react';
import { translateFatType } from '../i18n/domainData';
import { useLocale } from '../i18n/LocaleProvider';
import { nf } from '../i18n/format';
import { t } from '../i18n/messages';

interface Props {
  disciplinary: DoughDisciplinary;
  variant?: 'inline_badge' | 'button' | 'card' | 'subtle_text';
  label?: string;
}

export const DisciplinaryBadgeModal: React.FC<Props> = ({ disciplinary, variant = 'button', label }) => {
  useLocale();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {variant === 'subtle_text' && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="text-left text-xs text-stone-500 hover:text-[var(--accent-text)] hover:underline transition cursor-pointer"
          title={t('disc.modal_btn')}
        >
          {label}
        </button>
      )}

      {variant === 'inline_badge' && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex max-w-full min-w-0 items-center gap-1.5 text-sm text-amber-800 hover:text-amber-950 font-medium hover:underline transition text-left"
          title={t('disc.modal_btn')}
        >
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
          <span className="min-w-0 truncate">{disciplinary.certifyingBody.split('&')[0]}</span>
          <BookOpen className="w-3 h-3 text-amber-700 shrink-0" />
        </button>
      )}

      {variant === 'button' && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-amber-800/20 bg-amber-50 hover:bg-amber-100/80 text-amber-900 px-3 py-1.5 text-sm font-semibold shadow-xs transition"
        >
          <ShieldCheck className="w-4 h-4 text-emerald-700" />
          <span>{t('disc.modal_btn')}</span>
        </button>
      )}

      {variant === 'card' && (
        <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/60 text-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-stone-900 font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{t('disc.source_certified')}</span>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="text-amber-900 hover:text-amber-950 font-medium underline flex items-center gap-1 shrink-0"
            >
              <span>{t('disc.view_disc')}</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
          <p className="mt-1.5 text-stone-600 line-clamp-2">
            {disciplinary.documentReference} · {disciplinary.certifyingBody}
          </p>
        </div>
      )}

      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-labelledby="disc-modal-title"
          >
          <div className="relative w-full max-w-2xl rounded-2xl bg-surface border border-stone-300 p-6 shadow-2xl text-stone-900 my-8">
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b border-stone-200">
              <div className="pr-6">
                <div className="flex items-center gap-2 text-xs font-medium text-emerald-700">
                  <ShieldCheck className="w-4 h-4" />
                  <span>{t('disc.official_doc')}</span>
                  <span>·</span>
                  <span>{disciplinary.regionalOrigin}</span>
                </div>
                <h3 id="disc-modal-title" className="text-xl font-bold text-stone-900 mt-1 font-serif">
                  {disciplinary.name}
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  {disciplinary.certifyingBody}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-1.5 text-stone-500 hover:text-stone-800 hover:bg-stone-100 transition"
                aria-label={t('disc.close_aria')}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="mt-5 space-y-5 text-xs text-stone-700 max-h-[70vh] overflow-y-auto pr-1">
              {/* Document Reference Box */}
              <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200">
                <div className="text-xs font-semibold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-amber-700" />
                  {t('disc.legal_ref')}
                </div>
                <p className="text-stone-800 font-medium mt-1 text-sm">
                  {disciplinary.documentReference}
                </p>
                {(disciplinary.officialYear || disciplinary.officialUrl) && (
                  <div className="flex items-center gap-3 mt-2 text-stone-600 text-xs">
                    {disciplinary.officialYear && (
                      <span>{t('disc.approval_year')} <strong>{disciplinary.officialYear}</strong></span>
                    )}
                    {disciplinary.officialYear && disciplinary.officialUrl && <span>·</span>}
                    {disciplinary.officialUrl && (
                      <a
                        href={disciplinary.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-amber-800 hover:underline flex items-center gap-1 font-semibold"
                      >
                        {t('disc.official_site')} <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}
              </div>

              {/* Description & History */}
              <div>
                <h4 className="text-xs font-bold text-stone-900 uppercase tracking-wide mb-1 text-amber-950">
                  {t('disc.identity')}
                </h4>
                <p className="leading-relaxed text-stone-700">
                  {disciplinary.historyAndTradition}
                </p>
                {disciplinary.festivalsAndCelebrations && (
                  <p className="mt-2 text-stone-600 bg-stone-100/80 p-2.5 rounded-lg border border-stone-200">
                    <strong className="text-stone-900">{t('disc.events')}</strong> {disciplinary.festivalsAndCelebrations}
                  </p>
                )}
              </div>

              {/* Strict Disciplinary Bounds */}
              <div>
                <h4 className="text-xs font-bold text-stone-900 uppercase tracking-wide mb-2 text-amber-950 flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-amber-800" />
                  {t('disc.balance_params')}
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="p-2.5 rounded-lg bg-stone-100 border border-stone-300">
                    <span className="text-xs text-stone-500 block uppercase font-medium">{t('disc.canon_hydro')}</span>
                    <span className="text-sm font-bold text-stone-900">
                      {nf(disciplinary.limits.hydrationMin)}% - {nf(disciplinary.limits.hydrationMax)}%
                    </span>
                    <span className="text-xs text-stone-500 block">{t('disc.default')}: {nf(disciplinary.limits.hydrationDefault)}%</span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-stone-100 border border-stone-300">
                    <span className="text-xs text-stone-500 block uppercase font-medium">{t('disc.salt_on_flour')}</span>
                    <span className="text-sm font-bold text-stone-900">
                      {nf(disciplinary.limits.saltMin)}% - {nf(disciplinary.limits.saltMax)}%
                    </span>
                    <span className="text-xs text-stone-500 block">{t('disc.default')}: {nf(disciplinary.limits.saltDefault)}%</span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-stone-100 border border-stone-300">
                    <span className="text-xs text-stone-500 block uppercase font-medium">{t('disc.fat_oil_lard')}</span>
                    <span className="text-sm font-bold text-stone-900">
                      {disciplinary.limits.fatDefault === 0
                        ? disciplinary.id === 'pane-altamura-dop' || disciplinary.id === 'pane-matera-igp'
                          ? t('disc.fat_not_included')
                          : t('disc.fat_forbidden')
                        : `${nf(disciplinary.limits.fatMin)}% - ${nf(disciplinary.limits.fatMax)}%`}
                    </span>
                    <span className="text-xs text-stone-500 block">{translateFatType(disciplinary.limits.fatType)}</span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-stone-100 border border-stone-300">
                    <span className="text-xs text-stone-500 block uppercase font-medium">
                      {disciplinary.id === 'cantucci-toscani' ? t('disc.piece_weight_typical') : t('disc.ball_weight_typical')}
                    </span>
                    <span className="text-sm font-bold text-stone-900">
                      {nf(disciplinary.limits.typicalBallWeightDefault)}g
                    </span>
                    <span className="text-xs text-stone-500 block">
                      {nf(disciplinary.limits.typicalBallWeightMin)}-{nf(disciplinary.limits.typicalBallWeightMax)}g
                    </span>
                  </div>
                </div>
              </div>

              {/* Flour Specifications */}
              <div className="p-3.5 rounded-xl bg-stone-100 border border-stone-300">
                <h4 className="text-xs font-bold text-stone-900 uppercase tracking-wide mb-1 text-amber-950">
                  {t('disc.flour_rheology')}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-2 text-stone-700">
                  <div>
                    <span className="text-xs text-stone-500 block">{t('disc.w_strength')}</span>
                    <span className="font-semibold text-stone-900">{disciplinary.flourRecommendations.wStrength}</span>
                  </div>
                  <div>
                    <span className="text-xs text-stone-500 block">{t('disc.pl_ratio')}</span>
                    <span className="font-semibold text-stone-900">{disciplinary.flourRecommendations.plRatio}</span>
                  </div>
                  <div>
                    <span className="text-xs text-stone-500 block">{t('disc.min_protein')}</span>
                    <span className="font-semibold text-stone-900">{nf(disciplinary.flourRecommendations.proteinPercent)}</span>
                  </div>
                </div>
                <p className="mt-2 text-stone-600 text-xs italic">
                  {disciplinary.flourRecommendations.notes}
                </p>
              </div>

              {/* Baking Parameters */}
              <div className="p-3.5 rounded-xl bg-orange-50/60 border border-orange-200/80">
                <div className="flex items-center gap-1.5 text-xs font-bold text-orange-950 uppercase tracking-wide mb-1">
                  <Flame className="w-4 h-4 text-orange-600" />
                  {t('disc.baking_params')}
                </div>
                <div className="flex flex-wrap items-baseline gap-4 mt-2">
                  <div>
                    <span className="text-xs text-stone-500 block">{t('disc.target_temp')}</span>
                    <span className="text-base font-bold text-stone-900">{nf(disciplinary.baking.targetTempCelsius)}°C</span>
                  </div>
                  <div>
                    <span className="text-xs text-stone-500 block">{t('disc.bake_time')}</span>
                    <span className="text-base font-bold text-stone-900">
                      {disciplinary.baking.timeSecondsMin < 120
                        ? disciplinary.baking.timeSecondsMin === disciplinary.baking.timeSecondsMax
                          ? `${nf(disciplinary.baking.timeSecondsMin)} ${t('disc.sec')}`
                          : `${nf(disciplinary.baking.timeSecondsMin)}-${nf(disciplinary.baking.timeSecondsMax)} ${t('disc.sec')}`
                        : disciplinary.baking.timeSecondsMin === disciplinary.baking.timeSecondsMax
                          ? `${nf(Math.round(disciplinary.baking.timeSecondsMin / 60))} ${t('disc.min')}`
                          : `${nf(Math.round(disciplinary.baking.timeSecondsMin / 60))}-${nf(Math.round(disciplinary.baking.timeSecondsMax / 60))} ${t('disc.min')}`}
                    </span>
                  </div>
                  <div className="flex-1 min-w-[200px]">
                    <span className="text-xs text-stone-500 block">{t('disc.oven_support')}</span>
                    <span className="text-xs font-medium text-stone-800">{disciplinary.baking.ovenType}</span>
                  </div>
                </div>
                <p className="mt-2 text-xs text-stone-600">
                  {disciplinary.baking.notes}
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-6 pt-3 border-t border-stone-200 flex justify-end">
              <button
                onClick={() => setIsOpen(false)}
                className="rounded-xl bg-[#915F18] hover:bg-[#744C1A] text-white px-5 py-2 text-sm font-semibold transition keep-light"
              >
                {t('disc.close_btn')}
              </button>
            </div>
          </div>
        </div>,
          document.body
        )}
    </>
  );
};
