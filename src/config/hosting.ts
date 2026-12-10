/**
 * Percorsi degli asset statici in public/ (foto, loghi, icone).
 * Usa import.meta.env.BASE_URL così funziona sia in locale (/)
 * sia nella sottocartella GitHub Pages (/mani-in-pasta/).
 */
const RAW_BASE =
  typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL
    ? import.meta.env.BASE_URL
    : '/';
const BASE = RAW_BASE.endsWith('/') ? RAW_BASE : `${RAW_BASE}/`;

export const assetUrl = (path: string) => `${BASE}${path.replace(/^\/+/, '')}`;

export const photo = (file: string) => assetUrl(`foto/${file}`);
