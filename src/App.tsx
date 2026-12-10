/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { CalculationInput, DoughStyleId, SavedRecipe } from './types/dough';
import { loadSavedRecipes } from './utils/storage';
import { useLocale } from './i18n/LocaleProvider';
import { applyStyleToInput } from './utils/recipeDefaults';
import { getTheme, themeToCssVars } from './data/recipeThemes';
import { Header, ActiveTab } from './components/Header';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallWidget } from './components/PWAInstallButton';
import { HomeDashboard } from './components/HomeDashboard';
import { CalculatorView } from './components/CalculatorView';
import { ScheduleTimelineView } from './components/ScheduleTimelineView';
import { SourdoughView } from './components/SourdoughView';
import { ToppingsView } from './components/ToppingsView';
import { TechniquesView } from './components/TechniquesView';
import { CatalogueView } from './components/CatalogueView';
import { SavedRecipesView } from './components/SavedRecipesView';
import { AboutView } from './components/AboutView';
import { PrivacyView } from './components/PrivacyView';
import { t } from './i18n/messages';
import { ThemeBackdrop } from './components/ui/ThemeBackdrop';
import { RecipePicker } from './components/ui/RecipePicker';
import { useEffectiveDark } from './utils/theme';
import { ShieldCheck } from 'lucide-react';

const VALID_TABS: ActiveTab[] = [
  'home',
  'calculator',
  'schedule',
  'sourdough',
  'toppings',
  'techniques',
  'catalogue',
  'saved',
];

/** Permette ai collegamenti rapidi dell'app installata (es. ?tab=calculator) di aprire la sezione giusta. */
function initialTab(): ActiveTab {
  const param = new URLSearchParams(window.location.search).get('tab');
  return VALID_TABS.includes(param as ActiveTab) ? (param as ActiveTab) : 'home';
}

export default function App() {
  useLocale(); // quando cambia la lingua si ridisegna l'intera interfaccia
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialTab);
  const [savedRecipes, setSavedRecipes] = useState<SavedRecipe[]>(() => loadSavedRecipes());

  /** Calcola e Pianifica partono dalla scelta della ricetta; questo flag dice se è già stata fatta. */
  const [recipeChosen, setRecipeChosen] = useState(false);

  /** Ricetta che colora la pagina Tecniche (ogni tecnica ha il suo colore). */
  const [techniqueTheme, setTechniqueTheme] = useState<DoughStyleId>('napoletana-avpn');
  const [pwaGuideOpen, setPwaGuideOpen] = useState(false);

  const [currentInput, setCurrentInput] = useState<CalculationInput>({
    styleId: 'napoletana-avpn',
    workMode: 'now',
    calculationMode: 'balls',
    ballCount: 6,
    ballWeight: 260,
    hydrationPercent: 58.0,
    saltPercent: 2.8,
    fatPercent: 0,
    fatType: 'none',
    prefermentType: 'direct',
    prefermentPercent: 0,
    yeastType: 'fresh',
    fermentationHours: 8,
    fridgeHours: 0,
    roomTempCelsius: 21,
    flourTempCelsius: 20,
    targetDoughTempCelsius: 24,
    mixerType: 'spiral_low',
  });

  const refreshSavedCount = () => setSavedRecipes(loadSavedRecipes());

  const goTo = (tab: ActiveTab) => {
    setActiveTab(tab);
    refreshSavedCount();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const chooseRecipe = (styleId: DoughStyleId) => {
    setCurrentInput((prev) => applyStyleToInput(prev, styleId));
    setRecipeChosen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectRecipeFromHome = (styleId: DoughStyleId) => {
    chooseRecipe(styleId);
    goTo('calculator');
  };

  const handleLoadRecipe = (recipe: SavedRecipe) => {
    setCurrentInput(recipe.input);
    setRecipeChosen(true);
    goTo('calculator');
  };

  const changeRecipe = () => {
    setRecipeChosen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /* Quale ricetta colora lo sfondo e il tema in questo momento */
  const isRecipeTab = activeTab === 'calculator' || activeTab === 'schedule';
  const themedStyle: DoughStyleId | null =
    isRecipeTab && recipeChosen
      ? currentInput.styleId
      : activeTab === 'techniques'
      ? techniqueTheme
      : null;

  /** Pagine con testo bianco direttamente sullo sfondo */
  const immersive = themedStyle !== null || isRecipeTab;

  const isDark = useEffectiveDark();

  // Il colore della barra del browser/telefono segue il tema
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute(
        'content',
        themedStyle ? getTheme(themedStyle).deep : immersive || isDark ? '#181D26' : '#f6f4ee'
      );
    }
  }, [themedStyle, immersive, isDark]);

  const showPicker = isRecipeTab && !recipeChosen;

  return (
    <div
      className="app-root flex min-h-screen flex-col font-sans text-stone-900"
      style={themeToCssVars(getTheme(themedStyle)) as React.CSSProperties}
    >
      <ThemeBackdrop styleId={themedStyle} dark={immersive || isDark} />
      <OfflineIndicator />
      <PWAInstallWidget guideOpen={pwaGuideOpen} onGuideOpenChange={setPwaGuideOpen} />

      <Header
        activeTab={activeTab}
        onSelectTab={(tab) => goTo(tab)}
        savedCount={savedRecipes.length}
        onOpenInstallGuide={() => setPwaGuideOpen(true)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-28 pt-5 sm:px-6 sm:pt-6 lg:px-8 lg:pb-10">
        <div key={`${activeTab}-${showPicker ? 'pick' : 'view'}`} className="view-enter">
          {activeTab === 'home' && (
            <HomeDashboard
              onSelectRecipe={handleSelectRecipeFromHome}
              onNavigateTab={goTo}
              savedCount={savedRecipes.length}
            />
          )}

          {activeTab === 'calculator' &&
            (showPicker ? (
              <RecipePicker
                title={t('picker.calc.title')}
                subtitle={t('picker.calc.subtitle')}
                current={currentInput.styleId}
                onPick={chooseRecipe}
              />
            ) : (
              <CalculatorView
                currentInput={currentInput}
                onChangeInput={setCurrentInput}
                onNavigateToSchedule={() => goTo('schedule')}
                onChangeRecipe={changeRecipe}
              />
            ))}

          {activeTab === 'schedule' &&
            (showPicker ? (
              <RecipePicker
                title={t('picker.schedule.title')}
                subtitle={t('picker.schedule.subtitle')}
                current={currentInput.styleId}
                onPick={chooseRecipe}
              />
            ) : (
              <ScheduleTimelineView
                input={currentInput}
                onChangeInput={setCurrentInput}
                onChangeRecipe={changeRecipe}
              />
            ))}

          {activeTab === 'sourdough' && (
            <SourdoughView onNavigateToCalculator={handleSelectRecipeFromHome} />
          )}

          {activeTab === 'toppings' && <ToppingsView />}

          {activeTab === 'techniques' && (
            <TechniquesView
              onThemeChange={setTechniqueTheme}
              onNavigateToSourdough={() => goTo('sourdough')}
            />
          )}

          {activeTab === 'catalogue' && (
            <CatalogueView onLoadStyleInCalculator={handleSelectRecipeFromHome} />
          )}

          {activeTab === 'saved' && <SavedRecipesView onLoadRecipe={handleLoadRecipe} />}

          {activeTab === 'about' && <AboutView />}

          {activeTab === 'privacy' && <PrivacyView />}
        </div>
      </main>

      <footer className="px-4 pb-24 pt-2 text-xs lg:pb-6">
        <div
          className={`mx-auto flex max-w-7xl items-center justify-between gap-4 ${
            immersive ? 'text-white/70' : 'text-stone-500'
          }`}
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
            <span>{t('footer.cert')}</span>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden sm:inline">{t('footer.free')}</span>
            <button
              type="button"
              onClick={() => goTo('about')}
              className="min-h-11 px-2 text-sm font-bold underline underline-offset-4 hover:no-underline"
            >
              {t('about.link')}
            </button>
            <button
              type="button"
              onClick={() => goTo('privacy')}
              className="min-h-11 px-2 text-sm font-bold underline underline-offset-4 hover:no-underline"
            >
              {t('privacy.link')}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
