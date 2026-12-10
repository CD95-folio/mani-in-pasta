/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { photo } from '../config/hosting';
import { DoughDisciplinary, DoughStyleId } from '../types/dough';

export const DISCIPLINARY_DATABASE: Record<DoughStyleId, DoughDisciplinary> = {
  'napoletana-avpn': {
    id: 'napoletana-avpn',
    name: 'Pizza Napoletana Verace STG / AVPN',
    category: 'Pizzeria & Rosticceria',
    tasteType: 'salato',
    regionalOrigin: 'Campania (Napoli)',
    certifyingBody: 'Disciplinare Europeo STG (UE) & AVPN (Associazione Verace Pizza Napoletana)',
    documentReference: 'Norma STG: Reg. (UE) n. 97/2010 e Reg. (UE) 2022/2313 (riserva del nome) · Disciplinare AVPN 2022',
    officialYear: '2010 / 2022 (STG UE) · 2022 (AVPN)',
    officialUrl: 'https://www.pizzanapoletana.org',
    imageUrl: photo('01_napoletana-avpn.webp'),
    shortDescription: 'L\'icona mondiale dell\'arte del pizzaiuolo napoletano (Patrimonio UNESCO). Disco morbido, elastico, facilmente piegabile a libretto, con cornicione gonfio e dorato.',
    historyAndTradition: 'Nata nei vicoli di Napoli nel XVIII secolo come cibo popolare. Nel 1984 i maestri pizzaioli napoletani fondano l\'AVPN per tutelare l\'autenticità della pizza napoletana dalle imitazioni globali. Nel 2017 l\'Arte del Pizzaiuolo Napoletano è stata riconosciuta Patrimonio Immateriale dell\'Umanità dall\'UNESCO.',
    festivalsAndCelebrations: 'Napoli Pizza Village (Lungomare Caracciolo, Napoli), Trofeo Mondiale Caputo, Festa di Sant\'Antonio Abate (17 gennaio, protettore dei fornai e pizzaioli col rito del cippo di fuoco).',
    timeSlots: [
      {
        hours: 4,
        fridgeHours: 0,
        label: '4 Ore (Express)',
        isOfficialRecommended: false,
        type: 'express',
        description: 'Lievitazione rapida a temperatura ambiente con dose maggiore di lievito.',
      },
      {
        hours: 8,
        fridgeHours: 0,
        label: '8 Ore (Canone Giornaliero AVPN)',
        isOfficialRecommended: true,
        type: 'recommended',
        description: 'La fermentazione classica diurna a temperatura ambiente (2h puntata + 6h appretto) prescritta dal disciplinare.',
      },
      {
        hours: 12,
        fridgeHours: 0,
        label: '12 Ore (Temperatura Ambiente)',
        isOfficialRecommended: false,
        type: 'recommended',
        description: 'Maturazione medio-lunga interamente a temperatura ambiente con pochissimo lievito.',
      },
      {
        hours: 24,
        fridgeHours: 18,
        label: '24 Ore (Mista Frigo 4°C + TA)',
        isOfficialRecommended: false,
        type: 'slow_maturation',
        description: '2h puntata, 18h in frigorifero a 4°C per la maturazione enzimatica, 4h appretto prima della stesura.',
      },
    ],
    flourRecommendations: {
      flourTypes: ['Farina di grano tenero Tipo 00 o Tipo 0'],
      wStrength: 'W 220 - 380',
      plRatio: 'P/L 0.50 - 0.70',
      proteinPercent: '11.0% - 12.5%',
      notes: 'Farina di media forza per maturazioni a temperatura ambiente tra 8 e 24 ore. L\'AVPN vieta tassativamente l\'aggiunta di grassi nell\'impasto.'
    },
    wholeWheatSupport: {
      allowedInOriginal: false,
      statusLabel: 'Non prevista dal Disciplinare Ufficiale AVPN/STG',
      advice: 'Il disciplinare europeo STG impone esclusivamente farina di grano tenero tipo 00 o 0. Se desideri sperimentare la variante integrale, aumenta l\'idratazione del +4% (62-64%) per bilanciare l\'assorbimento della crusca ed effettua un\'autolisi di 45 minuti.',
      hydrationDeltaPct: 4.0,
      suggestedW: 'W 260 - 300'
    },
    missingFlourAdvice: 'Se hai solo una farina debole da supermercato (W 160-180), tagliala al 30-40% con farina Manitoba (W 360-380) per raggiungere un W 250 ideale. In alternativa, riduci l\'idratazione al 56% e non superare le 6-8 ore di fermentazione a temperatura ambiente.',
    limits: {
      hydrationMin: 55.5,
      hydrationMax: 62.5,
      hydrationDefault: 58.0,
      saltMin: 2.6,
      saltMax: 3.2,
      saltDefault: 2.8,
      fatMin: 0,
      fatMax: 0,
      fatDefault: 0,
      fatType: 'none',
      typicalBallWeightMin: 180,
      typicalBallWeightMax: 280,
      typicalBallWeightDefault: 250,
      isYeastFree: false,
      sugarMaltAllowed: false
    },
    baking: {
      ovenType: 'Forno a legna o elettrico/gas certificato AVPN con piano in biscotto di Sorrento',
      targetTempCelsius: 450,
      timeSecondsMin: 60,
      timeSecondsMax: 90,
      notes: 'Piano refrattario (platea) tra 380°C e 430°C, volta tra 430°C e 485°C. Cuoce rapidamente senza biscottare il fondo.'
    },
    sensoryProfile: {
      visualAppearance: 'Disco rotondo dal diametro di circa 32 cm. Cornicione gonfio, dorato con la caratteristica maculatura (leopardatura) uniforme. Centro sottile (0.25 cm) che accoglie il pomodoro e la mozzarella fusi armoniosamente.',
      biteAndTexture: 'Morbida, soffice, fondente in bocca e priva di rigidità. Si piega agevolmente "a libretto" o "a portafoglio" senza spezzarsi.',
      aromaAndFlavour: 'Gusto caratteristico di pane ben lievitato e cotto a legna, sposato con l\'acidulo dolce del San Marzano DOP, la cremosità lattea del fior di latte o bufala e il profumo fresco di basilico ed EVO campano.'
    },
    videoTutorials: [
      {
        title: 'Disciplinare Ufficiale Pizza Napoletana - Tecnica di Impasto',
        channel: 'AVPN Ufficiale',
        url: 'https://www.youtube.com/watch?v=7u3Q5d0z8eM',
        notes: 'Guida passo-passo secondo le regole internazionali dell\'Associazione Verace Pizza Napoletana.'
      },
      {
        title: 'I segreti dell\'impasto napoletano verace a mano',
        channel: 'Italia Squisita (Maestro Enzo Coccia)',
        url: 'https://www.youtube.com/watch?v=1-SJGQ2HLp8',
        notes: 'La chimica del lievito, temperatura di chiusura e tecnica dello staglio a mano.'
      }
    ]
  },

  'pizza-contemporanea': {
    id: 'pizza-contemporanea',
    name: 'Pizza Napoletana Contemporanea (Canotto)',
    category: 'Pizzeria & Rosticceria',
    tasteType: 'salato',
    regionalOrigin: 'Campania (Caserta / Napoli)',
    certifyingBody: 'Tradizione della pizza contemporanea (tecnica con biga)',
    documentReference: 'Tecnica moderna ad alta idratazione con pre-fermento biga (50% o 100%)',
    imageUrl: photo('02_pizza-contemporanea.webp'),
    shortDescription: 'L\'evoluzione moderna della napoletana: cornicione a canotto esageratamente alveolato, vuoto e leggerissimo grazie alla biga e a un\'idratazione tra il 65% e il 78%.',
    historyAndTradition: 'Nata nei primi anni 2010 nel casertano e nel napoletano grazie alla sperimentazione scientifica dei giovani maestri. Unisce le tecniche della panificazione moderna (prefermenti freddi, controllo della temperatura al decimo di grado) alla cottura esplosiva napoletana.',
    festivalsAndCelebrations: 'Campionato Mondiale Pizza Contemporanea, Festival della Pizza Casertana.',
    timeSlots: [
      {
        hours: 24,
        fridgeHours: 16,
        label: '24 Ore (Biga 16h + Chiusura 8h)',
        isOfficialRecommended: true,
        type: 'recommended',
        description: 'Biga al 44-48% maturata a 18°C/frigo, rinfresco e chiusura impasto con gestione termica rigorosa (23-24°C finali).'
      },
      {
        hours: 48,
        fridgeHours: 36,
        label: '48 Ore (Lunga Fermentazione Controllata)',
        isOfficialRecommended: false,
        type: 'slow_maturation',
        description: 'Lunga maturazione a freddo che rilassa la maglia glutinica e sviluppa aromi intensi.'
      }
    ],
    flourRecommendations: {
      flourTypes: ['Farina di grano tenero Tipo 0 o 1 di forza', 'Manitoba per la biga'],
      wStrength: 'W 300 - 340',
      plRatio: 'P/L 0.55 - 0.65',
      proteinPercent: '13.0% - 14.0%',
      notes: 'Necessaria farina ricca di proteine di ottima qualità per sostenere la biga e intrappolare i gas di fermentazione nel cornicione.'
    },
    wholeWheatSupport: {
      allowedInOriginal: true,
      statusLabel: 'Consigliata come variante tipo 1 o semintegrale',
      advice: 'Molti maestri usano un 10-20% di farina integrale o Tipo 1 in chiusura per conferire profumi tostati di nocciola al canotto.',
      hydrationDeltaPct: 3.0,
      suggestedW: 'W 320'
    },
    missingFlourAdvice: 'Per la biga non usare farine deboli o l\'impasto collasserà. Se non hai farina di forza, unisci il 50% di farina 00 comune con il 50% di farina Manitoba.',
    limits: {
      hydrationMin: 65.0,
      hydrationMax: 78.0,
      hydrationDefault: 70.0,
      saltMin: 2.3,
      saltMax: 2.8,
      saltDefault: 2.5,
      fatMin: 0,
      fatMax: 2.0,
      fatDefault: 0,
      fatType: 'evo',
      typicalBallWeightMin: 260,
      typicalBallWeightMax: 290,
      typicalBallWeightDefault: 275,
      isYeastFree: false,
      sugarMaltAllowed: true
    },
    baking: {
      ovenType: 'Forno refrattario o elettrico moderno ad alte prestazioni con regolazione cielo/platea',
      targetTempCelsius: 430,
      timeSecondsMin: 70,
      timeSecondsMax: 100,
      notes: 'Temperatura leggermente inferiore alla STG per permettere all\'alta idratazione di asciugare e gonfiare gli alveoli del cornicione.'
    },
    sensoryProfile: {
      visualAppearance: 'Cornicione imponente e sviluppato verso l\'alto, maculatura leopardata fine, sezione con alveoli a nido d\'ape traslucidi.',
      biteAndTexture: 'Leggerissimo, arioso, scrocchia appena al morso per poi dissolversi subito in bocca.',
      aromaAndFlavour: 'Note tostate di crosta di pane di campagna, profumi fermentativi complessi con leggero retrogusto zuccherino del malto.'
    },
    videoTutorials: [
      {
        title: 'Come fare la Biga al 100% per Pizza Contemporanea',
        channel: 'Vincenzo Viscusi / Masterclass',
        url: 'https://www.youtube.com/watch?v=0h59f8v1Q1o',
        notes: 'La gestione delle temperature nella biga e l\'inserimento a goccia dell\'acqua in chiusura.'
      }
    ]
  },

  'teglia-romana': {
    id: 'teglia-romana',
    name: 'Pizza in Teglia alla Romana',
    category: 'Pizzeria & Rosticceria',
    tasteType: 'salato',
    regionalOrigin: 'Lazio (Roma)',
    certifyingBody: 'Tradizione della pizza in teglia alla romana',
    documentReference: 'Disciplinare tecnico A.P.R. & tradizione della pizza in teglia romana',
    officialUrl: 'https://www.associazionepizzaromana.com/disciplinare-pizza-in-teglia/',
    imageUrl: photo('03_teglia-romana.webp'),
    shortDescription: 'Croccante alla base, sofficissima e alveolata come una nuvola all\'interno. Alta idratazione (75-85%), lunga maturazione in frigo (24-72h) e stesura a cuscinetto d\'aria.',
    historyAndTradition: 'Evoluzione della storica pizza a taglio dei fornai romani degli anni \'50. Rivoluzionata negli anni \'90 con l\'uso di farine forti, alta idratazione e lievitazioni di oltre 48 ore in teglia di ferro blu.',
    festivalsAndCelebrations: 'Campionato della Pizza in Teglia alla Romana, Eventi Golosaria Roma.',
    timeSlots: [
      {
        hours: 24,
        fridgeHours: 18,
        label: '24 Ore (Mista Frigo 4°C)',
        isOfficialRecommended: false,
        type: 'recommended',
        description: 'Adatta per farine di media forza (W 280-300).'
      },
      {
        hours: 48,
        fridgeHours: 42,
        label: '48 Ore (Canone Ufficiale Frigo)',
        isOfficialRecommended: true,
        type: 'recommended',
        description: 'La maturazione classica: glutine rilassato, alveoli ampi e base croccante.'
      },
      {
        hours: 72,
        fridgeHours: 66,
        label: '72 Ore (Super Maturazione)',
        isOfficialRecommended: false,
        type: 'slow_maturation',
        description: 'Per farine tecniche molto forti (W 320-350).'
      }
    ],
    flourRecommendations: {
      flourTypes: ['Farina di grano tenero Tipo 0 o 1 di forza', 'Farina Manitoba da taglio'],
      wStrength: 'W 260 - 350',
      plRatio: 'P/L 0.55 - 0.65',
      proteinPercent: '13.5% - 14.5%',
      notes: 'Fondamentale per assorbire fino all\'85% di idratazione senza cedere e formare una maglia glutinica tenace ed estensibile.'
    },
    wholeWheatSupport: {
      allowedInOriginal: true,
      statusLabel: 'Pienamente ammessa e apprezzata nella tradizione romana',
      advice: 'La teglia romana integrale o multicereali è un classico dei forni della Capitale. Porta l\'idratazione all\'82-85% e lascia riposare l\'impasto con un\'autolisi iniziale di 60 minuti a 18°C.',
      hydrationDeltaPct: 5.0,
      suggestedW: 'W 320 - 350'
    },
    missingFlourAdvice: 'Per l\'80% di idratazione una farina debole fallirà irrimediabilmente producendo un impasto liquido. Se non hai farina forte, riduci l\'idratazione al 68-70% ed esegui pieghe di rinforzo in teglia ogni 30 minuti.',
    limits: {
      hydrationMin: 72.0,
      hydrationMax: 88.0,
      hydrationDefault: 80.0,
      saltMin: 2.0,
      saltMax: 2.6,
      saltDefault: 2.2,
      fatMin: 1.5,
      fatMax: 3.5,
      fatDefault: 2.5,
      fatType: 'evo',
      typicalBallWeightMin: 450,
      typicalBallWeightMax: 700,
      typicalBallWeightDefault: 660,
      isYeastFree: false,
      sugarMaltAllowed: true
    },
    baking: {
      ovenType: 'Forno statico ad alta temperatura con teglia in ferro blu ben brunita (30x40 cm)',
      targetTempCelsius: 300,
      timeSecondsMin: 600,
      timeSecondsMax: 780,
      notes: 'Forno elettrico 300–350°C (A.P.R.): prima fase sul fondo del forno per creare la crosta croccante, poi spostamento a metà altezza per asciugare la mollica.'
    },
    sensoryProfile: {
      visualAppearance: 'Rettangolo dorato con base scura biscottata e non unta. Cornice gonfia e mollica zeppa di caverne e grandi alveoli verticali.',
      biteAndTexture: 'Effetto sonoro ("crunch") inequivocabile al taglio e al primo morso, che lascia subito spazio a una morbidezza eterea.',
      aromaAndFlavour: 'Profumo di olio extravergine tostato a contatto con il ferro blu e aroma di grano maturo.'
    },
    videoTutorials: [
      {
        title: 'Pizza in Teglia ad Alta Idratazione: Pieghe e Stesura',
        channel: 'Gabriele Bonci',
        url: 'https://www.youtube.com/watch?v=kY6fA8jOq_s',
        notes: 'La stesura delicata con i polpastrelli dal basso verso l\'alto senza schiacciare le bolle d\'aria.'
      }
    ]
  },

  'pinsa-romana': {
    id: 'pinsa-romana',
    name: 'Pinsa Romana Originale',
    category: 'Pizzeria & Rosticceria',
    tasteType: 'salato',
    regionalOrigin: 'Lazio (Roma)',
    certifyingBody: 'Associazione Originale Pinsa Romana (AOPR)',
    documentReference: 'Disciplinare dell’Associazione Originale Pinsa Romana (marchio registrato)',
    officialYear: '2001',
    officialUrl: 'https://www.pinsaromana.info',
    imageUrl: photo('04_pinsa-romana.webp'),
    shortDescription: 'Forma ovale allungata dal latino "pinsere" (schiacciare). Miscela di frumento, soia e riso con idratazione all\'80% e lunga maturazione.',
    historyAndTradition: 'Ispirata alle antiche focacce delle popolazioni rurali fuori le mura di Roma, reinventata nel 2001 da Corrado Di Marco che ha brevettato il mix farina frumento-soia-riso.',
    festivalsAndCelebrations: 'Pinsa Festival Roma, Eventi AOPR Internazionali.',
    timeSlots: [
      {
        hours: 24,
        fridgeHours: 18,
        label: '24 Ore (Minimo Disciplinare)',
        isOfficialRecommended: false,
        type: 'recommended',
        description: 'Fermentazione minima consentita dall\'AOPR.'
      },
      {
        hours: 48,
        fridgeHours: 42,
        label: '48 Ore (Tempo Ideale AOPR)',
        isOfficialRecommended: true,
        type: 'recommended',
        description: 'Maturazione a 4°C che rilassa il glutine e valorizza la croccantezza data dal riso.'
      },
      {
        hours: 72,
        fridgeHours: 66,
        label: '72 Ore (Maturazione Estesa)',
        isOfficialRecommended: false,
        type: 'slow_maturation',
        description: 'Maturazione estrema consigliata per degustazioni professionali.'
      }
    ],
    flourRecommendations: {
      flourTypes: ['Mix certificato Pinsa: Frumento tenero di forza, Farina di Soia, Farina di Riso'],
      wStrength: 'W 340 - 380',
      plRatio: 'P/L 0.60',
      proteinPercent: '13.5% - 15.0%',
      notes: 'La soia apporta friabilità e struttura; il riso trattiene l\'acqua in cottura rendendo l\'interno morbido e la superficie croccante.'
    },
    wholeWheatSupport: {
      allowedInOriginal: true,
      statusLabel: 'Ammessa come variante pinsa multicereali/integrale AOPR',
      advice: 'Il disciplinare AOPR prevede la linea "Pinsa Integrale" arricchita con crusca e germe di grano tostato.',
      hydrationDeltaPct: 3.5,
      suggestedW: 'W 330'
    },
    missingFlourAdvice: 'Senza farina di riso e soia otterrai una teglia romana, non una Pinsa. Puoi aggiungere in casa 15g di farina di riso e 10g di farina di soia tostata ogni 100g di farina 0 di forza.',
    limits: {
      hydrationMin: 75.0,
      hydrationMax: 85.0,
      hydrationDefault: 80.0,
      saltMin: 2.0,
      saltMax: 2.5,
      saltDefault: 2.2,
      fatMin: 1.5,
      fatMax: 2.5,
      fatDefault: 2.0,
      fatType: 'evo',
      typicalBallWeightMin: 230,
      typicalBallWeightMax: 250,
      typicalBallWeightDefault: 250,
      isYeastFree: false,
      sugarMaltAllowed: false
    },
    baking: {
      ovenType: 'Forno statico o ventilato ad alta temperatura con pietra refrattaria',
      targetTempCelsius: 300,
      timeSecondsMin: 300,
      timeSecondsMax: 420,
      notes: 'Spolvero tassativo solo ed esclusivamente con farina di riso per garantire scivolamento e friabilità.'
    },
    sensoryProfile: {
      visualAppearance: 'Forma allungata ovale (circa 35x20 cm), superficie solcata dai polpastrelli, bordi dorati e croccanti.',
      biteAndTexture: 'Molto croccante all\'esterno, soffice e ben alveolata all\'interno.',
      aromaAndFlavour: 'Profumo delicato di riso tostato e nocciola, mai acido né pesante.'
    },
    videoTutorials: [
      {
        title: 'Formatura e Stesura della Pinsa Romana con Spolvero di Riso',
        channel: 'AOPR Accademia',
        url: 'https://www.youtube.com/watch?v=FjS6o9gC9xk',
        notes: 'Come creare l\'ovale perfetto senza sgonfiare l\'impasto.'
      }
    ]
  },

  'tonda-romana': {
    id: 'tonda-romana',
    name: 'Pizza Tonda Romana (Scrocchiarella)',
    category: 'Pizzeria & Rosticceria',
    tasteType: 'salato',
    regionalOrigin: 'Lazio (Roma)',
    certifyingBody: 'Tradizione romana',
    documentReference: 'Disciplinare tecnico A.P.R. (Pizza Tonda al matterello) & tradizione romana',
    officialUrl: 'https://associazionepizzaromana.com/disciplinare/',
    imageUrl: photo('05_tonda-romana.webp'),
    shortDescription: 'Pizza tonda al piatto dal diametro di circa 33 cm, bassa e croccante, stesa con il matterello. Impasto diretto a idratazione del 55% con olio extravergine d’oliva.',
    historyAndTradition: 'Pizza tonda al piatto tradizionale delle pizzerie e trattorie romane, codificata anche dal disciplinare tecnico dell’Associazione Pizza Romana (A.P.R.) come pizza tonda al matterello.',
    festivalsAndCelebrations: 'Feste e rassegne della Pizza Romana nei rioni storici di Roma.',
    timeSlots: [
      {
        hours: 8,
        fridgeHours: 0,
        label: '8 Ore (Tradizionale Ambiente)',
        isOfficialRecommended: false,
        type: 'recommended',
        description: 'Lievitazione diretta tradizionale per consumo in giornata.'
      },
      {
        hours: 24,
        fridgeHours: 18,
        label: '24 Ore (Frigo 4°C per Friabilità)',
        isOfficialRecommended: true,
        type: 'recommended',
        description: 'Secondo il disciplinare A.P.R.: dopo ~20 minuti di riposo iniziale, i panetti da 170–190 g maturano in frigorifero per almeno 24 ore.'
      }
    ],
    flourRecommendations: {
      flourTypes: ['Farina di grano tenero Tipo 00 o 0'],
      wStrength: 'W 260 - 350',
      plRatio: 'Non specificato',
      proteinPercent: 'Non specificato',
      notes: 'Il disciplinare A.P.R. indica farina tipo 00 o 0 con W 260–350, con eventuale aggiunta di circa il 10% di farina integrale o ai cereali per un gusto più deciso.'
    },
    wholeWheatSupport: {
      allowedInOriginal: true,
      statusLabel: 'Ammessa al ~10% per kg di farina (A.P.R.)',
      advice: 'Secondo il disciplinare A.P.R., alcuni pizzaioli inseriscono circa il 10% di farina integrale o ai cereali per kg di farina.',
      hydrationDeltaPct: 2.0,
      suggestedW: 'W 260 - 350'
    },
    missingFlourAdvice: 'Usa una farina tipo 00 o 0 (W 260–350 secondo A.P.R.), evitando impasti troppo tenaci che oppongano resistenza alla stesura sottile con il matterello.',
    limits: {
      hydrationMin: 55.0,
      hydrationMax: 59.0,
      hydrationDefault: 55.0,
      saltMin: 2.0,
      saltMax: 3.0,
      saltDefault: 2.5,
      fatMin: 2.0,
      fatMax: 3.0,
      fatDefault: 2.5,
      fatType: 'evo',
      typicalBallWeightMin: 170,
      typicalBallWeightMax: 190,
      typicalBallWeightDefault: 180,
      isYeastFree: false,
      sugarMaltAllowed: true
    },
    baking: {
      ovenType: 'Forno a legna o elettrico su piano refrattario',
      targetTempCelsius: 340,
      timeSecondsMin: 120,
      timeSecondsMax: 150,
      notes: 'Cottura in forno a legna o elettrico a 320–350°C per circa 2 minuti (disciplinare A.P.R.) fino a ottenere una base sottile e croccante.'
    },
    sensoryProfile: {
      visualAppearance: 'Disco piatto dal diametro di circa 33 cm, privo di cornicione pronunciato e con bordi dorati e friabili.',
      biteAndTexture: 'Bassa e croccante (scrocchiarella), friabile al morso.',
      aromaAndFlavour: 'Gusto biscottato di grano cotto e olio extravergine d’oliva.'
    },
    videoTutorials: [
      {
        title: 'Pizza Romana Scrocchiarella: La Tecnica al Mattarello',
        channel: 'Italia Squisita (Maestro Jacopo Mercuro)',
        url: 'https://www.youtube.com/watch?v=kY6fA8jOq_s',
        notes: 'La stesura a mattarello per un disco uniforme di circa 33 cm.'
      }
    ]
  },

  'padellino-torinese': {
    id: 'padellino-torinese',
    name: 'Pizza al Padellino Torinese',
    category: 'Pizzeria & Rosticceria',
    tasteType: 'salato',
    regionalOrigin: 'Piemonte (Torino)',
    certifyingBody: 'Tradizione gastronomica torinese',
    documentReference: 'Tradizione Storica della Pizza al Tegamino di Torino',
    imageUrl: photo('06_padellino-torinese.webp'),
    shortDescription: 'La celebre pizza cotta nei tegamini d\'alluminio o ferro uniti d\'olio a Torino. Doppia lievitazione direttamente nel padellino, fondo tostato e fritto, cuore morbidissimo.',
    historyAndTradition: 'Nata a Torino negli anni \'30 per velocizzare il servizio e consentire una cottura uniforme nei forni elettrici dell\'epoca. Tipica l\'abbinata torinese con una farinata di ceci.',
    festivalsAndCelebrations: 'Torino Street Food Festival, Giornata della Pizza Sabauda.',
    timeSlots: [
      {
        hours: 8,
        fridgeHours: 0,
        label: '8 Ore (Diretto diurno)',
        isOfficialRecommended: false,
        type: 'recommended',
        description: 'Impasto al mattino, formatura dei panetti nei padellini unti, lievitazione e cottura alla sera.'
      },
      {
        hours: 24,
        fridgeHours: 18,
        label: '24 Ore (Mista Frigo per Sofficità)',
        isOfficialRecommended: true,
        type: 'recommended',
        description: 'Maturazione equilibrata per ottenere una mollica soffice, leggera e ben sviluppata.'
      }
    ],
    flourRecommendations: {
      flourTypes: ['Farina di grano tenero Tipo 0 o 1'],
      wStrength: 'W 260 - 280',
      plRatio: 'P/L 0.55',
      proteinPercent: '12.0% - 13.0%',
      notes: 'Farina di media forza equilibrata per sostenere la seconda lievitazione distesa nel padellino.'
    },
    wholeWheatSupport: {
      allowedInOriginal: true,
      statusLabel: 'Ammessa fino al 50%',
      advice: 'La versione rustica con farina macinata a pietra è molto diffusa nei locali storici torinesi.',
      hydrationDeltaPct: 3.0,
      suggestedW: 'W 270'
    },
    missingFlourAdvice: 'Una normale farina 0 da supermercato va benissimo. Assicurati solo di ungere generosamente il fondo del padellino con olio EVO o strutto per l\'effetto fritto-croccante.',
    limits: {
      hydrationMin: 62.0,
      hydrationMax: 70.0,
      hydrationDefault: 65.0,
      saltMin: 2.0,
      saltMax: 2.6,
      saltDefault: 2.2,
      fatMin: 2.5,
      fatMax: 5.0,
      fatDefault: 3.5,
      fatType: 'both',
      typicalBallWeightMin: 180,
      typicalBallWeightMax: 260,
      typicalBallWeightDefault: 230,
      isYeastFree: false,
      sugarMaltAllowed: true
    },
    baking: {
      ovenType: 'Forno statico o ventilato con padellini di alluminio o ferro da 22-24 cm',
      targetTempCelsius: 250,
      timeSecondsMin: 500,
      timeSecondsMax: 900,
      notes: 'L\'olio sul fondo del tegamino sfrigola durante la cottura, rendendo la base dorata e croccante mentre la cupola resta soffice.'
    },
    sensoryProfile: {
      visualAppearance: 'Forma rotonda perfetta delimitata dal bordo del padellino. Fondo dorato intenso, bordo alto e morbido.',
      biteAndTexture: 'Fondo croccante che sgranocchia, interno soffice e alto circa 1.5 cm come un panino morbido.',
      aromaAndFlavour: 'Profumo avvolgente di olio tostato e pomodoro ristretto.'
    },
    videoTutorials: [
      {
        title: 'La Vera Pizza al Padellino Torinese: Ricetta e Tecnica',
        channel: 'Torino Golosa',
        url: 'https://www.youtube.com/watch?v=kY6fA8jOq_s',
        notes: 'La lievitazione finale direttamente nel padellino unto.'
      }
    ]
  },

  'rosticceria-siciliana': {
    id: 'rosticceria-siciliana',
    name: 'Rosticceria Siciliana & Calzoni al Forno',
    category: 'Pizzeria & Rosticceria',
    tasteType: 'salato',
    regionalOrigin: 'Sicilia (Palermo / Catania)',
    certifyingBody: 'Tradizione artigianale della rosticceria siciliana',
    documentReference: 'Ricetta tradizionale della rosticceria siciliana al forno',
    imageUrl: photo('07_rosticceria-siciliana.webp'),
    shortDescription: 'L\'iconico impasto semidolce e vellutato con strutto e zucchero: la base di calzoni, ravazzate con ragù, rollò con wurstel e pizzette di rosticceria.',
    historyAndTradition: 'Nato nei bar e panifici storici palermitani all\'inizio del Novecento. È il cardine della cultura del pezzo caldo siciliano.',
    festivalsAndCelebrations: 'Festa di Santa Rosalia (Palermo), Notte Bianca dello Street Food Catanese.',
    timeSlots: [
      {
        hours: 4,
        fridgeHours: 0,
        label: '4 Ore (Canone da Forno)',
        isOfficialRecommended: true,
        type: 'recommended',
        description: 'La fermentazione classica dei rosticceri: puntata breve e appretto dopo la chiusura del pezzo.'
      },
      {
        hours: 12,
        fridgeHours: 8,
        label: '12 Ore (Maturazione Controllata)',
        isOfficialRecommended: false,
        type: 'slow_maturation',
        description: 'Maturazione controllata al freddo per una mollica uniforme e sapore più sviluppato.'
      }
    ],
    flourRecommendations: {
      flourTypes: ['Farina di grano tenero Tipo 0 o 00', 'Semola rimacinata al 20% opzionale'],
      wStrength: 'W 240 - 270',
      plRatio: 'P/L 0.50',
      proteinPercent: '11.5% - 12.5%',
      notes: 'Deve incordare bene nonostante la presenza di strutto e zucchero senza diventare gommosa.'
    },
    wholeWheatSupport: {
      allowedInOriginal: false,
      statusLabel: 'Sconsigliata per tradizione',
      advice: 'La morbidezza setosa tipica del pezzo di rosticceria richiede farina bianca raffinata; l\'integrale renderebbe il boccone asciutto.',
      hydrationDeltaPct: 2.0,
      suggestedW: 'W 260'
    },
    missingFlourAdvice: 'Lo strutto è l\'ingrediente chiave: se lo sostituisci con l\'olio EVO perderai la tipica scioglievolezza al palato.',
    limits: {
      hydrationMin: 48.0,
      hydrationMax: 56.0,
      hydrationDefault: 52.0,
      saltMin: 1.8,
      saltMax: 2.2,
      saltDefault: 2.0,
      fatMin: 8.0,
      fatMax: 12.0,
      fatDefault: 10.0,
      fatType: 'strutto',
      typicalBallWeightMin: 80,
      typicalBallWeightMax: 150,
      typicalBallWeightDefault: 110,
      isYeastFree: false,
      sugarMaltAllowed: true,
      extraIngredients: [
        { id: 'zucchero', minPct: 5, maxPct: 12, defaultPct: 8 },
      ],
    },
    baking: {
      ovenType: 'Forno statico o ventilato su teglia con carta forno',
      targetTempCelsius: 200,
      timeSecondsMin: 900,
      timeSecondsMax: 1200,
      notes: 'Spennellare con tuorlo d\'uovo e latte e cospargere con semi di sesamo prima di infornare.'
    },
    sensoryProfile: {
      visualAppearance: 'Pezzi lucidi e dorati in superficie, cosparsi di semi di sesamo (giuggiulena).',
      biteAndTexture: 'Mollica morbidissima, vellutata e scioglievole come una brioche salata.',
      aromaAndFlavour: 'Contrasto tra la leggera dolcezza dello zucchero e la sapidità del ripieno di prosciutto e mozzarella o ragù.'
    },
    videoTutorials: [
      {
        title: 'Impasto Unico per Tutta la Rosticceria Siciliana',
        channel: 'Cucina Siciliana DOC',
        url: 'https://www.youtube.com/watch?v=kY6fA8jOq_s',
        notes: 'L\'inserimento graduale dello strutto e la formatura dei calzoni.'
      }
    ]
  },

  'focaccia-genovese': {
    id: 'focaccia-genovese',
    name: 'Focaccia Genovese Classica (Fügassa)',
    category: 'Focacce & Pani Regionali',
    tasteType: 'salato',
    regionalOrigin: 'Liguria (Genova)',
    certifyingBody: 'Tradizione genovese (PAT Liguria)',
    documentReference: 'Scheda PAT Liguria (Focaccia) & ricetta tecnica Unioncamere Liguria',
    officialUrl: 'https://www.agriligurianet.it/it/vetrina/prodotti-e-produzioni/pane-pasta-dolci-e-focacce/prodotti-tipici-focaccia/item/261-focaccia.html',
    imageUrl: photo('08_focaccia-genovese.webp'),
    shortDescription: 'La fügassa ligure censita tra i PAT della Liguria: impasto a base di farina 00 rinforzata, acqua (55%), olio EVO (5% nell’impasto più olio per teglia e salamoia), sale marino ed estratto di malto, con tipiche fossette.',
    historyAndTradition: 'Alimento simbolo della Liguria dalle radici medievali e rinascimentali; a Genova il vescovo Matteo Gambaro vietò il consumo di focaccia e vino durante le funzioni funebri (scheda PAT Agriligurianet).',
    festivalsAndCelebrations: 'Feste popolari e rassegne dei forni tradizionali in Liguria.',
    timeSlots: [
      {
        hours: 6,
        fridgeHours: 0,
        label: '6 Ore (Tradizionale a Fasi Ligure)',
        isOfficialRecommended: true,
        type: 'recommended',
        description: 'Sequenza tradizionale Unioncamere Liguria: 30 min riposo con piega a fagotto in 4 lembi, 30 min dopo pezzatura, 20 min in teglia prima di spianare, spruzzatura d’acqua, sale marino, olio EVO, fossette con i polpastrelli e lievitazione finale prima di infornare.'
      },
      {
        hours: 18,
        fridgeHours: 12,
        label: '18 Ore (Frigo per Sapore Intenso)',
        isOfficialRecommended: false,
        type: 'slow_maturation',
        description: 'Variante con riposo in frigorifero a 4°C per esaltare gli aromi dell’olio extravergine e del malto.'
      }
    ],
    flourRecommendations: {
      flourTypes: ['Farina di grano tenero Tipo 00 rinforzata'],
      wStrength: 'Non specificato',
      plRatio: 'Non specificato',
      proteinPercent: 'Non specificato',
      notes: 'La scheda tecnica Unioncamere Liguria indica farina di grano tenero tipo 00 rinforzata (senza valori numerici W o P/L dichiarati).'
    },
    wholeWheatSupport: {
      allowedInOriginal: false,
      statusLabel: 'Non prevista nella ricetta tradizionale tipo 00',
      advice: 'La ricetta tradizionale ligure impiega farina tipo 00 rinforzata; per varianti casalinghe integrali occorre aumentare leggermente l’acqua per compensare la crusca.',
      hydrationDeltaPct: 4.0,
      suggestedW: 'Non specificato'
    },
    missingFlourAdvice: 'Usa farina tipo 00 rinforzata, olio extravergine d’oliva (5% nell’impasto più la quota per teglia e salamoia) ed estratto di malto.',
    limits: {
      hydrationMin: 55.0,
      hydrationMax: 65.0,
      hydrationDefault: 55.0,
      saltMin: 2.0,
      saltMax: 2.6,
      saltDefault: 2.0,
      fatMin: 5.0,
      fatMax: 10.0,
      fatDefault: 5.0,
      fatType: 'evo',
      typicalBallWeightMin: 450,
      typicalBallWeightMax: 1000,
      typicalBallWeightDefault: 600,
      isYeastFree: false,
      sugarMaltAllowed: true
    },
    baking: {
      ovenType: 'Forno statico o ventilato con teglia unta d’olio EVO (standard 40×60 cm da 1 kg)',
      targetTempCelsius: 230,
      timeSecondsMin: 1080,
      timeSecondsMax: 1200,
      notes: 'Cottura a 230°C per 18–20 minuti (scheda tecnica Unioncamere Liguria), dopo aver irrorato la superficie con acqua, sale marino di grana media e olio EVO e formato le fossette prima dell’ultima lievitazione.'
    },
    sensoryProfile: {
      visualAppearance: 'Superficie dorata/ambrata con fossette umettate dalla salamoia di acqua, olio EVO e grani di sale.',
      biteAndTexture: 'Fondo croccante nell’olio e interno morbido ed elastico con alveoli ben distribuiti.',
      aromaAndFlavour: 'Profumo netto di olio extravergine d’oliva e crosta dorata con nota sapida nelle fossette.'
    },
    videoTutorials: [
      {
        title: 'Focaccia Genovese: La Vera Salamoia e le Fossette a Tre Dita',
        channel: 'Maestri Panificatori Liguri',
        url: 'https://www.youtube.com/watch?v=kY6fA8jOq_s',
        notes: 'Come praticare le fossette con i polpastrelli senza bucare la pastella.'
      }
    ]
  },

  'focaccia-recco': {
    id: 'focaccia-recco',
    name: 'Focaccia di Recco col Formaggio IGP',
    category: 'Focacce & Pani Regionali',
    tasteType: 'salato',
    regionalOrigin: 'Liguria (Golfo Paradiso)',
    certifyingBody: 'Consorzio della Focaccia di Recco col Formaggio IGP',
    documentReference: 'Disciplinare di Produzione Focaccia di Recco col Formaggio IGP Reg. UE n. 39/2015',
    officialYear: '2015',
    officialUrl: 'https://www.focacciadirecco.it',
    imageUrl: photo('09_focaccia-recco.webp'),
    shortDescription: 'Due sfoglie sottili senza lievito (altezza ai bordi inferiore a 1 cm) che racchiudono formaggio fresco a pasta molle da latte vaccino fresco pastorizzato.',
    historyAndTradition: 'Tradizione ricondotta al tempo delle invasioni saracene; citata nel 1875 da L. T. Belgrano (scribilta), diffusa nella festa di Ognissanti e dai ristoratori di Recco dall’inizio del Novecento ("un soldo al pezzo"). IGP dal 2015 (Reg. UE n. 39/2015).',
    festivalsAndCelebrations: 'Festa della focaccia (dal 1955 nell’ultima settimana del mese di maggio).',
    timeSlots: [
      {
        hours: 0.5,
        fridgeHours: 0,
        label: '30 Minuti (Minimo Disciplinare IGP)',
        isOfficialRecommended: true,
        type: 'recommended',
        description: 'Senza lievito: riposo di almeno 30 minuti a temperatura ambiente, coperto da un telo di tessuto naturale o in appositi contenitori alimentari.'
      }
    ],
    flourRecommendations: {
      flourTypes: ['Farina di grano tenero o farina tipo Manitoba'],
      wStrength: 'W > 300',
      plRatio: 'P/L ≥ 0,50',
      proteinPercent: 'Non specificato',
      notes: 'Il disciplinare IGP prevede farina di grano tenero con W > 300 e P/L non inferiore a 0,50, o in alternativa farina Manitoba.'
    },
    wholeWheatSupport: {
      allowedInOriginal: false,
      statusLabel: 'Severamente vietata dal disciplinare IGP',
      advice: 'Il disciplinare di Recco IGP prevede farina di grano tenero raffinata o Manitoba, poiché la crusca spezzerebbe la sfoglia inferiore al millimetro.',
      hydrationDeltaPct: 0,
      suggestedW: 'W > 300'
    },
    missingFlourAdvice: 'Usa farina di grano tenero W > 300 (P/L ≥ 0,50) o farina Manitoba. Il formaggio fresco a pasta molle da latte vaccino pastorizzato deve sostenere la cottura senza filare o rilasciare siero.',
    limits: {
      hydrationMin: 50.0,
      hydrationMax: 58.0,
      hydrationDefault: 53.0,
      saltMin: 1.5,
      saltMax: 2.2,
      saltDefault: 1.8,
      fatMin: 6.0,
      fatMax: 10.0,
      fatDefault: 8.0,
      fatType: 'evo',
      typicalBallWeightMin: 200,
      typicalBallWeightMax: 400,
      typicalBallWeightDefault: 300,
      isYeastFree: true,
      sugarMaltAllowed: false,
      extraIngredients: [
        { id: 'formaggio', minPct: 100, maxPct: 300, defaultPct: 200 },
      ],
    },
    baking: {
      ovenType: 'Forno statico ad alta temperatura con teglie unte di olio EVO (o su disco di legno)',
      targetTempCelsius: 300,
      timeSecondsMin: 240,
      timeSecondsMax: 480,
      notes: 'Cottura a 270–320°C per 4–8 minuti (parte inferiore del forno più calda della superiore), fino a doratura con bolle o striature marroni. Escluso ogni trattamento di pre-cottura, surgelazione o congelazione.'
    },
    sensoryProfile: {
      visualAppearance: 'Superficie irregolare dorata con bolle o striature marrone scuro; parte inferiore giallo ambrato, fori di sfogo vapore e farcitura cremosa.',
      biteAndTexture: 'Friabile nella parte superiore e morbida all’interno, con formaggio sciolto di consistenza cremosa.',
      aromaAndFlavour: 'Sentore di pane appena cotto con profumi riconducibili al latte e al formaggio dolce dalla leggera nota acidula.'
    },
    videoTutorials: [
      {
        title: 'Come Tirare la Sfoglia al Velo per la Focaccia di Recco IGP',
        channel: 'Consorzio Focaccia di Recco',
        url: 'https://www.youtube.com/watch?v=kY6fA8jOq_s',
        notes: 'La roteazione con il dorso delle mani senza usare il mattarello.'
      }
    ]
  },

  'focaccia-barese': {
    id: 'focaccia-barese',
    name: 'Focaccia Barese Tradizionale',
    category: 'Focacce & Pani Regionali',
    tasteType: 'salato',
    regionalOrigin: 'Puglia (Bari)',
    certifyingBody: 'Tradizione barese',
    documentReference: 'Ricetta tradizionale della focaccia barese (PAT Puglia)',
    officialUrl: 'https://www.patpuglia.it/scheda_prodotto.php?id=57',
    imageUrl: photo('10_focaccia-barese.webp'),
    shortDescription: 'La specialità pugliese: impasto con semola rimacinata di grano duro e patata lessa schiacciata nell\'impasto, cotta in teglia con pomodori freschi spaccati a mano, olive e origano.',
    historyAndTradition: 'Nella tradizione pugliese veniva stesa in teglia nei forni prima della cottura del pane quotidiano per sfruttarne il calore iniziale.',
    festivalsAndCelebrations: 'Festa di San Nicola a Bari, Sagra della Focaccia a Rutigliano.',
    timeSlots: [
      {
        hours: 4,
        fridgeHours: 0,
        label: '4 Ore (Tradizionale Fornai Baresi)',
        isOfficialRecommended: true,
        type: 'recommended',
        description: 'La fermentazione classica a temperatura ambiente calda tipica pugliese.'
      },
      {
        hours: 12,
        fridgeHours: 8,
        label: '12 Ore (Mista Frigo)',
        isOfficialRecommended: false,
        type: 'slow_maturation',
        description: 'Asciuga la mollica e aumenta la croccantezza del fondo unto.'
      }
    ],
    flourRecommendations: {
      flourTypes: ['50% Semola Rimacinata di Grano Duro Pugliese', '50% Farina di Grano Tenero Tipo 0'],
      wStrength: 'W 240 - 270',
      plRatio: 'P/L 0.80',
      proteinPercent: '12.0% - 13.0%',
      notes: 'La semola conferisce aroma tostato e colore dorato; la patata lessa rende la mollica morbida e umida.'
    },
    wholeWheatSupport: {
      allowedInOriginal: true,
      statusLabel: 'Ammessa con semola integrale Senatore Cappelli',
      advice: 'L\'uso di semola integrale di grano duro Senatore Cappelli è una variante tradizionale molto apprezzata.',
      hydrationDeltaPct: 3.0,
      suggestedW: 'W 250'
    },
    missingFlourAdvice: 'Nella ricetta tradizionale si aggiunge patata lessa schiacciata nell\'impasto (dose indicativa 18% sulla farina, regolabile a piacere).',
    limits: {
      hydrationMin: 65.0,
      hydrationMax: 78.0,
      hydrationDefault: 70.0,
      saltMin: 2.0,
      saltMax: 2.6,
      saltDefault: 2.2,
      fatMin: 4.0,
      fatMax: 8.0,
      fatDefault: 6.0,
      fatType: 'evo',
      typicalBallWeightMin: 400,
      typicalBallWeightMax: 700,
      typicalBallWeightDefault: 500,
      isYeastFree: false,
      sugarMaltAllowed: true,
      extraIngredients: [
        { id: 'patate', minPct: 10, maxPct: 25, defaultPct: 18 },
      ],
    },
    baking: {
      ovenType: 'Forno statico caldissimo con teglia rotonda in ferro o alluminio pesante da 32-34 cm',
      targetTempCelsius: 250,
      timeSecondsMin: 1200,
      timeSecondsMax: 1500,
      notes: 'Cuocere a 250°C per 20–25 minuti. I pomodorini vanno spaccati con le mani direttamente sopra l\'impasto per raccoglierne succhi e semi.'
    },
    sensoryProfile: {
      visualAppearance: 'Superficie rossa e variegata con pomodorini schiacciati, olive nere e granelli di sale.',
      biteAndTexture: 'Fondo croccante e dorato nell\'olio, cuore morbido e soffice grazie alla patata.',
      aromaAndFlavour: 'Profumo rustico di grano duro tostato, olio pugliese e origano.'
    },
    videoTutorials: [
      {
        title: 'La Vera Focaccia Barese con Patata e Semola Rimacinata',
        channel: 'Sapori di Puglia',
        url: 'https://www.youtube.com/watch?v=kY6fA8jOq_s',
        notes: 'La spaccatura a mano dei pomodorini e la lievitazione in teglia.'
      }
    ]
  },

  'sfincione-palermitano': {
    id: 'sfincione-palermitano',
    name: 'Sfincione Tradizionale Palermitano',
    category: 'Focacce & Pani Regionali',
    tasteType: 'salato',
    regionalOrigin: 'Sicilia (Palermo)',
    certifyingBody: 'Tradizione palermitana (PAT Sicilia)',
    documentReference: 'Scheda identificativa PAT Sicilia (XXIV Aggiornamento) — Sfincione',
    officialUrl: 'https://www.regione.sicilia.it/system/files/2024-04/Schede%20PAT%20Sicilia%20XXIV%20aggiornamento.odt',
    imageUrl: photo('11_sfincione-palermitano.webp'),
    shortDescription: 'Focaccia alta, soffice e spugnosa (dal latino "spongia"), censita tra i PAT della Regione Siciliana: pasta a base di farina di grano duro condita prima della cottura con salsa di pomodoro e cipolle, acciughe, caciocavallo, origano e pangrattato tostato.',
    historyAndTradition: 'Secondo la tradizione raccolta nella scheda PAT della Regione Siciliana, fu ideato dalle suore del Monastero di San Vito a Palermo per le festività e diffuso poi in tutto il Palermitano e in Sicilia.',
    festivalsAndCelebrations: 'Feste popolari e sagre dedicate allo sfincione nel Palermitano.',
    timeSlots: [
      {
        hours: 6,
        fridgeHours: 0,
        label: '6 Ore (Tradizionale Palermitano)',
        isOfficialRecommended: true,
        type: 'recommended',
        description: 'La scheda PAT prevede almeno 3 ore di lievitazione in massa fino quasi a triplicare il volume, seguite da stesura in teglia unta, condimento e riposo di 30 minuti prima di infornare.'
      },
      {
        hours: 18,
        fridgeHours: 12,
        label: '18 Ore (Lunga Fermentazione)',
        isOfficialRecommended: false,
        type: 'slow_maturation',
        description: 'Variante con riposo in frigorifero a 4°C per sviluppare maggiore estensibilità e alveolatura.'
      }
    ],
    flourRecommendations: {
      flourTypes: ['Farina di grano duro (semola rimacinata)'],
      wStrength: 'Non specificato',
      plRatio: 'Non specificato',
      proteinPercent: 'Non specificato',
      notes: 'La scheda PAT Sicilia indica farina di grano duro (senza parametri numerici di forza W, P/L o proteine).'
    },
    wholeWheatSupport: {
      allowedInOriginal: true,
      statusLabel: 'Variante con grani antichi siciliani',
      advice: 'Nelle produzioni tradizionali locali sono diffuse anche varianti con sfarinati di grani duri antichi siciliani.',
      hydrationDeltaPct: 3.5,
      suggestedW: 'Non specificato'
    },
    missingFlourAdvice: 'Incorda bene la farina di grano duro prima di aggiungere olio EVO e sale; lascia raffreddare completamente il sugo di cipolle e pomodoro prima di distribuirlo sulla pasta in teglia.',
    limits: {
      hydrationMin: 65.0,
      hydrationMax: 75.0,
      hydrationDefault: 70.0,
      saltMin: 1.8,
      saltMax: 2.4,
      saltDefault: 2.0,
      fatMin: 3.0,
      fatMax: 6.0,
      fatDefault: 4.0,
      fatType: 'evo',
      typicalBallWeightMin: 600,
      typicalBallWeightMax: 1000,
      typicalBallWeightDefault: 800,
      isYeastFree: false,
      sugarMaltAllowed: true
    },
    baking: {
      ovenType: 'Forno ventilato o statico con teglia unta d’olio EVO',
      targetTempCelsius: 200,
      timeSecondsMin: 1500,
      timeSecondsMax: 1800,
      notes: 'Secondo la scheda PAT Sicilia: stendere su teglia unta d’olio, condire con salsa di cipolle e pomodoro raffreddata, pangrattato (tostato in padella con poco olio), formaggio caciocavallo e origano, lasciare riposare 30 minuti e cuocere in forno ventilato preriscaldato a 200°C per 25–30 minuti.'
    },
    sensoryProfile: {
      visualAppearance: 'Focaccia alta e spugnosa ricoperta da salsa rossa con cipolle, formaggio e pangrattato dorato.',
      biteAndTexture: 'Morbida e spugnosa (spongiosa), ben lievitata con crosta di mollica tostata in superficie.',
      aromaAndFlavour: 'Dolcezza della cipolla stufata in equilibrio con acciughe, caciocavallo e origano.'
    },
    videoTutorials: [
      {
        title: 'Il Vero Sfincione Palermitano: Impasto Spugnoso e Condimento',
        channel: 'Palermo Food Tour',
        url: 'https://www.youtube.com/watch?v=kY6fA8jOq_s',
        notes: 'La stesura in teglia unta e la distribuzione del condimento prima della cottura.'
      }
    ]
  },

  'ciabatta-italiana': {
    id: 'ciabatta-italiana',
    name: 'Ciabatta Casereccia Tradizionale',
    category: 'Focacce & Pani Regionali',
    tasteType: 'salato',
    regionalOrigin: 'Veneto (Adria / Rovigo)',
    certifyingBody: 'Tradizione veneta (PAT Veneto — Ciabatta polesana)',
    documentReference: 'Ricetta autentica Ciabatta Polesana (Arnaldo Cavallari / Mulino Padano, 1982) & BURV Veneto PAT',
    officialYear: '1982',
    officialUrl: 'https://www.mulinopadano.it/blog/ricette/ricetta-autentica-ciabatta-polesana/',
    imageUrl: photo('12_ciabatta-italiana.webp'),
    shortDescription: 'Il pane di Adria ideato il 21 settembre 1982 da Arnaldo Cavallari (con Francesco Favaron): lavorazione al 100% con biga (idratazione al 50% per 16–22 ore), rinfresco ad alta idratazione (70% totale, senza grassi), crosta sottile e grande alveolatura.',
    historyAndTradition: 'Creata ad Adria (Rovigo) il 21 settembre 1982 da Arnaldo Cavallari — che mise a punto la farina "Tre Esse" e il metodo con biga e alta idratazione — in collaborazione con il panificatore Francesco Favaron (BURV Veneto n° 37 del 22/04/2016; Mulino Padano).',
    festivalsAndCelebrations: 'Rassegne dell’arte bianca e iniziative dedicate ai prodotti tipici veneti del Polesine.',
    timeSlots: [
      {
        hours: 18,
        fridgeHours: 0,
        label: '18 Ore (Biga 100% — Mulino Padano)',
        isOfficialRecommended: true,
        type: 'recommended',
        description: 'Metodo originale con biga al 100% (16–22 ore a 18–19°C, 70% UR), rinfresco con acqua e sale (senza sostituire l’eventuale malto diastasico con zucchero o miele), puntata 45–60 min, staglio su banco ben infarinato e appretto 45–60 min.'
      },
      {
        hours: 24,
        fridgeHours: 18,
        label: '24 Ore (Mista Frigo 4°C)',
        isOfficialRecommended: false,
        type: 'slow_maturation',
        description: 'Variante casalinga con sosta in frigorifero a 4°C per gestire comodamente i tempi di cottura.'
      }
    ],
    flourRecommendations: {
      flourTypes: ['Farina di grano tenero Tipo 0'],
      wStrength: 'Non specificato',
      plRatio: 'Non specificato',
      proteinPercent: 'Non specificato',
      notes: 'La ricetta originale Mulino Padano utilizza farina di grano tenero tipo 0 (discendente della storica Tre Esse, senza valori numerici W, P/L o proteine dichiarati).'
    },
    wholeWheatSupport: {
      allowedInOriginal: true,
      statusLabel: 'Variante casalinga rustica fino al 30%',
      advice: 'La ricetta originale polesana utilizza farina tipo 0; nelle varianti casalinghe rustiche si può tagliare fino al 20–30% aumentando gradualmente l’acqua.',
      hydrationDeltaPct: 3.5,
      suggestedW: 'Non specificato'
    },
    missingFlourAdvice: 'Con farine medie regola l’idratazione intorno al 70% e spolvera abbondantemente il piano di lavoro e la superficie dell’impasto prima dello staglio senza sgonfiare i gas.',
    limits: {
      hydrationMin: 70.0,
      hydrationMax: 84.0,
      hydrationDefault: 70.0,
      saltMin: 1.8,
      saltMax: 2.5,
      saltDefault: 2.25,
      fatMin: 0,
      fatMax: 2.0,
      fatDefault: 0,
      fatType: 'none',
      typicalBallWeightMin: 300,
      typicalBallWeightMax: 500,
      typicalBallWeightDefault: 350,
      isYeastFree: false,
      sugarMaltAllowed: true
    },
    baking: {
      ovenType: 'Forno statico con vapore su pietra refrattaria o telo/teglia',
      targetTempCelsius: 240,
      timeSecondsMin: 1500,
      timeSecondsMax: 1800,
      notes: 'Infornare con vapore a 230–240°C per circa 25–30 minuti, aprendo le valvole di tiraggio negli ultimi 5 minuti per asciugare la crosta (Mulino Padano).'
    },
    sensoryProfile: {
      visualAppearance: 'Forma schiacciata e irregolare, ben infarinata in superficie, con grande alveolatura interna.',
      biteAndTexture: 'Crosta sottile e molto croccante; mollica leggera, fragrante e ben alveolata.',
      aromaAndFlavour: 'Aroma di grano e lunga fermentazione da biga, alta digeribilità.'
    },
    videoTutorials: [
      {
        title: 'L’Autentica Ricetta della Ciabatta Polesana (Metodo Biga)',
        channel: 'Mulino Padano / Italia Squisita',
        url: 'https://www.youtube.com/watch?v=kY6fA8jOq_s',
        notes: 'Staglio in pezzature da 300–500 g senza rilavorare la pasta.'
      }
    ]
  },

  'pane-altamura-dop': {
    id: 'pane-altamura-dop',
    name: 'Pane di Altamura DOP',
    category: 'Focacce & Pani Regionali',
    tasteType: 'salato',
    regionalOrigin: 'Puglia (Altamura / Murge)',
    certifyingBody: 'Consorzio di Tutela del Pane di Altamura DOP',
    documentReference: 'Disciplinare di Produzione Pane di Altamura DOP Reg. CE n. 1291/2003',
    officialYear: '2003',
    officialUrl: 'https://eur-lex.europa.eu/legal-content/IT/TXT/?uri=CELEX:32003R1291',
    imageUrl: photo('13_pane-altamura-dop.webp'),
    shortDescription: 'Pane prodotto esclusivamente con semola rimacinata di grano duro delle varietà Appulo, Arcangelo, Duilio e Simeto (almeno 80%), acqua, sale marino e lievito madre naturale (pasta acida).',
    historyAndTradition: 'Pane ottenuto secondo l’antico sistema di lavorazione della Murgia nord-occidentale (Altamura, Gravina in Puglia, Poggiorsini, Spinazzola, Minervino Murge). Registrato DOP nel 2003 (Reg. CE n. 1291/2003).',
    timeSlots: [
      {
        hours: 6,
        fridgeHours: 0,
        label: '6 Ore (Disciplinare DOP Diretto con Pasta Madre)',
        isOfficialRecommended: true,
        type: 'recommended',
        description: 'Lievito madre al 20% ottenuto con almeno 3 rinnovi, acqua a 18°C, impasto 20 min, riposo ≥ 90 min coperto da telo di cotone, modellatura (30 min) e rimodellatura (≥ 15 min).'
      },
      {
        hours: 14,
        fridgeHours: 8,
        label: '14 Ore (Mista Notturna)',
        isOfficialRecommended: false,
        type: 'slow_maturation',
        description: 'Maturazione prolungata a freddo per sviluppare profumi intensi. Variante casalinga, non prevista dal disciplinare.'
      }
    ],
    flourRecommendations: {
      flourTypes: ['100% Semola Rimacinata di Grano Duro (Appulo, Arcangelo, Duilio, Simeto ≥ 80%)'],
      wStrength: 'Non specificato',
      plRatio: 'Non specificato',
      proteinPercent: '≥ 11% s.s.',
      notes: 'Tabella 1 Reg. CE 1291/2003: peso ettolitrico ≥ 78 kg/hl, proteine ≥ 11% s.s., ceneri < 2,2% s.s., glutine secco ≥ 9,0% s.s., indice di glutine < 80 e indice di giallo ≥ 20.'
    },
    wholeWheatSupport: {
      allowedInOriginal: false,
      statusLabel: 'Non ammessa dal disciplinare DOP',
      advice: 'Il disciplinare DOP impone semola rimacinata di grano duro secondo l\'Art. 4. Per versioni casalinghe non certificate si può usare semola integrale di grano duro.',
      hydrationDeltaPct: 3.0,
      suggestedW: 'Semola rimacinata'
    },
    missingFlourAdvice: 'Non usare farina di grano tenero: il Pane di Altamura DOP prevede esclusivamente semola rimacinata di grano duro, lievito madre al 20%, sale marino al 2% e acqua a 18°C.',
    limits: {
      hydrationMin: 58.0,
      hydrationMax: 65.0,
      hydrationDefault: 60.0,
      saltMin: 1.8,
      saltMax: 2.2,
      saltDefault: 2.0,
      fatMin: 0,
      fatMax: 0,
      fatDefault: 0,
      fatType: 'none',
      typicalBallWeightMin: 500,
      typicalBallWeightMax: 1500,
      typicalBallWeightDefault: 1000,
      isYeastFree: false,
      sugarMaltAllowed: false
    },
    baking: {
      ovenType: 'Forno a legna o a gas a riscaldamento indiretto (o a legna di quercia a riscaldamento diretto)',
      targetTempCelsius: 250,
      timeSecondsMin: 3600,
      timeSecondsMax: 3600,
      notes: 'Cottura a 250°C: primi 15 minuti a forno aperto, poi 45 minuti a bocca chiusa e infine almeno 5 minuti a bocca aperta per la fuoriuscita del vapore e l\'asciugatura della crosta.'
    },
    sensoryProfile: {
      visualAppearance: 'Pagnotta ≥ 500 g nella forma tradizionale accavallata (skuanète) o bassa (cappid d\'prèvte); crosta di almeno 3 mm e mollica giallo paglierino ad alveolazione omogenea.',
      biteAndTexture: 'Crosta spessa almeno 3 mm e croccante, mollica giallo paglierino ad alveolazione omogenea con umidità non superiore al 33%.',
      aromaAndFlavour: 'Profumo caratteristico del grano duro e della fermentazione con lievito madre.'
    },
    videoTutorials: [
      {
        title: 'Disciplinare Ufficiale Pane di Altamura DOP: Impasto e Formatura U Sckuanète',
        channel: 'Consorzio Pane di Altamura',
        url: 'https://www.youtube.com/watch?v=kY6fA8jOq_s',
        notes: 'La piegatura e il rivoltamento del pane tipico delle Murge.'
      }
    ]
  },

  'pane-matera-igp': {
    id: 'pane-matera-igp',
    name: 'Pane di Matera IGP',
    category: 'Focacce & Pani Regionali',
    tasteType: 'salato',
    regionalOrigin: 'Basilicata (Matera)',
    certifyingBody: 'Consorzio di Tutela del Pane di Matera IGP',
    documentReference: 'Disciplinare di Produzione Pane di Matera IGP (Reg. CE n. 160/2008, mod. Reg. UE n. 2018/124)',
    officialYear: '2008 / 2018',
    officialUrl: 'https://eur-lex.europa.eu/legal-content/IT/TXT/?uri=CELEX:32018R0124',
    imageUrl: photo('14_pane-matera-igp.webp'),
    shortDescription: 'Pane a forma a cornetto oppure a pane alto ottenuto con semola rimacinata e/o semolato di grano duro (almeno 20% da ecotipi locali e vecchie varietà Cappelli, Duro Lucano, Capeiti, Appulo), lievito madre (20–30%), acqua (75–85%), sale (2–3%) ed eventuale lievito compresso (0,5–1%). Marchiato "MT" prima della cottura.',
    historyAndTradition: 'Simbolo della tradizione contadina della provincia di Matera, con origini storiche documentate dal Regno di Napoli e forni pubblici ottocenteschi in cui ogni famiglia imprimeva il proprio marchio sul pane prima dell’infornata. Registrato IGP nel 2008 e aggiornato dal Reg. UE n. 2018/124.',
    festivalsAndCelebrations: 'Festa della Bruna a Matera (2 luglio), Sagra del Pane nei rioni Sassi.',
    timeSlots: [
      {
        hours: 2,
        fridgeHours: 0,
        label: '2 Ore (Disciplinare IGP Diretto con Lievito Madre)',
        isOfficialRecommended: true,
        type: 'recommended',
        description: 'Lievito madre 20–30%, impasto 25–35 min, riposo in vasca 25–35 min, preforme modellate a mano coperte da teli per 25–35 min, formatura con timbro "MT" e cottura immediata.'
      },
      {
        hours: 14,
        fridgeHours: 8,
        label: '14 Ore (Mista Notturna)',
        isOfficialRecommended: false,
        type: 'slow_maturation',
        description: 'Maturazione prolungata a freddo per sviluppare aromi complessi. Variante casalinga, non prevista dal disciplinare.'
      }
    ],
    flourRecommendations: {
      flourTypes: ['100% Semola rimacinata e/o semolato di grano duro (≥ 20% varietà locali: Cappelli, Duro Lucano, Capeiti, Appulo)'],
      wStrength: 'Non specificato',
      plRatio: 'Non specificato',
      proteinPercent: '≥ 11% s.s.',
      notes: 'Documento Unico §3.2 (Reg. UE 2018/124): proteine ≥ 11% s.s., indice di giallo ≥ 20, umidità ≤ 14,50%, ceneri ≤ 1,35% s.s. Non è ammessa semola da OGM.'
    },
    wholeWheatSupport: {
      allowedInOriginal: false,
      statusLabel: 'Non ammessa dal disciplinare IGP',
      advice: 'Il disciplinare IGP prescrive esclusivamente semola rimacinata e/o semolato di grano duro conformi ai parametri del §3.2.',
      hydrationDeltaPct: 2.0,
      suggestedW: 'Semola rimacinata / semolato'
    },
    missingFlourAdvice: 'Usa semola rimacinata e/o semolato di grano duro con lievito madre solido (20–30%); per il disciplinare è consentito anche lo 0,5–1% di lievito compresso.',
    limits: {
      hydrationMin: 75.0,
      hydrationMax: 85.0,
      hydrationDefault: 80.0,
      saltMin: 2.0,
      saltMax: 3.0,
      saltDefault: 2.5,
      fatMin: 0,
      fatMax: 0,
      fatDefault: 0,
      fatType: 'none',
      typicalBallWeightMin: 500,
      typicalBallWeightMax: 10000,
      typicalBallWeightDefault: 1000,
      isYeastFree: false,
      sugarMaltAllowed: false
    },
    baking: {
      ovenType: 'Forno a legna (essenze legnose locali) o forno a riscaldamento indiretto',
      targetTempCelsius: 250,
      timeSecondsMin: 3600,
      timeSecondsMax: 16200,
      notes: 'Il disciplinare non fissa la temperatura in °C (250°C è indicativo). Cottura da 1 ora (forme da 500 g) fino a 4 ore e 30 min (10 kg), aprendo i tiraggi o lo sportello negli ultimi 15–30 minuti per far uscire il vapore. Conservabilità fino a 7 giorni (1 kg) e 14 giorni (10 kg).'
    },
    sensoryProfile: {
      visualAppearance: 'Forma a cornetto oppure a pane alto da 500 g a 10 kg, marchiata "MT" in sommità prima della cottura, con crosta spessa almeno 3 mm.',
      biteAndTexture: 'Crosta croccante di almeno 3 mm e mollica giallo paglierino con porosità caratteristica e difforme (pori di diametro variabile).',
      aromaAndFlavour: 'Sapore e odore caratteristici di grano duro, lievito madre e cottura in forno tradizionale; conservabilità naturale prolungata (7–14 giorni).'
    },
    videoTutorials: [
      {
        title: 'I Tre Tagli della Trinità: La Formatura del Pane di Matera IGP',
        channel: 'Matera Food Culture',
        url: 'https://www.youtube.com/watch?v=kY6fA8jOq_s',
        notes: 'La manualità tradizionale con il coltello a serramanico.'
      }
    ]
  },

  'cornetto-italiano': {
    id: 'cornetto-italiano',
    name: 'Cornetto all\'Italiana Sfogliato',
    category: 'Pasticceria Tradizionale & Sfoglia',
    tasteType: 'dolce',
    regionalOrigin: 'Italia (Tradizione Nazionale)',
    certifyingBody: 'AMPI (Accademia Maestri Pasticceri Italiani) & FIPGC',
    documentReference: 'Manuale Ufficiale di Pasticceria da Colazione all\'Italiana',
    officialYear: 'Tradizione Classica',
    imageUrl: photo('15_cornetto-italiano.webp'),
    shortDescription: 'La colazione per eccellenza dei bar italiani: impasto brioche lievitato con latte, uova, zucchero, miele, malto e vaniglia, laminato con panetto di burro a giri (3 pieghe da 3, oppure 1 piega doppia da 4 e 2 da 3) per una sfogliatura leggera e aromatica.',
    historyAndTradition: 'Evoluzione del kipferl austriaco giunto a Venezia e a Vienna nel XVII secolo, italianizzato nei bar del dopoguerra con aromi di agrumi e uova nell\'impasto base.',
    festivalsAndCelebrations: 'Campionato Italiano Pasticceria AMPI, Sigep Rimini.',
    timeSlots: [
      {
        hours: 14,
        fridgeHours: 10,
        label: '14 Ore (Sosta Notturna Pastello in Frigo)',
        isOfficialRecommended: true,
        type: 'recommended',
        description: 'Riposo indispensabile per rassodare il pastello e consentire la laminazione a giri.'
      }
    ],
    flourRecommendations: {
      flourTypes: ['Farina di grano tenero Tipo 00 o 0 di forza (Manitoba da sfoglia)'],
      wStrength: 'W 300 - 330',
      plRatio: 'P/L 0.55 - 0.65',
      proteinPercent: '13.0% - 13.8%',
      notes: 'Serve un glutine resistente per trattenere il burro durante la laminazione senza strappi.'
    },
    wholeWheatSupport: {
      allowedInOriginal: true,
      statusLabel: 'Ammessa per cornetti integrali al miele',
      advice: 'Il cornetto integrale ai frutti di bosco o miele è amatissimo: usa il 30-40% di farina integrale finissima per non tagliare le lamine di burro durante le pieghe.',
      hydrationDeltaPct: 3.0,
      suggestedW: 'W 310'
    },
    missingFlourAdvice: 'Usa burro con almeno l\'82-84% di grassi (burro bavarese o da centrifuga). Se il burro ha troppa acqua rovinerà la sfogliatura.',
    limits: {
      hydrationMin: 45.0,
      hydrationMax: 65.0,
      hydrationDefault: 55.0,
      saltMin: 1.2,
      saltMax: 1.8,
      saltDefault: 1.5,
      fatMin: 15.0,
      fatMax: 25.0,
      fatDefault: 20.0,
      fatType: 'burro',
      typicalBallWeightMin: 50,
      typicalBallWeightMax: 80,
      typicalBallWeightDefault: 65,
      isYeastFree: false,
      sugarMaltAllowed: true,
      extraIngredients: [
        { id: 'latte', minPct: 15, maxPct: 35, defaultPct: 25 },
        { id: 'uova_intere', minPct: 20, maxPct: 40, defaultPct: 30 },
        { id: 'zucchero', minPct: 10, maxPct: 22, defaultPct: 16 },
        { id: 'miele', minPct: 0, maxPct: 6, defaultPct: 3, optional: true },
        { id: 'malto', minPct: 0, maxPct: 2, defaultPct: 1, optional: true },
      ],
    },
    baking: {
      ovenType: 'Forno statico o ventilato con teglia rivestita di carta forno',
      targetTempCelsius: 180,
      timeSecondsMin: 900,
      timeSecondsMax: 1200,
      notes: 'Dorare con tuorlo d\'uovo e panna prima di infornare; lucidare con sciroppo di zucchero all\'uscita dal forno. Il burro per la sfogliatura si aggiunge a parte, secondo la ricetta.'
    },
    sensoryProfile: {
      visualAppearance: 'Crescita a mezzaluna voluminosa, strati concentrici di sfoglia dorata ben separati, colore ambrato brillante.',
      biteAndTexture: 'Croccante e sfogliato al primo morso, cuore interno soffice e fondente con profumo di burro fresco.',
      aromaAndFlavour: 'Inconfondibile profumo di vaniglia Bourbon, scorza d\'arancia grattugiata e burro di alta qualità.'
    },
    videoTutorials: [
      {
        title: 'La Sfogliatura del Cornetto all\'Italiana: Pieghe e Laminazione',
        channel: 'Accademia Pasticceria Italiana (Maestro Iginio Massari)',
        url: 'https://www.youtube.com/watch?v=kY6fA8jOq_s',
        notes: 'La gestione delle temperature tra burro e pastello a 16°C.'
      }
    ]
  },

  'pasta-sfoglia': {
    id: 'pasta-sfoglia',
    name: 'Pasta Sfoglia Tradizionale Classica',
    category: 'Pasticceria Tradizionale & Sfoglia',
    tasteType: 'entrambi',
    regionalOrigin: 'Tradizione Pasticcera Italiana',
    certifyingBody: 'AMPI & Manuali dei Maestri Pasticceri Italiani',
    documentReference: 'Canone di Laminazione Classico a 4 Giri (2 semplici a 3 e 2 doppi a 4)',
    officialYear: 'Tradizione Classica',
    imageUrl: photo('16_pasta-sfoglia.webp'),
    shortDescription: 'L\'apice della tecnica bianca: zero lievito biologico, solo vapore acqueo intrappolato tra centinaia di strati alternati di pastello (farina e acqua) e panetto di burro nobile. La base di millefoglie, diplomatici e rustici salati.',
    historyAndTradition: 'Perfezionata dai maestri pasticceri italiani e francesi nel Settecento, si basa sull\'espansione fisica del vapore acqueo che in cottura gonfia ogni singola lamina.',
    festivalsAndCelebrations: 'Campionato Mondiale del Millefoglie Tradizionale.',
    timeSlots: [
      {
        hours: 4,
        fridgeHours: 3,
        label: '4 Ore (Laminazione con Soste in Frigo)',
        isOfficialRecommended: true,
        type: 'recommended',
        description: 'Soste da 30-40 minuti tra un giro di pieghe e il successivo per non sciogliere il burro.'
      }
    ],
    flourRecommendations: {
      flourTypes: ['Farina di grano tenero Tipo 00 di media forza estensibile'],
      wStrength: 'W 260 - 290',
      plRatio: 'P/L 0.50 - 0.60',
      proteinPercent: '12.0% - 13.0%',
      notes: 'La farina non deve essere eccessivamente tenace altrimenti il pastello si ritirerà durante la laminazione al mattarello.'
    },
    wholeWheatSupport: {
      allowedInOriginal: false,
      statusLabel: 'Sconsigliata nella sfoglia classica',
      advice: 'I frammenti di crusca tagliano fisicamente le sottilissime lamine di burro impedendo alla sfoglia di gonfiarsi a libro in forno.',
      hydrationDeltaPct: 0,
      suggestedW: 'W 280'
    },
    missingFlourAdvice: 'Il burro deve essere freddo ma plastico (circa 14-16°C) e avere la medesima consistenza del pastello per evitare che si frantumi o fuoriesca durante le pieghe.',
    limits: {
      hydrationMin: 44.0,
      hydrationMax: 50.0,
      hydrationDefault: 47.0,
      saltMin: 1.5,
      saltMax: 2.2,
      saltDefault: 1.8,
      fatMin: 50.0,
      fatMax: 75.0,
      fatDefault: 70.0,
      fatType: 'burro',
      typicalBallWeightMin: 400,
      typicalBallWeightMax: 800,
      typicalBallWeightDefault: 600,
      isYeastFree: true,
      sugarMaltAllowed: false
    },
    baking: {
      ovenType: 'Forno statico o ventilato su teglia rivestita',
      targetTempCelsius: 200,
      timeSecondsMin: 1500,
      timeSecondsMax: 1800,
      notes: 'Cottura iniziale a 200°C per far sfogliare, poi 170°C per asciugare l\'interno. Zucchero a velo solo per le preparazioni dolci.'
    },
    sensoryProfile: {
      visualAppearance: 'Centinaia di strati sottilissimi e regolari gonfiati ad armonica, colore dorato uniforme.',
      biteAndTexture: 'Estremamente friabile, scoppiettante al taglio e al morso, si scioglie istantaneamente sul palato.',
      aromaAndFlavour: 'Puro profumo di burro cotto e grano tostato.'
    },
    videoTutorials: [
      {
        title: 'Come fare la Pasta Sfoglia Perfetta: Tecnica a 4 Giri',
        channel: 'Maestri Pasticceri Italiani',
        url: 'https://www.youtube.com/watch?v=kY6fA8jOq_s',
        notes: 'Pieghe semplici a 3 e pieghe a portafoglio a 4 con controllo della temperatura.'
      }
    ]
  },

  'pasta-frolla-milano': {
    id: 'pasta-frolla-milano',
    name: 'Pasta Frolla Classica Tradizionale',
    category: 'Pasticceria Tradizionale & Sfoglia',
    tasteType: 'dolce',
    regionalOrigin: 'Lombardia (Milano) / Tradizione Italiana',
    certifyingBody: 'AMPI & Canone Classico dei Maestri Pasticceri',
    documentReference: 'Manuale di Pasticceria Italiana: Metodo Classico e Sabbiato',
    officialYear: 'Tradizione Storica',
    imageUrl: photo('17_pasta-frolla-milano.webp'),
    shortDescription: 'L\'impasto principe della biscotteria e delle crostate italiane: burro freddo, zucchero e uova lavorati con farina debole a brevissimo contatto per inibire la formazione del glutine e ottenere la massima friabilità.',
    historyAndTradition: 'Nata nei conventi e nelle corti rinascimentali italiane, la proporzione classica milanese prevede 1 parte di zucchero, 1 di burro e 2 di farina.',
    festivalsAndCelebrations: 'Feste Tradizionali dei Biscotti Tipici Regionali.',
    timeSlots: [
      {
        hours: 2,
        fridgeHours: 2,
        label: '2 Ore (Riposo Panetto in Frigo a 4°C)',
        isOfficialRecommended: true,
        type: 'recommended',
        description: 'Fondamentale per stabilizzare i grassi del burro prima della stesura a freddo col mattarello.'
      }
    ],
    flourRecommendations: {
      flourTypes: ['Farina di grano tenero Tipo 00 debole per dolci'],
      wStrength: 'W 150 - 180',
      plRatio: 'P/L 0.40 - 0.50',
      proteinPercent: '9.0% - 10.0%',
      notes: 'Rigorosamente a basso contenuto proteico per evitare ogni tipo di elasticità o gommosità al morso.'
    },
    wholeWheatSupport: {
      allowedInOriginal: true,
      statusLabel: 'Ammessa per frolla rustica contadina',
      advice: 'La frolla integrale rustica con zucchero di canna grezzo e confettura di albicocche o fichi è un capolavoro della tradizione casalinga italiana.',
      hydrationDeltaPct: 2.0,
      suggestedW: 'W 160'
    },
    missingFlourAdvice: 'Non usare mai Manitoba o farine di forza: attiverebbero il glutine rendendo la frolla dura e legnosa invece che friabile.',
    limits: {
      hydrationMin: 0,
      hydrationMax: 2.0,
      hydrationDefault: 0,
      saltMin: 0.2,
      saltMax: 0.6,
      saltDefault: 0.4,
      fatMin: 40.0,
      fatMax: 60.0,
      fatDefault: 50.0,
      fatType: 'burro',
      typicalBallWeightMin: 300,
      typicalBallWeightMax: 700,
      typicalBallWeightDefault: 500,
      isYeastFree: true,
      sugarMaltAllowed: false,
      extraIngredients: [
        { id: 'zucchero', minPct: 35, maxPct: 55, defaultPct: 50 },
        { id: 'uova_intere', minPct: 15, maxPct: 25, defaultPct: 20 },
      ],
    },
    baking: {
      ovenType: 'Forno statico a temperatura dolce',
      targetTempCelsius: 175,
      timeSecondsMin: 1200,
      timeSecondsMax: 1500,
      notes: 'Cottura in bianco con pesetti o con confettura fino a doratura biscottata uniforme.'
    },
    sensoryProfile: {
      visualAppearance: 'Colore giallo dorato caldo conferito dalle uova fresche, superficie opaca e vellutata.',
      biteAndTexture: 'Friabilità assoluta: si sbriciola finemente in bocca rilasciando la burrosità senza richiedere sforzo di masticazione.',
      aromaAndFlavour: 'Gusto ricco di burro fresco di latteria unito alla freschezza del limone grattugiato e della vaniglia.'
    },
    videoTutorials: [
      {
        title: 'I Due Metodi della Pasta Frolla: Classico vs Sabbiato',
        channel: 'Italia Squisita (Maestro Gianluca Fusto)',
        url: 'https://www.youtube.com/watch?v=kY6fA8jOq_s',
        notes: 'Come gestire la temperatura del burro per non sviluppare la maglia glutinica.'
      }
    ]
  },

  'cantucci-toscani': {
    id: 'cantucci-toscani',
    name: 'Cantucci Toscani IGP (Biscotti di Prato)',
    category: 'Pasticceria Tradizionale & Sfoglia',
    tasteType: 'dolce',
    regionalOrigin: 'Toscana (Prato / Firenze / Siena)',
    certifyingBody: 'Consorzio per la Tutela dei Cantuccini Toscani IGP',
    documentReference: 'Disciplinare di Produzione Cantuccini Toscani IGP Reg. UE n. 81/2016',
    officialYear: '2016',
    officialUrl: 'https://eur-lex.europa.eu/legal-content/IT/TXT/?uri=CELEX:32016R0081',
    imageUrl: photo('18_cantucci-toscani.webp'),
    shortDescription: 'I celebri biscotti toscani dalla caratteristica forma allungata e tagliata in diagonale, ricchi di mandorle dolci intere non pelate (almeno il 20% sul prodotto finito, almeno il 17% sull\'impasto). Cotti due volte al forno per la proverbiale croccantezza da intingere nel Vin Santo.',
    historyAndTradition: 'Documentati fin dal Seicento all\'Accademia della Crusca e resi celebri a livello mondiale dal pasticciere pratese Antonio Mattei all\'Esposizione Universale di Parigi del 1867.',
    festivalsAndCelebrations: 'Festa del Vin Santo e dei Cantucci a Montefollonico, Fiere storiche di Prato.',
    timeSlots: [
      {
        hours: 1,
        fridgeHours: 0,
        label: '1 Ora (Formatura e Doppia Cottura Immediata)',
        isOfficialRecommended: true,
        type: 'recommended',
        description: 'Senza lievitazione biologica: lavorazione veloce dei filoncini e taglio da caldi.'
      }
    ],
    flourRecommendations: {
      flourTypes: ['Farina di grano tenero Tipo 0 o 00 debole'],
      wStrength: 'W 160 - 200',
      plRatio: 'P/L 0.50',
      proteinPercent: '9.5% - 10.5%',
      notes: 'Farina a basso contenuto glutinico per non creare resistenza nel taglio a caldo dei filoncini.'
    },
    wholeWheatSupport: {
      allowedInOriginal: false,
      statusLabel: 'Non ammessa dal disciplinare IGP',
      advice: 'Il disciplinare IGP ammette solo farina di frumento tenero raffinata con mandorle con la pelle.',
      hydrationDeltaPct: 0,
      suggestedW: 'W 180'
    },
    missingFlourAdvice: 'Le mandorle devono essere intere e rigorosamente non pelate; non tostare le mandorle prima di inserirle nell\'impasto poiché cuoceranno due volte nel forno.',
    limits: {
      hydrationMin: 0,
      hydrationMax: 12.0,
      hydrationDefault: 0,
      saltMin: 0,
      saltMax: 0.6,
      saltDefault: 0.3,
      fatMin: 5.0,
      fatMax: 15.0,
      fatDefault: 10.0,
      fatType: 'burro',
      typicalBallWeightMin: 8,
      typicalBallWeightMax: 15,
      typicalBallWeightDefault: 12,
      isYeastFree: true,
      sugarMaltAllowed: false,
      extraIngredients: [
        { id: 'mandorle', minPct: 48, maxPct: 65, defaultPct: 55 },
        { id: 'zucchero', minPct: 60, maxPct: 105, defaultPct: 80 },
        { id: 'uova_intere', minPct: 15, maxPct: 35, defaultPct: 25 },
        { id: 'tuorli', minPct: 9, maxPct: 16, defaultPct: 10 },
        { id: 'miele', minPct: 1.0, maxPct: 4.0, defaultPct: 2.5 },
        { id: 'lievitanti', minPct: 0.5, maxPct: 2.0, defaultPct: 1.0, optional: true },
      ],
    },
    baking: {
      ovenType: 'Forno statico o ventilato con teglia',
      targetTempCelsius: 180,
      timeSecondsMin: 1200,
      timeSecondsMax: 1500,
      notes: 'Prima cottura dei filoni a 180°C per 20–25 minuti (massimo 40 minuti); taglio diagonale a caldo e seconda cottura facoltativa a 150°C per 6–8 minuti (massimo 20 minuti).'
    },
    sensoryProfile: {
      visualAppearance: 'Forma a losanga obliqua con le mandorle scure sezionate a vista incastonate nella pasta dorata.',
      biteAndTexture: 'Croccante e tenace, ideale da ammorbidire intinto nel liquore senza sfaldarsi.',
      aromaAndFlavour: 'Gusto aromatico e tostato di mandorla, con note di miele millefiori e profumo d\'arancia amara.'
    },
    videoTutorials: [
      {
        title: 'I Veri Cantucci Toscani IGP: La Ricetta Originale e il Taglio a Caldo',
        channel: 'Pasticceria Tradizionale Toscana',
        url: 'https://www.youtube.com/watch?v=kY6fA8jOq_s',
        notes: 'Il momento esatto del taglio dei filoni caldi per non sbriciolare le mandorle.'
      }
    ]
  },

  'panettone-milanese': {
    id: 'panettone-milanese',
    name: 'Panettone Tradizionale Milanese',
    category: 'Grandi Lievitati',
    tasteType: 'dolce',
    regionalOrigin: 'Lombardia (Milano)',
    certifyingBody: 'Disciplinare di Produzione del Panettone Tipico della Tradizione Artigiana Milanese',
    documentReference: 'Decreto Ministeriale 22 luglio 2005 e D.M. 16 maggio 2017',
    officialYear: '2005',
    imageUrl: photo('19_panettone-milanese.webp'),
    shortDescription: 'Il monumento assoluto dell\'Arte Bianca mondiale: solo lievito naturale da Pasta Madre viva purificata, burro (almeno il 16% di materia grassa butirrica sul secco, al netto degli inerti), uvetta sultanina e scorze di cedro e arancia candite. Due impasti complessi, lievitazione a 28°C e scarpatura a croce.',
    historyAndTradition: 'Nato alla corte di Ludovico il Moro a Milano nel XV secolo dal garzone Toni ("El pan de Toni"). Nel 2005 tutelato con decreto ministeriale che ne impone ingredienti e metodo produttivo rigorosissimo.',
    festivalsAndCelebrations: 'Re Panettone Milano, Artisti del Panettone, Coppa del Mondo del Panettone a Lugano.',
    timeSlots: [
      {
        hours: 36,
        fridgeHours: 0,
        label: '36 Ore (Canone D.M. 2005 con 3 Rinfreschi di Pasta Madre)',
        isOfficialRecommended: true,
        type: 'recommended',
        description: 'La procedura accademica: 3 rinfreschi di pasta madre a 28°C ogni 3.5 ore, 1° impasto serale (12h), 2° impasto mattutino (6h) e asciugatura capovolto (12h).'
      }
    ],
    flourRecommendations: {
      flourTypes: ['Farina Manitoba di forza per Grandi Lievitati'],
      wStrength: 'W 360 - 400',
      plRatio: 'P/L 0.55 - 0.65',
      proteinPercent: '14.5% - 15.5%',
      notes: 'Adatta a sostenere alte dosi di burro e tuorli mantenendo una maglia elastica.'
    },
    wholeWheatSupport: {
      allowedInOriginal: false,
      statusLabel: 'Severamente vietata dal Decreto Ministeriale 2005',
      advice: 'Il D.M. 2005 stabilisce per legge gli ingredienti esclusivi per potersi fregiare della denominazione legale "Panettone". L\'integrale farebbe collassare la cupola durante la lievitazione.',
      hydrationDeltaPct: 0,
      suggestedW: 'W 380'
    },
    missingFlourAdvice: 'Per il panettone una farina debole o normale porterà al collasso totale dell\'impasto. È indispensabile una farina tecnica per panettone con W non inferiore a 360 e pasta madre con pH tra 4.1 e 4.4.',
    limits: {
      hydrationMin: 45.0,
      hydrationMax: 55.0,
      hydrationDefault: 48.0,
      saltMin: 0.8,
      saltMax: 1.4,
      saltDefault: 1.0,
      fatMin: 45.0,
      fatMax: 60.0,
      fatDefault: 50.0,
      fatType: 'burro',
      typicalBallWeightMin: 550,
      typicalBallWeightMax: 1150,
      typicalBallWeightDefault: 1050,
      isYeastFree: false,
      sugarMaltAllowed: true,
      extraIngredients: [
        { id: 'tuorli', minPct: 32, maxPct: 48, defaultPct: 38 },
        { id: 'zucchero', minPct: 30, maxPct: 45, defaultPct: 40 },
        { id: 'uvetta', minPct: 30, maxPct: 50, defaultPct: 40 },
        { id: 'canditi', minPct: 30, maxPct: 55, defaultPct: 45 },
        { id: 'miele', minPct: 0, maxPct: 10, defaultPct: 5, optional: true },
      ],
    },
    baking: {
      ovenType: 'Forno statico o ventilato con pirottino da panettone alto o basso',
      targetTempCelsius: 165,
      timeSecondsMin: 3000,
      timeSecondsMax: 3600,
      notes: 'Sfornare tassativamente quando la sonda a cuore al centro esatto raggiunge i 93-94°C; infilzare subito con gli appositi spilloni e capovolgere a testa in giù per 12 ore.'
    },
    sensoryProfile: {
      visualAppearance: 'Cupola maestosa tagliata a croce con scarpatura aperta, alveolatura allungata verso l\'alto a piuma, colore giallo oro intenso.',
      biteAndTexture: 'Mollica che si sfoglia e fila come seta, scioglievolezza assoluta al calore della bocca, soffice come una nuvola.',
      aromaAndFlavour: 'Bouquet aromatico straordinario di vaniglia naturale, agrumi canditi, burro fresco e le delicate note lattiche della pasta madre.'
    },
    videoTutorials: [
      {
        title: 'I Segreti del Panettone Tradizionale con Pasta Madre Viva',
        channel: 'Maestri del Lievito Madre (Maestro Iginio Massari & Rolando Morandin)',
        url: 'https://www.youtube.com/watch?v=kY6fA8jOq_s',
        notes: 'Il velo del secondo impasto, la pirlatura e la scarpatura a croce con noce di burro al centro.'
      }
    ]
  }
};

export const ALL_DOUGH_STYLES: DoughDisciplinary[] = Object.values(DISCIPLINARY_DATABASE);
