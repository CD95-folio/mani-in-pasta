/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useMemo, useRef } from 'react';
import { HOME_HERO_VIDEO_URL } from '../data/mediaCatalog';
import { themeToCssVars } from '../data/recipeThemes';
import { getLocalizedAllStyles, getLocalizedTheme } from '../i18n/domainData';
import { DoughStyleId } from '../types/dough';
import { ActiveTab } from './Header';
import { RecipeCard } from './ui/RecipeCard';
import { getFavoriteStyles, toggleFavoriteStyle } from '../utils/favorites';
import { useLocale } from '../i18n/LocaleProvider';
import { nf } from '../i18n/format';
import { t } from '../i18n/messages';
import {
  ArrowRight,
  Clock,
  Hand,
  Scale,
  ShieldCheck,
  Wheat,
  Search,
  ChevronLeft,
  ChevronRight,
  Heart,
  Sparkles,
  Flame,
  ChefHat,
  UtensilsCrossed,
  BookOpen,
} from 'lucide-react';

interface Props {
  onSelectRecipe: (styleId: DoughStyleId) => void;
  onNavigateTab: (tab: ActiveTab) => void;
  savedCount: number;
}

const SLIDE_MS = 6500;

export const HomeDashboard: React.FC<Props> = ({ onSelectRecipe, onNavigateTab }) => {
  const { locale } = useLocale();
  const allStyles = useMemo(() => getLocalizedAllStyles(), [locale.id]);
  const heroSlides = useMemo(() => allStyles.slice(0, 6), [allStyles]);
  const [slide, setSlide] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTaste, setSelectedTaste] = useState<string>('all');
  const [favoriteStyles, setFavoriteStyles] = useState<DoughStyleId[]>(() => getFavoriteStyles());
  const carouselRef = useRef<HTMLUListElement>(null);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);
  const hasDraggedRef = useRef(false);

  useEffect(() => {
    if (HOME_HERO_VIDEO_URL) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const id = window.setInterval(() => setSlide((s) => (s + 1) % heroSlides.length), SLIDE_MS);
    return () => window.clearInterval(id);
  }, [heroSlides.length]);

  const handleToggleFav = (e: React.MouseEvent, styleId: DoughStyleId) => {
    e.stopPropagation();
    const updated = toggleFavoriteStyle(styleId);
    setFavoriteStyles(updated);
  };

  const scrollCarousel = (direction: 'left' | 'right') => {
    const el = carouselRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) return;

    const step = 320;
    const tolerance = 24;

    if (direction === 'left') {
      if (el.scrollLeft <= tolerance) {
        // Loop circolare: salta all'ultima voce della lista
        el.scrollTo({ left: maxScroll, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: -step, behavior: 'smooth' });
      }
    } else {
      if (el.scrollLeft >= maxScroll - tolerance) {
        // Loop circolare: torna all'inizio della lista
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: step, behavior: 'smooth' });
      }
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!carouselRef.current) return;
    isDraggingRef.current = true;
    hasDraggedRef.current = false;
    startXRef.current = e.pageX - carouselRef.current.offsetLeft;
    scrollLeftRef.current = carouselRef.current.scrollLeft;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current || !carouselRef.current) return;
    const x = e.pageX - carouselRef.current.offsetLeft;
    const walk = x - startXRef.current;
    if (Math.abs(walk) > 6) {
      hasDraggedRef.current = true;
    }
    carouselRef.current.scrollLeft = scrollLeftRef.current - walk;
  };

  const handleMouseUpOrLeave = () => {
    isDraggingRef.current = false;
  };

  const current = heroSlides[slide] ?? heroSlides[0];
  const theme = getLocalizedTheme(current.id);

  // Filtered and Sorted Recipes (Favorites first)
  const filteredAndSortedStyles = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    const filtered = allStyles.filter((style) => {
      const matchesSearch =
        !q ||
        style.name.toLowerCase().includes(q) ||
        style.regionalOrigin.toLowerCase().includes(q) ||
        style.certifyingBody.toLowerCase().includes(q) ||
        style.shortDescription.toLowerCase().includes(q);

      const matchesCat =
        selectedCategory === 'all' || style.category === selectedCategory;

      const matchesTaste =
        selectedTaste === 'all' ||
        style.tasteType === selectedTaste ||
        style.tasteType === 'entrambi';

      return matchesSearch && matchesCat && matchesTaste;
    });

    return filtered.sort((a, b) => {
      const aFav = favoriteStyles.includes(a.id);
      const bFav = favoriteStyles.includes(b.id);
      if (aFav && !bFav) return -1;
      if (!aFav && bFav) return 1;
      return 0;
    });
  }, [allStyles, searchQuery, selectedCategory, selectedTaste, favoriteStyles]);

  // Bordi sfumati dinamici: sfuma le card che escono dallo schermo anziché tagliarle di netto
  const [fadeEdges, setFadeEdges] = useState<{ left: boolean; right: boolean }>({
    left: false,
    right: true,
  });

  const updateFadeEdges = () => {
    const el = carouselRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 6) {
      setFadeEdges({ left: false, right: false });
      return;
    }
    const left = el.scrollLeft > 12;
    const right = el.scrollLeft < maxScroll - 12;
    setFadeEdges((prev) => {
      if (prev.left === left && prev.right === right) return prev;
      return { left, right };
    });
  };

  useEffect(() => {
    const timer = setTimeout(updateFadeEdges, 60);
    const el = carouselRef.current;
    if (!el) return () => clearTimeout(timer);

    el.addEventListener('scroll', updateFadeEdges, { passive: true });
    window.addEventListener('resize', updateFadeEdges);

    return () => {
      clearTimeout(timer);
      el.removeEventListener('scroll', updateFadeEdges);
      window.removeEventListener('resize', updateFadeEdges);
    };
  }, [filteredAndSortedStyles]);

  const maskGradient = useMemo(() => {
    // Sfumatura morbida a scomparsa sui bordi (48px)
    const leftStop = fadeEdges.left ? 'transparent 0px, black 48px' : 'black 0px';
    const rightStop = fadeEdges.right ? 'black calc(100% - 48px), transparent 100%' : 'black 100%';
    return `linear-gradient(to right, ${leftStop}, ${rightStop})`;
  }, [fadeEdges.left, fadeEdges.right]);

  return (
    <div className="space-y-12">
      {/* Hero: foto a rotazione e tema dinamico dell'impasto in scena */}
      <section
        className="relative isolate overflow-hidden rounded-[2.5rem] text-white shadow-2xl ring-1 ring-black/10"
        style={themeToCssVars(theme) as React.CSSProperties}
      >
        <div className="absolute inset-0 -z-10 bg-[#523C30] keep-light" aria-hidden="true">
          {HOME_HERO_VIDEO_URL ? (
            <video
              className="h-full w-full object-cover"
              src={HOME_HERO_VIDEO_URL}
              autoPlay
              muted
              loop
              playsInline
            />
          ) : (
            heroSlides.map((style, i) => (
              <div
                key={style.id}
                className="absolute inset-0 transition-opacity duration-[1400ms]"
                style={{ opacity: i === slide ? 1 : 0 }}
              >
                <img
                  src={style.imageUrl}
                  alt=""
                  loading={i === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="kb h-full w-full object-cover"
                  onError={(e) => ((e.currentTarget as HTMLImageElement).style.display = 'none')}
                />
              </div>
            ))
          )}
          <div
            className="absolute inset-0 transition-colors duration-[1400ms]"
            style={{
              background: `linear-gradient(105deg, ${theme.deep}f2 0%, ${theme.deep}c0 48%, ${theme.deep}75 100%)`,
            }}
          />
        </div>

        <div className="relative flex flex-col items-start space-y-6 px-6 py-12 sm:px-12 sm:py-20 lg:py-24">
          <p className="glass-dark inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold shadow-xs">
            <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <span>{t('hero.badge')}</span>
          </p>

          <div className="text-plate max-w-2xl w-full space-y-4">
            <h1 className="font-serif text-5xl font-extrabold leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl drop-shadow-sm">
              {t('hero.title')}
            </h1>
            <p className="max-w-xl text-lg sm:text-xl leading-relaxed text-white/90">
              {t('hero.subtitle')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            <button
              type="button"
              onClick={() => onNavigateTab('calculator')}
              className="inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#E5A93B] via-[#E5A93B] to-[#E69674] hover:from-[#F9C158] hover:to-[#F7B397] px-6 py-3.5 text-sm font-black text-stone-950 shadow-xl transition hover:scale-[1.03] active:scale-95 keep-light"
            >
              <Scale className="h-4 w-4 text-stone-950" aria-hidden="true" />
              <span>{t('hero.cta_calc')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('sourdough')}
              className="glass-dark inline-flex items-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-bold transition hover:bg-white/20 active:scale-95"
            >
              <Wheat className="h-4 w-4 text-amber-300" aria-hidden="true" />
              <span>{t('hero.cta_sourdough')}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('schedule')}
              className="glass-dark inline-flex items-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-bold transition hover:bg-white/20 active:scale-95"
            >
              <Clock className="h-4 w-4 text-amber-300" aria-hidden="true" />
              <span>{t('hero.cta_schedule')}</span>
            </button>
          </div>

          {/* Indicatore della ricetta in scena con selettore slide */}
          {!HOME_HERO_VIDEO_URL && (
            <div className="flex flex-wrap items-center gap-3 pt-3">
              <button
                type="button"
                onClick={() => onSelectRecipe(current.id)}
                className="glass-dark inline-flex items-center gap-2 rounded-full py-1.5 pl-2 pr-4 text-sm font-bold transition hover:bg-white/20"
                aria-label={t('home.cta_calc_aria', { name: current.name })}
              >
                <span className="h-5 w-5 rounded-full ring-2 ring-white/70" style={{ background: theme.accent }} />
                <span>{theme.shortName}</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>

              <div className="flex gap-1.5" role="group" aria-label={t('home.choose_photo_aria')}>
                {heroSlides.map((style, i) => (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setSlide(i)}
                    aria-label={t('home.show_photo_aria', { name: style.name })}
                    aria-current={i === slide}
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      i === slide ? 'w-8 bg-surface' : 'w-3 bg-white/40 hover:bg-surface-70'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Descrizione Personale dell'Autore */}
      <section className="glass rounded-3xl p-6 sm:p-7 text-stone-800 shadow-sm relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent)] text-white shadow-md keep-light">
            <Heart className="w-7 h-7 fill-white/20 text-white" />
          </div>
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--accent)]/10 text-[var(--accent-text)] text-xs font-extrabold uppercase tracking-wide">
              <span>{t('author.badge')}</span>
            </div>
            <h3 className="font-serif font-black text-lg text-stone-900 leading-snug">
              {t('author.quote')}
            </h3>
            <p className="text-xs sm:text-sm text-stone-700 leading-relaxed font-serif italic max-w-3xl">
              {t('author.text')}
            </p>
          </div>
        </div>
      </section>

      {/* Sezione Esplicativa "Cosa puoi fare con Mani in Pasta" */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-stone-500">{t('features.tag')}</p>
            <h2 className="font-serif text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900">
              {t('features.title')}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            onClick={() => onNavigateTab('calculator')}
            className="group cursor-pointer glass rounded-2xl p-5 space-y-2.5 transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#CB8E22]/15 text-amber-800">
              <Scale className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-base text-stone-900 group-hover:text-amber-800 transition">
              {t('feat1.title')}
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              {t('feat1.desc')}
            </p>
          </div>

          <div
            onClick={() => onNavigateTab('sourdough')}
            className="group cursor-pointer glass rounded-2xl p-5 space-y-2.5 transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D17853]/15 text-orange-800">
              <Wheat className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-base text-stone-900 group-hover:text-orange-800 transition">
              {t('feat2.title')}
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              {t('feat2.desc')}
            </p>
          </div>

          <div
            onClick={() => onNavigateTab('schedule')}
            className="group cursor-pointer glass rounded-2xl p-5 space-y-2.5 transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#AE7517]/15 text-amber-900">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-base text-stone-900 group-hover:text-amber-900 transition">
              {t('feat3.title')}
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              {t('feat3.desc')}
            </p>
          </div>

          <div
            onClick={() => onNavigateTab('techniques')}
            className="group cursor-pointer glass rounded-2xl p-5 space-y-2.5 transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#85A376]/15 text-emerald-800">
              <Hand className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-base text-stone-900 group-hover:text-emerald-800 transition">
              {t('feat4.title')}
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              {t('feat4.desc')}
            </p>
          </div>

          <div
            onClick={() => onNavigateTab('toppings')}
            className="group cursor-pointer glass rounded-2xl p-5 space-y-2.5 transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D86961]/15 text-red-800">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-base text-stone-900 group-hover:text-red-800 transition">
              {t('feat5.title')}
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              {t('feat5.desc')}
            </p>
          </div>

          <div
            onClick={() => onNavigateTab('catalogue')}
            className="group cursor-pointer glass rounded-2xl p-5 space-y-2.5 transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/15 text-purple-800">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-base text-stone-900 group-hover:text-purple-800 transition">
              {t('feat6.title')}
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              {t('feat6.desc')}
            </p>
          </div>
        </div>
      </section>

      {/* I Grandi Impasti d'Italia: Scorrimento, Ricerca, Categorie e Preferiti */}
      <section className="space-y-5" aria-labelledby="recipes-title">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200/80 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-[var(--accent-text)]">
              <Flame className="w-3.5 h-3.5" />
              <span>{t('cat.tag')}</span>
            </div>
            <h2 id="recipes-title" className="font-serif text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
              {t('cat.title')}
            </h2>
            <p className="max-w-xl text-xs sm:text-sm text-stone-600">
              {t('cat.hint')}
            </p>
          </div>

          {/* Search bar and carousel arrows */}
          <div className="flex items-center gap-2.5 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="w-4 h-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder={t('cat.search_placeholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-stone-300 bg-surface focus:outline-none focus:ring-2 focus:ring-[var(--accent)] text-stone-900 shadow-2xs font-medium"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-sm text-stone-500 hover:text-stone-700"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => scrollCarousel('left')}
                className="flex items-center gap-1 px-3 py-2 rounded-xl bg-stone-100 border border-stone-300 text-stone-900 hover:bg-stone-200 transition shadow-2xs text-sm font-semibold active:scale-95"
                title={t('home.prev_card_loop')}
                aria-label={t('home.prev_card_loop')}
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden sm:inline">{t('cat.prev')}</span>
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel('right')}
                className="flex items-center gap-1 px-3 py-2 rounded-xl bg-stone-100 border border-stone-300 text-stone-900 hover:bg-stone-200 transition shadow-2xs text-sm font-semibold active:scale-95"
                title={t('home.next_card_loop')}
                aria-label={t('home.next_card_loop')}
              >
                <span className="hidden sm:inline">{t('cat.next')}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Category & Taste Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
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
                className={`px-3 py-1.5 rounded-xl font-bold transition ${
                  selectedCategory === cat.id
                    ? 'bg-[var(--accent)] text-white shadow-xs font-black keep-light'
                    : 'bg-stone-100 border border-stone-300 text-stone-900 hover:bg-stone-200'
                } `}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-stone-100 border border-stone-200">
            <button
              type="button"
              onClick={() => setSelectedTaste('all')}
              className={`px-2.5 py-1 rounded-lg font-bold text-sm transition ${
                selectedTaste === 'all'
                  ? 'bg-surface text-stone-900 shadow-2xs'
                  : 'text-stone-700 hover:text-stone-900'
              }`}
            >
              {t('cat.all_types')} ({nf(allStyles.length)})
            </button>
            <button
              type="button"
              onClick={() => setSelectedTaste('salato')}
              className={`px-2.5 py-1 rounded-lg font-bold text-sm transition ${
                selectedTaste === 'salato'
                  ? 'bg-surface text-stone-900 shadow-2xs'
                  : 'text-stone-700 hover:text-stone-900'
              }`}
            >
              {t('cat.savory')}
            </button>
            <button
              type="button"
              onClick={() => setSelectedTaste('dolce')}
              className={`px-2.5 py-1 rounded-lg font-bold text-sm transition ${
                selectedTaste === 'dolce'
                  ? 'bg-surface text-stone-900 shadow-2xs'
                  : 'text-stone-700 hover:text-stone-900'
              }`}
            >
              {t('cat.sweet')}
            </button>
          </div>
        </div>

        {/* Scrollable list of Recipe Cards with side arrows completely external to cards */}
        {filteredAndSortedStyles.length === 0 ? (
          <div className="p-8 text-center bg-surface rounded-3xl border border-stone-200 text-stone-500">
            {t('home.empty_search', { q: searchQuery })}
          </div>
        ) : (
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Freccia sinistra laterale: affiancata esternamente, ZERO sovrapposizione sulle card */}
            <button
              type="button"
              onClick={() => scrollCarousel('left')}
              className="hidden lg:flex shrink-0 h-20 w-11 items-center justify-center rounded-2xl bg-stone-100 text-stone-900 shadow-md border border-stone-300 hover:bg-stone-200 hover:shadow-lg transition-all active:scale-95"
              aria-label={t('home.prev_card_loop')}
              title={t('home.prev_card_loop')}
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            {/* Contenitore carosello fluido con bordo sfumato: le card sfumano dolcemente sui bordi dello schermo anziché essere tagliate di netto */}
            <div
              className="min-w-0 flex-1 overflow-hidden transition-[mask-image] duration-300"
              style={{
                maskImage: maskGradient,
                WebkitMaskImage: maskGradient,
              }}
            >
              <ul
                ref={carouselRef}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUpOrLeave}
                onMouseLeave={handleMouseUpOrLeave}
                className="scrollbar-themed stagger m-0 flex snap-x snap-mandatory list-none gap-4 overflow-x-auto pb-4 pt-1 cursor-grab active:cursor-grabbing select-none scroll-smooth"
              >
                {filteredAndSortedStyles.map((style, i) => (
                  <li
                    key={style.id}
                    className="w-[260px] shrink-0 snap-start sm:w-[280px]"
                    style={{ ['--i' as string]: i }}
                  >
                    <RecipeCard
                      style={style}
                      onPick={() => {
                        if (hasDraggedRef.current) return;
                        onSelectRecipe(style.id);
                      }}
                      isFavorite={favoriteStyles.includes(style.id)}
                      onToggleFavorite={(e) => handleToggleFav(e, style.id)}
                    />
                  </li>
                ))}
              </ul>
            </div>

            {/* Freccia destra laterale: affiancata esternamente, ZERO sovrapposizione sulle card */}
            <button
              type="button"
              onClick={() => scrollCarousel('right')}
              className="hidden lg:flex shrink-0 h-20 w-11 items-center justify-center rounded-2xl bg-stone-100 text-stone-900 shadow-md border border-stone-300 hover:bg-stone-200 hover:shadow-lg transition-all active:scale-95"
              aria-label={t('home.next_card_loop')}
              title={t('home.next_card_loop')}
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
