# MANI IN PASTA — REGISTRO PRIVATO DELLE MODIFICHE & CRONISTORIA DI SVILUPPO
*Documento di tracciamento continuo ad uso interno e privato. Mantenuto e aggiornato ad ogni avanzamento significativo del progetto.*

---

## Indice Cronologico delle Versioni

1. [v1.12.0 — Traduzioni Complete (IT/EN/ZH/JA), Sfondo "Notte di Forno & Ardesia", Contrasti Tema Scuro e Testata Centrata](#v1120--traduzioni-complete-itenjzh-sfondo-notte-di-forno--ardesia-contrasti-tema-scuro-e-testata-centrata)
2. [v1.11.0 — Rebrand "Crosta Cotta": Tema Scuro Caldo, Logo Originale, Leggibilità, Selettore Lingua e Hosting Esterno](#v1110--rebrand-crosta-cotta-tema-scuro-caldo-logo-originale-leggibilit-selettore-lingua-e-hosting-esterno)
3. [v1.10.0 — Valori Nutrizionali & Digeribilità: Menu a Scomparsa, Grafico a Pizza / Torta e Certificazioni di Tradizione](#v1100--valori-nutrizionali--digeribilit-menu-a-scomparsa-grafico-a-pizza--torta-e-certificazioni-di-tradizione)
4. [v1.9.0 — Tempo di Lievitazione Personalizzato con Avvertenze Tecniche & Valori Nutrizionali Scientifici del Prodotto Cotto](#v190--tempo-di-lievitazione-personalizzato-con-avvertenze-tecniche--valori-nutrizionali-scientifici-del-prodotto-cotto)
5. [v1.8.1 — Risoluzione Errore ScheduleTimelineView & Integrazione Diretta Microsoft Outlook / App di Sistema](#v181--risoluzione-errore-scheduletimelineview--integrazione-diretta-microsoft-outlook--app-di-sistema)
6. [v1.8.0 — Calendario Condiviso del Lievito, Heatmap Mensile, Timeline del Ciclo e Tripla Esportazione](#v180--calendario-condiviso-del-lievito-heatmap-mensile-timeline-del-ciclo-e-tripla-esportazione)
7. [v1.7.0 — Riorganizzazione Calcolatore, Gestione & Promemoria Lievito Madre, Roadmap Future Integrazioni](#v170--riorganizzazione-calcolatore-gestione--promemoria-lievito-madre-roadmap-future-integrazioni)

---

## Dettaglio Versioni

### v1.12.0 — Traduzioni Complete (IT/EN/ZH/JA), Sfondo "Notte di Forno & Ardesia", Contrasti Tema Scuro e Testata Centrata
- **Traduzione Integrale 100% Multilingua (`it`, `it-intl`, `en`, `zh`, `ja`)**:
  - Estesa la copertura completa a tutte le schermate, dizionari di interfaccia (`messages.ts`, `extraMessages.ts`) e cataloghi di dominio (`stylesData.ts`, `catalogData.ts`, `domainData.ts`): Home, Calcolatore + Pannello Nutrizionale & Digeribilità, Pianificatore inverso + esportazioni `.ics` / Google Calendar / Outlook / appunti, Lievito Madre & Licoli (calcolatore rinfreschi, frigo, avviamento 14 giorni, calendario condiviso / heatmap, 4 metodi ufficiali, modali e `.txt`), Condimenti regionali, Tecniche & Clip dimostrative, Enciclopedia 19 Disciplinari, I Miei Impasti e modali di certificazione.
  - Motore di calcolo (`calculatorEngine.ts`, `sanityCheck.ts`, `scheduleCalculator.ts`, `nutritionEngine.ts`, `recipePresets.ts`, `sourdoughCalendar.ts`) completamente localizzato via `t()`, `nf()` e `dateLocale()`. Attivate tutte e cinque le voci in `TRANSLATED` (`src/i18n/locales.ts`).
  - Risolti i casi in cui `nf()` veniva applicato a stringhe già formattate o intervalli testuali e sincronizzato `useLocale()` su tutti i componenti interattivi.
- **Sfondo Tema Scuro "Notte di Forno & Ardesia" & Risoluzione "Crosta su Crosta"**:
  - Sostituito lo sfondo marrone piatto uniforme del tema scuro con una base ardesia notte profonda (`#181D26`) animata da aloni atmosferici ferro blu (`#244E7B`), terracotta (`#9F4926`) e miele dorato (`#AE7517`) in `dark-palette.css` e `ThemeBackdrop.tsx`, mantenendo il contrasto netto e caldo delle schede.
  - Elevati tutti i controlli interni alle schede scure (frecce `+`/`-`, campi numerici, `<select>`, pillole non selezionate in Pianifica / Categorie / Condimenti, celle calendario e riquadri interni delle modali) passando da `bg-surface`/`bg-stone-50` a `bg-stone-100 border-stone-300 text-stone-900`.
  - Rimossi i `keep-light` esterni dai wrapper delle modali (Disciplinare e Calendario Lievito), corretto `text-stone-75` in `CertifiedBadgeTooltip.tsx` e allineato il logo di `AboutView.tsx` al cambio tema manuale (`mip-theme-changed`).
- **Testata PC Centrata, Nome Visibile & Navigazione Mobile**:
  - Ripristinata su PC e mobile la dicitura visibile **"Mani in Pasta"** accanto al simbolo nell'header (`Header.tsx`), centrata la barra di navigazione con `lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]` e menu ad hamburger *Altro*, e ridimensionato `LanguageSelector.tsx` per restare sempre dentro i margini della barra senza sbordamenti.
  - Eliminati tutti i testi residui sotto i `12px` e verificato il layout mobile a `390px` (zero sovrapposizioni nella barra inferiore).

### v1.11.0 — Rebrand "Crosta Cotta": Tema Scuro Caldo, Logo Originale, Leggibilità, Selettore Lingua e Hosting Esterno
Passaggio dal pacchetto del 2 novembre alla versione definitiva.
- **Colore Crosta → "Crosta Cotta" `#4A3226`**: il marrone quasi nero `#1E1512` (letto come nero) diventa il marrone di una crosta di pane ben cotta (10,8:1 col testo Farina). Impasto 700–950 ravvicinati; colori «deep» delle 19 ricette ricalcolati; token, tema Tailwind, `theme-color`, vetro, scrim, gradiente «forno», pattern, loghi, icone e anteprima social aggiornati.
- **Tema scuro «pane ben cotto»** (`src/styles/dark-palette.css`, generato): le scale `stone/amber/emerald/rose/blue/orange` si invertono; classi `keep-light` (fondi che restano scuri), `bg-surface*`, `surface-scope`; `--accent-text` (accento miscelato col Burro) e `--accent-soft` adattati. Azione in **oro** e azione secondaria in **crema** (Burro).
- **Logo:** simbolo originale a ogni dimensione; nuovi lockup **senza payoff** (orizzontale e verticale, A2/B2) che si aggiungono a quelli con payoff; invertito = monocromo Farina; mono Crosta su Burro come variante di stampa consigliata. L'header usa A2 (senza payoff) e, in tema scuro, l'invertito; favicon dal simbolo originale.
- **Leggibilità:** vetro chiaro 80/92%, vetro scuro 85%; nuova cornice del testo `.text-plate` sui titoli di pagina; scrim più forti su schede ricetta e hero; filtri, tab e ricerca di «Calcola» da vetro chiaro con testo bianco a `glass-dark`; header su vetro pieno; badge «Certificata» su fondo pieno; grigi di testo `stone-500/600` ≥ 4,5:1; gradienti dei pulsanti con testo ≥ 4,5:1.
- **Testi minimi:** 218 testi da 9–11 px portati a 12 px; 80 classi su pulsanti, campi e select a 14 px.
- **Bug mobile 390 px:** «Carica nel Calcolatore» in «I Miei Impasti» non sborda più.
- **Lingua e numeri:** selettore in testata (Italiano, Italiano con numeri internazionali, English, 简体中文, 日本語); `src/i18n/` con formattazione di numeri (`nf()` in oltre 150 punti) e date (11 punti); `<html lang>` segue solo le lingue tradotte. Istruzioni in `LINGUE_E_TRADUZIONI.md`.
- **Tutto sul sito (Firebase Spark):** foto in `public/foto/` (`photo()` in `src/config/hosting.ts`), anteprima `og-image-1200x630.png` in `public/` con indirizzo assoluto da `VITE_SITE_URL` (plugin in `vite.config.ts`), cache della service worker per foto e font. Nessun host esterno: Google Fonts, GitHub e jsDelivr sono terze parti. Vedi `MAPPA_FILE_PESANTI.md`.
- **Font sul dominio:** Lora e Work Sans variabili con i pacchetti Fontsource (`@fontsource-variable/lora`, `@fontsource-variable/work-sans`, import in `main.tsx`), stack in `brand-theme.css`; tolto il link a Google Fonts. Richiede `npm install`.
- **Pagina Privacy:** `PrivacyView`, dal piè di pagina (testo in `messages.ts`, chiavi `privacy.*`): Firebase Hosting, archiviazione locale, YouTube, senza pubblicità né analisi; email in `src/config/about.ts` (`PRIVACY_CONTACT`, da compilare).
- **Pagina «Il progetto»:** nuova schermata leggera (`AboutView`), raggiungibile dal piè di pagina; testi provvisori in `messages.ts` (`about.*`); link «Conoscimi meglio» in `src/config/about.ts`, vuoto per ora.
- **Origine delle immagini:** le 19 immagini ricette sono generate con AI di Google dall'autore del progetto (titolare); annotato nel Brand Book §20 e nella guida. Dichiarata nella pagina «Il progetto».
- **Tracciamento:** nuovo `DIARIO_E_STATO_DEL_PROGETTO.md` (mappa dello stato, decisioni aperte, registro del processo e degli errori corretti) per portfolio e studio.
- **Documenti interni** da `public/temp_images/` a `docs-privati/`; file di riferimento AI Studio in `docs-privati/riferimenti-aistudio/`.
- **Valutato e scartato:** font da Google Fonts o su GitHub e foto su CDN (terze parti), Work Sans a due pesi, simbolo micro e lockup compatto ridisegnato, rosa-salmone nel tema scuro, tetto di peso per le foto, migrazione di tutto il codice ai ruoli `--mip-*`, test automatico dei contrasti.
- **Da fare:** `npm install` e prova locale; email e revisione del testo Privacy; traduzioni (en, zh, ja); numeri nei punti non coperti da `nf()`. **Pulizia finale** (dopo il collaudo e al debutto su Firebase Spark): dipendenze AI Studio (`@google/genai`, `express`, `dotenv`, `.aistudio/`, `metadata.json`, `GEMINI_API_KEY` in `.env.example`), lock file da riallineare, `.gitignore` da rivedere prima di pubblicare su GitHub (decidere su `docs-privati/`). **Regola:** prima la Privacy di ogni nuovo strumento, poi l'integrazione. **Rimandato:** calendario editoriale / snapshot di Postiz reskinned.

### v1.10.0 — Valori Nutrizionali & Digeribilità: Menu a Scomparsa, Grafico a Pizza / Torta e Certificazioni di Tradizione
- **Ridenominazione e Riposizionamento a Scomparsa**:
  - Pannello rinominato ufficialmente in **"Valori nutrizionali & Digeribilità"**.
  - Spostato dalla colonna sinistra alla **colonna destra di calcolo**, posizionato come menu apribile a scomparsa (accordion) **sotto "Peso Totale dell'Impasto"** e **"La tua ricetta è pronta" (Ready Action Card)**.
  - Testata sempre visibile con indicatore sintetico immediato (`kcal / 100g cotto`, quota proteica e calo peso vapore in cottura).
- **Ripartizione Calorica con Grafico Circolare (Pizza per Salati, Torta per Dolci)**:
  - Ridenominata la sezione in **"Ripartizione Calorica"**.
  - Per gli impasti salati e da forno (pizze, focacce, pani, rosticceria): **Grafico a "Pizza"** con cornicione dorato maculato da cottura al forno a legna, spicchi proporzionali per Carboidrati, Proteine e Grassi e cuore centrale con il conteggio energetico in kcal.
  - Per i dolci da forno e paste sfogliate/frolle (panettone, cornetto, frolla, sfoglia, cantucci): **Grafico a "Torta"** con crosta smerlata da pasticceria e tinte dedicate.
  - Legenda interattiva con percentuali e grammi per 100g o per singola porzione cotta.
- **Sezione "Perché fa bene seguire questa tradizione" & Aderenza al Canone**:
  - Rimozione di qualsiasi pretesa arbitraria su assenza di grassi (evitando di speculare sulle aggiunte personali dell'utente).
  - Validazione rigorosa dell'aderenza ai parametri del disciplinare (idratazione, sale, grassi, lievito e tempi minimi di maturazione).
  - Se il canone è rispettato, vengono esposte le motivazioni certificate dagli enti di tutela (AVPN, Consorzio DOP Altamura, Consorzio IGP Matera, D.M. Panettone Milanese, ecc.) sul perché la ricetta originale favorisce la tollerabilità gastrica, l'idrolisi delle proteine e la biodisponibilità dei nutrienti.
  - Se i parametri sono stati modificati dall'utente, viene spiegato con trasparenza che i benefici protettivi del disciplinare si manifestano seguendo la formula canonica originale.

### v1.9.0 — Tempo di Lievitazione Personalizzato con Avvertenze Tecniche & Valori Nutrizionali Scientifici del Prodotto Cotto
- **Funzione "Personalizzata" in Tempo & Maturazione Consigliata**:
  - Aggiunta la scheda interattiva **⏱️ Personalizzata** nella griglia degli schemi di lievitazione del Calcolatore.
  - Consente all'utente di impostare liberamente le **ore** (da 0 a 120h) e i **minuti** (da 0 a 59 min) a propria disposizione per la lavorazione dell'impasto, oltre alle eventuali ore in frigorifero a 4°C.
  - Include pulsanti di **scelta rapida** (es. *1h 30m Express*, *3h Serata*, *6h Pomeriggio*, *12h Giornata*, *24h con 18h Frigo*, *48h Lunga Maturazione*).
  - **Ricalcolo dinamico continuo del Lievito**: la curva del lievito in `src/utils/calculatorEngine.ts` adegua istantaneamente la dose in grammi (e in percentuale su farina) per compensare tempi molto contratti o lunghe soste.
  - **Avvertenze Tecniche ed Enzimatiche in Tempo Reale**:
    - *Tempo molto ridotto (< 4 ore)*: alert ad alta evidenza con spiegazione delle conseguenze biochimiche (lievito aumentato, maturazione enzimatica quasi assente, amidi e glutine non digeriti dalle proteasi/amilasi naturali, impasto più tenace in stesura ed effetto sete gastrica; con consigli pratici su farine deboli W 160–200 e appretto al caldo).
    - *Lievitazione veloce in giornata (4–7 ore)*: indicazioni sul dosaggio moderato e stesura serale.
    - *Maturazione ottimale (8–24 ore)*: indicazione del perfetto bilanciamento tra attività gassosa ed idrolisi aromatica.
    - *Lunga maturazione controllata (> 24 ore con frigo)*: spiegazione della scomposizione proteica a freddo e digeribilità massima.
    - *Rischio sovralievitazione (> 24 ore a temperatura ambiente)*: avviso sul pericolo di iperacidificazione e cedimento della maglia glutinica senza refrigerazione.
- **Valori Nutrizionali Scientifici del Prodotto Cotto (Base Bianca / Senza Condimento)**:
  - Nuovo modulo scientifico `src/utils/nutritionEngine.ts` con fonti accreditate: **Tabelle di Composizione degli Alimenti CREA-Nut (ex INRAN)**, **USDA FoodData Central** e conformità al **Regolamento UE 1169/2011**.
  - **Stima del Calo Peso in Cottura per Evaporazione Acqua**: fattore differenziato per tecnica e temperatura di cottura (12–13% per pizza napoletana ad altissima temperatura e rapida cottura, 15% per teglia/pinsa romana, 18% per pani e grandi forme, 14% per focacce).
  - **Visualizzazione Doppia**: pulsante di commutazione immediata tra valori **Per 100g di prodotto cotto** e **Per singola porzione / panetto cotto**.
  - **Macronutrienti completi al decimo di grammo**:
    - Energia in **kcal** e **kJ**.
    - **Carboidrati** e quota di **zuccheri semplici**.
    - **Proteine** della maglia cerealicola.
    - **Grassi totali** con scomposizione analitica: **acidi grassi saturi**, **monoinsaturi** (acido oleico da Olio EVO) e **polinsaturi**.
    - **Fibre alimentari** (con incremento automatico nel caso di variante integrale o semola rimacinata).
    - **Sale (NaCl)** e corrispondente quantitativo di **Sodio (mg)**.
  - **Barra grafica interattiva della ripartizione calorica** (percentuali energetiche da carboidrati, proteine e grassi).
  - **Lati Positivi sulla Salute & Cinetica Digestiva Certificata**:
    - *Idrolisi enzimatica del glutine (proteolisi)*: frammentazione delle gliadine e glutenine in peptidi leggeri nelle lunghe maturazioni.
    - *Modulazione della risposta glicemica e acidi organici*: azione di acido lattico ed acetico nel rallentare l'assorbimento dell'amido e favorire l'amido resistente prebioticamente attivo.
    - *Profilo lipidico cardioprotettivo*: benefici dell'acido oleico e polifenoli antiossidanti stabili al calore con Olio EVO.
    - *Formula 100% senza grassi aggiunti*: risalto per gli stili tradizionali puristi (AVPN, Altamura, Matera).
    - *Carotenoidi e luteina*: protezione antiossidante nei pani e focacce a base di semola rimacinata di grano duro.
    - *Fibre della crusca e benessere intestinale*: produzione di acidi grassi a catena corta (SCFA).
  - Componente dedicato `src/components/calculator/NutritionFactsPanel.tsx` integrato sia nella schermata **Calcola** che nella schermata **Pianificatore (ScheduleTimelineView)**.
- **Suite di Test Unitari**:
  - Aggiunti test dedicati in `test/nutrition.test.ts` e arricchiti i test di `test/engine.test.ts`. Totale 19/19 test superati con successo al 100%.

### v1.8.1 — Risoluzione Errore ScheduleTimelineView & Integrazione Diretta Microsoft Outlook / App di Sistema
- **Risoluzione Errore Runtime `targetBakeDate.getTime is not a function`**:
  - Individuata la causa radice in `ScheduleTimelineView.tsx` dove la funzione `generateReverseSchedule` veniva invocata con parametri non allineati rispetto alla firma attesa.
  - Rafforzata e resa completamente difensiva la logica di `src/utils/scheduleCalculator.ts`: la funzione gestisce automaticamente oggetti `Date`, stringhe ISO, timestamp numerici o argomenti imprevisti senza mai sollevare eccezioni.
  - Aggiunti test unitari specifici in `test/engine.test.ts` per verificare la robustezza dell'algoritmo inverso.
- **Integrazione Diretta Calendario di Sistema & Microsoft Outlook (Senza Gestione Manuale File)**:
  - Risposta alla richiesta dell'utente su come chiamare l'app calendario nativa senza costringere l'utente ad andare a cercare il file `.ics` scaricato nei download di Windows/PC.
  - **Integrazione Web Share API (`shareOrDownloadIcs`)**: su Windows 10/11 (Edge/Chrome), macOS (Safari), iOS e Android viene invocato direttamente il pannello di condivisione di sistema per trasmettere l'evento all'app Calendario / Outlook nativa in un solo tap/click.
  - **Integrazione Diretta Microsoft Outlook / Office 365 (1 Click Web & Windows)**: per gli utenti Windows e account Microsoft, generato il link diretto `https://outlook.live.com/calendar/0/deeplink/compose` che apre istantaneamente la schermata di composizione evento con titolo, data inizio impasto, orario infornata e note tecniche già compilate, **senza scaricare alcun file**.
  - **Guida Automazione Browser per file .ics**: spiegato come impostare una volta sola il browser su Windows ("Apri sempre i file di questo tipo") per far avviare in automatico l'app Calendario di Windows non appena si clicca sul download.

### v1.8.0 — Calendario Condiviso del Lievito, Heatmap Mensile, Timeline del Ciclo e Tripla Esportazione
- **Calendario Condiviso & Heatmap Interattiva del Lievito Madre**:
  - Posizionato stabilmente in fondo alle schede del Lievito Madre come diario unico e condiviso tra le varie funzionalità.
  - **Timeline dinamica del ciclo attivo**: calcolo in tempo reale delle ore trascorse, ore residue al rinfresco, percentuale completata e stato visivo da verde (ottimale) ad ambra (in scadenza) a rosso (scaduto), con consigli applicati del Maestro.
  - **Heatmap mensile interattiva**: vista a griglia (Lunedì-Domenica) con navigazione mesi, evidenziazione dei giorni con rinfreschi eseguiti, previsioni del ritmo frigo tratteggiate e step di avviamento, con ispezione del giorno selezionato.
  - **Modale per Registrare Rinfreschi Passati o Manuali**: l'utente può inserire liberamente data e orario (anche passati, es. ieri sera), grammature e note personalizzate per mantenere lo storico perfetto.
  - **Previsioni Dinamiche del Ritmo Frigo**: calcolo e proiezione in tempo reale delle prossime 4 scadenze in base all'intervallo scelto (48h, 72h, 5gg, 7gg).
- **Riorganizzazione delle Schede di Calcolo del Lievito in 4 Sottosezioni**:
  1. *Calcolatore Rinfresco & Dosaggio Perfetto*: rimossa la dicitura " al 0.1g", inserita la guida elegante "A cosa serve? Come si usa? Ogni quanto farlo?", aggiunta la modalità doppia (*Dalla Madre Disponibile* o *Dal Fabbisogno Ricetta* con riserva frigo), proporzioni 1:1, 1:2 o 1:3 e stima raddoppio.
  2. *Gestione & Frigorifero (Ritmo & Mantenimento)*: gestione profilo personalizzato, scelta frequenza frigo e timer del ciclo.
  3. *Avviamento Starter da Zero (Pianificatore 14 Giorni)*: generatore automatico del calendario 14 giorni da data scelta, calcolo totale dei materiali da acquistare (farina forte W 320+, acqua, miele, barattolo) e salvataggio batch in calendario.
  4. *I 4 Metodi Ufficiali*: dossier accademico comparativo.
- **Protocollo Trasparente di Esportazione Calendario a 3 Vie**:
  - Chiarito ed implementato uniformemente in ogni punto dell'app:
    1. 💾 **Salva nel Sito (Browser Locale)**: memorizzato 100% offline in `localStorage`, privato e persistente.
    2. 📅 **Scarica File Calendario (.ics universale)**: file standard iCalendar che si apre nativamente con l'app Calendario predefinita di iOS (iPhone/iPad), Android, Mac e Windows.
    3. 🌐 **Aggiungi a Google Calendar**: link diretto precompilato con date, orari, dosi e istruzioni.
- **Integrazione "Ricorda questo Rinfresco" nei Miei Impasti**:
  - Possibilità di salvare qualsiasi rinfresco calcolato come scheda tecnica memorizzata in "I Miei Impasti" (scheda Archivio) per rileggerlo e consultarlo nel tempo.
- **Riorganizzazione Scheda "Calcola"**:
  - Raggruppamento di Idratazione e Sale nel nuovo box **"Idratazione & Sapidità"**, con lo slider di idratazione in alto e i preset del sale in posizione inferiore (insieme a eventuali grassi previsti).
  - Ridenominazione e potenziamento della sezione tecnica in **"Tempo di Lievitazione, Prefermento, Temperatura e Lievito"**.
  - **Selettore del Lievito a 3 opzioni**: scelta tra Lievito di Birra Fresco (cubetto), Lievito di Birra Secco (polvere disidratata con dosaggio 1:3) e Lievito Madre Naturale (18-20% attivo al raddoppio), con contrassegno ⭐ *"Ricetta Originale"* per il lievito prescritto dal disciplinare certificato (o avviso per impasti non lievitati).
  - **Messaggio contestuale "Dove e Come Lievitare"**: indicazioni operative in tempo reale su frigo a 4°C (maturazione enzimatica) ed eventuale appretto a temperatura ambiente (20-22°C), oppure riposo coperto lontano da correnti d'aria.
  - **Nuova Guida Completa alla Lievitazione (Modal)**: approfondimento tecnico su puntata vs appretto, gestione termica, contenitori ermetici e il "test del dito / fossetta" per riconoscere il momento perfetto prima dell'infornata.
- **Riprogettazione Modulare "Lievito Madre & Licoli"**:
  - Eliminazione del disordine visivo tramite **navigazione a 3 sotto-sezioni**: *Il Mio Lievito & Calcolatore Rinfresco*, *I 4 Metodi Ufficiali* e *Guida Avviamento in 14 Giorni*.
  - **Profilo Personale Salvato**: salvataggio in `localStorage` del nome del proprio lievito madre, metodo di gestione e registro dell'ultimo rinfresco.
  - **Selettore Frequenza Rinfresco nel Metodo Frigo**: scelta personalizzabile dell'intervallo di conservazione a 4°C tra 48 ore (2 giorni), 72 ore (3 giorni - consigliato), 5 giorni o 7 giorni (settimanale).
  - **Calcolo Automatico Scadenza & Promemoria**:
    - Pulsante *"Aggiungi a Google Calendar"* con generazione istantanea dell'evento web.
    - Pulsante *"Scarica File Calendario (.ics universale)"* per iOS, Android, Outlook e Mac.
    - Pulsante *"Esporta Scheda Rinfresco (.txt)"* con tutte le grammature e istruzioni.
    - Pulsante *"Registra Rinfresco Eseguito"* per riavviare il timer ad adesso.
- **Documento Strategico Future Integrazioni**:
  - Creazione di `public/temp_images/INTEGRAZIONI_E_FUNZIONALITA_FUTURE.md` con l'analisi di tutte le funzionalità gratuite integrabili (Google Calendar, Google Drive, Meteo/Formula calore automatica, Tagli Farine con Croce di Sant'Andrea, Calcolatore Food Cost, Timer audio per pieghe e conversione in app nativa per Google Play Store e Apple App Store).

### v1.6.1 — Documentazione Grafica, Brand Identity & Specifiche Asset
- Creazione della guida ufficiale `public/temp_images/GUIDA_GRAFICA_E_ASSET_BRAND.md` per l'adattamento visivo in vista del Book Identity.
- Definizione della checklist completa dei file necessari: loghi vettoriali SVG (`logo-header.svg`, `icon.svg`/`logo-mark.svg`, `logo-monochrome.svg`), icone PWA/Mobile (`apple-touch-icon.png` a 180x180px, `pwa-192x192.png`, `pwa-512x512.png`, `pwa-maskable-512x512.png` con safe-zone 80%), e social share card `og-image.jpg` (1200x630px).
- Mappatura della palette cromatico-funzionale (accento primario, ambra dorata, sfondo panna anti-affaticamento, scale di contrasto stone) e delle identità di ricetta in `recipeThemes.ts`.
- Allineamento metadati del Web App Manifest PWA con il nome ufficiale dell'applicazione (`Mani in Pasta`) e tema coordinato.

### v1.6.0 — Riorganizzazione Gerarchica Schede "Food-First" & Sintesi Dinamica
- **Filosofia "Food-First"**: Nelle foto di ambientazione artigianale, il prodotto cotto (pagnotte, pizze, teglie, cornetti) poggia nella metà inferiore. La precedente disposizione dei testi in basso copriva crosta, mollica e condimenti.
- **Spostamento Diciture in Alto**:
  - Badge Categoria e Gusto spostati in alto a sinistra su pillola semitrasparente.
  - Badge Tempo suggerito di fermentazione (`⏱`) collocato in alto a destra accanto alla stella dei Preferiti.
  - Titolo della ricetta in carattere serif ad alto contrasto con sottotitolo/descrizione breve.
  - Sfumatura superiore calibrata (vignettatura scura top-down) per massima leggibilità su sfondi architettonici o cieli senza stacchi netti.
- **Centro Scheda Completamente Sgombro**: Il prodotto da forno è ora visibile al 100% senza alcuna sovrapposizione testuale.
- **Unificazione Tecnica in Basso in una Sola Riga**:
  - Eliminata la doppia riga sovrapposta che copriva la parte inferiore dell'alimento.
  - Regione geografica (`📍`) affiancata a una singola pillola tecnica unificata Farina + Idratazione.
  - **Algoritmo di Sintesi Dinamica**: se la combinazione dei dati con range completi risulta troppo lunga per stare comoda su un'unica riga:
    - **Forza Farina ($W$)**: calcola automaticamente la media aritmetica esatta del range consigliato (es. da `W 300 - 330` a `W 315`, da `W 220 - 320` a `W 270`, da `W 320 - 380` a `W 350`).
    - **Idratazione ($H_2O$)**: mostra il valore esatto canonico specificato nel disciplinare originale certificato (`limits.hydrationDefault`, es. `48%` per Cornetto, `58%` per Napoletana AVPN, `80%` per Teglia Romana, `64%` per Matera).
  - Ridotta l'altezza della sfumatura inferiore da `h-28` a `h-20`, liberando oltre 30px addizionali di visuale.
  - Tooltip nativo al tocco o al passaggio del mouse che mostra i parametri completi estesi (W, % proteine e range idratazione min-max).

### v1.5.0 — UX Carosello "I Grandi Impasti d'Italia" (Loop Continuo & Soft-Fade)
- **Frecce di Navigazione Laterali non Sovrapposte**:
  - Rimossa la precedente sovrapposizione delle frecce sopra le immagini e i testi delle schede.
  - Inseriti due pilastri flex dedicati a sinistra e destra del carosello con frecce ergonomiche centrate.
  - Aggiunti controlli veloci "Prec" e "Succ" anche nella barra filtri superiore.
- **Scorrimento Ciclico a Loop Continuo**:
  - Quando si preme la freccia indietro dalla prima ricetta, il carosello scorre fluidamente fino alla fine della lista.
  - Quando si preme avanti dall'ultima ricetta, il carosello riparte all'inizio senza blocchi.
- **Maschera Sfumata "Soft-Fade" sui Bordi**:
  - Eliminato il taglio brusco delle schede ai margini dello schermo.
  - Applicata una maschera CSS avanzata (`mask-image` con gradiente orizzontale dinamico) che sfuma dolcemente i bordi sinistro e destro quando è presente contenuto scorrevole.

### v1.4.0 — Protocollo "Zero Banda" per Spark Free Tier & Ottimizzazione Asset WebP
- **Bonifica Completa della Repository**:
  - Eliminati tutti gli screenshot di test e le cartelle duplicate, con un recupero immediato di oltre **32 MB** di spazio.
- **Generazione e Conversione Immagini Dedicate**:
  - Create 19 immagini ad altissima definizione per tutti i disciplinari in `public/temp_images/`.
  - Conversione batch automatizzata da JPG a **WebP** ad alta efficienza: riduzione peso complessivo da circa 17 MB a soli **3.1 MB** (-82% di traffico dati).
  - Aggiornato il database dei disciplinari per puntare nativamente agli asset `.webp`.
- **Architettura di Hosting Esterno Disaccoppiato**:
  - Preparata la cartella unica `public/temp_images/` pronta per essere caricata su una repository GitHub secondaria, GitHub Pages o CDN gratuita esterna per azzerare il consumo di banda sul piano Spark di Firebase.

### v1.3.0 — PWA Nativa & Architettura 100% Offline
- **Configurazione Vite PWA & Workbox**:
  - Service worker registrato con strategia di precaching automatico per tutti gli asset essenziali (HTML, CSS, JS, icone).
- **Web App Manifest Completo**:
  - Nome applicazione, descrizione, colori di tema coordinati (`#d97706`), orientamento e modalità `standalone`.
  - Icone vettoriali e raster ad alta risoluzione: `pwa-192x192.png`, `pwa-512x512.png`, `pwa-maskable-512x512.png`, `apple-touch-icon.png`, `icon.svg`.
- **Indicatore Stato di Rete**:
  - Componente non intrusivo che avvisa l'utente in caso di assenza di connessione, garantendo la piena funzionalità offline di tutti i calcolatori e disciplinari.

### v1.2.0 — Moduli Tecnici: Lievito Madre, Pianificazione Infornata & Condimenti
- **Modulo Gestione Lievito Madre & Licoli**:
  - Protocollo di avviamento guidato in 14 giorni con indicazioni visive e olfattive giorno per giorno.
  - 4 tecniche di mantenimento codificate: Barattolo, Sacco AMPI, Bagnetto Morandin, Licoli liquido al 100%.
  - Calcolatore di rinfresco con precisione al decimo di grammo (0.1g) e stima del tempo di raddoppio in base alla temperatura ambiente.
- **Modulo Pianificazione Infornata a Ritroso**:
  - Algoritmo di pianificazione inversa: l'utente imposta giorno e ora in cui desidera infornare; l'app calcola a ritroso l'orario di inizio impasto, l'eventuale passaggio in frigorifero a 4°C, lo staglio in panetti e l'appretto finale a temperatura ambiente.
- **Modulo Condimenti Regionali Tradizionali**:
  - Ricettario per Margherita STG, Marinara, Mortadella & Pistacchio, Salamoia Ligure, Sfincione palermitano con dosaggi raccomandati proporzionati alla dimensione della teglia o al diametro del disco.
- **Modulo Tecniche & Video Dimostrativi**:
  - Schede passo-passo per pieghe a tre (slap & fold, coil folds), pirlatura, stesura a schiaffo e rigenero dell'impasto con rimandi video selezionati.

### v1.1.0 — I 19 Disciplinari Ufficiali e Tradizionali d'Italia
- Inserimento nel database strutturato (`src/data/disciplinaryDatabase.ts`) di 19 canoni e disciplinari completi:
  1. Pizza Napoletana Verace STG / AVPN
  2. Pizza Napoletana Contemporanea (Canotto)
  3. Pizza in Teglia alla Romana
  4. Pinsa Romana Originale
  5. Pizza Tonda Romana (Scrocchiarella)
  6. Pizza al Padellino Torinese
  7. Rosticceria Siciliana (Cartocci, Rizzuole, Pizzette)
  8. Focaccia Genovese Tradizionale
  9. Focaccia di Recco col Formaggio IGP
  10. Focaccia Barese Tradizionale
  11. Sfincione Tradizionale Palermitano
  12. Ciabatta Italiana ad Alta Idratazione
  13. Pane di Altamura DOP
  14. Pane di Matera IGP
  15. Cornetto all'Italiana Sfogliato
  16. Pasta Sfoglia Tradizionale Classica
  17. Pasta Frolla Classica Tradizionale
  18. Cantucci Toscani IGP (Biscotti di Prato)
  19. Panettone Milanese Tradizionale
- Per ciascuna ricetta: schede storiche, riferimenti normativi, enti di tutela, range di forza farina ($W$, $P/L$, % proteine), idratazione min/max/default, grassi ammessi, sale, lieviti raccomandati, parametri di cottura e note di servizio.

### v1.0.0 — Architettura Fondamentale & Calcolatore Professionale al 0.1g
- **Motore di Calcolo Matematico**:
  - 3 modalità di dimensionamento: Farina base (100%), Peso totale impasto, Porzioni / Panetti con peso personalizzato.
  - Precisione di dosaggio al decimo di grammo (0.1g) per sale, lieviti e grassi.
  - Supporto lievito fresco, secco attivo e prefermenti (Biga fino al 100%, Poolish, Pasta Madre solida, Licoli).
  - Regola del 55/temperatura dell'acqua per controllo della temperatura finale dell'impasto in base alla temperatura dell'ambiente e della farina.
- **Suite di Test Unitari**:
  - 8 test automatici eseguiti con `node:test` su calcoli stechiometrici, proporzioni Biga, limiti del disciplinare AVPN e pianificazione a ritroso.

---

## Stato Attuale della Cartella Immagini per Hosting Esterno

- **Percorso locale**: `/public/temp_images/`
- **Contenuto**:
  - 19 file `.webp` (peso totale ~3.1 MB, ideali per essere caricati sulla repository secondaria GitHub o su un servizio di storage CDN gratuito).
  - 19 file `.jpg` (originali ad alta definizione conservati per eventuale rielaborazione).
  - `CHANGELOG_PRIVATO.md` (file di tracciamento duplicato per comodità di backup).
- **Prossimo Step Operativo per l'Host Esterno**:
  - Quando caricherai i 19 file `.webp` nella tua repository secondaria GitHub (es. branch `main`), i link avranno la forma:
    `https://raw.githubusercontent.com/<TuoUsername>/<NomeRepo>/main/01_napoletana-avpn.webp`
  - Basterà aggiornare la stringa base dell'host per puntare direttamente alle immagini remote senza consumare alcun byte di traffico sul piano Spark di Firebase.

---

## Aggiornamenti successivi (Dicembre 2026 — aggiunti in coda)

### v1.15.0 — Installabilità PWA Multi-Dispositivo (Fasi 5a e 5c) & Bonifica `public/` per GitHub Pages (Fase 5b)
- **Widget «Aggiungi alle App» e Guida iOS/iPadOS/Android (Fase 5a):** aggiunti `PWAInstallWidget` e `PWAInstallGuideModal` in `src/components/PWAInstallButton.tsx` (supportati da `src/hooks/usePWAInstall.ts`) con testi completi in `IT`, `EN`, `ZH`, `JA` (`src/i18n/approvedTexts.ts`) e soppressione automatica in modalità app installata (`standalone`), verificata dai test in `test/pwa.test.ts`.
- **Voce «Aggiungi come App» nel menù *Altro* (Fase 5c):** aggiunta in `Header.tsx` (sia nel dropdown desktop sia nel menù mobile/tablet) per riaprire la guida anche dopo la chiusura del widget flottante; nascosta quando il sito è avviato da versione installata.
- **Pulizia cartella pubblica (Fase 5b):** spostati tutti i 15 file privati e l'archivio storico da `public/assets/aistudio/` a `docs-privati/archivio-aistudio/` affinché la pubblicazione statica su GitHub Pages non esponga bozze, report o backup.

### v1.14.0 — Revisione Fonti Disciplinari, Pianificatori Dedicati & Tabelle Nutrizionali CREA (Tranche 1–4)
- **Allineamento fonti e disciplinari (Tranche 1–4):** verificate e riallineate tutte le 19 ricette a fonti normative UE/DOP/IGP/PAT, disciplinare AVPN (Reg. UE 97/2010 e 2022/2313, panetto 180–280 g default 250 g, W 220–380, platea 380–430 °C, divieto grassi, avvisi temporali sotto il minimo pur lasciando selezionabili gli slot) e formule storiche/di maestri (Contemporanea con biga, Teglia Romana, Pinsa Romana, Padellino, Tonda Romana, Focaccia Genovese, Sfincione, Ciabatta, Pani e Pasticceria).
- **Pianificatori dedicati per ogni ricetta:** timeline a ritroso su misura che segue il tempo scelto dall'utente, cottura con temperatura/tempo reali del database, condimento prima dell'infornata e chiusura unificata (`«Sforna e gusta subito.»`), tradotta in 4 lingue.
- **Nutrizione multicereali CREA:** introdotti i profili CREA per farine `000220` (00), `000230` (0), `000270` (riso), `000290` (soia), `000310` (semola) così che impasti misti (es. Pinsa Romana) calcolino la miscela reale senza inventare frazioni mancanti.

### v1.13.0 — Editing Numerico Inline & Documentazione Unica UI (Fase 2c & Dicembre 2026)
- **Modifica inline dei valori (`EditableNumberInput`):** su `CalculatorView`, `HydrationPanel` e `PresetRow`, cliccando sui numeri principali o sui preset personalizzabili si modifica il valore inline mantenendo tipografia, cifre tabulari e spaziatura approvata su desktop, tablet e telefono.
- **Documentazione aggiornata (Dicembre 2026):** creato `docs-privati/BLUEPRINT_STILE_E_COMPONENTI_UI.md`; aggiornate le quattro guide operative per l'hosting su GitHub Pages (`https://<utente>.github.io/<nome-repo>/` in sottocartella) e segnalata l'assenza nel repository degli asset storici esterni (`brand/token/brand-tokens.json`, `brand/logo/svg/`, `brand/pattern/`, `CAMBIAMENTI.md`, `CAMBIAMENTI_BRAND.md`).


### v1.16.0 — Configurazione Definitiva GitHub Pages (`/mani-in-pasta/`), Meta Social & `ABOUT_LINK`
- **Sottocartella GitHub Pages (`vite.config.ts`, `index.html`, `src/config/hosting.ts`):** impostato `base: '/mani-in-pasta/'` in build di produzione (mantenendo `/` in sviluppo locale), aggiornati `id`/`start_url`/`scope`/`icons` del manifest PWA, regola Workbox per `/foto/`, `<link>` `%BASE_URL%` e introdotto `assetUrl()` per loghi SVG e foto ricette.
- **Meta tag social & deploy automatico:** aggiunti `og:url`, `og:image`, `twitter:image` e `canonical` in `index.html` con URL predefinito `https://cd95-folio.github.io/mani-in-pasta`, aggiornato `.env.example` e creato `.github/workflows/deploy.yml` per il deploy su GitHub Pages dal branch `main`.
- **Link personale (`src/config/about.ts`):** impostato `ABOUT_LINK = 'https://cd95-folio.github.io/'`; `PRIVACY_CONTACT` lasciato vuoto (`''`) per compilazione manuale prima del deploy.
