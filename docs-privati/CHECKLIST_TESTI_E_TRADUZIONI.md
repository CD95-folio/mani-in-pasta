# CHECKLIST TESTI E TRADUZIONI — Mani in Pasta

*Documento operativo di controllo per garantire la copertura totale delle lingue supportate (`it`, `it-intl`, `en`, `zh`, `ja`) su ogni schermata, database, motore di calcolo, export e attributo di accessibilità, evitando dimenticanze in fase di manutenzione.*

---

## 1. Regola d'Oro Prima del Rilascio

1. **Zero stringhe UI cablate in italiano** dentro `src/components/**`, `src/utils/**` o `src/App.tsx`: ogni etichetta, titolo, placeholder, `aria-label`, `title`, badge e nota tecnica deve passare da `t(...)` (`src/i18n/messages.ts`, `src/i18n/extraMessages.ts` e `src/i18n/approvedTexts.ts`) oppure dai selettori di dominio (`src/i18n/domainData.ts`).
2. **Parità assoluta delle 4 lingue base (`it`, `en`, `zh`, `ja`)**: `it-intl` eredita i testi italiani di `it` ma applica formato numerico/data internazionale via `nf()` e `dateLocale()`.
3. **Stessi segnaposto `{...}`**: ogni chiave con variabili (`{name}`, `{g}`, `{h}`, `{t}`, `{min}`, `{max}`, ecc.) deve dichiarare lo stesso identico set di segnaposto in tutte e 4 le lingue.
4. **Numeri e date localizzati**: usare sempre `nf(valore, decimali?)` su numeri puri (mai passare intervalli `"55-62%"` o stringhe con unità dentro `nf()`), e `dateLocale()` su `toLocaleDateString` / `toLocaleTimeString`.

---

## 2. Mappa Completa delle Sezioni Testuali

### A. Shell, Navigazione e Accessibilità (`src/App.tsx`, `src/components/`)
| File | Prefissi / Chiavi principali | Note |
|---|---|---|
| `Header.tsx` | `nav.*`, `hdr.*`, `header.*`, `about.link`, `privacy.link`, `pwa.menu_add_app` | Voci testata desktop/mobile, menu *Altro* (incluso «Aggiungi come App» quando non installata), logo *Mani in Pasta* |
| `LanguageSelector.tsx` | `lang.*` | Etichette selettore e nomi lingue (`src/i18n/locales.ts`) |
| `ThemeToggle.tsx` | `theme.*` | Etichette tema chiaro / scuro + `aria-label` |
| `OfflineIndicator.tsx` | `offline.*` | Stato offline / online |
| `PWAInstallButton.tsx` | `pwa.*`, `common.close` | Include `PWAInstallButton` (testata), `PWAInstallWidget` (richiamo flottante) e `PWAInstallGuideModal` (guida iOS/iPadOS e Android) |
| `App.tsx` | `nav.*`, `footer.*`, `picker.*`, `about.link`, `privacy.link` | Piè di pagina e collegamenti |

### B. Viste Principali (`src/components/`)
| File | Prefissi / Chiavi principali | Origine dati dominio |
|---|---|---|
| `HomeDashboard.tsx` | `home.*`, `hero.*`, `cat.group.*`, `rcard.*` | `getLocalizedAllStyles()`, `getLocalizedTheme()` |
| `CalculatorView.tsx` | `calc.*`, `calc.guide.*`, `calc.copy.*`, `calc.save.*`, `pref.*`, `yeast.*`, `mixer.*` | `getLocalizedStyleById()`, `getLocalizedTheme()` |
| `calculator/NutritionFactsPanel.tsx` | `nutr.*`, `calc.nutrition.*` | `calculateNutritionalReport()` |
| `ScheduleTimelineView.tsx` | `sched.*`, `sched.modal.*`, `save.*`, `tpanel.*` | `generateReverseSchedule()`, `getLocalizedStyleById()` |
| `SourdoughView.tsx` | `sd.*` | `getSourdoughMethods()` |
| `sourdough/SourdoughStarterPlanner.tsx` | `sds.*` | `generateStarter14DaySchedule()` |
| `sourdough/SourdoughCalendarView.tsx` | `sdcal.*` | `calculateSourdoughCycleTimeline()`, `generateSourdoughForecast()`, `generateIcsForSourdoughEvents()`, `generateTextChecklistForSourdough()` |
| `ToppingsView.tsx` | `top.*` | `getLocalizedToppings()`, `translateToppingCategory()` |
| `TechniquesView.tsx` | `tech.*`, `gloss.*`, `clip.*` | `getLocalizedTechniques()`, `getLocalizedGlossaryTerm()`, `translateGlossaryCategory()` |
| `CatalogueView.tsx` | `cat.*` | `getLocalizedAllStyles()`, `translateCategory()`, `translateTaste()`, `translateFatType()` |
| `SavedRecipesView.tsx` | `saved.*` | Formati numeri via `nf()` e date via `dateLocale()` |
| `AboutView.tsx` | `about.*` | Chiavi dinamiche `about.{why,how,me}.{title,text}` |
| `PrivacyView.tsx` | `privacy.*` | Chiavi dinamiche `privacy.link.{github,google}` |

### C. Componenti Condivisi e Modali (`src/components/` e `src/components/ui/`)
| File | Prefissi / Chiavi principali | Origine dati dominio |
|---|---|---|
| `DisciplinaryBadgeModal.tsx` | `disc.*` | `getLocalizedStyleById()`, `translateFatType()` |
| `CertifiedBadgeTooltip.tsx` | `cert.*` | Badge disciplinari |
| `SanityAlertBox.tsx` | `calc.sanity.*` | `runSanityChecks()` |
| `InfoTooltip.tsx` | `info.*` | Tooltip accessibili |
| `ui/EditableNumberInput.tsx` | — | Controllo input numerico inline con modalità `clickToEdit` (`ariaLabel` passata dal genitore) |
| `ui/RecipeHero.tsx` | `calc.hero.*`, `disc.*` | `getLocalizedStyleById()`, `getLocalizedTheme()` |
| `ui/RecipePicker.tsx` | `picker.*`, `cat.group.*` | `getLocalizedAllStyles()` |
| `ui/RecipeBar.tsx` | `rbar.*` | `getLocalizedStyleById()`, `getLocalizedTheme()` |
| `ui/RecipeCard.tsx` | `rcard.*` | `getLocalizedStyleById()`, `getLocalizedTheme()` |
| `ui/HydrationPanel.tsx` | `hydro.*` | `getHydrationZones()` |
| `ui/PresetRow.tsx` | `preset.*` | `getSaltPresets()`, `getFatPresets()` |
| `ui/TimeAvailablePanel.tsx` | `tpanel.*` | `evaluateAvailableTime()` |
| `ui/TechniqueClipPlayer.tsx` | `clip.*` | `getLocalizedClip()` |
| `ui/ThemeBackdrop.tsx` | — | Nessun testo visibile (sfondo decorativo) |

### D. Database di Dominio (`src/data/` -> `src/i18n/`)
| Database sorgente | Modulo traduzioni | Selettore da usare nei componenti |
|---|---|---|
| `disciplinaryDatabase.ts` (19 stili) | `stylesData.ts` (`STYLES_I18N`) + `approvedTexts.ts` | `getLocalizedAllStyles()`, `getLocalizedStyleById()` |
| `recipeThemes.ts` (`shortName`, `tagline`) | `stylesData.ts` (`THEMES_I18N`) | `getLocalizedTheme()` |
| `techniquesDatabase.ts` (tecniche + fasi + attrito) | `catalogData.ts` (`TECHNIQUES_I18N`) | `getLocalizedTechniques()` |
| `toppingsDatabase.ts` (condimenti regionali) | `catalogData.ts` (`TOPPINGS_I18N`) | `getLocalizedToppings()`, `translateToppingCategory()` |
| `glossaryDatabase.ts` (glossario del fornaio) | `catalogData.ts` (`GLOSSARY_I18N`) | `getLocalizedGlossaryTerm()`, `translateGlossaryCategory()` |
| `mediaCatalog.ts` (`caption` clip video) | `catalogData.ts` (`CLIPS_I18N`) | `getLocalizedClip()` |
| `SOURDOUGH_METHODS` (`sourdoughCalendar.ts`) | `messages.ts` (`sd.m.{jar,bag,bath,licoli}.*`) | `getSourdoughMethods()` |

### E. Motori di Calcolo ed Esportazioni (`src/utils/`)
| Modulo | Prefissi / Output localizzati | Verifica richiesta |
|---|---|---|
| `calculatorEngine.ts` | `calc.ing.*` (nomi e note ingredienti, biga/poolish, ghiaccio) | Niente `{...}` residui, nomi ingredienti in `it/en/zh/ja` |
| `sanityCheck.ts` | `sanity.*` (avvisi idratazione, sale, grassi, tempi, farine, acqua/ghiaccio) | Ogni `severity` + `suggestedAction` presente in 4 lingue |
| `nutritionEngine.ts` | `nutr.eng.*` (`traditionCanonBenefits`, `methodologyNotes`, stato aderenza, fonti CREA multicereali) | Nessun termine hardcoded italiano nell'analisi |
| `scheduleCalculator.ts` | `schedcal.*`, `disc.sec`, `disc.min` + esportazione `.ics` e Outlook | Pianificatori dedicati per tutte le ricette, date via `dateLocale()` |
| `recipePresets.ts` | `preset.*`, `tpanel.*` | Etichette zone idratazione, sale/grassi, margine temporale |
| `sourdoughCalendar.ts` | `sdcal.*`, `sdcal.ics.*`, `sdcal.txt.*`, `sdcal.day{1..14}.*` | Esportazioni `.ics`/`.txt` e diario 14 giorni in 4 lingue |

### F. Famiglie di Chiavi Dinamiche (attenzione ai falsi positivi/negativi nei grep!)
Le seguenti chiavi sono costruite tramite template string (`t(\`...\${var}\`)`) e vanno verificate esplicitamente nel test `test/i18n-completeness.test.ts`:
- `about.why.title`, `about.why.text`, `about.how.title`, `about.how.text`, `about.me.title`, `about.me.text`
- `privacy.link.github`, `privacy.link.google`
- `sdcal.day{1..14}.title`, `sdcal.day{1..14}.action`, `sdcal.day{1..14}.sci`
- `sd.m.{jar,bag,bath,licoli}.{name,tagline,ratio,rec,ideal,flour,inst,p1,p2,p3,c1,c2}`

---

## 3. Protocollo di Controllo Automatico + Visivo

Eseguire sempre questi tre passaggi dopo qualsiasi aggiunta o modifica di testi:

1. **Test automatici TypeScript e completezza i18n**:
   ```bash
   npx --yes tsc --noEmit && npx --yes tsx --test test/*.test.ts
   ```
   La suite in `test/` (`engine.test.ts`, `i18n.test.ts`, `i18n-completeness.test.ts`, `nutrition.test.ts`, `pwa.test.ts`, `sourdough-calendar.test.ts`, oltre al controllo `recipe-presets.check.ts`) verifica automaticamente:
   - tutte le chiavi `t('...')` presenti in `src/` esistono e non sono vuote in `it`, `en`, `zh`, `ja`;
   - tutte e 4 le tabelle risultanti da `messages.ts` + `extraMessages.ts` + `approvedTexts.ts` hanno lo stesso set di chiavi e gli stessi segnaposto `{...}`;
   - tutti i 19 stili, temi, tecniche, condimenti, termini del glossario e 4 metodi madre esistono in `en`, `zh`, `ja`;
   - `calculateDough`, `runSanityChecks`, `calculateNutritionalReport`, `generateReverseSchedule` e la soppressione dei controlli PWA in modalità installata funzionano senza regressioni.

2. **Controllo manuale visivo a campione in browser (`en`, `zh`, `ja`)**:
   - Verificare barra superiore (nome *Mani in Pasta*, voci centrate su PC, `LanguageSelector` mai tagliato su mobile `390px`), `PWAInstallWidget` e voce *Altro* -> «Aggiungi come App».
   - Aprire almeno: Home, Calcola (slider + prefermento + input inline + Nutrizione + Guida Lievitazione), Pianifica (pillole rapide + modale calendario), Lievito Madre (tutti e 4 i tab), Condimenti, Tecniche (+ glossario), Catalogo (+ scheda disciplinare), Ricette Salvate, Il Progetto e Privacy.
   - Scaricare/copiare un testo (es. copia ricetta o `.txt` calendario) in `en` o `ja` e verificare assenza di frammenti italiani.

3. **Aggiornamento documentale obbligatorio**:
   - Se si aggiunge una nuova sezione, vista o chiave dinamica, aggiornare la tabella corrispondente in questo file (`CHECKLIST_TESTI_E_TRADUZIONI.md`) e nel test `test/i18n-completeness.test.ts`.
