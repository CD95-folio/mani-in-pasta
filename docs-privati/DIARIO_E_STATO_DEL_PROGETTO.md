# DIARIO E STATO DEL PROGETTO — Mani in Pasta

*Novembre 2026. Un solo posto per sapere a che punto siamo, cosa resta da decidere e come il progetto è stato realizzato (utile per portfolio e studio). I dettagli tecnici di ogni modifica sono nei file indicati nella sezione 5.*

---

## 1. Mappa: dove siamo

| Area | Stato | Dove è tracciato |
|---|---|---|
| Colore: Crosta Cotta `#4A3226`, scale e ruoli + sfondo scuro **Notte di Forno & Ardesia** | Fatto e verificato | Brand Book §09–§12 · `dark-palette.css` · `ThemeBackdrop.tsx` · CHANGELOG v1.12.0 |
| Tema scuro leggibile (controlli elevati `stone-100/300/900`, niente «Crosta su Crosta») | Fatto e verificato | CHANGELOG v1.12.0 · `GUIDA_GRAFICA_E_ASSET_BRAND.md` §3.5 |
| Logo e testata: dicitura visibile `Mani in Pasta`, `<nav>` centrata su PC, menu *Altro* | Fatto e verificato | `Header.tsx` · `AboutView.tsx` · CHANGELOG v1.12.0 |
| Abbinamenti, moodboard, origine delle immagini (generate con AI di Google, titolare l'autore) | Fatto | Brand Book §09, §20 |
| Leggibilità (vetro, scrim, cornici), zero testi < 12 px, overflow zero a 390 px | Fatto e verificato | CHANGELOG v1.11.0 – v1.12.0 |
| Lingua, numeri, date e contenuti di dominio (IT, IT-INTL, EN, ZH, JA) | **Completo al 100%** | `LINGUE_E_TRADUZIONI.md` · `src/i18n/` |
| Pagina «Il progetto» | Fatta (testo tradotto, link `ABOUT_LINK` opzionale) | CHANGELOG v1.11.0 · `src/config/about.ts` |
| **Tutto sul sito (Firebase Spark):** foto in `public/foto/`, anteprima in `public/` | Fatto | `MAPPA_FILE_PESANTI.md` · Brand Book §25 |
| **Font sul dominio** (Fontsource: Lora e Work Sans variabili) | Fatto nel codice · compilato in Vite | Brand Book §17–§18 · CHANGELOG v1.11.0 |
| **Pagina Privacy** (Firebase, archiviazione locale, YouTube) | Fatta (tradotta, email di contatto da compilare) | `privacy.*` in `messages.ts` |
| Verifica build TypeScript/Vite, test Node e ispezione visiva browser (chiaro/scuro, desktop/mobile) | Fatto | Test `node:test` + Playwright |

---

## 2. Decisioni prese

| # | Decisione | Scelta | Motivo |
|---|---|---|---|
| 1 | Font | Sul dominio del sito, con pacchetti Fontsource (pesi originali) | Google Fonts, GitHub e CDN sono terze parti che ricevono l'IP dei visitatori; il sito originale usava Google Fonts |
| 2 | Foto e anteprima social | Nel sito, su Firebase Spark | Stessa ragione; tre MB in tutto, gestibili con la cache. Se la quota non basta: miniature, piano a consumo o CDN dichiarato |
| 3 | Informativa | Pagina Privacy breve dal piè di pagina | Dichiara Firebase Hosting, archiviazione locale e YouTube (unica terza parte); nessuna pubblicità, profilazione o analisi |
| 4 | Linguaggio della pagina Privacy | Testo provvisorio | Da far rivedere; non è una consulenza legale |
| 5 | Nuovi strumenti | **Prima la Privacy del nuovo strumento, poi l'integrazione** | Ogni servizio esterno si valuta e si dichiara nella pagina Privacy prima del codice (vedi `INTEGRAZIONI_E_FUNZIONALITA_FUTURE.md` §6) |
| 6 | Calendario editoriale / snapshot di Postiz reskinned | Idea rimandata a dopo il debutto | Dimostrare che si possono usare e personalizzare strumenti self-hosted; licenza AGPL-3.0 verificata (vedi §5.A) |
| 7 | Sfondo tema scuro senza ricetta selezionata | **Notte di Forno & Ardesia** (`#181D26` + aloni ferro blu/terracotta/dorato) | Evita il marrone piatto monotono staccando nettamente le schede Crosta Cotta dal fondale |

Contesto: un tribunale di Monaco (20 gennaio 2022, 3 O 17493/20) ha riconosciuto 100 € di risarcimento a un visitatore per l'invio dell'IP a Google tramite Google Fonts; è una sentenza tedesca e non vincola l'Italia, ma il GDPR è europeo.

---

## 3. Da fare (operativo)

1. Creare `.env.production` con `VITE_SITE_URL="https://NOME-PROGETTO.web.app"`.
2. Impostare l'email in `src/config/about.ts` (`PRIVACY_CONTACT`) e far rivedere il testo della pagina Privacy.
3. Compilare `ABOUT_LINK` («Conoscimi meglio») in `src/config/about.ts` quando disponibile.
4. `npm run build`, controllare che `dist/` non contenga `.md`, deploy su Firebase.
5. **Pulizia finale** (dopo il collaudo e al debutto su Firebase Spark):
   - Togliere le dipendenze dell'AI Studio dopo il collaudo finale e al debutto su Firebase Spark: `@google/genai`, `express`, `dotenv` (verificare quali sono davvero inutilizzate), la cartella `.aistudio/`, `metadata.json` e la voce `GEMINI_API_KEY` in `.env.example`.
   - Lock file: `bun.lock` non è più allineato dopo i due pacchetti dei font. Usare un solo gestore (npm o bun) e ricreare il lock file.
   - Elenco dei file ignorati (`.gitignore`): oggi ignora `node_modules/`, `build/`, `dist/`, `coverage/`, `.DS_Store`, `*.log` e `.env*` (tranne `.env.example`): corretto per i segreti. Prima di pubblicare su GitHub decidere se pubblicare `docs-privati/` (utile per il portfolio ma sono documenti interni) e aggiungere a `.gitignore` ciò che non deve uscire (`.aistudio/`, eventualmente `docs-privati/`). Nel codice non ci sono chiavi né segreti (controllato).

---

## 4. Registro del processo (come è stato realizzato)

**Strumenti.** Sito creato con Gemini AI (punto di partenza); revisione di brand, Brand Book, loghi, codice e documentazione con Claude; immagini generate con l'AI di Google; Tailwind v4, React, Vite, Firebase Hosting, GitHub. Le verifiche sono state fatte con calcoli di contrasto WCAG, compilazione TypeScript/Vite, suite automatiche Node (`node:test`) e ispezione visiva in browser reale tramite Playwright (desktop 1440px/1280px e mobile 390px, tema chiaro e scuro).

**Fasi.**
1. **Punto di partenza:** pacchetto del 2 novembre (Brand Book, asset, sito, guida). Problemi emersi: contrasti, testi sotto i 12 px, anteprima social relativa, documenti interni nella cartella pubblica.
2. **Colore e Sfondo Tema Scuro:** passaggio alla Crosta `#4A3226`; in seguito al collaudo visivo in tema scuro, sostituito lo sfondo marrone monotono con **Notte di Forno & Ardesia** (`#181D26` con bagliori blu ardesia, terracotta e miele) e risolti i casi «Crosta su Crosta» su stepper, pillole non selezionate, campi input e modali.
3. **Tema scuro:** le classi dei componenti non seguivano il tema; soluzione: inversione delle scale di colore (`dark-palette.css`), controlli elevati `bg-stone-100 border-stone-300 text-stone-900` dentro le schede e `keep-light` limitato ai soli elementi realmente fissi (mai sui wrapper delle modali).
4. **Logo e testata:** simbolo originale a ogni dimensione; su PC ripristinata l'etichetta `"Mani in Pasta"`, barra `<nav>` centrata con griglia simmetrica e menù ad hamburger *Altro*, più `LanguageSelector` contenuto nei margini.
5. **Leggibilità:** cornice `.text-plate`, scrim fino al 95%, rimozione di tutte le classi `< 12px` e verifica barra mobile a `390px`.
6. **Traduzione integrale multilingua:** completati tutti i dizionari UI e di dominio (`messages.ts`, `extraMessages.ts`, `stylesData.ts`, `catalogData.ts`, `domainData.ts`) e i motori di calcolo/esportazione per `it`, `it-intl`, `en`, `zh`, `ja`.

**Errori e correzioni.**
- Work Sans ospitato a due soli pesi: 111 punti del codice (pesi 500/600) diventavano grassetto → ripristinati i pesi originali.
- Sfondo marrone piatto del tema scuro e pillole/frecce invisibili nelle schede Crosta → sfondo **Notte di Forno & Ardesia** e controlli interni elevati a `stone-100/300/900`.
- `keep-light` sui contenitori esterni delle modali o valori numerici già formattati passati a `nf()` (es. intervalli o ore stimate) → ripuliti e coperti da test automatici.
- Testata desktop leggermente sbilanciata a sinistra e selettore lingua che sforava → griglia simmetrica 3 colonne (`minmax(0,1fr)_auto_minmax(0,1fr)`) e selettore compatto.

**Cosa si può mostrare nel portfolio.** Il Brand Book (decisioni e valori verificati), la tavolozza ricavata dalle immagini, il passaggio al tema scuro *Notte di Forno & Ardesia*, il supporto completo a 5 localizzazioni (inclusi formati numerici e calendari `.ics`), e i test automatici + visivi.

---

## 5. Dove trovare cosa

| File | Contenuto |
|---|---|
| `CHANGELOG_PRIVATO.md` (e `CHANGELOG.md`) | Storico delle versioni del sito, con v1.11.0 |
| `CAMBIAMENTI_BRAND.md` | Cosa cambia nel brand, dal pacchetto del 2 novembre a oggi, con lo storico conservato |
| `CAMBIAMENTI.md` | Cambiamenti precedenti del sito |
| `GUIDA_GRAFICA_E_ASSET_BRAND.md` | Regole operative di grafica e asset |
| `MAPPA_FILE_PESANTI.md` | Dove sta cosa (tutto sul sito), limiti Spark, tabella delle foto |
| `LINGUE_E_TRADUZIONI.md` | Struttura delle lingue e architettura multilingua |
| `CHECKLIST_TESTI_E_TRADUZIONI.md` | Inventario completo di tutte le sezioni testuali, prefissi, database ed export per verificare le traduzioni |
| `INTEGRAZIONI_E_FUNZIONALITA_FUTURE.md` | Idee future |
| Questo file | Stato, decisioni aperte, registro del processo |

---

## 6. Aggiornamento operativo (Dicembre 2026)

### Cambiamenti recenti completati (Tranche 1–4, Fase 2c, Fasi 5a–5c)
- **Disciplinari e Motori (Tranche 1–4):** verifica e allineamento alle fonti ufficiali (Reg. UE 97/2010 e 2022/2313, disciplinari DOP/IGP/AVPN, elenchi PAT, formule di maestri) su tutte le 19 ricette; pianificatori dedicati per ogni ricetta aderenti al tempo selezionato dall'utente; calcolo nutrizionale multicereali con dati CREA (es. Pinsa Romana frumento + riso + soia).
- **Modifica numerica inline (`EditableNumberInput`):** campi numerici cliccabili e modificabili inline su dosi, idratazione e preset (`clickToEdit`).
- **Installabilità PWA multi-dispositivo (Fasi 5a e 5c):** aggiunto il widget flottante **«Aggiungi alle App»** (`PWAInstallWidget`), la modale guida per iPhone/iPad e tablet/telefoni Android (`PWAInstallGuideModal`) e la voce **«Aggiungi come App»** nei menù *Altro* desktop e mobile/tablet; tutti i richiami si nascondono automaticamente quando il sito è aperto dalla versione installata (`standalone`).
- **Bonifica `public/` (Fase 5b):** spostati tutti i file privati, report, brief e il vecchio archivio `.zip` da `public/assets/aistudio/` a `docs-privati/archivio-aistudio/`, lasciando in `public/` solo asset pubblici servibili.
- **Blueprint unico di stile e UI:** creato `docs-privati/BLUEPRINT_STILE_E_COMPONENTI_UI.md` con specifiche 1:1 di colori, superfici, tema scuro e geometrie dei componenti.

### Cambio hosting e stato pre-pubblicazione
- **Hosting definitivo:** passaggio da Firebase Spark a **GitHub Pages (piano gratuito, senza dominio proprio)** con URL segnaposto **`https://<utente>.github.io/<nome-repo>/`**. `PrivacyView.tsx` è già aggiornata per GitHub Pages (`privacy.link.github`).
- **Nota tecnica sottocartella:** su GitHub Pages il sito sta in una sottocartella (`/<nome-repo>/`): prima del deploy andranno allineati `base`, manifest/workbox in `vite.config.ts`, `photo()` in `src/config/hosting.ts`, i percorsi SVG `/logo/` e `.env.production` (`VITE_SITE_URL`).
- **Valori attualmente vuoti in `src/config/about.ts`:** riga 6 (`ABOUT_LINK = ''`) e riga 13 (`PRIVACY_CONTACT = ''`), da compilare prima della pubblicazione.
- **File storici/esterni assenti nel repository:** `brand/token/brand-tokens.json`, `brand/logo/svg/`, `brand/pattern/`, `CAMBIAMENTI.md`, `CAMBIAMENTI_BRAND.md` risultano non presenti nel repository (asset esterni o di archivio); i token reali sono in `src/styles/` e i 4 SVG attivi in `public/logo/`.


### Configurazione effettiva GitHub Pages & Link Personal Landing Page (Dicembre 2026)
- **Repository pubblica:** `https://github.com/CD95-folio/mani-in-pasta`
- **URL pubblico di pubblicazione:** `https://cd95-folio.github.io/mani-in-pasta/`
- **Personal Landing Page (`ABOUT_LINK` in `src/config/about.ts`):** impostato a `https://cd95-folio.github.io/` (resta vuoto `PRIVACY_CONTACT = ''` per inserimento manuale del proprietario).
- **Configurazione tecnica applicata:** `base: '/mani-in-pasta/'` in build Vite (`/` in dev locale), manifest PWA e regola Workbox `/foto/` allineati, `assetUrl()`/`photo()` basati su `import.meta.env.BASE_URL`, meta tag `og:url`/`og:image`/`canonical` e workflow `.github/workflows/deploy.yml` pronti per GitHub Pages.
