/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Utensils, Square, Circle, Sliders } from 'lucide-react';
import { getLocalizedToppings } from '../i18n/domainData';
import { useLocale } from '../i18n/LocaleProvider';
import { nf } from '../i18n/format';
import { t } from '../i18n/messages';

export const ToppingsView: React.FC = () => {
  useLocale();
  const toppingsList = getLocalizedToppings();
  const [selectedToppingId, setSelectedToppingId] = useState<string>('margherita-avpn');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'rossa' | 'bianca' | 'focaccia' | 'rustica'>('all');

  // Scaling controls
  const [ballCount, setBallCount] = useState<number>(4);
  const [panLengthCm, setPanLengthCm] = useState<number>(40);
  const [panWidthCm, setPanWidthCm] = useState<number>(30);
  const [panDiameterCm, setPanDiameterCm] = useState<number>(32);
  const [panShape, setPanShape] = useState<'rect' | 'round'>('rect');

  const filteredToppings = toppingsList.filter(
    (item) => categoryFilter === 'all' || item.category === categoryFilter
  );

  const activeTopping = toppingsList.find((item) => item.id === selectedToppingId) || toppingsList[0];

  // Compute Area in dm² (1 dm² = 100 cm²)
  const currentAreaCm2 =
    panShape === 'rect'
      ? panLengthCm * panWidthCm
      : Math.PI * Math.pow(panDiameterCm / 2, 2);
  const currentAreaDm2 = currentAreaCm2 / 100;

  // Calculate scaled ingredient amounts
  const scaledIngredients = activeTopping.ingredients.map((ing) => {
    let quantity = 0;
    if (activeTopping.scalingMode === 'per_ball') {
      quantity = (ing.gramsPerBall || 0) * ballCount;
    } else {
      quantity = (ing.gramsPerDm2 || 0) * currentAreaDm2;
    }
    return {
      ...ing,
      scaledGrams: Math.round(quantity * 10) / 10,
    };
  });

  return (
    <div className="space-y-6">
      {/* Intro & Categories */}
      <div className="p-5 rounded-2xl bg-surface border border-stone-200 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-900 uppercase tracking-wider">
              <Utensils className="w-4 h-4 text-amber-700" />
              <span>{t('top.badge')}</span>
            </div>
            <h3 className="text-xl font-bold text-stone-900 mt-1 font-serif">
              {t('top.title')}
            </h3>
            <p className="text-xs text-stone-600 mt-0.5">
              {t('top.subtitle')}
            </p>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-xl self-start sm:self-auto overflow-x-auto max-w-full">
            {(
              [
                { id: 'all', label: t('top.cat.all') },
                { id: 'rossa', label: t('top.cat.red') },
                { id: 'bianca', label: t('top.cat.white') },
                { id: 'focaccia', label: t('top.cat.focaccia') },
                { id: 'rustica', label: t('top.cat.rustic') },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-3 py-1.5 text-sm font-semibold rounded-lg transition ${
                  categoryFilter === cat.id
                    ? 'bg-surface text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Grid: Selection Left, Calculator Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Recipe Selector */}
        <div className="lg:col-span-5 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-stone-700 px-1">
            {t('top.select')} ({nf(filteredToppings.length)})
          </h4>

          <div className="space-y-2">
            {filteredToppings.map((top) => {
              const isSelected = top.id === activeTopping.id;
              return (
                <button
                  key={top.id}
                  onClick={() => setSelectedToppingId(top.id)}
                  className={`w-full text-left p-4 rounded-xl border transition ${
                    isSelected
                      ? 'bg-amber-50/90 border-amber-400 ring-2 ring-amber-200/50 shadow-xs'
                      : 'bg-surface border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-stone-500 font-medium">
                      {top.officialSource}
                    </span>
                    <span className="text-xs uppercase font-bold text-amber-800 bg-amber-100/70 px-2 py-0.5 rounded">
                      {top.scalingMode === 'per_ball' ? t('top.mode_ball') : t('top.mode_area')}
                    </span>
                  </div>
                  <h5 className="text-sm font-bold text-stone-900 mt-1 font-serif">
                    {top.name}
                  </h5>
                  <p className="text-xs text-stone-600 mt-1 line-clamp-2 leading-relaxed">
                    {top.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Active Topping Calculation & Assembly */}
        <div className="lg:col-span-7 space-y-5">
          {/* Active Topping Detail Card */}
          <div className="p-5 rounded-2xl bg-surface border border-stone-200 shadow-xs space-y-5">
            <div>
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>{activeTopping.officialSource}</span>
                <span className="font-semibold text-emerald-700">{t('top.official_formula')}</span>
              </div>
              <h3 className="text-xl font-bold text-stone-900 mt-1 font-serif">
                {activeTopping.name}
              </h3>
              <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                {activeTopping.description}
              </p>
            </div>

            {/* Scaling Parameter Controls */}
            <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200/80">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-950 uppercase tracking-wide mb-3">
                <Sliders className="w-3.5 h-3.5 text-amber-700" />
                <span>{t('top.params')}</span>
              </div>

              {activeTopping.scalingMode === 'per_ball' ? (
                <div>
                  <label className="text-xs font-semibold text-stone-800 block mb-1">
                    {t('top.ball_count')}
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="1"
                      max="20"
                      value={ballCount}
                      onChange={(e) => setBallCount(Number(e.target.value))}
                      className="flex-1 accent-amber-700 cursor-pointer"
                    />
                    <span className="text-base font-extrabold text-stone-900 w-16 text-right">
                      {nf(ballCount)} {ballCount === 1 ? t('top.ball_singular') : t('top.ball_plural')}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPanShape('rect')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition ${
                        panShape === 'rect' ? 'bg-[#915F18] text-white keep-light' : 'bg-stone-100 text-stone-900 border border-stone-300 hover:bg-stone-200'
                      }`}
                    >
                      <Square className="w-3.5 h-3.5" />
                      <span>{t('top.rect')}</span>
                    </button>
                    <button
                      onClick={() => setPanShape('round')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition ${
                        panShape === 'round' ? 'bg-[#915F18] text-white keep-light' : 'bg-stone-100 text-stone-900 border border-stone-300 hover:bg-stone-200'
                      }`}
                    >
                      <Circle className="w-3.5 h-3.5" />
                      <span>{t('top.round')}</span>
                    </button>
                  </div>

                  {panShape === 'rect' ? (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-medium text-stone-700 block mb-0.5">
                          {t('top.len')}
                        </label>
                        <input
                          type="number"
                          value={panLengthCm}
                          onChange={(e) => setPanLengthCm(Number(e.target.value))}
                          className="w-full rounded-lg border border-stone-300 bg-stone-100 text-stone-900 px-2.5 py-1.5 text-sm font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-stone-700 block mb-0.5">
                          {t('top.width')}
                        </label>
                        <input
                          type="number"
                          value={panWidthCm}
                          onChange={(e) => setPanWidthCm(Number(e.target.value))}
                          className="w-full rounded-lg border border-stone-300 bg-stone-100 text-stone-900 px-2.5 py-1.5 text-sm font-bold"
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="text-xs font-medium text-stone-700 block mb-0.5">
                        {t('top.diam')}
                      </label>
                      <input
                        type="number"
                        value={panDiameterCm}
                        onChange={(e) => setPanDiameterCm(Number(e.target.value))}
                        className="w-full rounded-lg border border-stone-300 bg-stone-100 text-stone-900 px-2.5 py-1.5 text-sm font-bold"
                      />
                    </div>
                  )}

                  <div className="text-xs text-stone-600">
                    {t('top.total_area')} <strong>{nf(Math.round(currentAreaCm2))} cm²</strong> ({nf(Math.round(currentAreaDm2 * 10) / 10, 1)} dm²)
                  </div>
                </div>
              )}
            </div>

            {/* Scaled Ingredients Table */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold text-stone-900 uppercase tracking-wide">
                  {t('top.ing_title')}
                </h4>
              </div>

              <div className="border border-stone-200 rounded-xl overflow-hidden divide-y divide-stone-100">
                {scaledIngredients.map((ing, idx) => (
                  <div key={idx} className="p-3 bg-surface flex items-center justify-between gap-3 text-xs">
                    <div className="flex-1">
                      <span className="font-semibold text-stone-900 block">{ing.name}</span>
                      <span className="text-xs text-stone-500 leading-tight block mt-0.5">{ing.notes}</span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-base font-extrabold text-amber-950 font-mono">
                        {nf(ing.scaledGrams)}g
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Assembly Instructions */}
            <div className="p-4 rounded-xl bg-stone-100 border border-stone-300 space-y-2">
              <h4 className="text-xs font-bold text-stone-900 uppercase tracking-wide">
                {t('top.instructions')}
              </h4>
              <ol className="list-decimal list-inside space-y-1.5 text-xs text-stone-700 leading-relaxed">
                {activeTopping.assemblyInstructions.map((step, sIdx) => (
                  <li key={sIdx} className="pl-1">
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
