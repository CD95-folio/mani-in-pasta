/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DoughStyleId } from '../types/dough';

const FAV_STORAGE_KEY = 'mani_in_pasta_fav_styles';

export function getFavoriteStyles(): DoughStyleId[] {
  try {
    const raw = localStorage.getItem(FAV_STORAGE_KEY);
    if (!raw) {
      // Default initial favorites
      return ['napoletana-avpn', 'teglia-romana', 'pizza-contemporanea'];
    }
    return JSON.parse(raw) as DoughStyleId[];
  } catch {
    return ['napoletana-avpn', 'teglia-romana', 'pizza-contemporanea'];
  }
}

export function toggleFavoriteStyle(styleId: DoughStyleId): DoughStyleId[] {
  try {
    const current = getFavoriteStyles();
    const exists = current.includes(styleId);
    const updated = exists ? current.filter((id) => id !== styleId) : [styleId, ...current];
    localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [styleId];
  }
}

export function isFavoriteStyle(styleId: DoughStyleId): boolean {
  return getFavoriteStyles().includes(styleId);
}
