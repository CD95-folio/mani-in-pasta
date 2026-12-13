# MAPPA TECNICA DI CODICE, MOTORE, TEST E PIPELINE BUILD/DEPLOY — Mani in Pasta

*Dicembre 2026 — Specificazione tecnica verificata sul codebase reale di **Mani in Pasta**.*  
*Completa `BLUEPRINT_STILE_E_COMPONENTI_UI.md` (CSS e geometrie UI) e `CHECKLIST_TESTI_E_TRADUZIONI.md` (stringhe i18n) documentando architettura logica, motori di calcolo, persistenza locale, pipeline Vite/PWA, suite di test, workflow GitHub Pages e stato di chiusura del repository.*

---

## 1. Architettura generale di `src/`

Applicazione **React 19 + TypeScript + Vite 8 + Tailwind CSS v4** interamente client-side (zero backend runtime, zero chiamate API proprietarie, zero database esterni).

```text
index.html (pre-paint tema + meta assoluti __SITE_URL__ / __OG_IMAGE__ + %BASE_URL%)
  └─ src/main.tsx (font locali @fontsource-variable/*, initThemeFromStorage(), <LocaleProvider>)
       └─ src/App.tsx (stato navigazione activeTab, currentInput, savedRecipes, tema dinamico ricetta)
            ├─ src/config/       → configurazione hosting (BASE_URL) e link autore/privacy
            ├─ src/types/        → contratto TypeScript del dominio impasti
            ├─ src/data/         → 6 banche dati canoniche (19 stili, temi, topping, tecniche, glossario, video)
            ├─ src/i18n/         → motore localizzazione 5 profili (it, it-intl, en, zh, ja) + formati Intl
            ├─ src/utils/        → motori puri di calcolo (impasto, nutrizione, sanity check, schedule, madre, tema)
            ├─ src/hooks/        → hook reattivi browser (stato online/offline, installabilità PWA)
            └─ src/components/   → viste di pagina e sotto-componenti UI
```

### Flusso dati principale
1. `App.tsx` mantiene lo stato globale della sessione (`activeTab`, `recipeChosen`, `currentInput: CalculationInput`, `savedRecipes: SavedRecipe[]`, `techniqueTheme`).
2. Alla scelta di una ricetta (`chooseRecipe(styleId)`), `applyStyleToInput()` popola `currentInput` con i parametri canonici di `DISCIPLINARY_DATABASE[styleId]`, conservando le condizioni ambientali impostate dall'utente (temperatura ambiente, temperatura farina, impastatrice, modalità di calcolo).
3. I motori puri in `src/utils/` trasformano `currentInput` senza effetti collaterali:
   - `calculateDough(input)` → `CalculationResult` (grammature al `0,1 g`, prefermento, regola del calore / ghiaccio).
   - `runSanityChecks(input, result)` → `SanityCheckWarning[]` (9 famiglie di controllo canonico e fisico-chimico).
   - `calculateNutritionalReport(input, result)` → `NutritionalReport` (valori cotti CREA + aderenza al disciplinare).
   - `generateReverseSchedule(targetBakeDate, input)` → `ScheduleMilestone[]` (cronoprogramma a ritroso).
4. I dati persistenti risiedono esclusivamente in `localStorage` del dispositivo (Sezione 2.6).

---

## 2. Mappa dei moduli: Config, Tipi, Dati, Hook e i18n

### 2.1 `src/config/`
| File | Simboli esportati | Ruolo e note operative |
|---|---|---|
| `src/config/about.ts` | `ABOUT_LINK`, `PRIVACY_CONTACT` | `ABOUT_LINK` valorizzato a `'https://cd95-folio.github.io/'`. `PRIVACY_CONTACT` lasciato intenzionalmente `''` (finché vuoto, `PrivacyView.tsx` non mostra la riga email; da compilare manualmente prima del deploy pubblico). |
| `src/config/hosting.ts` | `assetUrl(path)`, `photo(file)` | Risolve i percorsi in `public/` anteponendo `import.meta.env.BASE_URL` normalizzato con `/` finale (fallback `'/'` in Node durante i test `tsx`). `photo(file)` restituisce `${BASE}foto/${file}`. |

### 2.2 `src/types/dough.ts`
Definisce il contratto dati unico tra database, motori di calcolo, componenti e test:
- **`DoughStyleId`**: unione di **19 stili** ufficiali:
  - *Pizzeria & Rosticceria (7)*: `napoletana-avpn`, `pizza-contemporanea`, `teglia-romana`, `pinsa-romana`, `tonda-romana`, `padellino-torinese`, `rosticceria-siciliana`.
  - *Focacce & Pani Regionali (7)*: `focaccia-genovese`, `focaccia-recco`, `focaccia-barese`, `sfincione-palermitano`, `ciabatta-italiana`, `pane-altamura-dop`, `pane-matera-igp`.
  - *Pasticceria Tradizionale & Sfoglia (4)*: `cornetto-italiano`, `pasta-sfoglia`, `pasta-frolla-milano`, `cantucci-toscani`.
  - *Grandi Lievitati (1)*: `panettone-milanese`.
- **Tipi di processo**: `RecipeCategory`, `TasteType`, `PrefermentType` (`direct | biga | poolish | licoli | pasta_madre`), `YeastType` (`fresh | dry | sourdough`), `MixerType` (7 impastatrici), `WorkMode` (`now | schedule | express`), `PresetLevel` (`nullo | poco | medio | molto | custom`).
- **Interfacce principali**: `DoughDisciplinary`, `DoughTimeSlot`, `ExtraIngredientSpec`, `CalculationInput`, `CalculationResult`, `IngredientBreakdown`, `PrefermentBreakdown`, `SanityCheckWarning`, `ScheduleMilestone`, `SavedRecipe`.

### 2.3 `src/data/`
| File | Righe | Esportazioni chiave | Contenuto |
|---|---|---|---|
| `disciplinaryDatabase.ts` | 1.654 | `DISCIPLINARY_DATABASE`, `ALL_DOUGH_STYLES` | Schede complete delle 19 ricette: limiti idratazione/sale/grassi/extra, farine e `W`, `timeSlots`, parametri forno, fonti ufficiali (AVPN, STG, AOPR, DOP, IGP, PAT, D.M. Panettone). |
| `recipeThemes.ts` | 233 | `RecipeTheme`, `NEUTRAL_THEME`, `RECIPE_THEMES`, `getTheme()`, `mixHex()`, `themeToCssVars()` | Identità cromatica, nome breve e foto hero di ciascuno dei 19 stili; genera le CSS custom properties dinamiche per tema chiaro e scuro. |
| `toppingsDatabase.ts` | 317 | `ToppingIngredient`, `ToppingFormula`, `TOPPINGS_DATABASE` | Formule condimenti regionali scalabili per panetti, disco tondo o teglia rettangolare. |
| `techniquesDatabase.ts` | 242 | `KneadingTechniqueDetail`, `TECHNIQUES_DATABASE` | Schede tecniche di impastamento manuale/meccanico, pieghe, staglio e cottura. |
| `glossaryDatabase.ts` | 99 | `GlossaryTerm`, `BAKER_GLOSSARY` | Dizionario tecnico dei termini dell'arte bianca (forza W, P/L, puntata, appretto, biga, ecc.). |
| `mediaCatalog.ts` | 96 | `TechniqueClip`, `TECHNIQUE_CLIPS`, `youtubeEmbedUrl()`, `youtubePosterUrl()`, `youtubeWatchUrl()`, `HOME_HERO_VIDEO_URL` | Catalogo clip YouTube per la sezione Tecniche (unica terza parte esterna di media, tracciata in `INTEGRAZIONI` §6 e `PrivacyView.tsx`). |

### 2.4 `src/hooks/`
| File | Esportazioni | Funzionamento |
|---|---|---|
| `useOnlineStatus.ts` | `useOnlineStatus()` | Ascolta gli eventi `window` `online` / `offline` a partire da `navigator.onLine` per mostrare `OfflineIndicator.tsx`. |
| `usePWAInstall.ts` | `usePWAInstall()`, `isStandaloneDisplayMode()`, `detectIOSDevice()`, `detectAndroidDevice()` | Gestisce `beforeinstallprompt` e `appinstalled`, rileva modalità installata (`standalone`, `fullscreen`, `minimal-ui`, `navigator.standalone`, `android-app://`) e distingue iOS/iPadOS (`MacIntel` + `maxTouchPoints > 1`) e Android per la guida installazione. |

### 2.5 `src/i18n/`
Sistema multilingua senza dipendenze esterne, con **5 profili configurati** in `locales.ts`:
- `it` (`it-IT`), `it-intl` (`it` con separatori numerici `en-US`), `en` (`en-US` / date `en-GB`), `zh` (`zh-Hans` / `zh-CN`), `ja` (`ja-JP`).
- **Moduli:**
  - `LocaleProvider.tsx`: React Context (`useLocale()`) che aggiorna `<html lang>` e sincronizza `setCurrentLocale()` prima del primo render.
  - `format.ts`: `nf()` (`Intl.NumberFormat`), `dateLocale()`, `sampleNumber()`, `setCurrentLocale()`.
  - `messages.ts` + `extraMessages.ts`: dizionari UI `MESSAGES` (`it`, `en`, `zh`, `ja`) e funzione `t(key, params?)` con interpolazione `{segnaposto}`.
  - `stylesData.ts` + `catalogData.ts` + `domainData.ts`: traduzione completa di tutte le 19 ricette, temi, tecniche, condimenti, glossario e 4 metodi pasta madre (`getLocalizedStyleById()`, `getLocalizedAllStyles()`, `getLocalizedTheme()`, `getLocalizedToppings()`, `getLocalizedTechniques()`, `getLocalizedGlossaryTerm()`, `getSourdoughMethods()`).
  - `approvedTexts.ts`: testi estesi approvati di supporto editoriale.

### 2.6 Mappa completa delle chiavi `localStorage`
L'applicazione non usa cookie né backend: tutto lo stato persistente vive nelle seguenti **7 chiavi browser**:

| Chiave `localStorage` | File sorgente | Contenuto salvato |
|---|---|---|
| `arte_bianca_saved_recipes_v1` | `src/utils/storage.ts` | Array `SavedRecipe[]` («I Miei Impasti»); se assente restituisce 2 preset iniziali (`preset-avpn-6panetti`, `preset-teglia-80-30x40`). |
| `mani_in_pasta_fav_styles` | `src/utils/favorites.ts` | Array `DoughStyleId[]` degli stili preferiti in Home (default: `napoletana-avpn`, `teglia-romana`, `pizza-contemporanea`). |
| `mani_in_pasta_sourdough_calendar_v1` | `src/utils/sourdoughCalendar.ts` | Array `SourdoughCalendarEvent[]` (rinfreschi eseguiti/pianificati, piano 14 giorni). |
| `mani_in_pasta_sourdough_profile` | `src/components/SourdoughView.tsx` / `sourdoughCalendar.ts` | Profilo pasta madre dell'utente (`name`, `methodId`, `starterWeightGrams`, `fridgeHours`, `lastRefreshedAt`). |
| `mani_in_pasta_sourdough_notes_v1` | `src/utils/sourdoughCalendar.ts` / `SavedRecipesView.tsx` | Note rinfresco salvate (`SavedSourdoughNote[]`) visibili in «I Miei Impasti». |
| `mip-theme` | `src/utils/theme.ts` + `index.html` | Preferenza tema `'light' | 'dark' | 'auto'`. |
| `mip_locale` | `src/i18n/LocaleProvider.tsx` | Identificativo lingua `'it' | 'it-intl' | 'en' | 'zh' | 'ja'`. |

---

## 3. Motori di Calcolo e Logica Pura (`src/utils/`)

Tutti i moduli di calcolo sono funzioni pure in TypeScript, testabili direttamente in Node (`tsx --test`) senza DOM (salvo gli helper browser in `theme.ts`, `storage.ts` e `favorites.ts`).

### 3.1 `calculatorEngine.ts` (661 righe)
- **Precisione:** arrotondamento sistematico al **decimo di grammo** (`Math.round(x * 10) / 10`), con soglia minima lievito `0.1 g` per impasti lievitati non a pasta madre.
- **4 modalità di scala (`CalculationInput.calculationMode`):**
  - `flour`: parte da `targetFlourGrams` e calcola `totalDoughWeight = round(targetFlour * bakerTotal / 100)`.
  - `balls`: `ballCount * ballWeight`.
  - `pan`: calcola area rettangolare (`panLengthCm * panWidthCm`) o tonda (`π * r²`, fallback `30×40 cm`) × `panThicknessFactor` (`0.55` per Teglia Romana, `0.60` altrove).
  - `total_weight`: usa `customTotalWeight`.
- **Idratazione effettiva (`getEffectiveHydration`):** restituisce `hydrationPercent`, eccetto `cornetto-italiano` dove somma liquidi da acqua + latte + uova intere (`hydrationPercent + latte + uova_intere`).
- **Curva lievito (`calculateYeastPercentage`):**
  - `isYeastFree` → `0%`.
  - `sourdough` → `20%` (`pane-altamura-dop`), `25%` (`pane-matera-igp`), `18%` altrove.
  - `fresh` / `dry`: `effectiveHours = max(0.5, fermentationHours - fridgeHours) + fridgeHours * 0.2`; fattore termico `0.93^(roomTemp - 21)`; curva `1.8 / effectiveHours^0.65 * tempMultiplier` con clamp `[0.04%, 1.2%]` (fino a `2.5%` per slot express `< 3.5h`); lievito secco = `fresh / 3.0`.
- **Regola del Calore (`WaterTemperatureCalculation`):**
  - `MIXER_FRICTION_MAP`: `hand` `+1°C`, `diving_arms` `+2.5°C`, `fork` `+3.5°C`, `planetary_low` `+6°C`, `spiral_low` `+8°C`, `planetary_high` `+9°C`, `spiral_high` `+11°C`.
  - `calculatedWaterTemp = targetDoughTempCelsius * 3 - (roomTempCelsius + flourTempCelsius + friction)`.
  - Se `totalWater > 0 && calculatedWaterTemp < 3.0`, attiva `requiresIce = true` e calcola `iceGramsNeeded` e `coldWaterGramsNeeded` assumendo `tapTemp = max(16, roomTemp - 4)`.
- **Prefermenti (`PrefermentBreakdown`):**
  - `biga`: quota `10–100%` della farina totale, idratazione biga default `45%` (`bigaHydrationPercent`), `1%` lievito fresco sulla farina della biga, chiusura automatica sottraendo da farina/acqua totali.
  - `poolish`: quota `10–60%`, idratazione `100%`, lievito `0.1%` (>12h) o `0.3%` (≤12h).
  - `licoli`: lievito liquido `100%` diviso `50%` farina e `50%` acqua scalati dalla chiusura impasto.
- **Altre esportazioni:** `getPresetSaltPercent()`, `getPresetFatPercent()`, `calculateReadyTime()`, `getExtraIngredientDisplay()`, `evaluatePantryInventory()` (matching dispensa su farina, tempi e dotazioni).

### 3.2 `recipeDefaults.ts` e `recipePresets.ts`
- **`applyStyleToInput(prev, styleId)` (`recipeDefaults.ts`, 74 righe):** imposta i default canonici della ricetta scelta (idratazione `0` su `cornetto-italiano`, prefermento `biga 100%` su `pizza-contemporanea` al `45%` e `ciabatta-italiana` al `50%`, `sourdough` su Altamura/Matera/Panettone, `patate` e `extraIngredients` specifici, slot consigliato `isOfficialRecommended`).
- **`recipePresets.ts` (308 righe):** genera dinamicamente per ogni stile la scala slider idratazione (`getHydrationScale`, `getHydrationZone`, `describeHydration`), i chip rapidi senza duplicati (`getHydrationPresets`, `getSaltPresets`, `getFatPresets`, `getExtraIngredientPresets`, `findActivePreset`) e la scala temporale (`getTimeScale`, `pickSlotForHours`).

### 3.3 `sanityCheck.ts` (234 righe)
`runSanityChecks(input, result)` applica **9 controlli in tempo reale** senza mai bloccare la modifica manuale:
1. `avpn_fat_forbidden` (`error`): grassi `> 0` su `napoletana-avpn`.
2. `recco_yeast_forbidden` (`error`): lievito `> 0` su `focaccia-recco`.
3. `panettone_yeast_not_sourdough` (`warning`): lievito diverso da pasta madre su `panettone-milanese`.
4. `hydration_too_low` / `hydration_too_high` (`warning`): confronto su `getEffectiveHydration(input)` vs `[limits.hydrationMin, limits.hydrationMax]`.
5. `salt_too_low` / `salt_too_high` (`warning`): tolleranza `0%` ammessa sui `cantucci-toscani`, obbligatoria sugli stili in `SALT_MANDATORY_AT_ZERO_STYLES`.
6. `ferment_too_short` (`warning`): confronto rispetto al minimo tra gli slot ufficiali non `express`.
7. `requires_ice_water` (`warning`) / `water_temp_too_hot` (`error`): acqua calcolata `< 3°C` (ghiaccio) o `> 38°C` su impasti lievitati.
8. `warm_ambient_risk` / `overfermentation_risk` (`warning`): ambiente `>= 28°C` senza frigo `>= 8h`, oppure `> 24h` con frigo `< 12h` e stanza `> 22°C` (escluso Panettone).
9. `hand_high_hydration_advice` (`info`, impasto a mano `> 74%`) e `cantucci_weight_out_of_range` (`warning`, fuori `8–15 g`).

### 3.4 `nutritionEngine.ts` (762 righe)
- **`calculateNutritionalReport(input, result)`:** calcola i valori nutrizionali per `100 g` e per singola porzione sul **prodotto finito cotto**, applicando `getBakingLossFactor(styleId)` (`12%` Recco, `13%` Napoletana/Contemporanea/Pasticceria/Panettone, `14%` Focacce/Sfincione, `15%` Teglia/Pinsa/Tonda/Padellino, `18%` Pani DOP/IGP/Ciabatta).
- **Fonti dati integrate:** codici CREA (ex INRAN) differenziati per farina 00/0/tipo 1/integrale, semola rimacinata (Altamura/Matera), miscela multi-cereale Pinsa, formaggi Recco (`160890`), patate Barese (`006505`), grassi (EVO, strutto, burro), uova/tuorli/latte/mandorle/canditi/uvetta, più Reg. UE 1169/2011 per lo zucchero (`100 g / 400 kcal`).
- **Aderenza e benefici:** restituisce `isCanonCompliant`, `canonComplianceNotes` e `traditionCanonBenefits` (con alias `healthInsights`).

### 3.5 `scheduleCalculator.ts` (3.053 righe)
- **`generateReverseSchedule(targetBakeDate, input)`:** partendo dall'orario target di sfornata (`ensureValidDate` difensivo su `Date | string | number`), genera le tappe cronologiche a ritroso (`ScheduleMilestone[]`) con logiche dedicate per ciascuna delle 19 ricette (es. doppia cottura Cantucci, laminazione sfoglia/cornetto, riposo senza lievito Recco, doppio impasto Panettone, biga/poolish, staglio e preriscaldamento `-45 min`).
- **Export calendari:** `formatMilestoneTime()`, `generateIcsCalendar()` (con `VALARM`), `generateOutlookCalendarUrl()`, `shareOrDownloadIcs()`.

### 3.6 `sourdoughCalendar.ts` (604 righe) e `theme.ts` (84 righe)
- **`sourdoughCalendar.ts`:** definisce i 4 metodi tradizionali (`solida_libera`, `legata_ampi`, `bagnetto_morandin`, `licoli_100`), calcola lo stato microbiologico in frigo (`calculateSourdoughCycleTimeline` → `optimal`, `maturing` ≥50%, `expiring` ≥80%, `overdue` ≤0h), genera previsioni (`generateSourdoughForecast`), piano completo 14 giorni (`generateStarter14DaySchedule`), CRUD `localStorage` ed export `.ics`, Google Calendar e Outlook.
- **`theme.ts`:** implementa la risoluzione a priorità esatta per evitare flash o disallineamenti (attributo DOM `data-theme` > `localStorage['mip-theme']` > `prefers-color-scheme: dark` quando `'auto'`), esposta sia come funzione pura `resolveEffectiveDark()` (testata unitariamente) sia come hook `useEffectiveDark()` con listener su `mip-theme-changed` e media query.

---

## 4. Pipeline Build, Vite, PWA/Workbox e Dipendenze

### 4.1 `vite.config.ts` (138 righe) e `index.html` (32 righe)
- **Gestione `base` dinamica:**
  - In sviluppo (`vite`): `base` è `'/'` (salvo override `VITE_BASE_PATH`).
  - In build (`vite build`): default `GH_PAGES_BASE = '/mani-in-pasta/'`, sempre normalizzato con `/` finale.
- **Meta tag social assoluti (`metaAssoluti(siteUrl)`):**
  - Legge `VITE_SITE_URL` o usa `DEFAULT_SITE_URL = 'https://cd95-folio.github.io/mani-in-pasta'`.
  - Durante la build HTML trasforma `__OG_IMAGE__` → `${site}/og-image-1200x630.png` e `__SITE_URL__` → `${site}` su `<meta property="og:url">`, `<meta property="og:image">`, `<link rel="canonical">` e `<meta name="twitter:image">`.
- **Asset HTML e anti-flash tema:**
  - Icone `<link>` referenziate con `%BASE_URL%` (`apple-touch-icon.png`, `icon.svg`, `favicon-96x96.png`).
  - Script sincrono inline in `<head>` (riga 15) applica `data-theme` da `localStorage['mip-theme']` prima del primo paint.

### 4.2 Configurazione `VitePWA` / Workbox (`vite.config.ts` righe 42–123)
- **`registerType: 'autoUpdate'`** + `devOptions: { enabled: true, type: 'module' }`.
- **Manifest generato dinamicamente:**
  - `id: base`, `start_url: base`, `scope: base` (su GitHub Pages tutti `/mani-in-pasta/`).
  - `theme_color` / `background_color`: `#f6f4ee` (Farina Natural), `display: 'standalone'`.
  - **4 icone PNG** (`${base}pwa-192x192.png` e `512x512` `purpose: 'any'`; `${base}pwa-maskable-192x192.png` e `512x512` `purpose: 'maskable'`).
- **Strategia Service Worker Workbox:**
  1. **Precache** (`globPatterns: ['**/*.{js,css,html,ico,png,svg}']`) + `includeAssets` (`icon.svg`, `favicon.ico`, `apple-touch-icon.png`, `pwa-*.png`, `logo/*.svg`). *(Le foto `.webp` in `public/foto/` non entrano nel precache iniziale per contenere il peso d'installazione, ma vengono gestite on-demand sotto).*
  2. **Foto ricette locali (`/foto/*.webp`):** `CacheFirst` (`foto-ricette-cache`, max 60 entry, 365 giorni) con match `url.origin === self.location.origin && url.pathname.includes('/foto/')` (closure-safe nel SW generato).
  3. **Font locali/stesso dominio:** `CacheFirst` (`font-cache`, max 20 entry, 365 giorni).
  4. **Immagini esterne** (`images.unsplash.com`, `i.ytimg.com`, `upload.wikimedia.org`): `StaleWhileRevalidate` (`recipe-images-cache`, max 80 entry, 30 giorni, stati `[0, 200]`).

### 4.3 Generazione icone (`scripts/generate-icons.js`)
- Script Node autonomo ESM (`import sharp from 'sharp'`) che parte da `brand/logo/svg/mip-simbolo-colore.svg` su sfondo `#F6F4EE` (Farina Natural) a `density: 400`:
  - `pwa-192x192.png` e `pwa-512x512.png`: simbolo al **74%**.
  - `apple-touch-icon.png` (`180×180`): simbolo al **72%**.
  - `pwa-maskable-192x192.png` e `pwa-maskable-512x512.png`: simbolo al **58%** (entro la safe zone maskable).
- *Nota operativa:* `sharp` non è elencato in `package.json` (va installato temporaneamente o invocato al bisogno solo se si rigenerano i PNG); inoltre `brand/logo/svg/mip-simbolo-colore.svg` è indicato nello script come percorso sorgente storico/esterno (non presente sul repo corrente, dove i loghi runtime sono in `public/logo/`).

### 4.4 `package.json`, `tsconfig.json` e nota tecnica sul conflitto `vite` / `esbuild`
- **`tsconfig.json`:** `target: ES2022`, `moduleResolution: bundler`, `jsx: react-jsx`, `types: ["vite/client", "vite-plugin-pwa/client"]`, alias `@/* -> ./*`, `noEmit: true` (usato da `npm run lint` → `tsc --noEmit`).
- **`package.json` script:** `dev` (`vite --port=3000 --host=0.0.0.0`), `build` (`vite build`), `preview`, `clean`, `lint` (`tsc --noEmit`).
- **Conflitto `ERESOLVE` rilevato in `npm install` (stato attuale non ancora modificato):**
  - `package.json` dichiara `"vite": "^8.3.0"` (in runtime Vite 8 usa `rolldown`) e contemporaneamente mantiene in `devDependencies` `"esbuild": "^0.25.0"` (residuo del template iniziale, **non importato da nessun file** di `src/` né `scripts/`, verificato via `grep`).
  - Quando GitHub Actions (senza `package-lock.json` e con Node 22 / npm 10+) esegue `npm install`, `npm` risolve `vite@8.4.2`, il cui `peerOptional` chiede `esbuild@"^0.27.0 || ^0.28.0"`. Lo scontro con `"esbuild": "^0.25.0"` nel `package.json` genera `ERESOLVE` e blocca il workflow prima di `npm run build`.
  - In AI Studio l'errore non emergeva perché il container usa `bun` (`bun.lock`, dove `vite@8.3.7` e `tsx` convivono con `esbuild@0.28.2`).

---

## 5. Suite dei Test (`test/*.test.ts` + `src/utils/*.test.ts`)

La suite usa il test runner nativo **`node:test`** + **`node:assert/strict`**, eseguito direttamente in TypeScript tramite **`tsx`**.

### 5.1 Ripartizione esatta dei **50 test** in `test/*.test.ts` (+ **6 test** in `src/utils/*.test.ts`)

| File | N° test | Copertura tecnica verificata |
|---|---|---|
| `test/engine.test.ts` | **24** | Calcolo `0,1 g` (modalità `balls`, `flour`, biga 100%, fermentazioni express vs 24h), `getPresetSaltPercent` / `Fat`, `calculateReadyTime`, `runSanityChecks` (violazione grassi AVPN, 4h express), `generateReverseSchedule` (input invalidi/stringhe, tappe dedicate per tutti i 19 stili: Panettone, Cantucci 0% sale, Sfoglia, Frolla, Cornetto, Rosticceria, Recco senza lievito, Barese, Altamura DOP, Matera IGP, Napoletana AVPN/STG, Contemporanea 24h biga, Teglia A.P.R., Pinsa AOPR, Padellino, Tonda, Genovese, Sfincione, Ciabatta). |
| `test/nutrition.test.ts` | **11** | Calcoli CREA cotti (`getBakingLossFactor` 12–18%), profilo senza grassi AVPN, EVO Genovese, fibre integrale, rilevamento `isCanonCompliant: false`, Panettone, Sfoglia 70% burro, tolleranza sale e Cantucci `0%`, Tranche 1b (uova/latte/mandorle/zucchero Reg. UE 1169/2011), Tranche 2 (formaggio Recco `160890`, patate Barese `006505`, strutto, semola `000310`), Tranche 3b e Tranche 4 (`000220/230/270/290`, frazioni lipidiche mancanti = `0`). |
| `test/sourdough-calendar.test.ts` | **6** | Fasi ciclo frigo (`optimal`, `maturing`, `expiring`, `overdue`), sequenza `generateSourdoughForecast`, piano 14 giorni `generateStarter14DaySchedule` (somma farine/acqua e 14 step), conformità payload `generateIcsForSourdoughEvents`. |
| `test/i18n-completeness.test.ts` | **4** | Estrazione AST/regex di ogni chiave `t(...)` in `src/` (>600 chiavi) + famiglie dinamiche e verifica valorizzazione in `it/en/zh/ja`; parità chiavi e `{segnaposto}` tra tutti i dizionari `MESSAGES`; completezza `domainData` (19 stili, temi, tecniche, condimenti, glossario, 4 metodi madre); assenza residui nei motori di calcolo localizzati. |
| `test/pwa.test.ts` | **3** | `isStandaloneDisplayMode` (standalone/fullscreen/minimal-ui/iOS/Android TWA), `detectIOSDevice` (iPhone/iPad/iPadOS `MacIntel` touch), `detectAndroidDevice`. |
| `test/i18n.test.ts` | **2** | Formattazione numerica `nf()` coerente per locale (`it`, `it-intl`, `en`, `zh`, `ja`) e passthrough stringhe non numeriche. |
| `src/utils/doughMath.test.ts` | **2** | Batch standard Pizza Napoletana Verace STG e integrità limiti/`timeSlots` su tutti i 19 stili. |
| `src/utils/theme.test.ts` | **4** | Precedenza `resolveEffectiveDark()` tra `domAttr`, `savedPref` (`light`/`dark`/`auto`) e `systemDark`. |
| **Totale suite `node:test`** | **56** | **50 test in `test/*.test.ts` + 6 test in `src/utils/*.test.ts`**. |

### 5.2 Script di controllo manuale aggiuntivo
- **`test/recipe-presets.check.ts` (53 righe):** script diagnostico eseguibile separatamente che itera su `ALL_DOUGH_STYLES` (19 stili) verificando continuità zone di `getHydrationScale()`, presenza tema, preset dentro il canone, copertura `getTimeScale()`, assenza preset grassi dove vietati, e differenza semantica del 72% tra Napoletana e Teglia Romana (esce con codice `0` o `1`).

### 5.3 Comandi di verifica
```bash
# Suite completa (56 test)
npx tsx --test src/utils/doughMath.test.ts src/utils/theme.test.ts test/*.test.ts

# Solo i 50 test in test/
npx tsx --test test/*.test.ts

# Controllo matrice preset 19 ricette
npx tsx test/recipe-presets.check.ts

# Type-check TypeScript e build produzione
npm run lint
npm run build
```

---

## 6. Pipeline CI/CD GitHub Pages (`.github/workflows/deploy.yml`)

Workflow GitHub Actions su due job sequenziali (`build` → `deploy`), già configurato con gli URL definitivi del repository pubblico:

| Fase / Campo | Valore configurato | Note |
|---|---|---|
| **Trigger (`on`)** | `push` su branch `main` + `workflow_dispatch` | Parte automaticamente a ogni commit/push su `main`, oppure manualmente dalla tab *Actions*. |
| **Permessi (`permissions`)** | `contents: read`, `pages: write`, `id-token: write` | Necessari per upload artifact Pages e deploy tramite token OIDC ufficiale. |
| **Concorrenza** | `group: pages`, `cancel-in-progress: true` | Annulla eventuali build precedenti superate da un nuovo push. |
| **Job `build`** | `ubuntu-latest` · `actions/checkout@v4` · `actions/setup-node@v4` (`node-version: 22`) | 1. `npm install`<br>2. `npm run build` con env:<br>&nbsp;&nbsp;• `VITE_SITE_URL: https://cd95-folio.github.io/mani-in-pasta`<br>&nbsp;&nbsp;• `VITE_BASE_PATH: /mani-in-pasta/`<br>3. `actions/upload-pages-artifact@v3` da `./dist` |
| **Job `deploy`** | `environment: github-pages` · `needs: build` | `actions/deploy-pages@v4` pubblica `./dist` su `https://cd95-folio.github.io/mani-in-pasta/`. |

**Prerequisito lato repository GitHub:** in *Settings → Pages → Build and deployment → Source* deve essere selezionato **GitHub Actions** (non *Deploy from a branch*).

---

## 7. Checklist di Chiusura, Stato Pulizia Repo e Punti Residuanti

Sintesi verificata rispetto ai punti di chiusura di `INTEGRAZIONI_E_FUNZIONALITA_FUTURE.md` (§7 e §8; **nota:** in `INTEGRAZIONI` l'ultima sezione numerata è la §8, che chiude la checklist pre-deploy dopo la §7):

### 7.1 Elementi già completati e verificati
- **`.gitignore`:** ignora correttamente `node_modules/`, `build/`, `dist/`, `dev-dist/`, `coverage/`, `.DS_Store`, `*.log`, `.env*` (eccetto `.env.example`).
- **`.env.example`:** ripulito dalla chiave superflua `VITE_SITE_URL` (contiene solo i placeholder template `GEMINI_API_KEY` e `APP_URL`, non letti da Vite in produzione).
- **`README.md`:** riscritto in versione bilingue pubblica IT + EN con logo adattivo, anteprima OG, spiegazione completa di funzioni e comandi locali.
- **`public/`:** ripulita da file/screenshot di chat temporanei; contiene solo runtime pubblico (`foto/`, `logo/`, icone PWA/Apple/favicon, `og-image-1200x630.png`).
- **Subfolder `/mani-in-pasta/`:** allineato in `vite.config.ts`, manifest/Workbox, `index.html`, `src/config/hosting.ts` e `.github/workflows/deploy.yml`; `ABOUT_LINK` impostato a `https://cd95-folio.github.io/`.

### 7.2 Elementi ancora aperti / da chiudere sul repository GitHub pubblico

| Elemento | Stato verificato nel codice | Azione consigliata |
|---|---|---|
| **Conflitto `esbuild` in `package.json`** | `"esbuild": "^0.25.0"` in `devDependencies` **non usato nel codice**, ma causa errore `ERESOLVE` contro `vite@8.4.2` su `npm install` in GitHub Actions. | **Bloccante per deploy Actions:** aggiornare `"esbuild"` a `"^0.28.0"` o rimuoverlo da `package.json` (ed eventualmente valutare l'aggiunta di un lockfile `package-lock.json` coerente con `npm`). |
| **`PRIVACY_CONTACT` in `src/config/about.ts`** | Riga 13 ancora `''` (per scelta esplicita dell'autore di inserirla a mano post-chat). | Inserire l'indirizzo email reale in `src/config/about.ts` prima o contestualmente al push finale. |
| **Dipendenze template non usate in `src/`** | Verificate via `grep` come **non importate** in `src/`, `index.html`, `vite.config.ts`: `@google/genai`, `express`, `@types/express`, `dotenv`, `motion`, `autoprefixer` (Tailwind v4 usa `@tailwindcss/vite`), oltre a `esbuild`. *(Nota: `tsx` invece **è usato** per eseguire i test).* | Facoltativo ma consigliato: rimuoverle da `package.json` per alleggerire `npm install` in CI e rimuovere residui server/AI inutilizzati. |
| **`bun.lock`** | Lockfile di `bun`, ignorato da `npm install` su GitHub Actions e storicamente non riallineato dopo aggiunte successive. | Se il progetto su GitHub usa `npm`, sostituirlo con `package-lock.json` generato da `npm install` oppure eliminarlo se non si usa `bun`. |
| **File scaffolding AI Studio (`.aistudio/`, `metadata.json`, `GEMINI_API_KEY` in `.env.example`)** | Ancora presenti nel workspace (necessari finché il progetto resta anche dentro l'ambiente AI Studio). | Prima o dopo la separazione definitiva da AI Studio, aggiungere `.aistudio/` a `.gitignore` (o rimuoverli nella copia GitHub pubblica) e ripulire `metadata.json` / `.env.example`. |
| **Duplicato `favicon.ico` in root** | Presente sia `/favicon.ico` (root, 2.262 byte) sia `/public/favicon.ico` (identico, 2.262 byte). Vite serve solo `public/favicon.ico`. | Nella pulizia finale del repository pubblico, `/favicon.ico` in root può essere rimosso mantenendo `public/favicon.ico`. |
| **Cartella `docs-privati/`** | Contiene i documenti interni di progetto, brand, roadmap, changelog e questa mappa tecnica (scelta utente: mantenerla per ora). | Tenere finché utile come documentazione/portfolio; se si vuole nasconderla dal repo pubblico, aggiungerla a `.gitignore` o rimuoverla dalla repo pubblica. |
