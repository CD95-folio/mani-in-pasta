# LINGUE E TRADUZIONI

Il sito supporta integralmente tutte le 5 scelte linguistiche e di formato numerico: **Italiano (`it`)**, **Italiano con numeri internazionali (`it-intl`)**, **English (`en`)**, **简体中文 (`zh`)** e **日本語 (`ja`)**. Tutte e 5 le voci sono attive in `TRANSLATED` (`src/i18n/locales.ts`), quindi `<html lang>` e tutti i contenuti si aggiornano dinamicamente.

## Architettura Implementata

- `src/i18n/locales.ts`: elenco delle lingue (`it`, `it-intl`, `en`, `zh`, `ja`), configurazione di formato numeri/date ed elenco `TRANSLATED`.
- `src/i18n/format.ts`: `nf(valore, decimali?)` formatta numeri secondo la localizzazione scelta (`1.234,5` per `it`, `1,234.5` per le altre); `dateLocale()` gestisce date e orari nei componenti e negli export `.ics`/`.txt`.
- `src/i18n/messages.ts` + `src/i18n/extraMessages.ts` + `src/i18n/approvedTexts.ts`: `messages.ts` fonde in cascata i dizionari (`{ ...base, ...EXTRA_MESSAGES, ...APPROVED_TEXTS }`) coprendo l'interfaccia, i calcolatori, gli avvisi tecnici/disciplinari, i passaggi dei pianificatori dedicati, i controlli PWA (`pwa.*`), la Privacy (`privacy.link.{github,google}`), *Il progetto* e le esportazioni calendario.
- `src/i18n/stylesData.ts`: traduzione integrale dei 19 disciplinari (origini, enti, riferimenti normativi, profili sensoriali, farine, cotture, slot temporali, video) e dei temi ricetta (`RECIPE_THEMES`).
- `src/i18n/catalogData.ts`: traduzione integrale di Condimenti regionali, Tecniche d'impasto, Clip video, Glossario del fornaio e parametri accessori.
- `src/i18n/domainData.ts`: selettori tipizzati (`getLocalizedAllStyles`, `getLocalizedStyleById`, `getLocalizedToppings`, `getLocalizedTechniques`, `getSourdoughMethods`, `getLocalizedGlossaryTerm`, `getLocalizedClip`, `getLocalizedTheme`, `translateFatType`, `translateCategory`, `translateTaste`).
- `src/i18n/LocaleProvider.tsx`: stato reattivo salvato in `localStorage` (`mip_locale`), aggiornamento `<html lang>` e sottoscrizione `useLocale()` in tutti i componenti e viste principali.
- `src/components/LanguageSelector.tsx`: selettore compatto integrato in testata senza sbordamenti sia su mobile che su desktop.
- Motori di calcolo e calendari (`calculatorEngine.ts`, `sanityCheck.ts`, `scheduleCalculator.ts`, `nutritionEngine.ts`, `recipePresets.ts`, `sourdoughCalendar.ts`): producono output, avvertenze, fasi dedicate e note `.ics`/`.txt` nella lingua attiva.

## Manutenzione e Nuove Stringhe

1. Prima di aggiungere o modificare qualsiasi schermata o contenuto tecnico, consultare **`docs-privati/CHECKLIST_TESTI_E_TRADUZIONI.md`** che elenca tutte le sezioni testuali (componenti, database, motori, export e chiavi dinamiche).
2. Ogni nuovo testo di interfaccia va aggiunto con la **stessa chiave** e gli **stessi segnaposto `{...}`** in tutti e quattro gli insiemi linguistici (`it`, `en`, `zh`, `ja`) in `messages.ts`, `extraMessages.ts` o `approvedTexts.ts`.
3. Evitare di passare a `nf()` stringhe già formattate o intervalli composti (`"55-62%"`): passare i singoli valori numerici puri a `nf()`.
4. Test automatici (`npx --yes tsx --test test/*.test.ts`): la suite attuale verifica formattazione numerica (`test/i18n.test.ts`), parità chiavi/segnaposto e completezza su interfaccia e database (`test/i18n-completeness.test.ts`), motori/pianificatori/nutrizione (`test/engine.test.ts`, `test/nutrition.test.ts`, `test/sourdough-calendar.test.ts`) e comportamento installabilità PWA (`test/pwa.test.ts`).

## Regole da ricordare

- Il formato dei numeri dipende dalla voce scelta: «Italiano» usa la virgola decimale; «Italiano (numeri internazionali)», English, 简体中文 e 日本語 usano il punto.
- Il cinese è semplificato (`zh-Hans`, chiave `zh`); il tradizionale (Taiwan, Hong Kong) si può aggiungere estendendo `LOCALES` e i dizionari.
- Contenuti tecnici (dosi, disciplinari, tabelle CREA) restano fedeli alle fonti ufficiali certificate in tutte le lingue.
