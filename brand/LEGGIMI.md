# Mani in Pasta — Pacchetto del brand

Novembre 2026. Le regole stanno nel **Brand Book** (`Mani_in_Pasta_Brand_Book.pdf`); i valori nei token (`token/brand-tokens.json`). La guida operativa per il sito è `GUIDA_GRAFICA_E_ASSET_BRAND.md`.

## Cosa c'è

| Cartella | Contenuto |
|---|---|
| `logo/svg/` | 30 file: 5 forme (orizzontale e verticale, con e senza payoff, più il simbolo) + logotipo, ognuno in 5 trattamenti. Testo in curve, sfondo trasparente. |
| `logo/png/` | 40 file: orizzontale e verticale con e senza payoff, simbolo, in colore, invertito, mono bianco e mono Crosta, a due misure. |
| `icone/favicon/` | `favicon.svg`, `favicon.ico` (16·32·48), PNG 16/32/48/96, `safari-pinned-tab.svg`. |
| `icone/pwa/` | Icone PWA «any» e «maskable» 192/512, `apple-touch-icon` 180. |
| `icone/android/` | Adaptive foreground e monocromatica 432. |
| `icone/social/` | Anteprima di condivisione 1200×630, avatar chiaro e scuro 1080. |
| `token/` | `brand-tokens.css`, `tailwind-theme.css`, `dark-palette.css` (tema scuro), `brand-tokens.json`, `Mani_in_Pasta.ase`, `Mani_in_Pasta.gpl`. |
| `pattern/` | Pattern «spighe» chiaro e scuro. |

## Le regole da ricordare

- **Un solo disegno, a ogni dimensione.** Il simbolo originale è già riconoscibile da piccolo: non esistono versioni «micro» o «compatte».
- **Quale logo:** larghezza sotto 340 px o 90 mm → versione **senza payoff** (`…-senza-payoff-…`); sotto 120 px o 32 mm → simbolo. Le versioni con e senza payoff convivono. Tabella completa nel Brand Book §05.
- **Stampa a un colore:** mono Crosta su **Burro** (`#FFF3D1`), il fondo consigliato.
- **Fondi scuri → invertito**, cioè il logo in un solo colore chiaro (Farina). Il logo a colori non si posa su Crosta Cotta né su altri marroni scuri.
- **Crosta Cotta `#4A3226`** è il colore più scuro del brand (il marrone della crosta ben cotta): testo principale e fondo del tema scuro. Mai nero puro.
- Il testo sopra foto o sfondi variabili sta su una **cornice** (Crosta Cotta 80%) o su uno scrim: Brand Book §14.
- Per il sito: foto, anteprima social, font e icone stanno tutti sul dominio (Firebase Hosting): nessun servizio esterno, quindi nessun indirizzo IP dei visitatori va a terzi per questi contenuti.

## Limiti

- Il CMYK è indicativo: per la stampa serve una prova colore.
- Il file master del marchio contiene credenziali C2PA di Recraft: prima di depositare il marchio conviene una ricerca di anteriorità e il parere di un consulente in proprietà intellettuale (questo pacchetto non è un servizio legale).
- I font non sono nel pacchetto del brand: il sito li ospita con i pacchetti Fontsource (Lora e Work Sans, licenza OFL).
