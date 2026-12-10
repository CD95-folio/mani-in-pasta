/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ToppingIngredient {
  name: string;
  quantityGrams: number;
  unit: string;
  notes: string;
}

export interface ToppingFormula {
  id: string;
  styleId: string;
  name: string;
  category: 'rossa' | 'bianca' | 'focaccia' | 'rustica';
  description: string;
  officialSource: string;
  scalingMode: 'per_ball' | 'per_pan_area';
  baseAreaCm2?: number; // default base area reference, e.g. 1200 cm² (30x40 pan) or 804 cm² (Ø 32cm disk)
  ingredients: {
    name: string;
    gramsPerDm2?: number; // grams per 100 cm²
    gramsPerBall?: number; // for single disk ~260g
    notes: string;
  }[];
  assemblyInstructions: string[];
}

export const TOPPINGS_DATABASE: ToppingFormula[] = [
  {
    id: 'margherita-avpn',
    styleId: 'napoletana-avpn',
    name: 'Pizza Margherita Verace AVPN',
    category: 'rossa',
    description: 'La regina di Napoli secondo il disciplinare internazionale AVPN. Equilibrio perfetto tra pomodoro pelato San Marzano, fior di latte fresco o mozzarella di bufala campana DOP, foglie di basilico e un filo d\'olio EVO a spirale.',
    officialSource: 'Disciplinare Internazionale AVPN Art. 3.2.1',
    scalingMode: 'per_ball',
    ingredients: [
      {
        name: 'Pomodoro Pelato San Marzano DOP (schiacciato a mano)',
        gramsPerBall: 75,
        notes: 'Pelato intero sfibrato rigorosamente a mano con setaccio o forchetta, senza frullatore per non rompere i semi.'
      },
      {
        name: 'Mozzarella di Bufala Campana DOP o Fior di Latte',
        gramsPerBall: 90,
        notes: 'Tagliata a listelli (fior di latte) o a fette scolate dall\'acqua di governo per almeno 2 ore in frigo.'
      },
      {
        name: 'Formaggio grattugiato (Parmigiano Reggiano o Grana Padano DOP)',
        gramsPerBall: 6,
        notes: 'Spolverato a pioggia con movimento rotatorio sulla salsa.'
      },
      {
        name: 'Olio Extravergine di Oliva Campano DOP',
        gramsPerBall: 5,
        notes: 'Versato con il tipico oliera in rame con beccuccio sottile descrivendo una spirale dal centro al bordo.'
      },
      {
        name: 'Basilico Fresco',
        gramsPerBall: 4, // approx 4-5 fresh leaves
        notes: 'Foglie fresche adagiate subito prima o subito dopo l\'infornata.'
      }
    ],
    assemblyInstructions: [
      'Stendere il panetto di pasta (250-280g) dal centro verso il bordo senza toccare il cornicione.',
      'Depositare al centro 70-80g di pomodoro e stenderlo con il cucchiaio con movimento a spirale concentrico.',
      'Aggiungere una presa leggera di sale se non già presente nel pomodoro e una spolverata di formaggio grattugiato.',
      'Distribuire uniformemente i listelli di mozzarella/fior di latte scolati.',
      'Posizionare le foglie di basilico fresco e completare con un giro di olio EVO.',
      'Infornare sul piano a 430-480°C per 60-90 secondi ruotando la pizza con il palino.'
    ]
  },

  {
    id: 'marinara-avpn',
    styleId: 'napoletana-avpn',
    name: 'Pizza Marinara Verace AVPN',
    category: 'rossa',
    description: 'La più antica pizza napoletana, prediletta dai marinai del porto di Napoli. Senza formaggio, profumatissima di aglio tagliato a velo, origano selvatico e pomodoro.',
    officialSource: 'Disciplinare Internazionale AVPN Art. 3.2.2',
    scalingMode: 'per_ball',
    ingredients: [
      {
        name: 'Pomodoro Pelato San Marzano DOP',
        gramsPerBall: 85,
        notes: 'Quantità leggermente superiore rispetto alla margherita per mantenere l\'umidità in assenza di formaggio.'
      },
      {
        name: 'Aglio Italiano fresco',
        gramsPerBall: 4,
        notes: '1 spicchio sbucciato e affettato a velo sottilissimo.'
      },
      {
        name: 'Origano Selvatico (Campano o Siciliano)',
        gramsPerBall: 1,
        notes: 'Sfregato tra i polpastrelli per sprigionare gli oli essenziali aromatici.'
      },
      {
        name: 'Olio Extravergine di Oliva Campano DOP',
        gramsPerBall: 6,
        notes: 'Spirale generosa di EVO a crudo prima di infornare.'
      }
    ],
    assemblyInstructions: [
      'Stendere il disco a mano lasciando gonfio il cornicione.',
      'Versare il pomodoro pelato schiacciato al centro e allargarlo a spirale.',
      'Distribuire le lamelle di aglio in modo armonico su tutta la superficie.',
      'Cospargere con l\'origano selvatico sbriciolato a mano.',
      'Irrorare con filo d\'olio EVO dal centro verso l\'esterno.',
      'Cuocere in forno a 450°C per 60-75 secondi.'
    ]
  },

  {
    id: 'focaccia-genovese-salamoia',
    styleId: 'focaccia-genovese',
    name: 'Emulsione & Salamoia Tradizionale Focaccia Genovese',
    category: 'focaccia',
    description: 'Il vero segreto della Fügassa genovese: l\'emulsione di olio EVO ligure e acqua tiepida che penetra nelle tipiche fossette (ombrisalli), coronata da grani di sale grosso marino.',
    officialSource: 'Disciplinare Marchio Collettivo Focaccia Genovese',
    scalingMode: 'per_pan_area',
    baseAreaCm2: 1200, // standard 30x40 cm
    ingredients: [
      {
        name: 'Olio Extravergine di Oliva Ligure (per la salamoia e fondo)',
        gramsPerDm2: 5.5, // ~65g for 30x40cm
        notes: 'Olio dolce fruttato leggero, preferibilmente da olive taggiasche della Riviera Ligure DOP.'
      },
      {
        name: 'Acqua tiepida (per l\'emulsione salamoia)',
        gramsPerDm2: 5.0, // ~60g for 30x40cm
        notes: 'Acqua a circa 30°C per sciogliere parzialmente il sale e nutrire l\'impasto nelle fossette.'
      },
      {
        name: 'Sale Marino Grosso',
        gramsPerDm2: 1.2, // ~14g for 30x40cm
        notes: 'Distribuito uniformemente sulla superficie prima di imprimere le fossette.'
      }
    ],
    assemblyInstructions: [
      'Oliare generosamente la teglia con una parte dell\'olio EVO.',
      'Stendere l\'impasto lievitato arrivando agli angoli senza strapparlo.',
      'Distribuire a pioggia il sale grosso su tutta la superficie della pasta.',
      'Con i polpastrelli delle tre dita centrali affondare con decisione dal fondo verso l\'alto creando i caratteristici ombrisalli.',
      'Versare l\'emulsione di acqua e olio EVO sbattuta energicamente, riempiendo le fossette.',
      'Lasciare lievitare ancora 45-60 minuti fino al raddoppio delle bolle prima di infornare a 230°C.'
    ]
  },

  {
    id: 'recco-crescenza',
    styleId: 'focaccia-recco',
    name: 'Formaggio Fresco per Focaccia di Recco IGP',
    category: 'focaccia',
    description: 'Farcitura rigorosa secondo il Disciplinare Europeo IGP: solo formaggio fresco a pasta molle da latte vaccino (Crescenza ligure/stracchino o Prescinsêua), privo di conservanti.',
    officialSource: 'Disciplinare di Produzione Focaccia di Recco IGP (Art. 5)',
    scalingMode: 'per_pan_area',
    baseAreaCm2: 1200, // 30x40cm
    ingredients: [
      {
        name: 'Formaggio Fresco Ligure (Crescenza / Stracchino / Prescinsêua)',
        gramsPerDm2: 29.0, // ~350g for 30x40cm teglia
        notes: 'Formaggio freschissimo a pasta cremosa e compatta, distribuito in noci regolari.'
      },
      {
        name: 'Olio Extravergine di Oliva Italiano',
        gramsPerDm2: 2.5, // ~30g for surface & pan
        notes: 'Spennellato sul fondo e in superficie sulla sfoglia superiore.'
      },
      {
        name: 'Sale fine',
        gramsPerDm2: 0.4, // ~5g
        notes: 'Spolverato finemente sulla superficie prima della cottura.'
      }
    ],
    assemblyInstructions: [
      'Tirare la prima sfoglia sottilissima quasi trasparente e adagiarla nella teglia unta di EVO.',
      'Distribuire uniformemente il formaggio a pezzetti (noci) delle dimensioni di una noce.',
      'Tirare la seconda sfoglia altrettanto sottile e coprire il formaggio.',
      'Pizzicare e sigillare i bordi eliminando l\'eccesso di pasta.',
      'Praticare dei piccoli fori/strappi con le dita sulla sfoglia superiore per far sfiatare il vapore.',
      'Spennellare con filo d\'olio EVO, spolverare di sale fine e infornare a 300°C per 6-8 minuti.'
    ]
  },

  {
    id: 'barese-pomodoro-olive',
    styleId: 'focaccia-barese',
    name: 'Condimento Tradizionale Barese (Pomodori e Olive)',
    category: 'focaccia',
    description: 'Il condimento verace della tradizione pugliese: pomodorini fiaschetto o regina spaccati con le mani direttamente sulla pasta, olive baresane con nocciolo, origano selvatico e abbondante EVO.',
    officialSource: 'Tradizione barese',
    scalingMode: 'per_pan_area',
    baseAreaCm2: 804, // teglia tonda Ø 32cm
    ingredients: [
      {
        name: 'Pomodorini Fiaschetto o Regina maturi',
        gramsPerDm2: 35.0, // ~280g for Ø 32cm
        notes: 'Schiacciati rigorosamente a mano sulla pasta in modo che semi e succo bagnino l\'impasto.'
      },
      {
        name: 'Olive Baresane in salamoia (o olive leccine/Termite di Bitetto)',
        gramsPerDm2: 10.0, // ~80g for Ø 32cm
        notes: 'Intere o leggermente schiacciate, affondate nella pasta.'
      },
      {
        name: 'Olio Extravergine di Oliva Pugliese (Coratina)',
        gramsPerDm2: 6.0, // ~50g
        notes: 'Olio intenso e fruttato, abbondante sia sul fondo della teglia che in superficie.'
      },
      {
        name: 'Origano Selvatico e Sale Fino',
        gramsPerDm2: 0.8,
        notes: 'Spolverata aromatica finale prima del forno.'
      }
    ],
    assemblyInstructions: [
      'Ungere generosamente la teglia tonda di ferro nero con olio EVO pugliese.',
      'Stendere l\'impasto lievitato con i polpastrelli lasciando il tipico bordo dorato.',
      'Spaccare i pomodorini a metà direttamente con le mani sopra la focaccia, premendo le bucce nella pasta.',
      'Incastrare le olive baresane tra i pomodori.',
      'Spolverare di sale fino e abbondante origano selvatico.',
      'Completare con un giro d\'olio EVO su tutta la superficie.',
      'Infornare a 250°C per 20-25 minuti finché il bordo non risulta ben caramellato e croccante.'
    ]
  },

  {
    id: 'sfincione-concia',
    styleId: 'sfincione-palermitano',
    name: 'La Concia Tradizionale dello Sfincione Palermitano',
    category: 'rustica',
    description: 'La sontuosa farcitura palermitana: cipolle bionde stufate dolcemente, sarde salate o acciughe di Sciacca sott\'olio, caciocavallo ragusano a cubetti e grattugiato, e mollica di pane raffermo tostata (muddica atturrata).',
    officialSource: 'Tradizione Agroalimentare P.A.T. Sicilia - Monache di San Vito',
    scalingMode: 'per_pan_area',
    baseAreaCm2: 1200, // 30x40cm
    ingredients: [
      {
        name: 'Salsa di Cipolle stufate e Pomodoro pelato',
        gramsPerDm2: 35.0, // ~420g
        notes: 'Cipolle dorate affettate sottili e stufate lentamente con pelati e un goccio d\'acqua finché non diventano morbidissime.'
      },
      {
        name: 'Acciughe sott\'olio o Sarde Salate di Sciacca',
        gramsPerDm2: 4.0, // ~50g
        notes: 'Spezzettate e affondate direttamente nell\'impasto prima della salsa.'
      },
      {
        name: 'Caciocavallo Ragusano DOP (a cubetti e grattugiato)',
        gramsPerDm2: 12.0, // ~150g
        notes: 'Una parte a dadini nell\'impasto e una parte grattugiata a scaglie sotto il pangrattato.'
      },
      {
        name: 'Pangrattato tostato con EVO e origano (Muddica Atturrata)',
        gramsPerDm2: 7.0, // ~85g
        notes: 'Pangrattato saltato in padella con olio EVO finché non diventa dorato e profumato.'
      },
      {
        name: 'Origano Siciliano selvatico ed Olio EVO',
        gramsPerDm2: 2.0,
        notes: 'Aroma finale inconfondibile.'
      }
    ],
    assemblyInstructions: [
      'Ungere la teglia rettangolare con strutto o olio EVO.',
      'Stendere la pasta soffice alta circa 2 cm e lasciare lievitare 30 minuti.',
      'Affondare i pezzetti di acciughe e i cubetti di caciocavallo nella pasta.',
      'Coprire con lo strato generoso di salsa densa di cipolle e pomodoro.',
      'Spolverare con il caciocavallo grattugiato.',
      'Coprire uniformemente con il pangrattato tostato premendo leggermente.',
      'Irrorare con un filo d\'olio EVO e infornare a 220°C per circa 25-30 minuti.'
    ]
  },

  {
    id: 'teglia-patate-rosmarino',
    styleId: 'teglia-romana',
    name: 'Teglia Romana Patate a Sfoglia & Rosmarino',
    category: 'bianca',
    description: 'La regina delle pizzerie al taglio capitoline: patate tagliate a velo con la mandolina, aromatizzate con rosmarino fresco, sale marino, pepe nero macinato e generoso filo d\'olio EVO.',
    officialSource: 'Tradizione Forni e Pizzerie al Taglio di Roma',
    scalingMode: 'per_pan_area',
    baseAreaCm2: 1200, // 30x40cm
    ingredients: [
      {
        name: 'Patate a pasta gialla affettate a mandolina (1 mm)',
        gramsPerDm2: 30.0, // ~360g
        notes: 'Ammollo in acqua fredda per 30 minuti per rimuovere l\'amido superficiale, poi ben asciugate.'
      },
      {
        name: 'Olio Extravergine di Oliva',
        gramsPerDm2: 4.0, // ~50g
        notes: 'Condite prima in una ciotola con olio EVO per renderle lucide e favorire la croccantezza.'
      },
      {
        name: 'Rosmarino Fresco tritato al momento',
        gramsPerDm2: 0.5,
        notes: 'Aghi freschi per sprigionare oli essenziali in cottura.'
      },
      {
        name: 'Sale fino e Pepe nero macinato',
        gramsPerDm2: 0.8,
        notes: 'Per insaporire gli strati di patate.'
      }
    ],
    assemblyInstructions: [
      'Stendere l\'impasto ad alta idratazione nella teglia in ferro ben unta con la stesura a polpastrello.',
      'Condire le fette di patate asciutte in una terrina con olio EVO, sale, pepe e rosmarino.',
      'Disporre le fettine di patata leggermente sovrapposte a tegola su tutta la superficie.',
      'Irrorare con un ultimo filo d\'olio EVO.',
      'Cuocere a 280°C (prima parte a contatto col fondo del forno per croccantezza, poi a mezza altezza).'
    ]
  }
];
