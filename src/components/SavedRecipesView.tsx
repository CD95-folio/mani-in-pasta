/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { SavedRecipe } from '../types/dough';
import {
  loadSavedRecipes,
  deleteRecipeFromStorage,
  exportRecipesToJson,
  importRecipesFromJson,
} from '../utils/storage';
import {
  loadSourdoughNotes,
  SavedSourdoughNote,
  SOURDOUGH_NOTES_KEY,
} from '../utils/sourdoughCalendar';
import { getLocalizedStyleById } from '../i18n/domainData';
import { useLocale } from '../i18n/LocaleProvider';
import {
  BookmarkCheck,
  Trash2,
  ArrowRight,
  Download,
  Upload,
  Wheat,
} from 'lucide-react';
import { DisciplinaryBadgeModal } from './DisciplinaryBadgeModal';

import { nf, dateLocale } from '../i18n/format';
import { t } from '../i18n/messages';
interface Props {
  onLoadRecipe: (recipe: SavedRecipe) => void;
}

export const SavedRecipesView: React.FC<Props> = ({ onLoadRecipe }) => {
  useLocale();
  const [activeSubTab, setActiveSubTab] = useState<'recipes' | 'sourdough'>('recipes');
  const [recipes, setRecipes] = useState<SavedRecipe[]>(() => loadSavedRecipes());
  const [sourdoughNotes, setSourdoughNotes] = useState<SavedSourdoughNote[]>(() => loadSourdoughNotes());
  const [statusMessage, setStatusMessage] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Ricarica le note all'apertura
  useEffect(() => {
    setSourdoughNotes(loadSourdoughNotes());
  }, []);

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(t('saved.confirm_delete'))) {
      const updated = deleteRecipeFromStorage(id);
      setRecipes(updated);
    }
  };

  const handleDeleteSourdoughNote = (id: string) => {
    if (confirm(t('saved.confirm_delete_sd'))) {
      const updated = sourdoughNotes.filter((n) => n.id !== id);
      setSourdoughNotes(updated);
      try {
        localStorage.setItem(SOURDOUGH_NOTES_KEY, JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleExport = () => {
    const jsonStr = exportRecipesToJson(recipes);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mani-in-pasta-recipes-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const updated = importRecipesFromJson(text);
        setRecipes(updated);
        setStatusMessage({ kind: 'ok', text: `${t('saved.import_success')} ${nf(updated.length)}` });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : '';
        setStatusMessage({ kind: 'err', text: `${t('saved.import_error')} ${msg}` });
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Import/Export Controls */}
      <div className="p-5 rounded-2xl bg-surface border border-stone-200 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-900 uppercase tracking-wider">
              <BookmarkCheck className="w-4 h-4 text-amber-700" />
              <span>{t('saved.badge')}</span>
            </div>
            <h3 className="text-xl font-bold text-stone-900 mt-1 font-serif">
              {t('saved.title')}
            </h3>
            <p className="text-xs text-stone-600 mt-0.5">
              {t('saved.subtitle')}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-stone-100 hover:bg-stone-200 px-3 py-1.5 text-sm font-semibold text-stone-900 shadow-xs transition"
              title={t('saved.export')}
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t('saved.export')}</span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-stone-100 hover:bg-stone-200 px-3 py-1.5 text-sm font-semibold text-stone-900 shadow-xs transition"
              title={t('saved.import')}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{t('saved.import')}</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json"
              className="hidden"
            />
          </div>
        </div>

        {statusMessage && (
          <div
            role="status"
            className={`mt-3 flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold ${
              statusMessage.kind === 'ok'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border-rose-300 bg-rose-50 text-rose-900'
            }`}
          >
            <span>{statusMessage.text}</span>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="ml-3 text-xs font-bold underline"
            >
              ✕
            </button>
          </div>
        )}

        {/* Sub-tabs: Ricette Impasto vs Schede Lievito Madre */}
        <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-stone-200">
          <button
            type="button"
            onClick={() => setActiveSubTab('recipes')}
            className={`px-3 py-1.5 rounded-xl text-sm font-bold transition flex items-center gap-1.5 ${
              activeSubTab === 'recipes'
                ? 'bg-[#744C1A] text-white shadow-xs keep-light'
                : 'bg-stone-100 border border-stone-300 text-stone-900 hover:bg-stone-200'
            }`}
          >
            <span>{t('saved.sub_recipes')}</span>
            <span className="font-mono text-xs bg-black/15 px-1.5 py-0.2 rounded-full">
              {nf(recipes.length)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('sourdough')}
            className={`px-3 py-1.5 rounded-xl text-sm font-bold transition flex items-center gap-1.5 ${
              activeSubTab === 'sourdough'
                ? 'bg-[#744C1A] text-white shadow-xs keep-light'
                : 'bg-stone-100 border border-stone-300 text-stone-900 hover:bg-stone-200'
            }`}
          >
            <Wheat className="w-3.5 h-3.5" />
            <span>{t('saved.sub_sourdough')}</span>
            <span className="font-mono text-xs bg-black/15 px-1.5 py-0.2 rounded-full">
              {nf(sourdoughNotes.length)}
            </span>
          </button>
        </div>
      </div>

      {/* SEZIONE 1: RICETTE IMPASTO */}
      {activeSubTab === 'recipes' && (
        <>
          {recipes.length === 0 ? (
            <div className="p-12 text-center bg-surface rounded-2xl border border-stone-200 text-stone-500 text-xs">
              {t('saved.empty_recipes')}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 view-enter">
              {recipes.map((recipe) => {
                const disc = getLocalizedStyleById(recipe.styleId);
                const createdDate = new Date(recipe.createdAt).toLocaleDateString(dateLocale());

                return (
                  <div
                    key={recipe.id}
                    className="p-5 rounded-2xl bg-surface border border-stone-200 hover:border-amber-400 shadow-xs transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-stone-500">
                            <span>{disc?.name || recipe.styleId}</span>
                            <span>·</span>
                            <span>{t('saved.saved_on')} {createdDate}</span>
                          </div>
                          <h4 className="text-base font-bold text-stone-900 mt-1 font-serif">
                            {recipe.name}
                          </h4>
                        </div>

                        <button
                          onClick={(e) => handleDelete(recipe.id, e)}
                          className="p-1.5 rounded-lg text-stone-500 hover:text-rose-600 hover:bg-rose-50 transition"
                          aria-label={t('saved.delete')}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Summary specs */}
                      <div className="grid grid-cols-4 gap-2 mt-4 p-2.5 rounded-xl bg-stone-100 border border-stone-300 text-center text-xs">
                        <div>
                          <span className="text-xs text-stone-500 block uppercase font-medium">{t('saved.dough_balls')}</span>
                          <span className="font-bold text-stone-900">{nf(recipe.result.ballCount)}×{nf(recipe.result.ballWeightGrams)}g</span>
                        </div>
                        <div>
                          <span className="text-xs text-stone-500 block uppercase font-medium">{t('saved.flour')}</span>
                          <span className="font-bold text-stone-900">{nf(recipe.result.totalFlourGrams)}g</span>
                        </div>
                        <div>
                          <span className="text-xs text-stone-500 block uppercase font-medium">{t('saved.hydration')}</span>
                          <span className="font-bold text-amber-900">{nf(recipe.input.hydrationPercent)}%</span>
                        </div>
                        <div>
                          <span className="text-xs text-stone-500 block uppercase font-medium">{t('saved.ferment')}</span>
                          <span className="font-bold text-stone-900">{nf(recipe.input.fermentationHours)}h</span>
                        </div>
                      </div>

                      {recipe.notes && (
                        <p className="mt-3 text-xs text-stone-600 italic bg-amber-50/50 p-2.5 rounded-lg border border-amber-200/50">
                          "{recipe.notes}"
                        </p>
                      )}
                    </div>

                    <div className="mt-5 pt-3 border-t border-stone-200 flex flex-wrap items-center justify-between gap-2">
                      {disc ? (
                        <DisciplinaryBadgeModal disciplinary={disc} variant="inline_badge" />
                      ) : <span />}

                      <button
                        onClick={() => onLoadRecipe(recipe)}
                        className="inline-flex max-w-full shrink-0 items-center gap-1.5 rounded-xl bg-[#915F18] hover:bg-[#744C1A] text-white px-3.5 py-2 ml-auto text-sm font-semibold shadow-xs transition keep-light"
                      >
                        <span>{t('saved.open_calc')}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* SEZIONE 2: SCHEDE LIEVITO MADRE MEMORIZZATE */}
      {activeSubTab === 'sourdough' && (
        <div className="space-y-4 view-enter">
          {sourdoughNotes.length === 0 ? (
            <div className="p-12 text-center bg-surface rounded-2xl border border-stone-200 text-stone-500 text-xs">
              {t('saved.empty_sourdough')}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sourdoughNotes.map((note) => (
                <div
                  key={note.id}
                  className="p-5 rounded-2xl bg-surface border border-stone-200 hover:border-amber-400 shadow-xs transition flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-[var(--accent-text)] font-bold">
                          <Wheat className="w-3.5 h-3.5" />
                          <span>{note.methodName}</span>
                          <span className="text-stone-500">·</span>
                          <span className="text-stone-500">
                            {new Date(note.createdAt).toLocaleDateString(dateLocale(), { day: '2-digit', month: 'short' })}
                          </span>
                        </div>
                        <h4 className="text-base font-bold text-stone-900 mt-1 font-serif">
                          {note.title}
                        </h4>
                      </div>

                      <button
                        onClick={() => handleDeleteSourdoughNote(note.id)}
                        className="p-1.5 rounded-lg text-stone-500 hover:text-rose-600 hover:bg-rose-50 transition"
                        title={t('saved.delete_note')}
                        aria-label={t('saved.delete_note')}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Dosi */}
                    <div className="grid grid-cols-4 gap-2 p-2.5 rounded-xl bg-stone-100 border border-stone-300 text-center text-xs">
                      <div>
                        <span className="text-xs text-stone-500 block uppercase font-medium">{t('saved.starter')}</span>
                        <span className="font-bold text-stone-900">{nf(note.doses.starterGrams)}g</span>
                      </div>
                      <div>
                        <span className="text-xs text-stone-500 block uppercase font-medium">{t('saved.flour')}</span>
                        <span className="font-bold text-[var(--accent-text)]">{nf(note.doses.flourGrams)}g</span>
                      </div>
                      <div>
                        <span className="text-xs text-stone-500 block uppercase font-medium">{t('saved.water')}</span>
                        <span className="font-bold text-blue-700">{nf(note.doses.waterGrams)}g</span>
                      </div>
                      <div>
                        <span className="text-xs text-stone-500 block uppercase font-medium">{t('saved.total')}</span>
                        <span className="font-bold text-stone-900">{nf(note.doses.totalGrams)}g</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-stone-600 bg-amber-50/50 p-2 rounded-lg border border-amber-200/40">
                      <span>🌡️ {t('saved.water_at')} {nf(note.doses.waterTemp)}°C · {t('saved.amb_at')} {nf(note.ambientTempCelsius)}°C</span>
                      <span className="font-bold text-[var(--accent-text)]">{t('saved.doubling')} ~{note.estimatedDoublingHours}</span>
                    </div>

                    {note.notes && (
                      <p className="text-xs text-stone-700 italic bg-stone-100 p-2.5 rounded-lg border border-stone-300">
                        {note.notes}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
