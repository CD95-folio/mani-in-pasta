/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { PWAInstallButton } from './PWAInstallButton';
import { LanguageSelector } from './LanguageSelector';
import { ThemeToggle } from './ThemeToggle';
import { useEffectiveDark } from '../utils/theme';
import { assetUrl } from '../config/hosting';
import {
  Home,
  Scale,
  Clock,
  Wheat,
  Utensils,
  Hand,
  BookOpen,
  BookmarkCheck,
  Menu,
  X,
  Info,
  ShieldCheck,
  PlusSquare,
} from 'lucide-react';
import { t } from '../i18n/messages';
import { usePWAInstall } from '../hooks/usePWAInstall';

export type ActiveTab =
  | 'home'
  | 'calculator'
  | 'schedule'
  | 'sourdough'
  | 'toppings'
  | 'techniques'
  | 'catalogue'
  | 'saved'
  | 'about'
  | 'privacy';

interface Props {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  savedCount: number;
  onOpenInstallGuide?: () => void;
}

type NavItem = { id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }> };

export const Header: React.FC<Props> = ({ activeTab, onSelectTab, savedCount, onOpenInstallGuide }) => {
  const [moreOpen, setMoreOpen] = useState(false);
  const [desktopMenuOpen, setDesktopMenuOpen] = useState(false);
  const desktopMenuRef = useRef<HTMLDivElement>(null);
  const { isInstalled } = usePWAInstall();

  const isDark = useEffectiveDark();

  // Gestione chiusura menù desktop con click esterno o tasto Escape
  useEffect(() => {
    if (!desktopMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (desktopMenuRef.current && !desktopMenuRef.current.contains(e.target as Node)) {
        setDesktopMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDesktopMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [desktopMenuOpen]);

  // Voci principali sempre visibili (Desktop & Mobile)
  const primary: NavItem[] = [
    { id: 'home', label: t('nav.home'), icon: Home },
    { id: 'calculator', label: t('nav.calculator'), icon: Scale },
    { id: 'schedule', label: t('nav.schedule'), icon: Clock },
    { id: 'sourdough', label: t('nav.sourdough'), icon: Wheat },
  ];

  // Voci secondarie nel sottomenù hamburger per liberare spazio su PC
  const secondary: NavItem[] = [
    { id: 'techniques', label: t('nav.techniques'), icon: Hand },
    { id: 'toppings', label: t('nav.toppings'), icon: Utensils },
    { id: 'catalogue', label: t('nav.catalogue'), icon: BookOpen },
    { id: 'saved', label: `${t('nav.saved')}${savedCount > 0 ? ` (${savedCount})` : ''}`, icon: BookmarkCheck },
  ];

  const infoItems: NavItem[] = [
    { id: 'about', label: t('about.link'), icon: Info },
    { id: 'privacy', label: t('privacy.link'), icon: ShieldCheck },
  ];

  const isSecondaryActive = secondary.some((i) => i.id === activeTab) || infoItems.some((i) => i.id === activeTab);

  const go = (tab: ActiveTab) => {
    setMoreOpen(false);
    setDesktopMenuOpen(false);
    onSelectTab(tab);
  };

  return (
    <>
      {/* Barra in alto per PC e desktop con layout pulito e menù ad hamburger */}
      <header className="sticky top-0 z-40 px-2.5 pt-2.5 sm:px-5 sm:pt-3 overflow-x-clip">
        <div className="glass-strong mx-auto flex max-w-7xl items-center justify-between lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-center gap-2 sm:gap-3 rounded-2xl px-2.5 py-1.5 sm:px-3.5 sm:py-2">
          <button
            type="button"
            onClick={() => go('home')}
            className="group flex min-w-0 shrink items-center gap-2 text-left transition-transform duration-300 hover:scale-[1.02] active:scale-95 lg:justify-self-start"
            aria-label={t('header.logo_aria')}
          >
            <img
              src={assetUrl(isDark ? 'logo/mip-simbolo-invertito.svg' : 'logo/mip-simbolo-colore.svg')}
              alt=""
              width="36"
              height="36"
              className="h-8 w-8 sm:h-9 sm:w-9 shrink-0"
            />
            <span className="truncate font-serif font-black text-base sm:text-lg text-stone-900 tracking-tight whitespace-nowrap">
              Mani in Pasta
            </span>
          </button>

          {/* Navigazione Desktop essenziale con menù ad hamburger per le sezioni secondarie */}
          <nav className="hidden items-center gap-1 xl:gap-1.5 lg:flex lg:justify-self-center min-w-0" aria-label={t('header.nav_aria')}>
            {primary.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => go(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 xl:px-3 xl:py-2 text-xs xl:text-sm font-bold transition-all duration-200 whitespace-nowrap ${
                    isActive
                      ? 'bg-[var(--accent)] text-white shadow-md keep-light'
                      : 'text-stone-700 hover:bg-black/5 hover:text-stone-950'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            {/* Menù a tendina ad hamburger su PC */}
            <div className="relative shrink-0" ref={desktopMenuRef}>
              <button
                type="button"
                onClick={() => setDesktopMenuOpen((v) => !v)}
                aria-expanded={desktopMenuOpen}
                aria-haspopup="menu"
                className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 xl:px-3 xl:py-2 text-xs xl:text-sm font-bold transition-all duration-200 whitespace-nowrap ${
                  isSecondaryActive
                    ? 'bg-[var(--accent)] text-white shadow-md keep-light'
                    : desktopMenuOpen
                    ? 'bg-black/10 text-stone-950'
                    : 'text-stone-700 hover:bg-black/5 hover:text-stone-950'
                }`}
              >
                {desktopMenuOpen ? (
                  <X className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Menu className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{t('nav.more')}</span>
                {savedCount > 0 && !isSecondaryActive && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--accent)] px-1.5 text-xs font-black text-white keep-light">
                    {savedCount}
                  </span>
                )}
              </button>

              {desktopMenuOpen && (
                <div
                  role="menu"
                  className="view-enter absolute right-0 top-full mt-2 w-64 overflow-hidden rounded-2xl glass-strong p-2 shadow-2xl border border-stone-300/40 z-50 animate-in fade-in zoom-in-95"
                >
                  <div className="space-y-1">
                    {secondary.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="menuitem"
                          onClick={() => go(item.id)}
                          className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                            isActive
                              ? 'bg-[var(--accent)] text-white keep-light'
                              : 'text-stone-800 hover:bg-black/5'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon className="h-4 w-4" aria-hidden="true" />
                            <span>{item.label}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="my-2 border-t border-stone-300/40" />

                  <div className="space-y-1">
                    {infoItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="menuitem"
                          onClick={() => go(item.id)}
                          className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                            isActive
                              ? 'bg-[var(--accent)] text-white keep-light'
                              : 'text-stone-600 hover:bg-black/5 hover:text-stone-900'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                    {!isInstalled && onOpenInstallGuide && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setDesktopMenuOpen(false);
                          onOpenInstallGuide();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-stone-600 hover:bg-black/5 hover:text-stone-900 transition"
                      >
                        <PlusSquare className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t('pwa.menu_add_app')}</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 lg:justify-self-end">
            <ThemeToggle />
            <LanguageSelector />
            <PWAInstallButton />
          </div>
        </div>
      </header>

      {/* Barra in basso su telefono e tablet, con 4 voci principali + Altro */}
      <nav
        className="glass-strong safe-bottom fixed inset-x-0 bottom-0 z-40 rounded-t-3xl px-2 pt-2 lg:hidden"
        aria-label={t('header.nav_aria')}
      >
        {moreOpen && (
          <div className="view-enter absolute bottom-full right-3 mb-2 w-64 overflow-hidden rounded-2xl glass-strong p-2 shadow-2xl border border-stone-300/40">
            <div className="space-y-1">
              {secondary.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => go(item.id)}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                      isActive ? 'bg-[var(--accent)] text-white keep-light' : 'text-stone-800 hover:bg-black/5'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="my-2 border-t border-stone-300/40" />

            <div className="space-y-1">
              {infoItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => go(item.id)}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      isActive ? 'bg-[var(--accent)] text-white keep-light' : 'text-stone-600 hover:bg-black/5'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
              {!isInstalled && onOpenInstallGuide && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMoreOpen(false);
                    onOpenInstallGuide();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-stone-600 hover:bg-black/5 hover:text-stone-900 transition"
                >
                  <PlusSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('pwa.menu_add_app')}</span>
                </button>
              )}
            </div>
          </div>
        )}

        <ul className="m-0 flex list-none items-stretch justify-between gap-1 p-0">
          {primary.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <li key={item.id} className="flex-1 min-w-0">
                <button
                  type="button"
                  onClick={() => go(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className="flex w-full flex-col items-center gap-1 py-1 px-1 overflow-hidden text-center"
                >
                  <span
                    className={`flex h-8 w-11 items-center justify-center rounded-full transition-all duration-300 ${
                      isActive ? 'bg-[var(--accent)] text-white shadow-md keep-light' : 'text-stone-600'
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <span
                    className={`block w-full truncate px-0.5 text-center text-xs tracking-tight font-bold leading-tight ${
                      isActive ? 'text-stone-950 font-black' : 'text-stone-600'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              </li>
            );
          })}
          <li className="flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              aria-expanded={moreOpen}
              className="flex w-full flex-col items-center gap-1 py-1 px-1 overflow-hidden text-center"
            >
              <span
                className={`flex h-8 w-11 items-center justify-center rounded-full transition-all duration-300 ${
                  isSecondaryActive ? 'bg-[var(--accent)] text-white shadow-md keep-light' : 'text-stone-600'
                }`}
              >
                <Menu className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <span
                className={`block w-full truncate px-0.5 text-center text-xs tracking-tight font-bold leading-tight ${
                  isSecondaryActive ? 'text-stone-950 font-black' : 'text-stone-600'
                }`}
              >
                {t('nav.more')}
              </span>
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
};
