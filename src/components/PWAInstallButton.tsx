/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Download, MoreVertical, PlusSquare, Share2, Smartphone, X } from 'lucide-react';
import { useLocale } from '../i18n/LocaleProvider';
import { t } from '../i18n/messages';
import { useEffectiveDark as useIsDarkTheme } from '../utils/theme';
import { assetUrl } from '../config/hosting';

const WIDGET_DISMISSED_KEY = 'mip_pwa_widget_dismissed';

interface GuideModalProps {
  open: boolean;
  onClose: () => void;
  isIOS: boolean;
  isAndroid: boolean;
  isInstallable: boolean;
  isDark: boolean;
  onNativeInstall: () => Promise<void>;
}

const PWAInstallGuideModal: React.FC<GuideModalProps> = ({
  open,
  onClose,
  isIOS,
  isAndroid,
  isInstallable,
  isDark,
  onNativeInstall,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const showIOSBlock = isIOS || !isAndroid;
  const showAndroidBlock = isAndroid || !isIOS;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-guide-modal-title"
      onClick={onClose}
    >
      <div
        className="view-enter w-full max-w-md rounded-3xl glass-strong border border-stone-300/70 p-5 sm:p-6 shadow-2xl text-stone-900 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-stone-300/60">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-stone-100 border border-stone-300">
              <img
                src={assetUrl(isDark ? 'logo/mip-simbolo-invertito.svg' : 'logo/mip-simbolo-colore.svg')}
                alt=""
                width="26"
                height="26"
                className="h-6 w-6 shrink-0"
              />
            </div>
            <div className="min-w-0">
              <h3 id="pwa-guide-modal-title" className="font-serif text-lg font-extrabold text-stone-900 leading-snug">
                {t('pwa.guide_title')}
              </h3>
              <p className="text-xs text-stone-600 leading-snug mt-0.5">
                {t('pwa.guide_intro')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition shrink-0"
            aria-label={t('common.close')}
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-3 text-xs sm:text-sm text-stone-800 leading-relaxed">
          {showIOSBlock && (
            <div className="rounded-2xl bg-stone-100 border border-stone-300 p-3.5 space-y-2.5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-[var(--accent-text)]" aria-hidden="true" />
                <span>{t('pwa.guide_ios_hdr')}</span>
              </p>
              <div className="flex items-start gap-2.5">
                <Share2 className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-xs sm:text-sm text-stone-900">{t('pwa.ios_step1')}</p>
              </div>
              <div className="flex items-start gap-2.5">
                <PlusSquare className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-xs sm:text-sm text-stone-900">{t('pwa.ios_step2')}</p>
              </div>
            </div>
          )}

          {showAndroidBlock && (
            <div className="rounded-2xl bg-stone-100 border border-stone-300 p-3.5 space-y-2.5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-[var(--accent-text)]" aria-hidden="true" />
                <span>{t('pwa.guide_android_hdr')}</span>
              </p>
              <div className="flex items-start gap-2.5">
                <MoreVertical className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-xs sm:text-sm text-stone-900">{t('pwa.guide_android_step1')}</p>
              </div>
              <div className="flex items-start gap-2.5">
                <PlusSquare className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-xs sm:text-sm text-stone-900">{t('pwa.guide_android_step2')}</p>
              </div>
            </div>
          )}

          <p className="text-xs text-stone-600">{t('pwa.ios_offline')}</p>
        </div>

        <div className="flex flex-col gap-2 pt-1">
          {isInstallable && (
            <button
              type="button"
              onClick={onNativeInstall}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:brightness-110 keep-light"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{t('pwa.guide_install_now')}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl border border-stone-300 bg-stone-100 hover:bg-stone-200 text-stone-900 font-bold py-2.5 text-sm transition"
          >
            {t('pwa.ios_got_it')}
          </button>
        </div>
      </div>
    </div>
  );
};

/** Pulsante compatto in testata quando il browser espone l'installazione nativa immediata. */
export const PWAInstallButton: React.FC = () => {
  useLocale();
  const { isInstallable, isInstalled, install } = usePWAInstall();

  if (isInstalled || !isInstallable) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={install}
      aria-label={t('pwa.install')}
      title={t('pwa.install')}
      className="inline-flex h-9 sm:h-10 shrink-0 items-center gap-1.5 rounded-xl bg-[var(--accent)] text-white px-2.5 sm:px-3 text-xs sm:text-sm font-bold shadow-sm transition hover:brightness-110 active:scale-95 whitespace-nowrap keep-light"
    >
      <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span className="hidden md:inline">{t('pwa.install')}</span>
    </button>
  );
};

/** Richiamo flottante tipo widget per aggiungere l'app alla schermata Home (iPhone, iPad, tablet e Android). */
export const PWAInstallWidget: React.FC<{
  guideOpen?: boolean;
  onGuideOpenChange?: (open: boolean) => void;
}> = ({ guideOpen, onGuideOpenChange }) => {
  useLocale();
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const isDark = useIsDarkTheme();
  const [internalShowGuide, setInternalShowGuide] = useState(false);
  const showGuide = guideOpen !== undefined ? guideOpen : internalShowGuide;
  const setShowGuide = (next: boolean) => {
    setInternalShowGuide(next);
    onGuideOpenChange?.(next);
  };
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return typeof window !== 'undefined' && window.sessionStorage.getItem(WIDGET_DISMISSED_KEY) === '1';
    } catch {
      return false;
    }
  });

  if (isInstalled) {
    return null;
  }

  const handleOpenAction = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) {
        setShowGuide(true);
      }
      return;
    }
    setShowGuide(true);
  };

  const handleNativeInstallFromModal = async () => {
    const accepted = await install();
    if (accepted) {
      setShowGuide(false);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(WIDGET_DISMISSED_KEY, '1');
    } catch {
      // ignore storage unavailability
    }
  };

  return (
    <>
      {!dismissed && (
        <div
          role="region"
          aria-label={t('pwa.widget_aria')}
          className="view-enter fixed bottom-[5.25rem] right-3 sm:right-5 lg:bottom-5 lg:right-5 z-30 flex items-center gap-1 rounded-2xl glass-strong border border-stone-300/75 p-1.5 shadow-xl"
        >
          <button
            type="button"
            onClick={handleOpenAction}
            aria-label={t('pwa.widget_aria')}
            className="inline-flex items-center gap-2 rounded-xl px-2 py-1 text-left transition hover:bg-stone-100 active:scale-[0.98]"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-stone-100 border border-stone-300">
              <img
                src={assetUrl(isDark ? 'logo/mip-simbolo-invertito.svg' : 'logo/mip-simbolo-colore.svg')}
                alt=""
                width="20"
                height="20"
                className="h-5 w-5 shrink-0"
              />
            </span>
            <span className="text-xs sm:text-sm font-bold text-stone-900 whitespace-nowrap">
              {t('pwa.widget_btn')}
            </span>
            <PlusSquare className="w-4 h-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label={t('pwa.widget_close')}
            title={t('pwa.widget_close')}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-stone-600 transition hover:bg-stone-100 hover:text-stone-900"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <PWAInstallGuideModal
        open={showGuide}
        onClose={() => setShowGuide(false)}
        isIOS={isIOS}
        isAndroid={isAndroid}
        isInstallable={isInstallable}
        isDark={isDark}
        onNativeInstall={handleNativeInstallFromModal}
      />
    </>
  );
};
