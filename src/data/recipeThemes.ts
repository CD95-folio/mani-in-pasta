/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DoughStyleId } from '../types/dough';

export interface RecipeTheme {
  shortName: string;
  tagline: string;
  accent: string;
  accentStrong: string;
  soft: string;
  deep: string;
}

export const NEUTRAL_THEME: RecipeTheme = {
  shortName: 'Mani in Pasta',
  tagline: 'Dosi al decimo di grammo radicate nei disciplinari ufficiali italiani.',
  accent: '#B85D38',
  accentStrong: '#9F4926',
  soft: '#FFE7DC',
  deep: '#4A3226',
};

export const RECIPE_THEMES: Record<DoughStyleId, RecipeTheme> = {
  'napoletana-avpn': {
    shortName: 'Napoletana STG',
    tagline: 'Morbida, elastica, cornicione alto e vuoto: il canone AVPN.',
    accent: '#9B1D27',
    accentStrong: '#800217',
    soft: '#FFEBE9',
    deep: '#5C2D26',
  },
  'pizza-contemporanea': {
    shortName: 'Canotto Contemporanea',
    tagline: 'Prefermento biga, alta idratazione, cornicione alveolato come una nuvola.',
    accent: '#76284B',
    accentStrong: '#5F1638',
    soft: '#FFEAF1',
    deep: '#54302E',
  },
  'teglia-romana': {
    shortName: 'Teglia Romana',
    tagline: 'Alveolatura aperta e base croccante cotta nella teglia di ferro blu.',
    accent: '#2B6CAB',
    accentStrong: '#195792',
    soft: '#E6F2FF',
    deep: '#3D3A3D',
  },
  'pinsa-romana': {
    shortName: 'Pinsa Romana',
    tagline: 'Ovale, leggerissima, mix multicereali e lunga maturazione a freddo.',
    accent: '#26703C',
    accentStrong: '#125B2B',
    soft: '#E2F6E5',
    deep: '#3C3B27',
  },
  'tonda-romana': {
    shortName: 'Tonda Romana',
    tagline: 'Sottile e croccante al morso ("scrocchiarella"), dorata sul bordo.',
    accent: '#886104',
    accentStrong: '#6F4F03',
    soft: '#FDEED5',
    deep: '#4E361C',
  },
  'padellino-torinese': {
    shortName: 'Padellino Torinese',
    tagline: 'Doppia lievitazione in teglietta unta: soffice dentro e fritta fuori.',
    accent: '#7A3901',
    accentStrong: '#5E2B02',
    soft: '#FFECE1',
    deep: '#52321D',
  },
  'rosticceria-siciliana': {
    shortName: 'Rosticceria Siciliana',
    tagline: 'Pasta brioche dolce-salata allo strutto per calzoni, ravazzate e rollò.',
    accent: '#904D04',
    accentStrong: '#743D01',
    soft: '#FEECE0',
    deep: '#52341D',
  },
  'focaccia-genovese': {
    shortName: 'Focaccia Genovese',
    tagline: 'Alta, unta d’olio extravergine, punteggiata di salamoia nei buchi.',
    accent: '#304C00',
    accentStrong: '#223800',
    soft: '#E8F6DC',
    deep: '#44381E',
  },
  'focaccia-recco': {
    shortName: 'Focaccia di Recco',
    tagline: 'Due sfoglie sottilissime senza lievito con cuore fuso di Crescenza IGP.',
    accent: '#034B57',
    accentStrong: '#013740',
    soft: '#DBF6FC',
    deep: '#3A3831',
  },
  'focaccia-barese': {
    shortName: 'Focaccia Barese',
    tagline: 'Patata lessa, semola, pomodorini e olive: crosta croccante e cuore tenero.',
    accent: '#696E2D',
    accentStrong: '#555A1B',
    soft: '#F0F2E0',
    deep: '#483823',
  },
  'sfincione-palermitano': {
    shortName: 'Sfincione Palermitano',
    tagline: 'Base spugnosa e spessa con concia di cipolla dolce, caciocavallo e mollica.',
    accent: '#914A8C',
    accentStrong: '#7A3775',
    soft: '#FEE8FB',
    deep: '#503136',
  },
  'ciabatta-italiana': {
    shortName: 'Ciabatta Italiana',
    tagline: 'Alta idratazione, grandi alveoli vetrosi, crosta sottile e scrocchiante.',
    accent: '#5B562C',
    accentStrong: '#48431C',
    soft: '#F2F1E4',
    deep: '#4B3825',
  },
  'pane-altamura-dop': {
    shortName: 'Pane di Altamura DOP',
    tagline: '100% semola rimacinata delle Murge e lievito madre solido.',
    accent: '#543F03',
    accentStrong: '#3E2E01',
    soft: '#FCEFD2',
    deep: '#4C351E',
  },
  'pane-matera-igp': {
    shortName: 'Pane di Matera IGP',
    tagline: 'Forma a cornetto ispirata ai Sassi, semola Senatore Cappelli e madre alla frutta.',
    accent: '#7E4534',
    accentStrong: '#673323',
    soft: '#FEECE6',
    deep: '#523427',
  },
  'cornetto-italiano': {
    shortName: 'Cornetto Italiano',
    tagline: 'Sfogliato all’italiana con burro, uova, miele e vaniglia del Madagascar.',
    accent: '#A44933',
    accentStrong: '#8B3722',
    soft: '#FEEBE7',
    deep: '#533124',
  },
  'pasta-sfoglia': {
    shortName: 'Pasta Sfoglia',
    tagline: 'Pastello magro e panetto di burro: giri classici senza alcun lievito.',
    accent: '#635C01',
    accentStrong: '#4E4801',
    soft: '#F4F2D4',
    deep: '#4A371C',
  },
  'pasta-frolla-milano': {
    shortName: 'Pasta Frolla Milano',
    tagline: 'Si scioglie in bocca: farina debole, burro freddo e uova (proporzione 1-1-2).',
    accent: '#856042',
    accentStrong: '#6F4D31',
    soft: '#FAEEE4',
    deep: '#4E3626',
  },
  'cantucci-toscani': {
    shortName: 'Cantucci Toscani IGP',
    tagline: 'Doppia cottura croccante con mandorle intere non pelate e scorza d’arancia.',
    accent: '#5F3C3E',
    accentStrong: '#4A2B2D',
    soft: '#F9EDED',
    deep: '#4F342B',
  },
  'panettone-milanese': {
    shortName: 'Panettone Milanese',
    tagline: 'Re dei grandi lievitati: pasta madre solida a 28°C, burro nobile e canditi.',
    accent: '#732319',
    accentStrong: '#5B1008',
    soft: '#FFEBE7',
    deep: '#532F23',
  },
};

export function getTheme(styleId: DoughStyleId | null | undefined): RecipeTheme {
  if (!styleId) return NEUTRAL_THEME;
  return RECIPE_THEMES[styleId] ?? NEUTRAL_THEME;
}

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [128, 128, 128];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function toHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

/** Mescola due colori esadecimali lineari secondo weightB (0 = hexA, 1 = hexB). */
export function mixHex(hexA: string, hexB: string, weightB: number): string {
  const [r1, g1, b1] = parseHex(hexA);
  const [r2, g2, b2] = parseHex(hexB);
  const w = Math.max(0, Math.min(1, weightB));
  return toHex(r1 * (1 - w) + r2 * w, g1 * (1 - w) + g2 * w, b1 * (1 - w) + b2 * w);
}

/**
 * Genera le CSS custom properties dinamiche della ricetta per .app-root.
 * I ruoli --accent-text e --accent-soft restano gestiti dalle regole CSS
 * chiaro/scuro/.keep-light in index.css.
 */
export function themeToCssVars(theme: RecipeTheme): Record<string, string> {
  return {
    '--accent': theme.accent,
    '--accent-strong': theme.accentStrong,
    '--accent-deep': theme.deep,
    '--accent-soft-light': theme.soft,
    '--accent-text-light': theme.accentStrong,
    '--accent-soft-dark': mixHex(theme.accent, '#35241B', 0.72),
    '--accent-text-dark': mixHex(theme.accent, '#FFFFFF', 0.68),
  };
}
