/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { BAKER_GLOSSARY, GlossaryTerm } from '../data/glossaryDatabase';
import { getLocalizedGlossaryTerm } from '../i18n/domainData';
import { t } from '../i18n/messages';
import { Info, X, Lightbulb } from 'lucide-react';

interface Props {
  termKey: keyof typeof BAKER_GLOSSARY | string;
  customLabel?: string;
  className?: string;
}

export const InfoTooltip: React.FC<Props> = ({ termKey, customLabel, className = '' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const termData: GlossaryTerm | undefined = getLocalizedGlossaryTerm(String(termKey));

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  if (!termData) {
    return customLabel ? <span>{customLabel}</span> : null;
  }

  return (
    <span ref={containerRef} className={`relative inline-flex items-center gap-1 ${className}`}>
      {customLabel && <span>{customLabel}</span>}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={t('info.aria', { term: termData.term })}
        aria-expanded={isOpen}
        className="inline-flex items-center justify-center text-amber-800 hover:text-amber-950 p-0.5 rounded-full hover:bg-amber-100 transition focus:outline-none focus:ring-1 focus:ring-amber-500"
      >
        <Info className="w-3.5 h-3.5" />
      </button>

      {isOpen && (
        <div
          role="tooltip"
          className="absolute z-50 left-1/2 -translate-x-1/2 top-full mt-1.5 w-72 sm:w-80 rounded-xl bg-[#523C30] border border-stone-800 p-3.5 text-stone-200 text-xs shadow-2xl animate-in fade-in zoom-in-95 duration-150 keep-light"
        >
          <div className="flex items-start justify-between pb-1.5 border-b border-stone-800">
            <span className="font-bold text-amber-300 font-serif text-sm">
              {termData.term}
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label={t('info.close_aria')}
              className="text-stone-300 hover:text-white p-0.5 rounded"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="mt-2 text-stone-200 leading-relaxed font-normal">
            {termData.detailedExplanation}
          </p>

          {termData.proTip && (
            <div className="mt-2.5 p-2 rounded-lg bg-[#5B4538]/90 border border-amber-900/40 text-xs text-amber-200 flex items-start gap-1.5 keep-light">
              <Lightbulb className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span><strong>{t('info.protip')} </strong>{termData.proTip}</span>
            </div>
          )}
        </div>
      )}
    </span>
  );
};
