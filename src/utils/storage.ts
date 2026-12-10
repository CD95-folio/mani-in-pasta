/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SavedRecipe } from '../types/dough';

const STORAGE_KEY = 'arte_bianca_saved_recipes_v1';

export function loadSavedRecipes(): SavedRecipe[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultPresetRecipes();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : getDefaultPresetRecipes();
  } catch (err) {
    console.error('Error loading saved recipes:', err);
    return getDefaultPresetRecipes();
  }
}

export function saveRecipeToStorage(recipe: SavedRecipe): SavedRecipe[] {
  const current = loadSavedRecipes();
  const existingIdx = current.findIndex((r) => r.id === recipe.id);
  let updated: SavedRecipe[];
  if (existingIdx >= 0) {
    updated = [...current];
    updated[existingIdx] = recipe;
  } else {
    updated = [recipe, ...current];
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save to localStorage', e);
  }
  return updated;
}

export function deleteRecipeFromStorage(id: string): SavedRecipe[] {
  const current = loadSavedRecipes();
  const filtered = current.filter((r) => r.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch (e) {
    console.error('Failed to delete from localStorage', e);
  }
  return filtered;
}

export function exportRecipesToJson(recipes: SavedRecipe[]): string {
  return JSON.stringify(recipes, null, 2);
}

export function importRecipesFromJson(jsonStr: string): SavedRecipe[] {
  const parsed = JSON.parse(jsonStr);
  if (!Array.isArray(parsed)) throw new Error('Formato non valido: deve essere un array di ricette.');
  const current = loadSavedRecipes();
  const mergedMap = new Map<string, SavedRecipe>();
  [...current, ...parsed].forEach((r) => {
    if (r.id && r.name && r.input) {
      mergedMap.set(r.id, r);
    }
  });
  const updated = Array.from(mergedMap.values());
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

function getDefaultPresetRecipes(): SavedRecipe[] {
  return [
    {
      id: 'preset-avpn-6panetti',
      name: 'Vera Napoletana AVPN (6 Panetti da 260g - 24h)',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      styleId: 'napoletana-avpn',
      input: {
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
        fermentationHours: 24,
        fridgeHours: 18,
        roomTempCelsius: 21,
        flourTempCelsius: 20,
        targetDoughTempCelsius: 24,
        mixerType: 'spiral_low',
      },
      result: {
        totalDoughWeightGrams: 1560,
        ballCount: 6,
        ballWeightGrams: 260,
        totalFlourGrams: 969.8,
        totalWaterGrams: 562.5,
        totalSaltGrams: 27.2,
        totalYeastGrams: 0.8,
        totalFatGrams: 0,
        ingredients: [
          { name: 'Farina Tipo 00 (W 280-300)', grams: 969.8, percentageOnFlour: 100, category: 'flour' },
          { name: 'Acqua (temperatura calcolata 14°C)', grams: 562.5, percentageOnFlour: 58, category: 'water' },
          { name: 'Sale fino marino', grams: 27.2, percentageOnFlour: 2.8, category: 'salt' },
          { name: 'Lievito di birra fresco (LdB)', grams: 0.8, percentageOnFlour: 0.08, category: 'yeast' },
        ],
        waterTemperatureCalculation: {
          targetDoughTemp: 24,
          roomTemp: 21,
          flourTemp: 20,
          mixerFrictionTemp: 8,
          calculatedWaterTemp: 23,
          requiresIce: false,
        },
      },
      notes: 'Ricetta canonica da disciplinare AVPN. 2h puntata a temperatura ambiente, 18h in frigo a 4°C, 4h appretto a temperatura ambiente.',
    },
    {
      id: 'preset-teglia-80-30x40',
      name: 'Teglia Romana Alta Idratazione 80% (Teglia 30x40)',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      styleId: 'teglia-romana',
      input: {
        styleId: 'teglia-romana',
        workMode: 'now',
        calculationMode: 'pan',
        ballCount: 1,
        ballWeight: 660,
        panWidthCm: 30,
        panLengthCm: 40,
        panThicknessFactor: 0.55,
        hydrationPercent: 80.0,
        saltPercent: 2.2,
        fatPercent: 2.5,
        fatType: 'evo',
        prefermentType: 'direct',
        prefermentPercent: 0,
        yeastType: 'fresh',
        fermentationHours: 48,
        fridgeHours: 42,
        roomTempCelsius: 22,
        flourTempCelsius: 20,
        targetDoughTempCelsius: 23,
        mixerType: 'spiral_high',
      },
      result: {
        totalDoughWeightGrams: 660,
        ballCount: 1,
        ballWeightGrams: 660,
        totalFlourGrams: 357.3,
        totalWaterGrams: 285.8,
        totalSaltGrams: 7.9,
        totalYeastGrams: 0.4,
        totalFatGrams: 8.9,
        ingredients: [
          { name: 'Farina Tipo 0 di forza (W 330)', grams: 357.3, percentageOnFlour: 100, category: 'flour' },
          { name: 'Acqua freddissima (4°C)', grams: 285.8, percentageOnFlour: 80, category: 'water' },
          { name: 'Sale fino marino', grams: 7.9, percentageOnFlour: 2.2, category: 'salt' },
          { name: 'Olio Extravergine di Oliva (EVO)', grams: 8.9, percentageOnFlour: 2.5, category: 'fat' },
          { name: 'Lievito di birra fresco (LdB)', grams: 0.4, percentageOnFlour: 0.11, category: 'yeast' },
        ],
        waterTemperatureCalculation: {
          targetDoughTemp: 23,
          roomTemp: 22,
          flourTemp: 20,
          mixerFrictionTemp: 11,
          calculatedWaterTemp: 16,
          requiresIce: false,
        },
      },
      notes: 'Incordatura ad alta velocità, 3 giri di pieghe a 15 minuti, 42 ore a 4°C, stesura a polpastrello con farina di riso o semola.',
    },
  ];
}
