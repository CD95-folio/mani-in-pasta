import { getLocale, DEFAULT_LOCALE, type LocaleConfig, type LocaleId } from './locales';

/** Lingua corrente. La aggiorna LocaleProvider; qui la leggono le funzioni di formattazione. */
let current: LocaleConfig = getLocale(DEFAULT_LOCALE);

export const setCurrentLocale = (id: LocaleId) => {
  current = getLocale(id);
};
export const currentLocale = () => current;
export const dateLocale = () => current.dateLocale;

const cache = new Map<string, Intl.NumberFormat>();
const formatter = (locale: string, digits?: number) => {
  const key = `${locale}|${digits ?? 'auto'}`;
  let f = cache.get(key);
  if (!f) {
    f = new Intl.NumberFormat(
      locale,
      digits === undefined
        ? { maximumFractionDigits: 2 }
        : { minimumFractionDigits: digits, maximumFractionDigits: digits },
    );
    cache.set(key, f);
  }
  return f;
};

/**
 * Formatta un numero secondo la lingua scelta (1.234,5 oppure 1,234.5).
 * Con `digits` fissa i decimali; senza, mostra al massimo 2 decimali.
 * Se il valore non è un numero (testo, vuoto) lo restituisce com'è.
 */
export function nf(value: number, digits?: number): string;
export function nf<T>(value: T, digits?: number): T | string;
export function nf<T>(value: T, digits?: number): T | string {
  return typeof value === 'number' && Number.isFinite(value) ? formatter(current.numberLocale, digits).format(value) : value;
}

/** Esempio di numero per il menu della lingua */
export const sampleNumber = (numberLocale: string) => formatter(numberLocale, 1).format(1234.5);
