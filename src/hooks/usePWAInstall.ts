/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

/** Rileva se il sito è aperto dalla versione installata (standalone / TWA / iOS Home Screen). */
export function isStandaloneDisplayMode(params: {
  matchStandalone: boolean;
  matchFullscreen?: boolean;
  matchMinimalUi?: boolean;
  navigatorStandalone?: boolean;
  referrer?: string;
}): boolean {
  return Boolean(
    params.matchStandalone ||
      params.matchFullscreen ||
      params.matchMinimalUi ||
      params.navigatorStandalone === true ||
      (params.referrer && params.referrer.startsWith('android-app://'))
  );
}

/** Rileva iPhone, iPod e iPad (incluso iPadOS 13+ che espone userAgent Macintosh). */
export function detectIOSDevice(
  userAgent: string,
  platform = '',
  maxTouchPoints = 0
): boolean {
  const ua = userAgent.toLowerCase();
  return /iphone|ipad|ipod/.test(ua) || (platform === 'MacIntel' && maxTouchPoints > 1);
}

/** Rileva smartphone e tablet Android. */
export function detectAndroidDevice(userAgent: string): boolean {
  return /android/.test(userAgent.toLowerCase());
}

function readIsInstalled(): boolean {
  if (typeof window === 'undefined') return false;
  return isStandaloneDisplayMode({
    matchStandalone: window.matchMedia?.('(display-mode: standalone)').matches ?? false,
    matchFullscreen: window.matchMedia?.('(display-mode: fullscreen)').matches ?? false,
    matchMinimalUi: window.matchMedia?.('(display-mode: minimal-ui)').matches ?? false,
    navigatorStandalone: (window.navigator as unknown as { standalone?: boolean }).standalone,
    referrer: typeof document !== 'undefined' ? document.referrer : '',
  });
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => readIsInstalled());
  const [isIOS, setIsIOS] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? detectIOSDevice(
          window.navigator.userAgent,
          window.navigator.platform,
          window.navigator.maxTouchPoints ?? 0
        )
      : false
  );
  const [isAndroid, setIsAndroid] = useState<boolean>(() =>
    typeof window !== 'undefined' ? detectAndroidDevice(window.navigator.userAgent) : false
  );

  useEffect(() => {
    setIsInstalled(readIsInstalled());
    setIsIOS(
      detectIOSDevice(
        window.navigator.userAgent,
        window.navigator.platform,
        window.navigator.maxTouchPoints ?? 0
      )
    );
    setIsAndroid(detectAndroidDevice(window.navigator.userAgent));

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    const standaloneQuery = window.matchMedia?.('(display-mode: standalone)');
    const handleDisplayModeChange = () => {
      setIsInstalled(readIsInstalled());
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    standaloneQuery?.addEventListener?.('change', handleDisplayModeChange);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      standaloneQuery?.removeEventListener?.('change', handleDisplayModeChange);
    };
  }, []);

  const install = async (): Promise<boolean> => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: !!deferredPrompt,
    isInstalled,
    isIOS,
    isAndroid,
    install,
  };
}
