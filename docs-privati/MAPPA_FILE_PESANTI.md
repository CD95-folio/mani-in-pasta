# MAPPA DEI FILE PESANTI E PUBBLICAZIONE (GITHUB PAGES)

*Dicembre 2026. Foto, font, loghi SVG e anteprima social risiedono direttamente sul sito, predisposti per la pubblicazione statica su **GitHub Pages (piano gratuito, senza dominio proprio)**.*

**Perché tutto nel sito:** ogni servizio esterno (Google Fonts, un CDN esterno) è una terza parte che riceve l'indirizzo IP dei visitatori. Tenere foto e font sul sito stesso evita terze parti per i media; oltre a GitHub Pages come host, l'unica terza parte rimane **YouTube** (`youtube-nocookie.com`) nella pagina Tecniche, già dichiarata in `PrivacyView.tsx` (`privacy.link.github` e `privacy.link.google`).

---

## 1. Dove sta cosa

| Cosa | Dove nel repository | Note |
|---|---|---|
| Foto delle 19 ricette (WebP 896 × 1200, ≈ 3,2 MB in tutto) | `public/foto/` | Lette con `photo('nome.webp')` da `src/config/hosting.ts`. La service worker le mette in cache (1 anno) |
| Anteprima social `og-image-1200x630.png` | `public/` | Indirizzo assoluto composto da `vite.config.ts` con `VITE_SITE_URL` |
| Font Lora e Work Sans | pacchetti npm Fontsource | `@fontsource-variable/lora` e `@fontsource-variable/work-sans`, import in `src/main.tsx`; WOFF2 inclusi nella build `dist/`, in cache dopo il primo uso |
| Manifest, favicon, icone PWA, 4 loghi SVG (`logo/*.svg`) | `public/` | Pochi KB; `index.html` e componenti usano i 4 SVG in `public/logo/` |
| Video delle tecniche | YouTube (`youtube-nocookie.com`) | Zero traffico sull'hosting statico |
| Documenti interni, brief, archivio AI Studio e screenshot | `docs-privati/` (`archivio-aistudio/`, `riferimenti-aistudio/`) | Fuori da `public/`: mai copiati in `dist/` |
| File sorgenti brand non serviti (Brand Book PDF, PNG ad alta risoluzione, set icone) | `brand/` | Fuori da `public/`: non entrano nella build |

---

## 2. Hosting scelto: GitHub Pages (piano gratuito, sottocartella)

- **Repository pubblica:** `https://github.com/CD95-folio/mani-in-pasta`
- **URL di destinazione definitivo:** `https://cd95-folio.github.io/mani-in-pasta/`
- **Personal Landing Page (`ABOUT_LINK`):** `https://cd95-folio.github.io/` (configurata in `src/config/about.ts`)
- **Configurazione sottocartella completata:** su GitHub Pages (piano gratuito, senza dominio proprio) il sito risiede nella sottocartella `/mani-in-pasta/`. Sono stati già allineati:
  1. `base: '/mani-in-pasta/'` in `vite.config.ts` durante la build (`/` in sviluppo locale);
  2. i percorsi PWA del manifest (`id`, `start_url`, `scope`, `icons[].src`) e la regola Workbox su `/foto/`;
  3. `src/config/hosting.ts` (`assetUrl()` e `photo()` basati su `import.meta.env.BASE_URL`);
  4. i riferimenti `logo/mip-simbolo-*.svg` in `Header.tsx`, `AboutView.tsx`, `PWAInstallButton.tsx` e i `<link>` / meta `og:url` / `og:image` in `index.html`;
  5. il workflow automatico `.github/workflows/deploy.yml` con `VITE_SITE_URL="https://cd95-folio.github.io/mani-in-pasta"` (senza barra finale) e valore predefinito di sicurezza anche in `vite.config.ts`.

> **Promemoria limiti GitHub Pages:** verificare sempre i limiti correnti della documentazione ufficiale GitHub Pages (dimensione massima del sito pubblicato, banda mensile soft e vincoli sui repository pubblici nel piano gratuito). Con ≈ 3,2 MB totali di immagini WebP + bundle Fontsource, il sito resta ampiamente leggero.

---

## 3. Tabella dei 19 prodotti e nomi file esatti

Le foto stanno in `public/foto/`.

| # | ID Ricetta | Nome Prodotto | File WebP |
|---|---|---|---|
| 01 | `napoletana-avpn` | Pizza Napoletana Verace STG / AVPN | `01_napoletana-avpn.webp` |
| 02 | `pizza-contemporanea` | Pizza Napoletana Contemporanea (Canotto) | `02_pizza-contemporanea.webp` |
| 03 | `teglia-romana` | Pizza in Teglia alla Romana | `03_teglia-romana.webp` |
| 04 | `pinsa-romana` | Pinsa Romana Originale | `04_pinsa-romana.webp` |
| 05 | `tonda-romana` | Pizza Tonda Romana (Scrocchiarella) | `05_tonda-romana.webp` |
| 06 | `padellino-torinese` | Pizza al Padellino Torinese | `06_padellino-torinese.webp` |
| 07 | `rosticceria-siciliana` | Rosticceria Siciliana (Cartocci, Rizzuole) | `07_rosticceria-siciliana.webp` |
| 08 | `focaccia-genovese` | Focaccia Genovese Tradizionale | `08_focaccia-genovese.webp` |
| 09 | `focaccia-recco` | Focaccia di Recco col Formaggio IGP | `09_focaccia-recco.webp` |
| 10 | `focaccia-barese` | Focaccia Barese Tradizionale | `10_focaccia-barese.webp` |
| 11 | `sfincione-palermitano` | Sfincione Tradizionale Palermitano | `11_sfincione-palermitano.webp` |
| 12 | `ciabatta-italiana` | Ciabatta Italiana ad Alta Idratazione | `12_ciabatta-italiana.webp` |
| 13 | `pane-altamura-dop` | Pane di Altamura DOP | `13_pane-altamura-dop.webp` |
| 14 | `pane-matera-igp` | Pane di Matera IGP | `14_pane-matera-igp.webp` |
| 15 | `cornetto-italiano` | Cornetto all'Italiana Sfogliato | `15_cornetto-italiano.webp` |
| 16 | `pasta-sfoglia` | Pasta Sfoglia Tradizionale Classica | `16_pasta-sfoglia.webp` |
| 17 | `pasta-frolla-milano` | Pasta Frolla Classica Tradizionale | `17_pasta-frolla-milano.webp` |
| 18 | `cantucci-toscani` | Cantucci Toscani IGP (Biscotti di Prato) | `18_cantucci-toscani.webp` |
| 19 | `panettone-milanese` | Panettone Milanese Tradizionale | `19_panettone-milanese.webp` |

Foto WebP 896 × 1200 (4:5): qualità impostata una volta nell'esportazione. Le immagini sono generate con AI di Google dall'autore del progetto (titolare).

---

## 4. Sicurezza di `public/` e controllo `dist/`

- **Bonifica completata (Fase 5b):** tutti i file privati e di archivio un tempo presenti in `public/assets/aistudio/` (report, checklist, brief, ricerche, baseline JSON, vecchio `.zip` e screenshot) sono stati spostati in `docs-privati/archivio-aistudio/`. In `public/` restano esclusivamente gli asset pubblici dell'app (`foto/`, `logo/`, icone PWA, `og-image-1200x630.png`).
- **Attenzione al repository GitHub pubblico:** `docs-privati/`, `brand/`, `.aistudio/`, `metadata.json` non vengono inclusi in `dist/` (cartella servita da `vite build`), ma se il repository GitHub è pubblico saranno leggibili nel codice sorgente a meno di escluderli in `.gitignore` o spostarli fuori dal repo prima del push.
- **Controllo pre-deploy:** dopo `npm run build`, verificare sempre che `dist/` non contenga nessun `.md`, `.zip`, report o file di `docs-privati/`.
