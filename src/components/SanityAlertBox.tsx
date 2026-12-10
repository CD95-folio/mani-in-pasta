/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { SanityCheckWarning } from '../types/dough';
import { AlertTriangle, AlertCircle, Info, CheckCircle2 } from 'lucide-react';
import { t } from '../i18n/messages';

interface Props {
  warnings: SanityCheckWarning[];
}

export const SanityAlertBox: React.FC<Props> = ({ warnings }) => {
  if (warnings.length === 0) {
    return (
      <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50/80 border border-emerald-200/80 text-emerald-900 text-xs font-medium">
        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
        <span>{t('calc.sanity.passed')}</span>
      </div>
    );
  }

  const hasErrors = warnings.some((w) => w.severity === 'error');

  return (
    <div className={`p-4 rounded-xl border ${hasErrors ? 'bg-rose-50/80 border-rose-200' : 'bg-amber-50/80 border-amber-200'} space-y-3`}>
      <div className="flex items-center gap-2">
        {hasErrors ? (
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
        ) : (
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
        )}
        <h4 className={`text-xs font-bold uppercase tracking-wider ${hasErrors ? 'text-rose-900' : 'text-amber-900'}`}>
          {t('calc.sanity.check')} {warnings.length} {warnings.length === 1 ? t('calc.sanity.warning_single') : t('calc.sanity.warning_multi')}
        </h4>
      </div>

      <div className="space-y-2">
        {warnings.map((w) => {
          const isErr = w.severity === 'error';
          const isWarn = w.severity === 'warning';
          return (
            <div
              key={w.id}
              className={`p-3 rounded-lg text-xs leading-relaxed ${
                isErr
                  ? 'bg-rose-100/70 border border-rose-300/80 text-rose-950'
                  : isWarn
                  ? 'bg-amber-100/70 border border-amber-300/80 text-amber-950'
                  : 'bg-blue-50 border border-blue-200 text-blue-950'
              }`}
            >
              <div className="font-semibold flex items-center gap-1.5 mb-1">
                {isErr ? (
                  <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                ) : isWarn ? (
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                ) : (
                  <Info className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                )}
                <span>{w.title}</span>
              </div>
              <p className="opacity-90">{w.message}</p>
              {w.suggestedAction && (
                <p className="mt-1.5 font-medium text-xs opacity-95">
                  <span className="font-bold">{t('calc.sanity.action_prefix')} </span>
                  {w.suggestedAction}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
