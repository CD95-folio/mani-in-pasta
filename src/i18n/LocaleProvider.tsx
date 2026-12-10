import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_LOCALE, LOCALES, TRANSLATED, getLocale, type LocaleConfig, type LocaleId } from './locales';
import { setCurrentLocale } from './format';

const STORAGE_KEY = 'mip_locale';

interface LocaleContextValue {
  locale: LocaleConfig;
  setLocale: (id: LocaleId) => void;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

function readStored(): LocaleId {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return LOCALES.some((l) => l.id === v) ? (v as LocaleId) : DEFAULT_LOCALE;
  } catch {
    return DEFAULT_LOCALE;
  }
}

export const LocaleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [id, setId] = useState<LocaleId>(() => {
    const stored = readStored();
    setCurrentLocale(stored); // prima del primo render, così i numeri escono già nel formato giusto
    return stored;
  });

  const setLocale = useCallback((next: LocaleId) => {
    setCurrentLocale(next);
    setId(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* archiviazione non disponibile: la scelta vale solo per questa visita */
    }
  }, []);

  const locale = getLocale(id);

  useEffect(() => {
    document.documentElement.lang = TRANSLATED.includes(locale.id) ? locale.lang : 'it';
  }, [locale]);

  const value = useMemo(() => ({ locale, setLocale }), [locale, setLocale]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
};

/**
 * Lingua scelta e funzione per cambiarla. Chiamarlo in un componente lo fa ridisegnare quando cambia la lingua:
 * App lo usa per aggiornare tutta l'interfaccia (le funzioni nf() e t() leggono la lingua corrente).
 */
export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale va usato dentro <LocaleProvider>');
  return ctx;
}
