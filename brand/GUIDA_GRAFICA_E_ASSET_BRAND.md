Versione precedente: la guida aggiornata è docs-privati/GUIDA_GRAFICA_E_ASSET_BRAND.md

# GUIDA GRAFICA E ASSET DI BRAND — Mani in Pasta
**Novembre 2026**  
**Documento tecnico di riferimento** per applicare il Brand Book al sito e alla web app.  
**Fonte di verità:** `brand/Mani_in_Pasta_Brand_Book.pdf` (regole) e `brand/token/brand-tokens.json` (valori). Questa guida ne è il riassunto operativo: in caso di dubbio vale il Brand Book.

> Questa guida **sostituisce** quella del 2 novembre: le differenze sono al §11.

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

**Un solo disegno, a ogni dimensione.** Il simbolo è sempre l'originale (dita e pollici compresi): non esistono versioni «micro» né ridisegnate. Tutti i file sono in `brand/logo/svg/` (testo in curve, sfondo trasparente) e in `brand/logo/png/`. In `public/logo/` ci sono i quattro usati dall'header.

| Forma | File (`mip-…`) | Uso | Minimo |
|---|---|---|---|
| A · Orizzontale con payoff | `mip-logo-orizzontale-` | Documenti, carta intestata, manifesti, anteprima social | 160 px / 42 mm (payoff leggibile da 340 px / 90 mm) |
| **A2 · Orizzontale senza payoff** | `mip-logo-orizzontale-senza-payoff-` | **Header del sito (224 px)**, biglietti, etichette, insegne | 120 px / 32 mm |
| B · Verticale con payoff | `mip-logo-verticale-` | Splash, copertine, social, locandine | 140 px / 38 mm |
| **B2 · Verticale senza payoff** | `mip-logo-verticale-senza-payoff-` | Spazi stretti e alti, packaging piccolo | 100 px / 27 mm |
| C · Simbolo | `mip-simbolo-` | Icone app, avatar, favicon, header fra `lg` e `2xl` | 16 px / 5 mm (da 24 px si leggono i pollici) |
| D · Logotipo | `mip-logotipo-` | Solo scritta, se il simbolo c'è già | 90 px / 24 mm |

**Regola pratica:** larghezza sotto 340 px o 90 mm → senza payoff (A2/B2). Sotto 120 px o 32 mm → simbolo. Da lontano (insegne, vetrine) il payoff non si legge mai: senza payoff. A2 e B2 **si aggiungono** ad A e B, non li sostituiscono: nascono dallo stesso simbolo e dallo stesso logotipo (stessa unità X, stessa area di rispetto).

**Trattamenti** (suffisso del file): `colore` (Farina, bianco, burro) · **`invertito`** = monocromo chiaro (Farina) per Crosta Cotta e ogni fondo scuro · `mono-bianco` (negativo su Terracotta, Basilico 700, foto con cornice) · **`mono-crosta`** (stampa a un colore: **su Burro, consigliato**, 10,7:1, resa calma; su Dorato 400, secondario, 5,7:1) · `mono-terracotta` (decorativo, solo grafica).  
Il logo a colori **non** si posa su fondi scuri: nel codice, `<picture>` con `<source media="(prefers-color-scheme: dark)">` passa all'invertito (`Header.tsx`).  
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
| **Crosta Cotta** | `#4A3226` | Il marrone della crosta ben cotta: il più scuro del brand. Testo principale e fondo del tema scuro: 10,8:1 con il testo Farina. Mai nero puro. |
| **Farina Natural** | `#F6F4EE` | Sfondo di pagina. |
| **Dorato Miele** | `#E5A93B` | Accento e rilievo; nel tema scuro è l'azione. **Mai come testo su chiaro** (1,9:1). |
| **Burro** (supporto) | `#FFF3D1` | Il compagno della Crosta: testo Crosta su Burro 10,7:1; fondo consigliato per la stampa a un colore, riquadri caldi, azione secondaria nel tema scuro. |
| Bianco | `#FFFFFF` | Schede e superfici (tema chiaro). |

Scale 50–950 per Terracotta, Basilico, Dorato, **Pomodoro** (errori), **Ferro blu** (informazione, focus) e **Impasto** (neutro caldo, 950 = Crosta Cotta) in `src/styles/brand-tokens.css` e nel Brand Book §10. Impasto 700–950 ora sono ravvicinati: `#644F42 · #5B4538 · #523C30 · #4A3226`.

### 3.2 Ruoli (usare questi nei componenti, non i passi grezzi)
| Token | Chiaro | Scuro («pane ben cotto») |
|---|---|---|
| `--mip-bg` | `#F6F4EE` | `#4A3226` |
| `--mip-surface` | `#FFFFFF` | `#573E31` |
| `--mip-surface-muted` | `#EEEBE3` | `#5E453A` |
| `--mip-surface-sunken` | `#E6E2D9` | `#3F2A20` |
| `--mip-border-strong` | `#847261` | `#B09886` |
| `--mip-text` | `#4A3226` | `#F6F4EE` |
| `--mip-text-muted` | `#644F42` | `#E0D6C9` |
| `--mip-text-subtle` | `#6D5A4C` | `#D6C9B9` |
| `--mip-primary` | `#B85D38` | `#F2C265` |
| `--mip-primary-hover` | `#9F4926` | `#F7D084` |
| `--mip-on-primary` | `#FFFFFF` | `#4A3226` |
| `--mip-link` | `#9F4926` | `#F7D084` |
| `--mip-secondary` | `#587448` | `#FFF3D1` |
| `--mip-accent` | `#E5A93B` | `#E5A93B` |
| `--mip-success` | `#465D37` | `#B8D1AE` |
| `--mip-warning` | `#744C1A` | `#F9C158` |
| `--mip-error` | `#A82828` | `#F7AEA6` |
| `--mip-info` | `#35608F` | `#AEC6E2` |
| `--mip-focus` | `#35608F` | `#AEC6E2` |

**Abbinamenti (Brand Book §09):** le 19 foto hanno una tavolozza di marroni di crosta, oro e crema; rosso e verde sono dettagli. Base = Crosta Cotta + Burro + Dorato; Terracotta = azione; Basilico = accento (max 10%, separato dalla Crosta da Burro o Farina). Nel tema scuro l'azione è **oro** (`#F2C265`) e l'azione secondaria **crema** (Burro): salmone, verde e giallo insieme sul marrone davano un effetto fangoso.

**Tema scuro:** fondo Crosta Cotta, testo Farina (mai bianco puro, mai nero), superfici che salgono di luminosità a gradini. Lo segue il sistema (`prefers-color-scheme: dark`); il colore della barra del browser si aggiorna da `App.tsx`.

### 3.3 Contrasto (WCAG 2.2 AA)
Testo normale ≥ 4,5:1 · testo grande e componenti ≥ 3:1 · tutte le coppie approvate (chiaro e scuro) sono nel Brand Book §12 e sono state ricalcolate con la nuova Crosta. Il pulsante primario (bianco su Terracotta 600) fa **4,51:1**: testo ≥ 16 px grassetto e mai con trasparenza.

**Superfici traslucide (opacità minime verificate, Brand Book §14):** vetro chiaro 80% (forte 92%) · **vetro scuro 85%** · cornice del testo 80% · scrim sulle foto fino al 95%.

### 3.4 Cornice del testo (`.text-plate`) e testi su sfondi variabili
Il testo che sta direttamente sullo sfondo (titoli di pagina, etichette, nomi sulle foto) si legge male quando sotto passano una foto o un cambio di tema. Regola: **ogni testo su sfondo variabile ha una cornice o sta dentro una scheda.** Classi in `src/index.css`:
- `.text-plate` → fondo Crosta Cotta 80% + blur 14 px + bordo bianco 16% + raggio 16 px (testo Farina). `.text-plate-block` per i blocchi a tutta larghezza.
- `.glass-dark` → vetro scuro (85%) per i controlli con testo chiaro sopra foto o sfondi immersivi.
- Le schede ricetta e l'hero hanno uno scrim sfumato del colore «deep» della ricetta fino al 95%.

### 3.5 Come funziona il tema scuro nei componenti
I componenti usano classi Tailwind (`text-stone-700`, `bg-amber-50`, …). In tema scuro `src/styles/dark-palette.css` (generato) **inverte le scale** stone/amber/emerald/rose/blue/orange: i testi diventano chiari e i fondi marroni. Tre classi governano le eccezioni:
- `keep-light` → l'elemento ha un fondo che resta scuro o saturo in entrambi i temi (pulsanti pieni, pillole nere sulle foto, pannelli «deep»): al suo interno la palette resta quella chiara, così il testo non si inverte. Si aggiunge dove compare un riempimento fisso (`bg-[#…]`, `bg-black/60`, `bg-[var(--accent)]`).
- `bg-surface` / `bg-surface-70|80|90` → superficie piena che diventa Crosta chiara in tema scuro (al posto di `bg-white`).
- `surface-scope` → come sopra per gradienti `from-[var(--mip-surface)]`.
Colori d'accento: `text-[var(--accent-text)]` (scuro su chiaro, schiarito in tema scuro) al posto di `--accent-strong` per il testo; `--accent-soft` diventa una miscela scura in tema scuro.  
**Regola per il codice nuovo:** niente `bg-white` né esadecimali nel JSX; ruoli `--mip-*` o classi con `keep-light` se il fondo è fisso.

### 3.6 Colori delle 19 ricette (`src/data/recipeThemes.ts`)
Ogni ricetta ha quattro valori: accento (azione), strong (hover/testo), soft (fondi tenui), deep (fondo immersivo: **Crosta Cotta mescolata al 22% con l'accento**). Bianco sull'accento ≥ 4,6:1; testo Farina sul deep ≥ 10:1.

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

Variabili CSS: `--accent`, `--accent-strong`, `--accent-soft`, `--accent-deep`, `--accent-text`, `--accent-text-dark`, `--accent-soft-dark`. Senza ricetta selezionata il tema è la Terracotta del brand.

### 3.7 Palette Tailwind rimappata
In `src/styles/brand-theme.css` le scale Tailwind già usate puntano ai colori del brand: `stone` → Impasto · `amber` → Dorato · `emerald`/`green` → Basilico · `rose`/`red` → Pomodoro · `blue`/`sky` → Ferro blu · `orange` → Terracotta. Per il testo `stone-500/600` sono più scuri dell'Impasto originale (`#6B5849`, `#624F42`) per restare ≥ 4,5:1; `stone-75` è nuovo.

### 3.8 Grafici
Carboidrati `#AE7517` · Proteine `#6D8B5D` · Grassi `#9F4926` · Fibre `#35608F` · Altro `#B2A796`. Etichette dirette e valori sempre accanto alle parti; oltre tre serie, un motivo di riempimento.

---

## 4. Tipografia

| Uso | Carattere | Note |
|---|---|---|
| Titoli, logotipo, valori grandi | **Lora** variabile 400–700 (SemiBold 600) + corsivo | `font-serif` |
| Interfaccia, testo, etichette, pulsanti | **Work Sans** 400–700 (variabile) | `font-sans`. Tutti i pesi funzionano (`font-medium`, `font-semibold`, `font-bold`) |
| Dati e numeri | Work Sans con **cifre tabulari** (già attive su `body`) | `font-mono` punta a Work Sans: **non** serve un monospazio |

**Caricamento:** i font stanno **sul sito**: pacchetti npm Fontsource (`@fontsource-variable/lora` e `@fontsource-variable/work-sans`) importati in `src/main.tsx`; gli stack in `brand-theme.css` partono da «Lora Variable» e «Work Sans Variable». Nessuna richiesta a Google, quindi nessun indirizzo IP dei visitatori va a terzi per i font; la service worker li mette in cache dopo il primo uso. Si aggiornano con `npm update`. Fallback: Lora → Georgia, «Times New Roman», serif · Work Sans → system-ui, -apple-system, «Segoe UI», Roboto, sans-serif.

**Dimensioni minime:** nota marginale **12 px** (`text-xs`), testo e controlli **14 px** (`text-sm`), corpo 16 px. Nel codice non ci sono più `text-[9px]`, `text-[10px]`, `text-[11px]`.  
Scala: Display `clamp(2.5rem,1.9rem+2.6vw,4rem)` · H1 `clamp(2rem,1.6rem+1.6vw,2.75rem)` · H2 `clamp(1.5rem,1.3rem+.9vw,2rem)` · H3 22 px · corpo 16 px / 1,55 · piccolo 14 px · didascalia 12 px. Maiuscolo solo per payoff, etichette e intestazioni di tabella.

---

## 5. Fotografie e media

- Schede ricetta: **4:5 verticale**, **WebP 896 × 1200 px** (4:5 a doppia densità). Qualità 75–80 impostata una volta nell'esportazione: il peso viene da sé (oggi 100–250 KB). **Nessun limite per singolo file:** conta il peso totale della pagina.
- Si conservano gli originali; il WebP si genera sempre da lì, mai da un altro WebP.
- **Composizione «food-first»:** metà inferiore al prodotto finito; metà superiore all'ambiente con luce medio-scura.
- Luce naturale e calda, materia autentica, colori fedeli. Testo alternativo sempre.
- **Testo su foto:** scrim Crosta Cotta sotto la scritta (fino al 95%) o cornice `.text-plate`. Mai testo su aree chiare nude.
- **Origine:** le 19 immagini sono generate con intelligenza artificiale (Google) dall'autore del progetto, che ne è titolare; servono a trasmettere tradizione, bontà, cultura e piacere e a guidare l'utente con scene veritiere. Ogni nuova immagine si confronta con la scheda della ricetta prima della pubblicazione; si conserva la descrizione usata per generarla. L'origine è dichiarata nella pagina «Il progetto» (§10).
- Le 19 immagini stanno in `public/foto/` e si leggono con `photo('nome.webp')` da `src/config/hosting.ts`. Il sito deve reggere un'immagine mancante (`RecipeImage`: fondo nei colori della ricetta). Moodboard nel Brand Book §20.

---

## 6. Icone, manifest e metadati

| File in `public/` | Misura | Note |
|---|---|---|
| `icon.svg` | vettoriale | Favicon: simbolo originale |
| `favicon.ico` | 16·32·48 | Compatibilità |
| `favicon-96x96.png` | 96 | Motori di ricerca e scorciatoie |
| `apple-touch-icon.png` | 180 | iOS, sfondo pieno Farina |
| `pwa-192x192.png`, `pwa-512x512.png` | 192, 512 | «any», sfondo Farina |
| `pwa-maskable-192x192.png`, `pwa-maskable-512x512.png` | 192, 512 | Simbolo al 58% (zona sicura 80%) |
| `logo/*.svg` | — | 4 file dell'header: orizzontale senza payoff e simbolo, colore e invertito |

L'anteprima social `og-image-1200x630.png` sta in `public/`; `index.html` la referenzia con **URL assoluto https** composto da `vite.config.ts` con `VITE_SITE_URL`. Se manca, la build avvisa.  
Manifest (`vite.config.ts`): nome «Mani in Pasta – Calcolatore di impasti», nome breve `ManiInPasta`, `lang: it`, `theme_color` e `background_color` `#f6f4ee`, icone any + maskable, scorciatoie Calcola / Pianifica / Tecniche. Manifest, service worker e `favicon.ico` restano sul dominio del sito (devono essere dello stesso sito per l'installazione).  
`theme-color` del browser: `#f6f4ee` (tema chiaro) / `#4a3226` (tema scuro e pagine immersive) / colore `deep` della ricetta.  
Rigenerare le icone dai vettoriali: `node scripts/generate-icons.js` (sorgente `brand/logo/svg/mip-simbolo-colore.svg`). Altre misure (Android adaptive, avatar social, Safari pinned tab): `brand/icone/`.

---

## 7. Tutto sul sito: Firebase Spark

Limiti verificati sulla pagina prezzi di Firebase: **10 GB di archiviazione** e **360 MB di trasferimento al giorno** (≈ 10 GB/mese). Ricontrollarli prima di basarci scelte importanti.

Font, foto e anteprima social stanno **nel sito**: ogni servizio esterno (Google Fonts, GitHub, un CDN) è una terza parte che riceve l'indirizzo IP dei visitatori. L'unica terza parte rimasta è **YouTube** (anteprime e video della pagina Tecniche, con `youtube-nocookie.com`), dichiarata nella pagina Privacy.

| Risorsa | Dove |
|---|---|
| HTML, JS, CSS, service worker | Firebase |
| Font Lora e Work Sans | Sul sito (Fontsource, WOFF2 variabili) |
| Foto delle 19 ricette (≈ 3,2 MB) | Sul sito, `public/foto/` |
| Anteprima social, icone, manifest, logo | Sul sito, `public/` |
| Video e GIF delle tecniche | YouTube |
| Documenti interni (`.md`) | `docs-privati/`, fuori da `public/` |

Dettagli e tabella delle foto: `docs-privati/MAPPA_FILE_PESANTI.md`. Prime visite al giorno entro 360 MB: 300 KB → ≈ 1.200 · 1 MB → ≈ 360 · 3 MB → ≈ 120 · 5 MB → ≈ 72. Se la quota non basta: miniature per gli elenchi, piano a consumo, o un CDN dichiarato nella pagina Privacy.

---

## 8. Lingue e formato dei numeri

Selettore **in testata**, sempre visibile (anche su telefono): pulsante con globo e sigla che apre il menu nativo. Il menu mostra il nome nella propria lingua e un esempio di numero.

| Voce | Interfaccia | Numeri | Date | Traduzione |
|---|---|---|---|---|
| Italiano | it | 1.234,5 (`it-IT`) | `it-IT` | completa |
| Italiano (numeri internazionali) | it | 1,234.5 (`en-US`) | `it-IT` | completa |
| English | en | 1,234.5 | `en-GB` | da fare |
| 简体中文 | zh-Hans | 1,234.5 (`zh-CN`) | `zh-CN` | da fare |
| 日本語 | ja | 1,234.5 (`ja-JP`) | `ja-JP` | da fare |

Il cinese semplificato (`zh-Hans`) è quello della Cina continentale e di Singapore; il tradizionale (`zh-Hant`: Taiwan, Hong Kong) si aggiunge dopo.  
Codice: `src/i18n/` (`locales.ts`, `format.ts`, `messages.ts`, `LocaleProvider.tsx`) e `components/LanguageSelector.tsx`. `nf(valore, decimali?)` formatta i numeri (già usata in oltre 150 punti dei componenti e delle utilità); `dateLocale()` serve alle date (11 punti). La scelta resta in `localStorage` (`mip_locale`). Finché una lingua non è in `TRANSLATED` (`locales.ts`), `<html lang>` resta `it`. Per completare le traduzioni: `docs-privati/LINGUE_E_TRADUZIONI.md`.

---

## 9. Come aggiornare il brand

1. I valori nascono in `brand/token/brand-tokens.json`. Non ritoccare a mano `brand-tokens.css`, `brand-theme.css`, `dark-palette.css` o `recipeThemes.ts`: si rigenerano dal Brand Book.
2. Nuovo colore o componente: prima contrasto, poi ruolo, poi uso e divieti (Brand Book §26).
3. Loghi: usare sempre i file del pacchetto; non ricostruirli né «semplificarli».
4. Ogni modifica si annota nelle Note di revisione in fondo al Brand Book e nel `CHANGELOG_PRIVATO.md`.
5. **Nuovo servizio esterno: prima la Privacy, poi l'integrazione.** Ogni nuovo servizio (strumento, SDK, font, mappe, video, CDN, analisi, pubblicità) si valuta e si dichiara nella pagina Privacy (`privacy.*` in `messages.ts`) prima di essere integrato. Oggi l'unica terza parte è YouTube. Checklist in `docs-privati/INTEGRAZIONI_E_FUNZIONALITA_FUTURE.md` §6.


---

## 10. Stato di applicazione al sito

**Fatto**
- Token e palette: `brand-tokens.css`, `brand-theme.css`, `dark-palette.css` (nuova), importati da `src/index.css`.
- Crosta Cotta `#4A3226` ovunque (token, tema Tailwind, `theme-color`, sfondi, vetro, `recipeThemes` «deep»); logo, icone, favicon e anteprima ricolorati.
- **Tema scuro** completo: scale invertite, `keep-light`, `bg-surface`, `--accent-text` (accento miscelato col Burro), blob attenuati; azione in oro e azione secondaria in crema.
- **Logo:** header con lockup senza payoff (A2) e simbolo originale; invertito in tema scuro; nuovi file A2/B2; favicon dal simbolo originale.
- **Leggibilità:** vetro chiaro 80/92%, vetro scuro 85%, `.text-plate` sui titoli, scrim più forti, header su vetro pieno, filtri e tab su `glass-dark`.
- **Testi minimi:** 12 px per le note, 14 px per i controlli.
- **Mobile 390 px:** «Carica nel Calcolatore» non sborda più.
- **Font:** Lora e Work Sans variabili ospitati sul sito con Fontsource (pesi originali, nessuna richiesta a terzi). Richiede `npm install`.
- **Lingua e numeri:** selettore, `nf()` in oltre 150 punti, date in 11 punti, struttura traduzioni.
- **Pagina «Il progetto»:** raggiungibile dal piè di pagina (non dalla navigazione principale). Tono amichevole, elegante, gentile; breve; descrizione personale genuina, senza curriculum. Testi in `src/i18n/messages.ts` (chiavi `about.*`, provvisori); link «Conoscimi meglio» in `src/config/about.ts` (`ABOUT_LINK`, vuoto finché non esiste: nessun link morto).
- **Tutto sul sito:** foto in `public/foto/`, anteprima in `public/`, `og:image` assoluto da `VITE_SITE_URL`; documenti interni in `docs-privati/`.
- **Pagina Privacy** dal piè di pagina: Firebase Hosting, archiviazione locale, YouTube; senza pubblicità né analisi (`privacy.*` in `messages.ts`).

**Da fare**
1. **Traduzioni** dell'interfaccia in inglese, cinese semplificato e giapponese (`docs-privati/LINGUE_E_TRADUZIONI.md`).
2. **Numeri** nei punti del sito non ancora coperti da `nf()` (ad es. valori composti in stringhe).
3. **Pagina Privacy:** impostare `PRIVACY_CONTACT` (email) in `src/config/about.ts` e far rivedere il testo prima di pubblicare.
4. **Prova locale** con la build del progetto (dopo `npm install`, che scarica i font): `npm install && npm run dev`, guardando ogni sezione in tema chiaro e scuro.
5. **Pulizia finale** (dopo il collaudo e al debutto su Firebase Spark): togliere le dipendenze dell'AI Studio (`@google/genai`, `express`, `dotenv`, `.aistudio/`, `metadata.json`, `GEMINI_API_KEY` in `.env.example`); riallineare il lock file (`bun.lock` non è aggiornato dopo i pacchetti dei font); rivedere `.gitignore` prima di pubblicare su GitHub (oggi ignora i segreti `.env*`; decidere su `docs-privati/` e `.aistudio/`). Dettagli in `INTEGRAZIONI_E_FUNZIONALITA_FUTURE.md` §7.
6. **Idea rimandata:** calendario editoriale e snapshot di Postiz reskinned (`INTEGRAZIONI_E_FUNZIONALITA_FUTURE.md` §5.A).

---

## 11. Cosa è cambiato rispetto alla guida precedente

| Prima | Ora |
|---|---|
| Crosta Brunita `#1E1512` (quasi nera) | **Crosta Cotta `#4A3226`** |
| Tema scuro con fondi `#1E1512`/`#291E19`; testi che restavano scuri sui riquadri | Fondo `#4A3226`, testo Farina, scale invertite; azione oro, secondaria crema |
| Simbolo micro e lockup compatto (header, favicon) | Simbolo originale a ogni dimensione + lockup senza payoff (A2, B2) |
| Invertito a colori con payoff Dorato | Invertito monocromo Farina |
| Mono Crosta mostrato su Dorato | Mono Crosta su Burro consigliato; Dorato secondario |
| Alternativa Outfit nel pacchetto | Rimossa (Lora definitivo) |
| Vetro scuro 72%, scrim fino al 72% | Vetro scuro 85%, cornice del testo 80%, scrim fino al 95% |
| 209 testi sotto i 12 px | Minimo 12 px, 14 px sui controlli |
| `og-image.png` relativo in `public/` | URL assoluto (`VITE_SITE_URL`), file sempre in `public/` |
| Foto e documenti in `public/temp_images/` | `public/foto/` (foto) e `docs-privati/` (documenti) |
| Nessuna scelta di lingua | Selettore lingua e formato numeri |

### Valutato e scartato
| Proposta | Perché no |
|---|---|
| Font da Google Fonts o da GitHub; foto su un CDN esterno | Terze parti: ricevono l'indirizzo IP dei visitatori; i WOFF statici a due pesi trasformavano in grassetto 111 punti del codice. Scelta finale: tutto sul sito |
| Simbolo micro e lockup compatto con simbolo ridisegnato | Aspetto artefatto; il layout senza payoff resta, con il simbolo originale |
| Rosa-salmone come azione del tema scuro | Con verde e giallo sul marrone dava un effetto fangoso |
| Dorato come fondo principale del mono Crosta | Resa meno calma in stampa |
| Tetto di 150 KB per foto e originali da 1600 px | Il peso non si controlla foto per foto: contano qualità di esportazione e peso totale |
| Passare tutto il codice ai ruoli `--mip-*` | Centinaia di punti da toccare senza beneficio visibile |
| Test automatico dei contrasti a ogni rilascio | Le coppie del Brand Book (§12) sono già verificate |
