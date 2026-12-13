# ROADMAP & IDEE PER FUTURE INTEGRAZIONI GRATUITE
**Progetto:** Mani in Pasta — Calcolatore Impasto e Ricette Tradizionali  
**Scopo:** Documento strategico di brainstorming e pianificazione per future funzioni ad alto valore aggiunto, integrabili a costo zero (Free Tier) per l'utente e per l'infrastruttura.  
**Cartella di riferimento:** `public/temp_images/`

---

## 1. Integrazioni Ecosistema Google (100% Gratuite)

### A. Google Calendar (Promemoria Infornate & Rinfreschi Lievito Madre)
- **Come funziona a costo zero:** Tramite protocollo standard **Web URL Intent** (`https://calendar.google.com/calendar/render?action=TEMPLATE&...`) e generazione di file `.ics` universali.
- **Funzionalità per l'utente:**
  1. *Promemoria Lievito Madre:* notifica automatica programmata in base alla frequenza scelta dall'utente (es. ogni 3, 5 o 7 giorni nel metodo frigo).
  2. *Timeline Infornata a Ritroso:* sincronizzazione delle 4 fasi chiave con sveglia sul telefono:
     - 🕒 *Inizio Impasto* (es. Sabato ore 10:00)
     - ❄️ *Metti in Frigo a 4°C* (es. Sabato ore 12:00)
     - 📦 *Staglio e formatura panetti* (es. Domenica ore 15:00)
     - 🔥 *Accensione forno & Infornata* (es. Domenica ore 19:30)

### B. Google Drive & Esportazione Cloud
- **Salvataggio Ricettario Personale:** Possibilità per l'utente di scaricare il proprio quaderno degli impasti preferiti in formato JSON/PDF/CSV direttamente nel proprio Google Drive personale senza database server centralizzato.
- **Stampa Scheda Cotta (Baking Sheet):** Scheda ricetta pronta per la stampa A4 con le dosi esatte al decimo di grammo da appendere vicino all'impastatrice.

### C. Rilevamento Meteo Automatico (Google Weather / Open-Meteo)
- **Formula del Calore Intelligente:** Rileva la temperatura ambiente locale e l'umidità dell'aria con un clic (tramite geolocalizzazione del browser o selezione città).
- **Adattamento Automatico:** Calcola in automatico la temperatura esatta dell'acqua da versare nell'impasto e avvisa se serve ghiaccio in estate o acqua tiepida in inverno.

---

## 2. Nuovi Calcolatori & Strumenti Specialistici Gratuiti

### A. Calcolatore Tagli & Blend di Farine (Croce di Sant'Andrea)
- **Problema comune:** L'utente ha in dispensa una farina debole (es. Tipo 00 commerciale W 180) e una Manitoba forte (W 360), ma la ricetta (es. Focaccia Genovese) richiede W 270.
- **Funzione:** Inserendo le due farine a disposizione e il $W$ target desiderato, il calcolatore determina la percentuale e i grammi esatti di ciascuna farina da miscelare.

### B. Calcolatore Food Cost & Porzionamento Economico
- **Per appassionati e pizzerie:** Inserendo il costo al kg degli ingredienti (farina, mozzarella fior di latte, pomodoro San Marzano, olio EVO), calcola:
  - Costo per singolo panetto
  - Costo totale della teglia o dell'infornata
  - Prezzo di vendita consigliato o spesa a persona per pizza-party in famiglia.

### C. Timer Acustico Guidato per Pieghe & Rigenero
- **Web Audio API locale (nessun server):** Timer sonoro a intervalli programmabili (es. 3 cicli di pieghe a 3 ogni 20 minuti con segnale acustico morbido).

### D. Profilatore Forni Domestici & Professionali
- **Preset di cottura dedicati:**
  - *Forno di casa classico (250°C statico/ventilato)*: consigli su posizione griglia, leccarda rovesciata e vapore con cubetti di ghiaccio.
  - *Fornetto per pizza a conchiglia (380-400°C)*: gestione resistenza superiore e deflettore.
  - *Forno elettrico professionale (F1 / Effeuno a 450-500°C)* con Biscotto di Casapulla o Saputo.
  - *Forno a legna tradizionale (430-485°C)*: gestione della fiamma viva e platea.

---

## 3. Conversione in App Nativa (Google Play Store & Apple App Store)

Poiché l'applicazione è già sviluppata come **PWA (Progressive Web App)** con Service Worker offline completo e icone conformi:
1. **Google Play Store:** È possibile pubblicarla tramite **TWA (Trusted Web Activity)** o **Bubblewrap di Google**, trasformando la PWA in un APK/AAB firmato senza dover riscrivere una riga di codice.
2. **Apple App Store:** È possibile incapsularla tramite **Capacitor** per creare il pacchetto iOS nativo per iPhone e iPad.
3. **Vantaggio "Zero Manutenzione":** Ogni aggiornamento caricato sul sito si aggiorna automaticamente anche nell'app scaricata dagli store!

---

## 4. Brand & Coerenza Visiva
Tutte queste integrazioni manterranno la coerenza estetica stabilita nel documento `GUIDA_GRAFICA_E_ASSET_BRAND.md`: palette calda ambrata, tipografia serif d'eccellenza, zero pubblicità invadente, rispetto assoluto della privacy e totale gratuità per l'utente.

---

## 5. Idee rimandate

### A. Calendario editoriale e snapshot di Postiz «reskinned»
- **Scopo:** dimostrare che si possono usare strumenti open source self-hosted, personalizzarli (reskin con il brand Mani in Pasta) per renderli propri e costruire un tool privato. Lo snapshot mostra come risulterebbe finito. In più: una bozza di calendario editoriale per far conoscere il sito e mostrare come un progetto nasce e poi cresce.
- **Forma prevista:** snapshot statico (pagine e immagini) pubblicato su GitHub, non un'istanza online.
- **Licenza (verificata sul repository ufficiale):** l'edizione open source di Postiz è sotto AGPL-3.0 e si può modificare liberamente. Chi pubblica o offre in rete una versione modificata deve rendere disponibile il codice modificato con la stessa licenza; il nome e il logo «Postiz» non si usano come marchio proprio (il reskin porta il brand Mani in Pasta e cita Postiz come strumento di base). Non è una consulenza legale.
- **Se un giorno si usa davvero** (non solo come snapshot): collegare account social significa trattare dati e accessi di terzi, quindi vale la regola della sezione 6.
- **Stato:** da riprendere dopo il debutto del sito.

---

## 6. Regola per ogni nuovo strumento: prima la Privacy, poi l'integrazione

Prima di integrare qualunque servizio nuovo (strumento, SDK, font, mappe, video, CDN, analisi, pubblicità):
1. **Cosa riceve?** Indirizzo IP, dati inseriti dall'utente, cookie o archiviazione sul dispositivo.
2. **Dove sta e chi lo gestisce?** È una terza parte?
3. **È indispensabile?** O c'è un'alternativa sul nostro dominio?
4. **Se si integra:** aggiornare prima la pagina Privacy (`privacy.*` in `src/i18n/messages.ts`) e la sezione 25 del Brand Book; decidere se serve un'informativa più completa o un banner di consenso (non è una consulenza legale).
5. **Poi** si scrive il codice.

Oggi l'unica terza parte è YouTube (anteprime e video della pagina Tecniche).

---

## 7. Pulizia finale (dopo il collaudo e al debutto su Firebase Spark)
1. Togliere le dipendenze dell'AI Studio dopo il collaudo finale e al debutto su Firebase Spark: `@google/genai`, `express`, `dotenv` (verificare quali sono davvero inutilizzate), la cartella `.aistudio/`, `metadata.json` e la voce `GEMINI_API_KEY` in `.env.example`.
2. Lock file: `bun.lock` non è più allineato dopo i due pacchetti dei font. Usare un solo gestore (npm o bun) e ricreare il lock file.
3. Elenco dei file ignorati (`.gitignore`): oggi ignora `node_modules/`, `build/`, `dist/`, `coverage/`, `.DS_Store`, `*.log` e `.env*` (tranne `.env.example`): corretto per i segreti. Prima di pubblicare su GitHub decidere se pubblicare `docs-privati/` (utile per il portfolio ma sono documenti interni) e aggiungere a `.gitignore` ciò che non deve uscire (`.aistudio/`, eventualmente `docs-privati/`). Nel codice non ci sono chiavi né segreti (controllato).

---

## 8. Aggiornamento infrastruttura e pubblicazione su GitHub Pages (Dicembre 2026)

1. **Hosting statico scelto:** sostituito Firebase Spark con **GitHub Pages (piano gratuito, senza dominio proprio)** all'indirizzo segnaposto `https://<utente>.github.io/<nome-repo>/`.
2. **Stato Privacy e asset pubblici:**
   - `PrivacyView.tsx` già aggiornata con il riferimento a GitHub Pages (`privacy.link.github`) e Google/YouTube (`privacy.link.google`).
   - Tutti i file privati e di archivio spostati da `public/assets/aistudio/` a `docs-privati/archivio-aistudio/` (la cartella `public/` contiene solo asset runtime pubblici).
   - Installabilità PWA completata in app (`PWAInstallWidget`, guida multi-dispositivo iOS/Android e voce «Aggiungi come App» nei menù).
3. **Checklist tecnica residua prima del deploy su GitHub Pages:**
   - Adattare i percorsi alla **sottocartella** `/<nome-repo>/` (`base` in `vite.config.ts`, percorsi manifest/workbox, `photo()` in `src/config/hosting.ts`, `/logo/*.svg` e `<link>` in `index.html`).
   - Impostare `VITE_SITE_URL="https://<utente>.github.io/<nome-repo>"` in `.env.production` per i meta tag social assoluti.
   - Compilare `ABOUT_LINK` (riga 6) e `PRIVACY_CONTACT` (riga 13) in `src/config/about.ts` (attualmente vuoti `''`).
   - Censire/rimuovere prima del push su GitHub pubblico i file di scaffolding non essenziali (`README.md` generico, `.aistudio/`, `metadata.json`, dipendenze inutilizzate `@google/genai`, `express`, `dotenv`, `@types/express`, duplicato `favicon.ico` in root, `dev-dist/`).


### Aggiornamento Configurazione GitHub Pages (Dicembre 2026)
- **URL reali configurati:** repository `https://github.com/CD95-folio/mani-in-pasta`, sito `https://cd95-folio.github.io/mani-in-pasta/`, personal landing page `https://cd95-folio.github.io/` (`ABOUT_LINK`).
- **Sottocartella e deploy:** completato l'adattamento `/mani-in-pasta/` in Vite/PWA/Workbox/`assetUrl()`/`index.html` e aggiunto `.github/workflows/deploy.yml`. Restano solo: inserire a mano `PRIVACY_CONTACT` (riga 13 di `src/config/about.ts`), caricare il progetto su `main` e abilitare *GitHub Pages → GitHub Actions*.
