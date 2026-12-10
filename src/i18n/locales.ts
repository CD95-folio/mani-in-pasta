/**
 * Lingue del sito. Ogni voce unisce lingua dell'interfaccia e formato dei numeri:
 * "Italiano" usa 1.234,5; "Italiano (numeri internazionali)" usa 1,234.5; inglese, cinese semplificato
 * e giapponese usano il formato internazionale 1,234.5.
 */
export type LocaleId = 'it' | 'it-intl' | 'en' | 'zh' | 'ja';

export interface LocaleConfig {
  id: LocaleId;
  /** Nome nella propria lingua, mostrato nel menu */
  label: string;
  /** Sigla breve mostrata nel pulsante */
  short: string;
  /** Valore dell'attributo <html lang> */
  lang: string;
  /** Regole di Intl per i numeri */
  numberLocale: string;
  /** Regole di Intl per date e ore */
  dateLocale: string;
}

export const LOCALES: LocaleConfig[] = [
  { id: 'it', label: 'Italiano', short: 'IT', lang: 'it', numberLocale: 'it-IT', dateLocale: 'it-IT' },
  { id: 'it-intl', label: 'Italiano (numeri internazionali)', short: 'IT·1,5', lang: 'it', numberLocale: 'en-US', dateLocale: 'it-IT' },
  { id: 'en', label: 'English', short: 'EN', lang: 'en', numberLocale: 'en-US', dateLocale: 'en-GB' },
  { id: 'zh', label: '简体中文', short: '中文', lang: 'zh-Hans', numberLocale: 'zh-CN', dateLocale: 'zh-CN' },
  { id: 'ja', label: '日本語', short: '日本語', lang: 'ja', numberLocale: 'ja-JP', dateLocale: 'ja-JP' },
];

export const DEFAULT_LOCALE: LocaleId = 'it';

/**
 * Lingue con l'interfaccia tradotta per intero. Finché una lingua non è in questo elenco,
 * <html lang> resta "it" (i lettori di schermo leggerebbero testo italiano con la voce sbagliata).
 * Quando una traduzione è completa, aggiungi qui il suo id.
 */
export const TRANSLATED: LocaleId[] = ['it', 'it-intl', 'en', 'zh', 'ja'];

export const getLocale = (id: string | null | undefined): LocaleConfig =>
  LOCALES.find((l) => l.id === id) ?? LOCALES[0];
