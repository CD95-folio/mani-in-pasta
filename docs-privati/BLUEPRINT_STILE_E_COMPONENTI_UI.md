# BLUEPRINT UNICO DI STILE, GEOMETRIE E COMPONENTI UI — Mani in Pasta

*Dicembre 2026 — Specificazione 1:1 dello stile visivo, dei token reali, delle regole di contrasto chiaro/scuro e delle geometrie esatte dei componenti dell'applicazione web **Mani in Pasta**.*  
*Questo documento permette a qualsiasi progettista o modello di AI di riprodurre fedelmente l'aspetto, la struttura e le micro-interazioni esistenti senza introdurre derive estetiche o regressioni di leggibilità.*

---

## 1. Fonti di verità sul disco

- **Token CSS semantici e scale grezze:** `src/styles/brand-tokens.css`
- **Tema Tailwind v4 (`@theme`) e font:** `src/styles/brand-theme.css`
- **Motore tema scuro «Notte di Forno & Ardesia» e inversione scale Tailwind:** `src/styles/dark-palette.css`
- **Foglio base, vetro, slider, cornici e animazioni:** `src/index.css`
- **Temi cromatici delle 19 ricette + calcolo variabili dinamiche:** `src/data/recipeThemes.ts`
- **Geometria condivisa foto schede:** `src/components/ui/cardImage.ts`
- **Identità grafica generale:** `brand/Mani_in_Pasta_Brand_Book.pdf` e `docs-privati/GUIDA_GRAFICA_E_ASSET_BRAND.md`

> **Asset storici / esterni assenti nel repository:** `brand/token/brand-tokens.json`, `brand/logo/svg/`, `brand/pattern/`, `CAMBIAMENTI.md` e `CAMBIAMENTI_BRAND.md` **non sono presenti nel repository (asset esterni o di archivio)**. La verità operativa del sito vive nei file `src/styles/*.css`, `src/index.css`, `src/data/recipeThemes.ts` e `public/logo/*.svg`.

**Catena di importazione in `src/index.css` (ordine vincolante):**
1. `@import "tailwindcss";`
2. `@import "./styles/brand-tokens.css";`
3. `@import "./styles/brand-theme.css";`
4. `@import "./styles/dark-palette.css";`

**Font locali (`src/main.tsx`):** `@fontsource-variable/lora` e `@fontsource-variable/work-sans` (zero chiamate esterne a Google Fonts).

---

## 2. Sistema Colori, Ruoli e Meccanica Chiaro / Scuro

### 2.1 Colori di Brand e Neutri Caldi
- **Terracotta Warm:** `#B85D38` (`--mip-terracotta-600`) · testuale su chiaro `#9F4926` (`-700`) · hover scuro `#833719` (`-800`)
- **Basilico Fresco:** `#6D8B5D` (`-600`) · testuale/pieno con bianco `#587448` (`-700`) · `#465D37` (`-800`)
- **Crosta Cotta:** `#4A3226` (`--mip-impasto-950`) — testo principale nel tema chiaro e base delle schede/vetri scuri. **Mai nero puro.**
- **Farina Natural:** `#F6F4EE` (`--mip-impasto-50`) — sfondo pagina tema chiaro e testo principale nel tema scuro.
- **Notte di Forno & Ardesia:** `#181D26` — sfondo pagina tema scuro (`--mip-bg` dark), con superficie sunken `#222936`.
- **Dorato Miele:** `#E5A93B` (`-400`) · azione tema scuro `#F2C265` (hover `#F7D084`, active `#FBE0A6`) · grafico carboidrati `#AE7517` (`-600`).
- **Burro:** `#FFF3D1` (`--mip-ing-burro`) — azione secondaria scura e supporto caldo.
- **Pomodoro (errori):** `#A82828` (`-700`, chiaro) / `#F7AEA6` (`-300`, scuro).
- **Ferro blu (info/focus/acqua):** `#35608F` (`-700`, chiaro) / `#AEC6E2` (`-300`, scuro) / `#6C92BD` (`-500`, barra acqua).

### 2.2 Ruoli Semantici (`--mip-*` in `src/styles/brand-tokens.css`)
| Ruolo CSS | Tema Chiaro | Tema Scuro (`[data-theme="dark"]` o `prefers-color-scheme: dark` senza `data-theme="light"`) |
|---|---|---|
| `--mip-bg` | `#F6F4EE` | `#181D26` |
| `--mip-surface` | `#FFFFFF` | `#4F382B` |
| `--mip-surface-muted` | `#EEEBE3` | `#5C4335` |
| `--mip-surface-sunken` | `#E6E2D9` | `#222936` |
| `--mip-border` | `#CBC3B6` | `#876B59` |
| `--mip-border-strong` | `#847261` | `#B8A290` |
| `--mip-text` | `#4A3226` | `#F6F4EE` |
| `--mip-text-muted` | `#644F42` | `#E4DDD2` |
| `--mip-text-subtle` | `#6D5A4C` | `#D8CFC2` |
| `--mip-primary` | `#B85D38` | `#F2C265` |
| `--mip-primary-hover` | `#9F4926` | `#F7D084` |
| `--mip-on-primary` | `#FFFFFF` | `#181D26` |
| `--mip-link` | `#9F4926` | `#F7D084` |
| `--mip-secondary` | `#587448` | `#FFF3D1` |
| `--mip-glass` | `rgb(255 255 255 / 0.80)` | `rgb(78 55 42 / 0.78)` |
| `--mip-glass-strong` | `rgb(255 255 255 / 0.92)` | `rgb(74 52 40 / 0.90)` |
| `--mip-shadow-3` | `0 18px 40px -18px rgb(58 38 28 / 0.35)` | `0 20px 44px -18px rgb(8 12 20 / 0.55)` |

### 2.3 Inversione Tailwind (`src/styles/dark-palette.css`) e Regole di Isolamento
1. **Meccanismo di commutazione:** `ThemeToggle.tsx` scrive `document.documentElement.dataset.theme` (`'light' | 'dark'`), salva `'mip-theme'` in `localStorage` e lancia `window.dispatchEvent(new CustomEvent('mip-theme-changed'))`.
2. **Scale invertite:** in tema scuro, su `:root`, `.glass`, `.glass-strong`, `.bg-surface`, `.surface-scope`, `.bg-surface-70/80/90` vengono invertite le scale `--color-{stone,amber,emerald,green,orange,red,rose,sky}-*`:
   - `stone-50`: `#503829` · `stone-75`: `#563D30` · `stone-100`: `#5B4132` · `stone-200`: `#725545` · `stone-300`: `#896C5A` · `stone-500`: `#C4B6A6` · `stone-700`: `#E2DACF` · `stone-900`: `#F6F4EE` · `stone-950`: `#FFFFFF`.
   - I blob decorativi passano da `--blob-1/2/3` chiaro (`#FFD991`, `#D0E4C8`, `#FFD0BB`) a scuro (`#244E7B`, `#9F4926`, `#AE7517`).
3. **Regola «No Crosta su Crosta»:** dentro contenitori `.bg-surface` (`#4F382B`) o `.glass-strong` (`#4A3428`), `bg-surface` o `bg-stone-50` (`#503829`) risultano quasi indistinguibili. Ogni riquadro/controllo interattivo annidato (frecce stepper, box input numerici, `<select>`, pillole non selezionate, card macro e istruzioni PWA) **deve usare** `bg-stone-100 border border-stone-300 text-stone-900` (scuro: `#5B4132` / bordo `#896C5A` / testo `#F6F4EE`).
4. **Uso di `.keep-light`:** applicare **solo** ai singoli pulsanti o badge pieni a colore fisso (`bg-[var(--accent)] text-white`, gradienti oro/terracotta, pillole rosse preferiti, card scura `bg-[var(--accent-deep)]`, toast scuro). **È severamente vietato** applicare `.keep-light` al contenitore esterno delle modali (`fixed inset-0 ...`): bloccherebbe l'inversione della scheda interna.
5. **Rimappatura Tailwind chiaro (`src/styles/brand-theme.css`):** `stone` → Impasto (`stone-500: #6B5849`, `stone-600: #624F42` per contrasto ≥ 4,5:1), `amber` → Dorato, `emerald/green` → Basilico, `rose/red` → Pomodoro, `blue/sky` → Ferro blu, `orange` → Terracotta.

### 2.4 Temi Dinamici delle 19 Ricette (`src/data/recipeThemes.ts`)
- `themeToCssVars(theme)` inietta su `.app-root` (`src/App.tsx`):
  - `--accent`, `--accent-strong`, `--accent-deep`
  - `--accent-soft-light` (`theme.soft`) e `--accent-soft-dark` (`mixHex(theme.accent, '#35241B', 0.72)`)
  - `--accent-text-light` (`theme.accentStrong`) e `--accent-text-dark` (`mixHex(theme.accent, '#FFFFFF', 0.68)`)
- In `src/index.css`, `.app-root` risolve `--accent-text` e `--accent-soft` automaticamente tra tema chiaro, tema scuro e `.keep-light`.
- Valori di fallback senza ricetta (`NEUTRAL_THEME`): `accent: #B85D38`, `accentStrong: #9F4926`, `soft: #FFE7DC`, `deep: #4A3226`.

---

## 3. Tipografia, Superfici, Raggi, Ombre ed Effetti (`src/index.css` & `brand-tokens.css`)

### 3.1 Tipografia
- **Display/Titoli:** `font-serif` → `"Lora Variable", "Lora", Georgia, "Times New Roman", serif`
- **UI/Corpo:** `font-sans` → `"Work Sans Variable", "Work Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`
- **Numeri:** `.font-mono`, `input[type="number"]`, `.tabular-nums` usano `Work Sans Variable` con `font-variant-numeric: tabular-nums`.
- **Dimensioni minime assolute:** nessuna classe sotto `text-xs` (`12px`). Controlli/bottoni almeno `text-sm` (`14px`) quando spazioso o `text-xs` compatto su badge/meta; corpo `16px`.
- **Scala CSS:** Display `clamp(2.5rem, 1.9rem + 2.6vw, 4rem)`, H1 `clamp(2rem, 1.6rem + 1.6vw, 2.75rem)`, H2 `clamp(1.5rem, 1.3rem + 0.9vw, 2rem)`, H3 `1.375rem`, H4 `1.125rem`.

### 3.2 Superfici, Raggi, Ombre e Controlli Speciali
| Classe / Token | Definizione reale (`src/index.css` / `brand-tokens.css`) | Impiego |
|---|---|---|
| `.glass` | `background: var(--mip-glass); backdrop-filter: blur(20px); border: 1px solid color-mix(in srgb, var(--mip-border) 62%, transparent); box-shadow: var(--mip-shadow-2)` | Banner home, feature card, card `AboutView` e `PrivacyView` |
| `.glass-strong` | `background: var(--mip-glass-strong); backdrop-filter: blur(20px); border: 1px solid color-mix(in srgb, var(--mip-border) 72%, transparent); box-shadow: var(--mip-shadow-2)` | Header, nav mobile, pannelli Calcolatore e Pianificatore, `RecipeBar`, `PWAInstallWidget`, `PWAInstallGuideModal` |
| `.glass-dark` | `background: rgb(28 19 15 / 0.72); backdrop-filter: blur(12px); color: #FFFFFF; border: 1px solid rgb(255 255 255 / 0.18)` | Tab mode selector (`role="tablist"`), pillole su `RecipeHero` e `RecipeCard`, bottoni su foto/hero |
| `.text-plate` | `background: transparent; color: #FFFFFF; text-shadow: 0 2px 18px rgb(0 0 0 / 0.45)` (+ reset scale chiare in `dark-palette.css`) | Titoli `h1` su sfondi immersivi (`Hero`, `CalculatorView`, `ScheduleTimelineView`, `RecipePicker`, `TechniquesView`) |
| `.bg-surface` / `-70/80/90` | `var(--mip-surface)` / `color-mix(..., 70|80|90%, transparent)` | Card opache catalogo/archivio, modali interne, `RecipeCard` |
| `.range-themed` | `height: 26px; margin: -12px 0 4px 0;` — thumb circolare `26×26px` `#FFFFFF`, `border: 3px solid var(--accent)`, doppio box-shadow, `hover: scale(1.08)` | Slider idratazione (`HydrationPanel`) e tempo (`TimeAvailablePanel`) |
| `.no-native-spinner` | `appearance: textfield` + rimozione spinner WebKit | Input numerici |
| `.clip-frame` | `aspect-ratio: 16 / 9; overflow: hidden; background: var(--mip-surface-sunken)` | Container video YouTube (`youtube-nocookie.com`) |
| `.safe-bottom` | `padding-bottom: max(0.5rem, env(safe-area-inset-bottom))` | Barra di navigazione fissa inferiore su mobile/tablet |

**Raggi standard dei componenti:**
- Hero Home: `rounded-[2.5rem]` (`40px`)
- Schede principali, pannelli vetro, `RecipeCard`, `RecipeHero`, banner, modali grandi: `rounded-3xl` (`24px`)
- Header, `RecipeBar`, box interni (`bg-stone-100`), feature card, menu dropdown, `PWAInstallWidget`: `rounded-2xl` (`16px`)
- Controlli compatti, preset, pulsanti azione secondari, input `<select>`: `rounded-xl` (`12px`) o `rounded-lg` (`8px`)
- Badge, dot, indicatori slider: `rounded-full`

**Animazioni (`src/index.css` & `brand-tokens.css`):**
- `floatBlob`: `26s ease-in-out infinite alternate`, `blur(90px)`, `opacity: 0.55`
- `viewEnter` (`.view-enter`): `240ms cubic-bezier(0.22, 1, 0.36, 1)`, `translateY(6px) → 0`
- `valuePop` (`.value-pop`): `220ms`, `scale(0.95 → 1.03 → 1)`
- `kenBurns` (`.kb`): `18s ease-in-out infinite alternate`, `scale(1 → 1.06) translate3d(-1%, -1%, 0)`
- `pulseRing` (`.pulse-ring`): `2.6s ease-out infinite`
- `prefers-reduced-motion: reduce`: riduce `--mip-dur-*` a `1ms`.

---

## 4. Geometria Esatta di Shell e Navigazione

### 4.1 Shell Principale (`src/App.tsx`)
- Root `.app-root`: `flex min-h-screen flex-col font-sans text-stone-900` con `isolation: isolate` e CSS variables dinamiche del tema ricetta attivo.
- **`ThemeBackdrop` (`src/components/ui/ThemeBackdrop.tsx`):** `fixed inset-0 -z-1 overflow-hidden pointer-events-none`. Contiene 3 `flour-blob` (`48vw×48vw`, `40vw×40vw`, `36vw×36vw`), layer fotografico sfocato (`filter: blur(26px) saturate(1.15)`, `opacity: 0.72` quando visibile, dissolvenza `900ms`) e `.backdrop-veil` con gradiente radiale dal `theme.deep` della ricetta o velo ardesia scuro (`rgba(36,78,123,0.42)` → `rgba(21,25,34,0.88)`) nelle viste `immersive` (`calculator`, `schedule`, `techniques`) o in dark mode.
- **Contenuto `<main>`:** `mx-auto w-full max-w-7xl flex-1 px-4 pb-28 pt-5 sm:px-6 sm:pt-6 lg:px-8 lg:pb-10` (il `pb-28` inferiore lascia spazio sicuro sopra la bottom bar e il widget PWA su mobile/tablet).
- **Footer:** `px-4 pb-24 pt-2 text-xs lg:pb-6`, `mx-auto flex max-w-7xl items-center justify-between gap-4`, link «Il progetto» e «Privacy» (`min-h-11 px-2 text-sm font-bold underline underline-offset-4`).

### 4.2 Testata Desktop & Barra Inferiore Mobile/Tablet (`src/components/Header.tsx`)
- **Barra superiore sticky (`sticky top-0 z-40 px-2.5 pt-2.5 sm:px-5 sm:pt-3 overflow-x-clip`):**
  - Contenitore `glass-strong mx-auto max-w-7xl rounded-2xl px-2.5 py-1.5 sm:px-3.5 sm:py-2`.
  - Su `< lg`: `flex items-center justify-between gap-2`.
  - Su `≥ lg`: **`lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-center gap-3`** (mantiene la `<nav>` esattamente al centro ottico).
  - **Sinistra:** logo simbolo adattivo al tema (`/logo/mip-simbolo-{colore|invertito}.svg`, `32×32px` mobile / `36×36px` `sm+`) + scritta fissa `Mani in Pasta` (`font-serif font-black text-base sm:text-lg whitespace-nowrap`).
  - **Centro (`hidden lg:flex`):** 4 tab principali (`Home`, `Calcola`, `Pianifica`, `Lievito Madre`) + menù *Altro* (`Menu`/`X` icona + badge conteggio salvati) con dropdown `w-64 rounded-2xl glass-strong p-2 shadow-2xl`. Voci dentro *Altro*: 4 tab secondarie (`Tecniche`, `Condimenti`, `Catalogo`, `Ricette Salvate`), divisore, `Il progetto`, `Privacy` e **`Aggiungi come App`** (nascosta se `isInstalled`).
  - **Destra:** `ThemeToggle` + `LanguageSelector` + `PWAInstallButton` (`beforeinstallprompt`, nascosto se `isInstalled` o non disponibile).
- **Barra inferiore mobile/tablet (`fixed inset-x-0 bottom-0 z-40 glass-strong safe-bottom rounded-t-3xl px-2 pt-2 lg:hidden`):**
  - `ul` flex a 5 colonne uguali (`flex-1 min-w-0`): 4 tab principali + *Altro*, ciascuna con pillola icona `h-8 w-11 rounded-full` (attiva: `bg-[var(--accent)] text-white shadow-md keep-light`) e label `text-xs truncate`.
  - Popup verso l'alto `moreOpen`: `absolute bottom-full right-3 mb-2 w-64 rounded-2xl glass-strong p-2 shadow-2xl` con le stesse voci secondarie, info e **`Aggiungi come App`** (`!isInstalled`).

### 4.3 Installabilità PWA (`src/components/PWAInstallButton.tsx`)
- **`PWAInstallWidget` (richiamo flottante):** `fixed bottom-[5.25rem] right-3 sm:right-5 lg:bottom-5 lg:right-5 z-30 flex items-center gap-1 rounded-2xl glass-strong border border-stone-300/75 p-1.5 shadow-xl`.
  - Pulsante interno: quadratino `h-7 w-7 rounded-lg bg-stone-100 border border-stone-300` con simbolo `20×20px` + etichetta `Aggiungi alle App` (`text-xs sm:text-sm font-bold whitespace-nowrap`) + icona `PlusSquare` (`text-[var(--accent-text)]`).
  - Tasto chiusura `×` (`h-7 w-7 rounded-xl`): salva `mip_pwa_widget_dismissed = '1'` in `sessionStorage`.
  - Se `isInstalled === true`, widget, bottone testata e voce menù restituiscono `null`.
- **`PWAInstallGuideModal` (modale guida condivisa):** overlay `fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm` (**senza `keep-light`**), card `w-full max-w-md rounded-3xl glass-strong border border-stone-300/70 p-5 sm:p-6 shadow-2xl`. Contiene blocchi istruzione iOS/iPadOS e Android/Tablet in `rounded-2xl bg-stone-100 border border-stone-300 p-3.5`, eventuale bottone installazione nativa (`isInstallable`), chiusura con `Esc`, click esterno o pulsante finale.

---

## 5. Geometria Esatta delle Viste Principali

### 5.1 Home (`src/components/HomeDashboard.tsx`)
Sequenza verticale `space-y-12`:
1. **Hero card (`rounded-[2.5rem] overflow-hidden shadow-2xl`):** rotazione automatica `SLIDE_MS = 6500` sulle prime 6 ricette (`object-cover .kb`), scrim diagonale `linear-gradient(105deg, ${theme.deep}f2 0%, ${theme.deep}c0 48%, ${theme.deep}75 100%)`. Testo sinistro `max-w-2xl` con pillola `.glass-dark` certificata, `h1` `font-serif text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[1.04]`, sottotitolo `text-lg sm:text-xl`, 3 CTA (primaria gradiente `#E5A93B → #E69674` `.keep-light` + 2 secondarie `.glass-dark`), pillola ricetta attiva + indicatori slide.
2. **Banner personale dell'autore:** `glass rounded-3xl p-6 sm:p-7`, icona cuore `h-14 w-14 rounded-2xl bg-[var(--accent)] keep-light`, badge e citazione in `Lora` corsivo.
3. **Griglia Funzionalità (6 card):** `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4`, ciascuna `glass rounded-2xl p-5 space-y-2.5 hover:-translate-y-1 hover:shadow-lg`.
4. **Carosello «I Grandi Impasti d'Italia»:** testata con barra di ricerca (`md:w-64 rounded-xl bg-surface`) + bottoni Prec/Succ; fila filtri categoria (`rounded-xl`) e gusto (`Tutte`/`Salati`/`Dolci` in `rounded-xl bg-stone-100`); carosello con frecce laterali esterne desktop (`hidden lg:flex h-20 w-11 rounded-2xl bg-stone-100`), maschera CSS dinamica `48px` soft-fade (`maskImage: linear-gradient(...)`) su `ul` `snap-x snap-mandatory gap-4`, item `w-[260px] sm:w-[280px] shrink-0`.

### 5.2 Scheda Ricetta (`RecipeCard.tsx`, `RecipePicker.tsx`, `cardImage.ts`)
- **`RecipeCard`:** `rounded-3xl border border-stone-300 bg-surface overflow-hidden hover:-translate-y-1 hover:shadow-xl`.
  - Box foto superiore (`cardImage.ts`): `aspectRatio: '5 / 4'`, `object-cover object-[50%_70%]`, sfumatura inferiore altezza `24%` (`CARD_IMAGE_FADE`: `transparent` → `40%` → `var(--mip-surface)`), pillola categoria `.glass-dark` in alto a sinistra (`left-3 top-3`), pulsante cuore preferiti `h-9 w-9 rounded-full` in alto a destra (`right-3 top-3`, `bg-rose-600 keep-light` se preferita).
  - Corpo inferiore `p-4`: origine (`font-serif text-xs text-[var(--accent-text)]`), titolo (`font-serif text-lg font-extrabold`), descrizione `line-clamp-2`, badge idratazione + tempo consigliato in `rounded-lg bg-stone-100 border border-stone-300`.
- **`RecipePicker`:** griglia `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4` dentro pannello `glass-strong rounded-3xl p-4 sm:p-5`, con ricerca, filtri categoria e card `rounded-2xl` che usano le stesse costanti `cardImage.ts`.

### 5.3 Calcolatore (`src/components/CalculatorView.tsx`)
1. **`RecipeBar`:** barra `glass-strong rounded-2xl p-3 sm:p-3.5` con miniatura `h-11 w-14 sm:h-12 sm:w-16 rounded-xl`, nome stile + pulsante «Cambia ricetta» (`bg-stone-100 border-stone-300`).
2. **Selettore Modalità (3 tab):** `grid-cols-1 sm:grid-cols-3 gap-2.5 p-1.5 rounded-3xl glass-dark` (*Farina*, *Peso totale*, *Panetti/Porzioni*). Tab attiva: gradiente `from-[#E5A93B] to-[#E69674] text-stone-950 ring-2 ring-white/60 keep-light`.
3. **Stage principale a 12 colonne (`grid-cols-1 lg:grid-cols-12 gap-6 items-start`):**
   - **Colonna sinistra (`lg:col-span-7 space-y-5`):**
     - **Box Quantità (`glass-strong rounded-3xl p-5 sm:p-6`):** riquadro valore `rounded-2xl bg-stone-100 border border-stone-300` con `EditableNumberInput` (`clickToEdit`, `autoWidth`, `font-mono font-black text-4xl sm:text-5xl`), stepper `ChevronUp/Down` (`bg-stone-200/85 border-stone-300`) e scelta rapida (`px-3 py-1 rounded-xl text-sm`). In modalità `balls`: griglia `sm:grid-cols-2 gap-4` per Numero Panetti e Peso Singolo Panetto.
     - **`HydrationPanel` (`glass-strong rounded-3xl p-5 sm:p-6`):** numero editabile `font-serif text-5xl` (`EditableNumberInput` con `clickToEdit`), barra multi-zona `h-3.5 rounded-full`, slider `.range-themed`, valori min/canone/max, `PresetRow` (griglia dinamica `radiogroup`, pillole non selezionate `bg-stone-100 border-stone-300`, pillole non-canone cliccabili inline per valori personalizzati), box esito feedback canone.
     - **Sapidità, Grassi, Extra e Fermentazione/Prefermento/Temperatura Acqua:** box `glass-strong rounded-3xl p-5 sm:p-6` con `PresetRow`, selettori slot orari e controlli `bg-stone-100 border-stone-300 text-stone-900`.
     - **Composizione della Ricetta:** lista read-only `glass-strong rounded-3xl` con icona per categoria ingrediente, grammi al decimo (`0.1g`) e `%` su farina, + tasto Copia.
   - **Colonna destra (`lg:col-span-5 space-y-5`):**
     - `SanityAlertBox` (avvisi tecnici e disciplinari).
     - `RecipeHero`: card fotografica `aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/3] rounded-3xl` con scrim `theme.deep`, origine/nome, 3 pillole `.glass-dark` (idratazione, peso panetto/pezzo, temperatura/tempo cottura) e `CertifiedBadgeTooltip` in alto a destra.
     - `DisciplinaryBadgeModal` (variant `card`).
     - **Card Peso Totale Impasto:** `glass-strong rounded-3xl p-6 text-center` con cifra `text-4xl sm:text-5xl font-mono` e mini barra impilata Farina / Acqua / Altro.
     - **Ready Action Card:** `rounded-3xl bg-[var(--accent-deep)] text-stone-50 shadow-lg p-6 keep-light` con CTA «Salva nei Miei Impasti», «Pianifica l'infornata» e «Condividi/Copia».
     - **`NutritionFactsPanel` (`calculator/NutritionFactsPanel.tsx`):** accordion `rounded-3xl glass-strong` posizionato sotto la Ready Card. Testata con `kcal`, proteine e calo peso vapore; corpo con toggle `Per 100g cotti` / `Porzione cotta`, 4 macro card (`bg-stone-100 border-stone-300`), sezione *Ripartizione Calorica* con **grafico SVG circolare** (cornicione maculato `#833719` per salati o bordo `#CB8E22` tratteggiato per pasticceria), tabella completa CREA e analisi benefici/aderenza al canone.

### 5.4 Pianificatore (`ScheduleTimelineView.tsx`), Viste Secondarie e Modali
- **Pianificatore:** `RecipeBar`, `h1.text-plate`, griglia `lg:grid-cols-12` (sinistra: scelta data/ora con scelta rapida + `TimeAvailablePanel` con zona verde `#587448` ideale e fascia rossa rigata sotto il minimo ufficiale; destra: timeline a ritroso + modale esportazione `.ics` / Google Calendar / Outlook / salvataggio locale, **senza `keep-light` sull'overlay**).
- **Lievito Madre (`SourdoughView.tsx`), Condimenti (`ToppingsView.tsx`), Tecniche (`TechniquesView.tsx`), Catalogo (`CatalogueView.tsx`), Ricette Salvate (`SavedRecipesView.tsx`), Il Progetto (`AboutView.tsx`), Privacy (`PrivacyView.tsx`):** tutte usano contenitori `.glass` / `.glass-strong` / `.bg-surface` entro `max-w-7xl` (o `max-w-2xl` per `AboutView` e `PrivacyView`), controlli interni `bg-stone-100 border-stone-300 text-stone-900` e zero testi sotto `12px`.

---

## 6. Checklist Vincoli per Sviluppi Futuri (Regole anti-regressione)

1. **Zero `bg-white` o esadecimali sparsi nel JSX** (salvo casi con `.keep-light` su elementi pieni fissi o token CSS).
2. **Nessun `keep-light` sui wrapper esterni delle modali** (`fixed inset-0 ...`).
3. **Controlli interni a schede scure sempre su `bg-stone-100 border-stone-300 text-stone-900`** (regola *no Crosta su Crosta*).
4. **Nessuna classe tipografica sotto `text-xs` (`12px`)**; controlli interattivi almeno `14px` dove possibile e area touch comoda.
5. **Overflow orizzontale zero a `390px` (mobile)** e nessuna sovrapposizione con la bottom bar o con il widget PWA (`bottom-[5.25rem]` su mobile/tablet, `pb-28` su `<main>`).
6. **Immagini card sempre tramite `cardImage.ts`** (`5 / 4`, `object-[50%_70%]`, fade `24%` verso `--mip-surface`).
7. **Ogni testo nuovo tradotto nelle 4 lingue (`it`, `en`, `zh`, `ja`)** con `nf()` / `dateLocale()` e coperto da `test/i18n-completeness.test.ts`.
8. **Sottocartella GitHub Pages (`https://cd95-folio.github.io/mani-in-pasta/`):** configurati `base: '/mani-in-pasta/'` in build (`/` in dev), manifest/workbox PWA, meta social assoluti e prefissi `/foto/` e `/logo/` tramite `assetUrl()`/`photo()` (`import.meta.env.BASE_URL`).
