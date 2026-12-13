# GUIDA GRAFICA E ASSET DI BRAND — Mani in Pasta
**Dicembre 2026**  
**Documento tecnico di riferimento** per applicare il Brand Book al sito e alla web app.  
**Fonte di verità:** `brand/Mani_in_Pasta_Brand_Book.pdf` (regole) e i fogli di stile reali in `src/styles/` (`brand-tokens.css`, `brand-theme.css`, `dark-palette.css`), oltre a `src/index.css` e `src/data/recipeThemes.ts`.  
> **Nota repository:** il file `brand/token/brand-tokens.json` citato nelle versioni precedenti **non è presente nel repository (asset esterno o di archivio)**; fanno fede i token CSS già compilati in `src/styles/`.  
> Per geometrie esatte di layout e specifica 1:1 dei componenti UI vedi anche **`docs-privati/BLUEPRINT_STILE_E_COMPONENTI_UI.md`**.

---

## 1. Identità e nomenclatura

| Elemento | Valore | Note |
|---|---|---|
| **Nome ufficiale** | `Mani in Pasta` | Sempre con gli spazi e le maiuscole così. |
| **Nome breve (PWA)** | `ManiInPasta` | 11 caratteri: sotto l'icona i telefoni tagliano oltre ~12. |
| **Payoff (nel logo)** | `Arte bianca e calcolo professionale` | Compare nel logo orizzontale e verticale, in maiuscolo spaziato. |
| **Descrittore funzionale (SEO, meta, social)** | `Calcolatore Impasto e Ricette Tradizionali Gratis` | Non è il payoff: si usa in `<title>`, `description` e anteprime. |
| **Promessa** | Dosi esatte, ricette verificate. | |
| **Tono** | Competente, pratico, trasparente, incoraggiante. Dai del «tu». Niente promesse assolute né punti esclamativi. | Brand Book §23. |

---

## 2. Logo: forme, trattamenti, quando si usano

**Un solo disegno, a ogni dimensione.** Il simbolo è sempre l'originale (dita e pollici compresi): non esistono versioni «micro» né ridisegnate.
- **File raster di archivio presenti nel repository:** in `brand/logo/png/` (9 PNG ad alta risoluzione per `mip-logo-orizzontale-*` e `mip-logo-orizzontale-senza-payoff-*`).
- **Asset storici assenti:** le cartelle `brand/logo/svg/` e `brand/pattern/` **non sono presenti nel repository (asset esterni o di archivio)**.
- **File vettoriali attivi sul sito (`public/logo/`):** 4 SVG effettivamente serviti dall'interfaccia:
  - `public/logo/mip-logo-orizzontale-senza-payoff-colore.svg`
  - `public/logo/mip-logo-orizzontale-senza-payoff-invertito.svg`
  - `public/logo/mip-simbolo-colore.svg` (usato in testata, widget PWA, modale installazione, `AboutView`)
  - `public/logo/mip-simbolo-invertito.svg` (variante chiara per tema scuro)

| Forma | File (`mip-…`) | Uso | Minimo |
|---|---|---|---|
| A · Orizzontale con payoff | `mip-logo-orizzontale-` | Documenti, carta intestata, manifesti, anteprima social (`brand/logo/png/`) | 160 px / 42 mm (payoff leggibile da 340 px / 90 mm) |
| **A2 · Orizzontale senza payoff** | `mip-logo-orizzontale-senza-payoff-` | Biglietti, etichette, lockup testata (`public/logo/`) | 120 px / 32 mm |
| B · Verticale con payoff | `mip-logo-verticale-` | Splash, copertine, social, locandine (vedi Brand Book) | 140 px / 38 mm |
| **B2 · Verticale senza payoff** | `mip-logo-verticale-senza-payoff-` | Spazi stretti e alti, packaging piccolo | 100 px / 27 mm |
| C · Simbolo | `mip-simbolo-` | Icone app, avatar, favicon, testata, widget installazione, pagina «Il progetto» | 16 px / 5 mm (da 24 px si leggono i pollici) |
| D · Logotipo | `mip-logotipo-` | Solo scritta, se il simbolo c'è già | 90 px / 24 mm |

**Regola pratica:** larghezza sotto 340 px o 90 mm → senza payoff (A2/B2). Sotto 120 px o 32 mm → simbolo. Da lontano (insegne, vetrine) il payoff non si legge mai: senza payoff. A2 e B2 **si aggiungono** ad A e B, non li sostituiscono: nascono dallo stesso simbolo e dallo stesso logotipo (stessa unità X, stessa area di rispetto).

**Trattamenti** (suffisso del file): `colore` (Farina, bianco, burro) · **`invertito`** = monocromo chiaro (Farina) per Crosta Cotta e ogni fondo scuro · `mono-bianco` (negativo su Terracotta, Basilico 700, foto con cornice) · **`mono-crosta`** (stampa a un colore: **su Burro, consigliato**, 10,7:1, resa calma; su Dorato 400, secondario, 5,7:1) · `mono-terracotta` (decorativo, solo grafica).  
Il logo a colori **non** si posa su fondi scuri: nel codice `Header.tsx`, `AboutView.tsx` e `PWAInstallButton.tsx` ascoltano `data-theme`, l'evento `mip-theme-changed` e `prefers-color-scheme: dark` passando all'invertito monocromo.  
La tabella completa «Quale logo, quale colore» è nel Brand Book §05.

**Area di rispetto:** 1 X attorno al lockup (X = altezza della «M»). Solo simbolo: ¼ del diametro.  
**Vietato:** deformare, ruotare, ricolorare fuori palette, scambiare le mani, cambiare il carattere, ombre o contorni, sfondi complessi senza cornice, creare versioni «semplificate»; togliere il payoff a mano dal logo completo (si usano i file A2/B2).

---

## 3. Colore

### 3.1 Colori del brand
| Nome | HEX | Ruolo |
|---|---|---|
| **Terracotta Warm** | `#B85D38` | Colore del brand: pulsanti, simbolo, azione. Come *testo* usare Terracotta 700 `#9F4926`. |
| **Basilico Fresco** | `#6D8B5D` | Simbolo, stati positivi. Come testo o fondo con testo bianco: Basilico 700 `#587448`. |
| **Crosta Cotta** | `#4A3226` | Il marrone della crosta ben cotta: testo principale nel tema chiaro e base delle superfici/vetri scuri. Mai nero puro. |
| **Notte di Forno & Ardesia** | `#181D26` | Fondo di pagina del tema scuro con aloni atmosferici ferro blu (`#244E7B`), terracotta (`#9F4926`) e miele (`#AE7517`), così le schede Crosta Cotta staccano nettamente dal fondale. |
| **Farina Natural** | `#F6F4EE` | Sfondo di pagina (tema chiaro) e testo principale su fondo scuro. |
| **Dorato Miele** | `#E5A93B` | Accento e rilievo; nel tema scuro è l'azione (`#F2C265`). **Mai come testo su chiaro** (1,9:1). |
| **Burro** (supporto) | `#FFF3D1` | Il compagno della Crosta: testo Crosta su Burro 10,7:1; fondo consigliato per la stampa a un colore, riquadri caldi, azione secondaria nel tema scuro. |
| Bianco | `#FFFFFF` | Schede e superfici (tema chiaro). |

Scale 50–950 per Terracotta, Basilico, Dorato, **Pomodoro** (errori), **Ferro blu** (informazione, focus) e **Impasto** (neutro caldo, 950 = Crosta Cotta) in `src/styles/brand-tokens.css` e nel Brand Book §10. Impasto 700–950: `#644F42 · #5B4538 · #523C30 · #4A3226`.

### 3.2 Ruoli (usare questi nei componenti, non i passi grezzi)
| Token | Chiaro | Scuro («Notte di Forno & Crosta») |
|---|---|---|
| `--mip-bg` | `#F6F4EE` | `#181D26` (ardesia notte con aloni blu/terracotta/dorato) |
| `--mip-surface` | `#FFFFFF` | `#4F382B` |
| `--mip-surface-muted` | `#EEEBE3` | `#5C4335` (`stone-100` invertito = `#5B4132` per controlli interni) |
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
| `--mip-accent` | `#E5A93B` | `#E5A93B` |
| `--mip-success` | `#465D37` | `#B8D1AE` |
| `--mip-warning` | `#744C1A` | `#F9C158` |
| `--mip-error` | `#A82828` | `#F7AEA6` |
| `--mip-info` | `#35608F` | `#AEC6E2` |
| `--mip-focus` | `#35608F` | `#AEC6E2` |

**Abbinamenti (Brand Book §09):** le 19 foto hanno una tavolozza di marroni di crosta, oro e crema; rosso e verde sono dettagli. Base = Notte Ardesia + Crosta Cotta + Burro + Dorato; Terracotta = azione; Basilico = accento (max 10%, separato dalla Crosta da Burro o Farina). Nel tema scuro l'azione è **oro** (`#F2C265`) e l'azione secondaria **crema** (Burro).

**Tema scuro:** sfondo di pagina **Notte di Forno & Ardesia** (`#181D26` con bagliori stratificati in `ThemeBackdrop.tsx` / `dark-palette.css`), schede Crosta Cotta, testo Farina (mai bianco puro sul fondo, mai nero). Segue il sistema (`prefers-color-scheme: dark`) oppure la scelta manuale (`data-theme="dark"|"light"`).

### 3.3 Contrasto (WCAG 2.2 AA)
Testo normale ≥ 4,5:1 · testo grande e componenti ≥ 3:1 · tutte le coppie approvate (chiaro e scuro) sono nel Brand Book §12. Il pulsante primario (bianco su Terracotta 600) fa **4,51:1**: testo ≥ 16 px grassetto e mai con trasparenza.

**Superfici traslucide reali (`src/styles/brand-tokens.css` e `src/index.css`):**
- Vetro chiaro `.glass`: `--mip-glass` = `rgb(255 255 255 / 0.80)` (scuro: `rgb(78 55 42 / 0.78)`) · `--mip-glass-blur: 20px`.
- Vetro forte `.glass-strong`: `--mip-glass-strong` = `rgb(255 255 255 / 0.92)` (scuro: `rgb(74 52 40 / 0.90)`).
- Vetro scuro `.glass-dark` in `src/index.css`: `rgb(28 19 15 / 0.72)` con `backdrop-filter: blur(12px)`, testo `#FFFFFF`, bordo `rgb(255 255 255 / 0.18)` (il token `--mip-glass-dark` in `brand-tokens.css` vale `rgb(74 50 38 / 0.85)`).

### 3.4 Cornice del testo (`.text-plate`) e testi su sfondi variabili
Regola operativa: **ogni testo su sfondo variabile ha leggibilità garantita da una scheda, uno scrim dedicato o `.text-plate`.** Classi effettive in `src/index.css`:
- `.text-plate` → `background: transparent`, `color: #FFFFFF`, `text-shadow: 0 2px 18px rgb(0 0 0 / 0.45)`. In `dark-palette.css` ripristina internamente le variabili chiare per evitare testo illeggibile sopra foto/sfondi immersivi.
- `.glass-dark` → vetro scuro semitrasparente (`rgb(28 19 15 / 0.72)`, `blur(12px)`) per pillole, tab e bottoni con testo chiaro sopra foto o sfondi immersivi.
- Le schede ricetta (`RecipeCard.tsx` + `cardImage.ts`) e l'hero (`HomeDashboard.tsx`, `RecipeHero.tsx`) applicano uno scrim sfumato con il colore `deep` della ricetta fino al 95% (`f2` / `eb`) o sfumatura al `--mip-surface`.

### 3.5 Come funziona il tema scuro nei componenti
I componenti usano classi Tailwind (`text-stone-700`, `bg-amber-50`, …). In tema scuro `src/styles/dark-palette.css` **inverte le scale** `stone`/`amber`/`emerald`/`green`/`rose`/`red`/`blue`/`sky`/`orange`: i testi diventano chiari e i fondi marroni. Regole chiave:
- **Regola «no Crosta su Crosta»**: all'interno di schede `.bg-surface` (`#4F382B`) o `.glass-strong` (`#4A3428`), `bg-surface-70` e `bg-stone-50` (`#503829`) risultano quasi identici al contenitore. Ogni controllo interattivo o riquadro annidato (frecce stepper, campi numerici `EditableNumberInput`, `<select>`, pillole non selezionate di `PresetRow`/`TimeAvailablePanel`, riquadri statistici e card istruzioni PWA) **deve usare** `bg-stone-100 border-stone-300 text-stone-900` (con `hover:bg-stone-200`).
- `keep-light` → si usa **solo** su singoli pulsanti pieni, badge solidi o superfici che restano scure/sature in entrambi i temi (`bg-[#…]`, `bg-black/60`, `bg-[var(--accent)]`). **Vietato applicare `keep-light` ai contenitori esterni delle modali** (`fixed inset-0 ...`): bloccherebbe l'inversione cromatica interna della modale.
- `bg-surface` / `bg-surface-70|80|90` → superficie piena che diventa Crosta chiara in tema scuro (al posto di `bg-white`).
- `surface-scope` → come sopra per gradienti `from-[var(--mip-surface)]`.
Colori d'accento: `text-[var(--accent-text)]` (scuro su chiaro, schiarito in tema scuro) al posto di `--accent-strong` per il testo; `--accent-soft` diventa una miscela scura in tema scuro.  
**Regola per il codice nuovo:** niente `bg-white` né esadecimali nel JSX; ruoli `--mip-*` o classi con `keep-light` solo su elementi a riempimento fisso.

### 3.6 Colori delle 19 ricette (`src/data/recipeThemes.ts`)
Ogni ricetta ha quattro valori: accento (azione), strong (hover/testo), soft (fondi tenui), deep (fondo immersivo: Crosta Cotta mescolata con l'accento). Bianco sull'accento ≥ 4,6:1; testo Farina sul deep ≥ 10:1.

| ID | Ricetta | Accento | Strong | Soft | Deep | Bianco su accento |
|---|---|---|---|---|---|---|
| `napoletana-avpn` | Napoletana STG | `#9B1D27` | `#800217` | `#FFEBE9` | `#5C2D26` | 8,1:1 |
| `pizza-contemporanea` | Contemporanea | `#76284B` | `#5F1638` | `#FFEAF1` | `#54302E` | 9,7:1 |
| `teglia-romana` | Teglia Romana | `#2B6CAB` | `#195792` | `#E6F2FF` | `#3D3A3D` | 5,5:1 |
| `pinsa-romana` | Pinsa Romana | `#26703C` | `#125B2B` | `#E2F6E5` | `#3C3B27` | 6,1:1 |
| `tonda-romana` | Tonda Romana | `#886104` | `#6F4F03` | `#FDEED5` | `#4E361C` | 5,6:1 |
| `padellino-torinese` | Padellino Torinese | `#7A3901` | `#5E2B02` | `#FFECE1` | `#52321D` | 8,7:1 |
| `rosticceria-siciliana` | Rosticceria Siciliana | `#904D04` | `#743D01` | `#FEECE0` | `#52341D` | 6,5:1 |
| `focaccia-genovese` | Focaccia Genovese | `#304C00` | `#223800` | `#E8F6DC` | `#44381E` | 9,7:1 |
| `focaccia-recco` | Focaccia di Recco | `#034B57` | `#013740` | `#DBF6FC` | `#3A3831` | 9,8:1 |
| `focaccia-barese` | Focaccia Barese | `#696E2D` | `#555A1B` | `#F0F2E0` | `#483823` | 5,4:1 |
| `sfincione-palermitano` | Sfincione | `#914A8C` | `#7A3775` | `#FEE8FB` | `#503136` | 5,9:1 |
| `ciabatta-italiana` | Ciabatta | `#5B562C` | `#48431C` | `#F2F1E4` | `#4B3825` | 7,5:1 |
| `pane-altamura-dop` | Altamura DOP | `#543F03` | `#3E2E01` | `#FCEFD2` | `#4C351E` | 10,1:1 |
| `pane-matera-igp` | Pane di Matera | `#7E4534` | `#673323` | `#FEECE6` | `#523427` | 7,5:1 |
| `pasta-sfoglia` | Pasta Sfoglia | `#635C01` | `#4E4801` | `#F4F2D4` | `#4A371C` | 6,9:1 |
| `pasta-frolla-milano` | Pasta Frolla | `#856042` | `#6F4D31` | `#FAEEE4` | `#4E3626` | 5,6:1 |
| `cantucci-toscani` | Cantucci | `#5F3C3E` | `#4A2B2D` | `#F9EDED` | `#4F342B` | 9,5:1 |
| `cornetto-italiano` | Cornetto | `#A44933` | `#8B3722` | `#FEEBE7` | `#533124` | 5,9:1 |
| `panettone-milanese` | Panettone | `#732319` | `#5B1008` | `#FFEBE7` | `#532F23` | 10,6:1 |

Variabili CSS dinamiche iniettate su `.app-root`: `--accent`, `--accent-strong`, `--accent-deep`, `--accent-soft-light`, `--accent-text-light`, `--accent-soft-dark`, `--accent-text-dark`, risolte in `--accent-text` e `--accent-soft`. Senza ricetta selezionata il tema è la Terracotta del brand (`NEUTRAL_THEME`).

### 3.7 Palette Tailwind rimappata
In `src/styles/brand-theme.css` le scale Tailwind già usate puntano ai colori del brand: `stone` → Impasto · `amber` → Dorato · `emerald`/`green` → Basilico · `rose`/`red` → Pomodoro · `blue`/`sky` → Ferro blu · `orange` → Terracotta. Per il testo `stone-500/600` sono più scuri dell'Impasto originale (`#6B5849`, `#624F42`) per restare ≥ 4,5:1; `stone-75` è nuovo.

### 3.8 Grafici
Carboidrati `#AE7517` · Proteine `#6D8B5D` · Grassi `#9F4926` · Fibre `#35608F` · Altro `#B2A796`. Etichette dirette e valori sempre accanto alle parti; cornicione SVG maculato per prodotti da forno salati (`#833719`) e bordo pasticceria (`#CB8E22`) per dolci.

---

## 4. Tipografia

| Uso | Carattere | Note |
|---|---|---|
| Titoli, logotipo, valori grandi | **Lora** variabile 400–700 (SemiBold 600) + corsivo | `font-serif` (`Lora Variable`) |
| Interfaccia, testo, etichette, pulsanti | **Work Sans** 400–700 (variabile) | `font-sans` (`Work Sans Variable`). Tutti i pesi funzionano (`font-medium`, `font-semibold`, `font-bold`) |
| Dati e numeri | Work Sans con **cifre tabulari** (`tabular-nums`) | `font-mono` punta a Work Sans: **non** serve un monospazio separato |

**Caricamento:** i font stanno **sul sito**: pacchetti npm Fontsource (`@fontsource-variable/lora` e `@fontsource-variable/work-sans`) importati in `src/main.tsx`. Nessuna richiesta a Google Fonts; la service worker li mette in cache dopo il primo uso. Fallback: Lora → Georgia, «Times New Roman», serif · Work Sans → system-ui, -apple-system, «Segoe UI», Roboto, sans-serif.

**Dimensioni minime:** nota marginale **12 px** (`text-xs`), testo e controlli **14 px** (`text-sm`), corpo 16 px. Nel codice non ci sono classi sotto `12 px`.  
Scala: Display `clamp(2.5rem,1.9rem+2.6vw,4rem)` · H1 `clamp(2rem,1.6rem+1.6vw,2.75rem)` · H2 `clamp(1.5rem,1.3rem+.9vw,2rem)` · H3 22 px · corpo 16 px / 1,55 · piccolo 14 px · didascalia 12 px. Maiuscolo solo per payoff, etichette brevi e intestazioni di tabella.

---

## 5. Fotografie e media

- Schede ricetta: **4:5 verticale**, **WebP 896 × 1200 px** (4:5 a doppia densità). Qualità 75–80 impostata una volta nell'esportazione: peso totale ≈ 3,2 MB su 19 file.
- Le 19 immagini stanno in `public/foto/` e si leggono con `photo('nome.webp')` da `src/config/hosting.ts`. Il sito deve reggere un'immagine mancante (`RecipeImage`: fondo nei colori della ricetta).
- **Composizione «food-first»:** metà inferiore al prodotto finito; metà superiore all'ambiente con luce medio-scura (`object-[50%_70%]` nei `RecipeCard` e gradiente di copertura).
- **Testo su foto:** scrim Crosta Cotta o del colore `deep` della ricetta fino al 95% (`f2`) oppure `.glass-dark` / `.text-plate`. Mai testo su aree chiare nude.
- **Origine:** le 19 immagini sono generate con intelligenza artificiale (Google) dall'autore del progetto, che ne è titolare; l'origine è dichiarata nella pagina «Il progetto» (`AboutView.tsx`).

---

## 6. Icone, manifest, PWA e metadati

| File in `public/` | Misura | Note |
|---|---|---|
| `icon.svg` | vettoriale | Favicon: simbolo originale |
| `favicon.ico` | 16·32·48 | Compatibilità |
| `favicon-96x96.png` | 96 | Motori di ricerca e scorciatoie |
| `apple-touch-icon.png` | 180 | iOS / iPadOS, sfondo pieno Farina |
| `pwa-192x192.png`, `pwa-512x512.png` | 192, 512 | «any», simbolo ~92% su sfondo Farina |
| `pwa-maskable-192x192.png`, `pwa-maskable-512x512.png` | 192, 512 | «maskable», simbolo ~63% su sfondo Farina (zona sicura 80%) |
| `logo/*.svg` | — | 4 file SVG dell'interfaccia (orizzontale senza payoff e simbolo, colore e invertito) |

**Metadati HTML (`index.html`) e anteprima social:**
- `og-image-1200x630.png` sta in `public/`; `vite.config.ts` compone l'URL assoluto con `VITE_SITE_URL`.
- Presenti i meta tag Apple/PWA: `mobile-web-app-capable`, `apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style`, `apple-mobile-web-app-title` (`ManiInPasta`) e `link rel="apple-touch-icon"`.
- `theme-color` dinamico in `App.tsx`: `#f6f4ee` (tema chiaro) / `#181D26` (tema scuro o picker immersivo) / colore `deep` della ricetta attiva.

**Installabilità PWA (Fasi 5a e 5c — `src/hooks/usePWAInstall.ts`, `src/components/PWAInstallButton.tsx`, `src/components/Header.tsx`):**
- **Richiamo flottante (`PWAInstallWidget`):** pillola `glass-strong` in basso a destra (`fixed bottom-[5.25rem] right-3 sm:right-5 lg:bottom-5 lg:right-5 z-30`) con simbolo adattivo al tema + «Aggiungi alle App» + tasto chiudi (`×` persistito nella sessione via `sessionStorage`). Su Android/Chrome con `beforeinstallprompt` avvia il prompt nativo; su iOS/iPadOS o se il prompt viene chiuso apre `PWAInstallGuideModal`.
- **Voce nel menù («Aggiungi come App»):** presente in entrambi i menù *Altro* di `Header.tsx` (dropdown desktop e barra mobile/tablet) per riaprire `PWAInstallGuideModal` anche dopo la chiusura del widget.
- **Soppressione automatica da app installata:** sia `PWAInstallWidget`, sia `PWAInstallButton`, sia la voce nel menù non vengono renderizzati quando `isInstalled === true` (`display-mode: standalone` o `navigator.standalone === true`).

> **Nota script rigenerazione icone:** `scripts/generate-icons.js` referenzia `brand/logo/svg/mip-simbolo-colore.svg` (non presente nel repository) e il pacchetto `sharp` (non installato in `package.json`). Le altre varianti raster (Android adaptive, avatar social) restano in `brand/icone/`.

---

## 7. Tutto sul sito: GitHub Pages (piano gratuito)

L'applicazione viene pubblicata come sito statico su **GitHub Pages** (piano gratuito, senza dominio proprio):
- **Repository pubblica:** `https://github.com/CD95-folio/mani-in-pasta`
- **URL di destinazione definitivo:** `https://cd95-folio.github.io/mani-in-pasta/`
- **Configurazione sottocartella completata:** nella build di produzione i percorsi sono già allineati alla sottocartella `/mani-in-pasta/`:
  - `base: '/mani-in-pasta/'` in `vite.config.ts` (`/` in dev locale) e relativi `id`, `start_url`, `scope`, icone manifest PWA e regola cache `workbox`,
  - `assetUrl()` e `photo()` in `src/config/hosting.ts` (via `import.meta.env.BASE_URL`),
  - percorsi loghi SVG via `assetUrl()` e `<link>` `%BASE_URL%` in `index.html`,
  - `VITE_SITE_URL="https://cd95-folio.github.io/mani-in-pasta"` in `.github/workflows/deploy.yml`, `.env.example` e fallback di `vite.config.ts` per `og:image`, `og:url` e `canonical`.

Font, foto e anteprima social stanno **nel sito**: nessuna richiesta a Google Fonts né CDN esterni. L'unica terza parte rimane **YouTube** (`youtube-nocookie.com`) nella pagina Tecniche, dichiarata in `PrivacyView.tsx` insieme a GitHub Pages (e Google per i video).

| Risorsa | Dove |
|---|---|
| HTML, JS, CSS, service worker | GitHub Pages (`https://cd95-folio.github.io/mani-in-pasta/`) |
| Font Lora e Work Sans | Sul sito (Fontsource, WOFF2 variabili) |
| Foto delle 19 ricette (≈ 3,2 MB) | Sul sito, `public/foto/` |
| Anteprima social, icone, manifest, logo SVG | Sul sito, `public/` |
| Video delle tecniche | YouTube (`youtube-nocookie.com`) |
| Documenti interni, archivio AI Studio e guide | `docs-privati/`, fuori da `public/` e da `dist/` |

Dettagli su pesi, file e inventario pre-pubblicazione: `docs-privati/MAPPA_FILE_PESANTI.md`.

---

## 8. Lingue e formato dei numeri

Selettore **in testata**, sempre visibile (anche su telefono e dentro ai margini della barra): pulsante con globo e sigla che apre il menù nativo. Su PC la barra in alto mostra sempre «Mani in Pasta» a sinistra, le 4 voci principali + menù *Altro* centrate (`lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]`) e tema/lingua/installa a destra.

| Voce | Interfaccia | Numeri | Date | Traduzione |
|---|---|---|---|---|
| Italiano | it | 1.234,5 (`it-IT`) | `it-IT` | completa |
| Italiano (numeri internazionali) | it | 1,234.5 (`en-US`) | `it-IT` | completa |
| English | en | 1,234.5 | `en-GB` | **completa** |
| 简体中文 | zh-Hans | 1,234.5 (`zh-CN`) | `zh-CN` | **completa** |
| 日本語 | ja | 1,234.5 (`ja-JP`) | `ja-JP` | **completa** |

Codice: `src/i18n/` (`locales.ts`, `format.ts`, `messages.ts`, `extraMessages.ts`, `approvedTexts.ts`, `stylesData.ts`, `catalogData.ts`, `domainData.ts`, `LocaleProvider.tsx`) e `components/LanguageSelector.tsx`. Per i dettagli tecnici: `docs-privati/LINGUE_E_TRADUZIONI.md` e `docs-privati/CHECKLIST_TESTI_E_TRADUZIONI.md`.

---

## 9. Come aggiornare il brand

1. Mantenere allineati `src/styles/brand-tokens.css`, `src/styles/brand-theme.css`, `src/styles/dark-palette.css`, `src/index.css` e `src/data/recipeThemes.ts` (e aggiornare `docs-privati/BLUEPRINT_STILE_E_COMPONENTI_UI.md`), verificando i contrasti reali dopo ogni modifica (`brand/token/brand-tokens.json` non è presente nel repository).
2. Nuovo colore o componente: prima contrasto (inclusa la regola *no Crosta su Crosta*), poi ruolo, poi uso e divieti (Brand Book §26).
3. Loghi: usare sempre i file SVG/PNG ufficiali; non ricostruirli né «semplificarli».
4. Ogni modifica si annota in coda a `docs-privati/CHANGELOG_PRIVATO.md` e `docs-privati/DIARIO_E_STATO_DEL_PROGETTO.md`.
5. **Nuovo servizio esterno: prima la Privacy, poi l'integrazione.** Dichiararlo in `PrivacyView.tsx` e `privacy.*` (`src/i18n/messages.ts`) prima di scrivere codice. Checklist in `docs-privati/INTEGRAZIONI_E_FUNZIONALITA_FUTURE.md` §6.

---

## 10. Stato di applicazione al sito

**Fatto**
- Token, temi delle 19 ricette e dark mode *Notte di Forno & Ardesia* (`brand-tokens.css`, `brand-theme.css`, `dark-palette.css`, `ThemeBackdrop.tsx`), regola *no Crosta su Crosta*, `keep-light` isolato ai soli elementi solidi.
- **Testata, Navigazione & PWA:** dicitura `"Mani in Pasta"`, barra `<nav>` centrata su PC, menù *Altro* + bottom bar mobile `<lg`, `PWAInstallWidget` flottante, `PWAInstallGuideModal` (iOS/iPadOS + Android) e voce «Aggiungi come App» nei menù *Altro*, nascosti in modalità installata (`Fasi 5a e 5c`).
- **Contenuti & Motore di Calcolo (Tranche 1–4 & Fase 2c):** allineamento disciplinari STG/AVPN/IGP/DOP/PAT e fonti tradizionali su tutte le 19 ricette; pianificatori dedicati per ogni stile; stima nutrizionale con dati reali CREA (incluse miscele multicereali come Pinsa Romana); modifica numerica inline (`EditableNumberInput` con comportamento `clickToEdit`).
- **Lingue e contenuti (100%):** tutte e 5 le voci (`it`, `it-intl`, `en`, `zh`, `ja`) su interfaccia, motori di calcolo/nutrizione, esportazioni calendario e testi approvati (`approvedTexts.ts`).
- **Privacy, Sicurezza & GitHub Pages:** `PrivacyView.tsx` aggiornata per GitHub Pages e YouTube; `public/` bonificata in `docs-privati/archivio-aistudio/` (`Fase 5b`); `ABOUT_LINK` impostato a `https://cd95-folio.github.io/`; sottocartella `/mani-in-pasta/`, meta social assoluti e workflow `.github/workflows/deploy.yml` configurati per `https://cd95-folio.github.io/mani-in-pasta/`.

**Da fare prima della pubblicazione**
1. **Email di contatto Privacy in `src/config/about.ts`:** compilare `PRIVACY_CONTACT` (riga 13, attualmente `''`) a mano e far rivedere il testo privacy.
2. **Attivazione su GitHub:** caricare il codice su `https://github.com/CD95-folio/mani-in-pasta` (branch `main`) e impostare *Settings → Pages → Source: GitHub Actions*.
3. **Eventuale pulizia file non essenziali (opzionale):** valutare se tenere o rimuovere in seguito `docs-privati/`, `brand/`, `.aistudio/`, `metadata.json`, `README.md` generico e dipendenze AI Studio inutilizzate (`@google/genai`, `express`, `dotenv`, `@types/express`).
