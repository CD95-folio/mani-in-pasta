/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DoughDisciplinary } from '../types/dough';
import { ShieldCheck, Award, ExternalLink } from 'lucide-react';
import { useLocale } from '../i18n/LocaleProvider';
import { t } from '../i18n/messages';

interface Props {
  disciplinary: DoughDisciplinary;
  className?: string;
  compact?: boolean;
  align?: 'left' | 'right' | 'center' | string;
}

export const CertifiedBadgeTooltip: React.FC<Props> = ({
  disciplinary,
  className = '',
  compact = false,
  align = 'left',
}) => {
  useLocale();
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className={`relative inline-block ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        setIsHovered((prev) => !prev);
      }}
    >
      <button
        type="button"
        aria-label={t('calc.cert.aria', { body: disciplinary.certifyingBody })}
        className={`inline-flex items-center gap-1.5 rounded-full font-bold transition shadow-xs cursor-help ${
          compact
            ? 'px-2 py-0.5 text-sm bg-surface-90 backdrop-blur-sm text-emerald-800 border border-emerald-600/40 hover:bg-surface'
            : 'px-2.5 py-1 text-sm bg-[#344728]/10 text-emerald-950 border border-emerald-700/30 hover:bg-[#344728]/15'
        }`}
      >
        <ShieldCheck className={`${compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} text-emerald-700 shrink-0`} />
        <span className="truncate max-w-[130px] sm:max-w-[160px]">
          {disciplinary.id === 'focaccia-barese'
            ? compact
              ? t('calc.cert.badge_trad_compact')
              : t('calc.cert.badge_trad')
            : compact
              ? t('calc.cert.badge_compact')
              : t('calc.cert.badge')}
        </span>
      </button>

      {/* Floating Tooltip with full source info */}
      {isHovered && (
        <div
          role="tooltip"
          className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-72 sm:w-80 p-3.5 rounded-2xl bg-[#4A3226] text-stone-100 text-xs shadow-2xl border border-amber-900/40 animate-in fade-in zoom-in-95 duration-150 pointer-events-auto keep-light"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-2 pb-2 border-b border-stone-700/60 text-emerald-400 font-bold text-xs">
            <Award className="w-4 h-4 text-emerald-400" />
            <span>
              {disciplinary.id === 'focaccia-barese' ? t('calc.cert.source_trad') : t('calc.cert.source')}
            </span>
          </div>

          <div className="pt-2 space-y-1.5">
            <div className="font-serif font-black text-amber-200 text-sm leading-snug">
              {disciplinary.certifyingBody}
            </div>

            <div className="text-xs text-stone-200 leading-relaxed">
              <span className="font-semibold text-stone-300">{t('calc.cert.ref')} </span>
              {disciplinary.documentReference}
            </div>

            {(disciplinary.officialYear || disciplinary.officialUrl) && (
              <div className="flex items-center justify-between pt-1 text-xs text-stone-300 border-t border-stone-800/80 mt-2">
                {disciplinary.officialYear ? (
                  <span>{t('calc.cert.year')} {disciplinary.officialYear}</span>
                ) : (
                  <span />
                )}
                {disciplinary.officialUrl && (
                  <a
                    href={disciplinary.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-400 hover:text-amber-300 font-semibold inline-flex items-center gap-0.5"
                  >
                    <span>{t('calc.cert.website')}</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Tiny arrow */}
          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-[var(--mip-impasto-950)]" />
        </div>
      )}
    </div>
  );
};
